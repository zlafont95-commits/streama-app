import { randomUUID } from "node:crypto";
import { drizzle } from "drizzle-orm/postgres-js";
import { and, count, eq, gt, gte, inArray, lte, lt, or, sql } from "drizzle-orm";
import { TRPCError } from "@trpc/server";
import type { Sql, TransactionSql } from "postgres";
import { sidecarVideoGenerationJobs } from "../../drizzle/schema";
import { getDb } from "../db";

export const SIDECAR_VIDEO_DAILY_LIMIT = 5;
export const SIDECAR_VIDEO_MAX_CONCURRENT_PER_USER = 1;
export const SIDECAR_VIDEO_MAX_CONCURRENT_GLOBAL = 2;

const JOB_RETENTION_MS = 31 * 24 * 60 * 60 * 1000;
const FINALIZATION_TIMEOUT_MS = 2_000;
const QUOTA_JANITOR_INTERVAL_MS = 30_000;

type QuotaDatabase = NonNullable<Awaited<ReturnType<typeof getDb>>>;
type QuotaTransactionDatabase = ReturnType<typeof drizzle>;

function deadlineError() {
  return new TRPCError({ code: "TIMEOUT", message: "Video generation exceeded its four-minute request deadline." });
}

function withCancelableTransaction<T>(
  database: QuotaDatabase,
  deadlineAt: number,
  run: (tx: QuotaTransactionDatabase) => Promise<T>,
): Promise<T> {
  const remaining = deadlineAt - Date.now();
  if (remaining <= 0) return Promise.reject(deadlineError());

  const controller = new AbortController();
  let activeTransaction: TransactionSql | undefined;
  let rejectAborted!: (error: Error) => void;
  let timedOut = false;
  let timer: ReturnType<typeof setTimeout>;
  const aborted = new Promise<never>((_resolve, reject) => { rejectAborted = reject; });
  const rollbackActiveTransaction = () => {
    rejectAborted(deadlineError());
    if (activeTransaction) void activeTransaction.rollback().catch(() => undefined);
  };
  controller.signal.addEventListener("abort", rollbackActiveTransaction, { once: true });

  const transaction = database.$client.begin(async rawTransaction => {
    activeTransaction = rawTransaction;
    const tx = drizzle(rawTransaction as unknown as Sql);
    const work = Promise.resolve().then(() => run(tx));
    work.catch(() => undefined);
    return Promise.race([work, aborted]);
  }).signal(controller.signal);

  const timeout = new Promise<never>((_resolve, reject) => {
    timer = setTimeout(() => {
      timedOut = true;
      controller.abort();
      reject(deadlineError());
    }, remaining);
  });

  return Promise.race([transaction, timeout])
    .then(result => {
      if (Date.now() >= deadlineAt) {
        timedOut = true;
        controller.abort();
        throw deadlineError();
      }
      return result;
    })
    .catch(async error => {
      if (timedOut) {
        // Wait for postgres-js to finish the rollback before returning; it must not commit later.
        await transaction.catch(() => undefined);
        throw deadlineError();
      }
      throw error;
    })
    .finally(() => {
      clearTimeout(timer);
      controller.signal.removeEventListener("abort", rollbackActiveTransaction);
    });
}

function unavailableQuotaError() {
  return new TRPCError({
    code: "PRECONDITION_FAILED",
    message: "Video generation is temporarily unavailable because safe usage limits could not be checked.",
  });
}

async function deleteTimedOutReservation(database: QuotaDatabase, jobId: string): Promise<void> {
  const cleanupDeadlineAt = Date.now() + FINALIZATION_TIMEOUT_MS;
  await withCancelableTransaction(database, cleanupDeadlineAt, async tx => {
    const statementTimeoutMs = Math.max(1, Math.floor(cleanupDeadlineAt - Date.now()));
    await tx.execute(sql.raw(`SET LOCAL statement_timeout = '${statementTimeoutMs}ms'`));
    await tx.delete(sidecarVideoGenerationJobs).where(and(
      eq(sidecarVideoGenerationJobs.id, jobId),
      eq(sidecarVideoGenerationJobs.status, "running"),
    ));
  });
}

/**
 * Reserve one provider call under a transaction-wide advisory lock. This makes
 * the limits consistent across app instances and counts failed attempts too,
 * since provider charges may already have been incurred.
 */
export async function reserveSidecarVideoGeneration(
  userId: number,
  now = new Date(),
  deadlineAt = Date.now() + 30_000,
): Promise<string> {
  if (!Number.isSafeInteger(userId) || userId <= 0) {
    throw new TRPCError({ code: "UNAUTHORIZED", message: "A valid signed-in account is required." });
  }
  if (deadlineAt <= Date.now()) throw deadlineError();

  let database: Awaited<ReturnType<typeof getDb>>;
  try {
    database = await getDb();
  } catch {
    throw unavailableQuotaError();
  }
  if (!database) throw unavailableQuotaError();

  const jobId = randomUUID();
  const dailyBefore = new Date(now.getTime() - 24 * 60 * 60 * 1000);
  const retentionBefore = new Date(now.getTime() - JOB_RETENTION_MS);

  try {
    await withCancelableTransaction(database, deadlineAt, async tx => {
      // Bound lock acquisition and each short ledger query; provider work runs after commit.
      const statementTimeoutMs = Math.max(1, Math.min(5_000, Math.floor(deadlineAt - Date.now())));
      const lockTimeoutMs = Math.max(1, Math.min(2_000, statementTimeoutMs));
      await tx.execute(sql.raw(`SET LOCAL lock_timeout = '${lockTimeoutMs}ms'`));
      await tx.execute(sql.raw(`SET LOCAL statement_timeout = '${statementTimeoutMs}ms'`));
      await tx.execute(sql`SELECT pg_advisory_xact_lock(31877, 902)`);
      await tx.delete(sidecarVideoGenerationJobs).where(lt(sidecarVideoGenerationJobs.startedAt, retentionBefore));
      await tx.delete(sidecarVideoGenerationJobs).where(and(
        eq(sidecarVideoGenerationJobs.status, "running"),
        lte(sidecarVideoGenerationJobs.expiresAt, now),
      ));

      const [usage] = await tx.select({ count: count() })
        .from(sidecarVideoGenerationJobs)
        .where(and(
          eq(sidecarVideoGenerationJobs.userId, userId),
          gte(sidecarVideoGenerationJobs.startedAt, dailyBefore),
          or(
            inArray(sidecarVideoGenerationJobs.status, ["completed", "failed"]),
            and(
              eq(sidecarVideoGenerationJobs.status, "running"),
              gt(sidecarVideoGenerationJobs.expiresAt, now),
            ),
          ),
        ));
      if ((usage?.count ?? 0) >= SIDECAR_VIDEO_DAILY_LIMIT) {
        throw new TRPCError({
          code: "TOO_MANY_REQUESTS",
          message: `Video generation is limited to ${SIDECAR_VIDEO_DAILY_LIMIT} attempts per account every 24 hours.`,
        });
      }

      const [globalActive] = await tx.select({ count: count() })
        .from(sidecarVideoGenerationJobs)
        .where(and(
          eq(sidecarVideoGenerationJobs.status, "running"),
          gt(sidecarVideoGenerationJobs.expiresAt, now),
        ));
      const [userActive] = await tx.select({ count: count() })
        .from(sidecarVideoGenerationJobs)
        .where(and(
          eq(sidecarVideoGenerationJobs.userId, userId),
          eq(sidecarVideoGenerationJobs.status, "running"),
          gt(sidecarVideoGenerationJobs.expiresAt, now),
        ));

      if ((userActive?.count ?? 0) >= SIDECAR_VIDEO_MAX_CONCURRENT_PER_USER) {
        throw new TRPCError({ code: "TOO_MANY_REQUESTS", message: "This account already has a video generation in progress." });
      }
      if ((globalActive?.count ?? 0) >= SIDECAR_VIDEO_MAX_CONCURRENT_GLOBAL) {
        throw new TRPCError({ code: "TOO_MANY_REQUESTS", message: "Video generation is busy. Please try again shortly." });
      }

      await tx.insert(sidecarVideoGenerationJobs).values({
        id: jobId,
        userId,
        status: "running",
        startedAt: now,
        expiresAt: new Date(deadlineAt),
      });
    });
    if (deadlineAt <= Date.now()) throw deadlineError();
  } catch (error) {
    if (!(error instanceof TRPCError) || error.code === "TIMEOUT") {
      try {
        await deleteTimedOutReservation(database, jobId);
      } catch (cleanupError) {
        console.error("[SidecarVideoQuota] Could not remove a timed-out reservation:", cleanupError);
      }
    }
    if (error instanceof TRPCError) throw error;
    throw unavailableQuotaError();
  }

  return jobId;
}

/** Mark a reservation terminal, or remove its expired lease, in a bounded cleanup transaction. */
export async function finishSidecarVideoGeneration(
  jobId: string,
  status: "completed" | "failed",
  now = new Date(),
): Promise<void> {
  try {
    const database = await getDb();
    if (!database) return;
    const finishDeadlineAt = Date.now() + FINALIZATION_TIMEOUT_MS;
    await withCancelableTransaction(database, finishDeadlineAt, async tx => {
      const statementTimeoutMs = Math.max(1, Math.floor(finishDeadlineAt - Date.now()));
      await tx.execute(sql.raw(`SET LOCAL statement_timeout = '${statementTimeoutMs}ms'`));
      await tx.delete(sidecarVideoGenerationJobs).where(and(
        eq(sidecarVideoGenerationJobs.id, jobId),
        eq(sidecarVideoGenerationJobs.status, "running"),
        lte(sidecarVideoGenerationJobs.expiresAt, now),
      ));
      await tx.update(sidecarVideoGenerationJobs)
        .set({ status, finishedAt: now })
        .where(and(
          eq(sidecarVideoGenerationJobs.id, jobId),
          eq(sidecarVideoGenerationJobs.status, "running"),
          gt(sidecarVideoGenerationJobs.expiresAt, now),
        ));
    });
  } catch (error) {
    console.error("[SidecarVideoQuota] Could not finalize a generation reservation:", error);
  }
}

/** Remove expired leases even when no new generation request arrives. */
export async function cleanupExpiredSidecarVideoReservations(now = new Date()): Promise<void> {
  try {
    const database = await getDb();
    if (!database) return;
    const cleanupDeadlineAt = Date.now() + FINALIZATION_TIMEOUT_MS;
    await withCancelableTransaction(database, cleanupDeadlineAt, async tx => {
      const statementTimeoutMs = Math.max(1, Math.floor(cleanupDeadlineAt - Date.now()));
      await tx.execute(sql.raw(`SET LOCAL statement_timeout = '${statementTimeoutMs}ms'`));
      await tx.delete(sidecarVideoGenerationJobs).where(and(
        eq(sidecarVideoGenerationJobs.status, "running"),
        lte(sidecarVideoGenerationJobs.expiresAt, now),
      ));
    });
  } catch (error) {
    console.error("[SidecarVideoQuota] Could not clean expired reservations:", error);
  }
}

let quotaJanitorTimer: ReturnType<typeof setInterval> | undefined;

export function startSidecarVideoQuotaJanitor(): void {
  if (quotaJanitorTimer) return;
  void cleanupExpiredSidecarVideoReservations();
  quotaJanitorTimer = setInterval(() => {
    void cleanupExpiredSidecarVideoReservations();
  }, QUOTA_JANITOR_INTERVAL_MS);
  quotaJanitorTimer.unref?.();
}
