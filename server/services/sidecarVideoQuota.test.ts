import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({ getDb: vi.fn(), drizzle: vi.fn() }));
vi.mock("../db", () => ({ getDb: mocks.getDb }));
vi.mock("drizzle-orm/postgres-js", () => ({ drizzle: mocks.drizzle }));

import { PgDialect } from "drizzle-orm/pg-core";
import { TRPCError } from "@trpc/server";
import {
  cleanupExpiredSidecarVideoReservations,
  finishSidecarVideoGeneration,
  reserveSidecarVideoGeneration,
} from "./sidecarVideoQuota";

function makeDatabase(
  counts: number[],
  options: {
    now?: () => Date;
    resolveCount?: (condition: unknown, rows: unknown[]) => number;
    onRollback?: () => void;
    beforeCommit?: (transaction: { rolledBack: boolean }) => Promise<void>;
  } = {},
) {
  const whereConditions: unknown[] = [];
  const deleteConditions: unknown[] = [];
  const executedSql: string[] = [];
  const insertedRows: unknown[] = [];
  const insertAttempts: unknown[] = [];
  const rawTransactions: Array<{ rollback: ReturnType<typeof vi.fn>; rolledBack: boolean }> = [];
  const dialect = new PgDialect();
  const tx = {
    execute: vi.fn(async (query: any) => {
      executedSql.push(dialect.sqlToQuery(query).sql);
      return [];
    }),
    delete: vi.fn(() => ({ where: vi.fn(async (condition: unknown) => {
      deleteConditions.push(condition);
      const query = dialect.sqlToQuery(condition as any);
      const statement = query.sql.toLowerCase();
      if (statement.includes('"expires_at" <=')) {
        const now = options.now?.() ?? new Date();
        for (let index = insertedRows.length - 1; index >= 0; index -= 1) {
          const row = insertedRows[index] as any;
          const matchesId = !statement.includes('"id" =')
            || query.params.includes(row.id);
          if (row.status === "running" && matchesId && row.expiresAt instanceof Date && row.expiresAt <= now) {
            insertedRows.splice(index, 1);
          }
        }
      }
      return [];
    }) })),
    update: vi.fn(() => ({ set: vi.fn((values: Record<string, unknown>) => ({
      where: vi.fn(async (condition: unknown) => {
        whereConditions.push(condition);
        const query = dialect.sqlToQuery(condition as any);
        const now = options.now?.() ?? new Date();
        for (const row of insertedRows as any[]) {
          if (query.params.includes(row.id) && row.status === "running"
            && row.expiresAt instanceof Date && row.expiresAt > now) {
            Object.assign(row, values);
          }
        }
        return [];
      }),
    })) })),
    select: vi.fn(() => ({
      from: vi.fn(() => ({
        where: vi.fn(async (condition: unknown) => {
          whereConditions.push(condition);
          return [{ count: options.resolveCount?.(condition, insertedRows) ?? counts.shift() ?? 0 }];
        }),
      })),
    })),
    insert: vi.fn(() => ({ values: vi.fn(async (row: unknown) => {
      insertedRows.push(row);
      insertAttempts.push(row);
      return [];
    }) })),
  };
  mocks.drizzle.mockImplementation(() => tx);
  const db = {
    $client: {
      begin: vi.fn((callback: (transaction: { rollback: () => Promise<void> }) => Promise<unknown>) => {
        const rowsBeforeTransaction = insertedRows.map((row: any) => ({ ...row }));
        const transaction = {
          rolledBack: false,
          rollback: vi.fn(async () => {
            if (transaction.rolledBack) return;
            transaction.rolledBack = true;
            insertedRows.splice(0, insertedRows.length, ...rowsBeforeTransaction);
            options.onRollback?.();
          }),
        };
        rawTransactions.push(transaction);
        const operation = Promise.resolve().then(() => callback(transaction)).then(async result => {
          await options.beforeCommit?.(transaction);
          if (transaction.rolledBack) throw new Error("Transaction was rolled back before commit.");
          return result;
        }).catch(async error => {
          if (!transaction.rolledBack) await transaction.rollback();
          throw error;
        });
        const lease = operation as Promise<unknown> & { signal: (signal: AbortSignal) => unknown };
        lease.signal = vi.fn(() => lease);
        return lease;
      }),
    },
  };
  return { db, tx, whereConditions, deleteConditions, executedSql, insertedRows, insertAttempts, rawTransactions };
}

describe("durable Sidecar video quota ledger", () => {
  beforeEach(() => {
    mocks.getDb.mockReset();
    mocks.drizzle.mockReset();
  });
  afterEach(() => vi.restoreAllMocks());

  it("serializes quota decisions and reserves a running job for an admitted account", async () => {
    const fake = makeDatabase([2, 0, 0]);
    mocks.getDb.mockResolvedValue(fake.db);
    const now = new Date();
    const deadlineAt = Date.now() + 10_000;

    const id = await reserveSidecarVideoGeneration(17, now, deadlineAt);

    expect(id).toMatch(/^[0-9a-f-]{36}$/);
    expect(fake.db.$client.begin).toHaveBeenCalledOnce();
    expect(fake.executedSql.some(statement => statement.includes("pg_advisory_xact_lock(31877, 902)"))).toBe(true);
    expect(fake.executedSql).toContain("SET LOCAL lock_timeout = '2000ms'");
    expect(fake.executedSql).toContain("SET LOCAL statement_timeout = '5000ms'");
    expect(fake.tx.delete).toHaveBeenCalledTimes(2);
    expect(fake.tx.update).not.toHaveBeenCalled();
    expect(fake.whereConditions).toHaveLength(3);
    const dailyQuery = new PgDialect().sqlToQuery(fake.whereConditions[0] as any);
    expect(dailyQuery.sql).toContain('"user_id" = $1');
    expect(dailyQuery.sql).toContain('"expires_at" >');
    expect(dailyQuery.params).toContain(17);
    const expiredLeaseCleanup = new PgDialect().sqlToQuery(fake.deleteConditions[1] as any);
    expect(expiredLeaseCleanup.sql).toContain('"status" =');
    expect(expiredLeaseCleanup.sql).toContain('"expires_at" <=');
    expect(fake.insertedRows).toHaveLength(1);
    expect(fake.insertedRows[0]).toMatchObject({
      userId: 17,
      status: "running",
      id,
      startedAt: now,
      expiresAt: new Date(deadlineAt),
    });
  });

  it("enforces the rolling 24-hour attempt limit independently for each account", async () => {
    const fake = makeDatabase([5]);
    mocks.getDb.mockResolvedValue(fake.db);

    await expect(reserveSidecarVideoGeneration(22)).rejects.toMatchObject({ code: "TOO_MANY_REQUESTS" });
    const dailyQuery = new PgDialect().sqlToQuery(fake.whereConditions[0] as any);
    expect(dailyQuery.sql).toContain('"user_id" = $1');
    expect(dailyQuery.params).toContain(22);
    expect(fake.insertedRows).toHaveLength(0);
  });

  it("rejects a second active generation for the same account", async () => {
    const fake = makeDatabase([1, 0, 1]);
    mocks.getDb.mockResolvedValue(fake.db);

    await expect(reserveSidecarVideoGeneration(23)).rejects.toMatchObject({ code: "TOO_MANY_REQUESTS" });
    expect(fake.insertedRows).toHaveLength(0);
  });

  it("enforces the global concurrency cap across accounts", async () => {
    const fake = makeDatabase([1, 2, 0]);
    mocks.getDb.mockResolvedValue(fake.db);

    await expect(reserveSidecarVideoGeneration(24)).rejects.toMatchObject({ code: "TOO_MANY_REQUESTS" });
    expect(fake.insertedRows).toHaveLength(0);
  });

  it("fails closed when PostgreSQL or the quota ledger is unavailable", async () => {
    mocks.getDb.mockResolvedValue(null);
    await expect(reserveSidecarVideoGeneration(25)).rejects.toMatchObject({ code: "PRECONDITION_FAILED" });

    mocks.getDb.mockRejectedValueOnce(new Error("database unavailable"));
    await expect(reserveSidecarVideoGeneration(25)).rejects.toMatchObject({ code: "PRECONDITION_FAILED" });
  });

  it("rejects invalid account identifiers before touching the database", async () => {
    await expect(reserveSidecarVideoGeneration(0)).rejects.toBeInstanceOf(TRPCError);
    expect(mocks.getDb).not.toHaveBeenCalled();
  });

  it("rolls back and removes a reservation when a quota query stalls past its deadline", async () => {
    let rejectPendingQuery!: (error: Error) => void;
    const fake = makeDatabase([], {
      onRollback: () => rejectPendingQuery?.(new Error("query cancelled by transaction rollback")),
    });
    fake.tx.execute.mockImplementationOnce(() => new Promise((_resolve, reject) => { rejectPendingQuery = reject; }));
    mocks.getDb.mockResolvedValue(fake.db);

    await expect(reserveSidecarVideoGeneration(26, new Date(), Date.now() + 20))
      .rejects.toMatchObject({ code: "TIMEOUT" });

    expect(fake.rawTransactions[0].rollback).toHaveBeenCalledOnce();
    expect(fake.db.$client.begin).toHaveBeenCalledTimes(2);
    expect(fake.tx.delete).toHaveBeenCalledOnce();
    expect(fake.insertedRows).toHaveLength(0);
    const timeoutCleanup = new PgDialect().sqlToQuery(fake.deleteConditions[0] as any);
    expect(timeoutCleanup.sql).toContain('"id" =');
    expect(timeoutCleanup.sql).toContain('"status" =');
  });

  it("prevents a reservation from committing after timeout and frees quota for the next request", async () => {
    let queryNow = new Date();
    const dialect = new PgDialect();
    let releaseCommit!: () => void;
    let signalCommit!: () => void;
    const commitGate = new Promise<void>(resolve => { releaseCommit = resolve; });
    const commitStarted = new Promise<void>(resolve => { signalCommit = resolve; });
    let holdFirstCommit = true;
    const fake = makeDatabase([], {
      now: () => queryNow,
      onRollback: () => releaseCommit(),
      beforeCommit: async transaction => {
        if (!holdFirstCommit) return;
        holdFirstCommit = false;
        signalCommit();
        await commitGate;
        if (transaction.rolledBack) throw new Error("Timed-out transaction must not commit.");
      },
      resolveCount: (condition, rows) => {
        const statement = dialect.sqlToQuery(condition as any).sql.toLowerCase();
        const hasLeaseFilter = statement.includes('"expires_at" >');
        const ledgerRows = rows as Array<{ userId: number; status: string; startedAt: Date; expiresAt: Date }>;
        if (statement.includes('"started_at" >=')) {
          const dailyBefore = new Date(queryNow.getTime() - 24 * 60 * 60 * 1000);
          return ledgerRows.filter(row => row.userId === 27
            && row.startedAt >= dailyBefore
            && (row.status === "completed" || row.status === "failed"
              || (row.status === "running" && (!hasLeaseFilter || row.expiresAt > queryNow)))).length;
        }
        const userScoped = statement.includes('"user_id" =');
        return ledgerRows.filter(row => row.status === "running"
          && (!userScoped || row.userId === 27)
          && (!hasLeaseFilter || row.expiresAt > queryNow)).length;
      },
    });
    mocks.getDb.mockResolvedValue(fake.db);

    const deadlineAt = Date.now() + 80;
    const startedAt = new Date();
    const reservation = reserveSidecarVideoGeneration(27, startedAt, deadlineAt);
    await commitStarted;
    await expect(reservation).rejects.toMatchObject({ code: "TIMEOUT" });

    expect(fake.rawTransactions[0].rollback).toHaveBeenCalledOnce();
    expect(fake.insertAttempts[0]).toMatchObject({
      userId: 27,
      status: "running",
      expiresAt: new Date(deadlineAt),
    });
    expect(fake.insertedRows).toHaveLength(0);
    const timeoutCleanup = dialect.sqlToQuery(fake.deleteConditions[2] as any);
    expect(timeoutCleanup.sql).toContain('"id" =');

    const lateRowId = (fake.insertAttempts[0] as { id: string }).id;
    const laterNow = new Date(deadlineAt + 1);
    for (let index = 0; index < 4; index += 1) {
      fake.insertedRows.push({
        id: `completed-${index}`,
        userId: 27,
        status: "completed",
        startedAt: new Date(laterNow.getTime() - 1_000),
        expiresAt: new Date(laterNow.getTime() - 1_000),
      });
    }
    queryNow = laterNow;
    await expect(reserveSidecarVideoGeneration(27, laterNow, Date.now() + 5_000)).resolves.toMatch(/^[0-9a-f-]{36}$/);

    const expiredLeaseCleanup = dialect.sqlToQuery(fake.deleteConditions[4] as any);
    expect(expiredLeaseCleanup.sql).toContain('"status" =');
    expect(expiredLeaseCleanup.sql).toContain('"expires_at" <=');
    const dailyQuery = dialect.sqlToQuery(fake.whereConditions[3] as any);
    expect(dailyQuery.sql).toContain('"started_at" >=');
    expect(dailyQuery.sql).toContain('"expires_at" >');
    expect(dailyQuery.sql).toContain('"status" in');
    expect(fake.insertedRows.some((row: any) => row.id === lateRowId)).toBe(false);
    expect(fake.insertedRows.filter((row: any) => row.status === "running")).toHaveLength(1);
  });

  it("cleans expired leases even when no reservation is being created", async () => {
    const now = new Date();
    const expiredId = "expired-lease-1234";
    const activeId = "active-lease-1234";
    const fake = makeDatabase([], { now: () => now });
    fake.insertedRows.push(
      { id: expiredId, status: "running", expiresAt: new Date(now.getTime() - 1) },
      { id: activeId, status: "running", expiresAt: new Date(now.getTime() + 60_000) },
    );
    mocks.getDb.mockResolvedValue(fake.db);

    await cleanupExpiredSidecarVideoReservations(now);

    expect(fake.db.$client.begin).toHaveBeenCalledOnce();
    expect(fake.insertedRows).toEqual([
      { id: activeId, status: "running", expiresAt: new Date(now.getTime() + 60_000) },
    ]);
    const cleanup = new PgDialect().sqlToQuery(fake.deleteConditions[0] as any);
    expect(cleanup.sql).toContain('"status" =');
    expect(cleanup.sql).toContain('"expires_at" <=');
  });

  it("marks a completed or failed reservation terminal", async () => {
    const fake = makeDatabase([]);
    mocks.getDb.mockResolvedValue(fake.db);

    await finishSidecarVideoGeneration("12345678-1234-1234-1234-123456789abc", "completed");
    expect(fake.db.$client.begin).toHaveBeenCalledOnce();
    expect(fake.executedSql).toHaveLength(1);
    expect(fake.executedSql[0]).toMatch(/^SET LOCAL statement_timeout = '\d+ms'$/);
    expect(fake.tx.update).toHaveBeenCalledOnce();
    expect(fake.tx.update.mock.results[0].value.set).toHaveBeenCalledWith(expect.objectContaining({ status: "completed", finishedAt: expect.any(Date) }));
    expect(new PgDialect().sqlToQuery(fake.whereConditions[0] as any).sql).toContain('"expires_at" >');
  });

  it("deletes an expired reservation during finalization instead of leaving it in the ledger", async () => {
    const now = new Date();
    const jobId = "12345678-1234-1234-1234-123456789abc";
    const fake = makeDatabase([], { now: () => now });
    fake.insertedRows.push({ id: jobId, status: "running", expiresAt: new Date(now.getTime() - 1) });
    mocks.getDb.mockResolvedValue(fake.db);

    await finishSidecarVideoGeneration(jobId, "failed", now);

    expect(fake.insertedRows).toHaveLength(0);
    const expiredDelete = new PgDialect().sqlToQuery(fake.deleteConditions[0] as any);
    expect(expiredDelete.sql).toContain('"id" =');
    expect(expiredDelete.sql).toContain('"expires_at" <=');
    expect(new PgDialect().sqlToQuery(fake.whereConditions[0] as any).sql).toContain('"expires_at" >');
  });

  it("rolls back a finalization transaction that stalls beyond its cleanup deadline", async () => {
    vi.useFakeTimers();
    try {
      let rejectPendingQuery!: (error: Error) => void;
      let signalQueryStarted!: () => void;
      const queryStarted = new Promise<void>(resolve => { signalQueryStarted = resolve; });
      const fake = makeDatabase([], {
        onRollback: () => rejectPendingQuery?.(new Error("finalization query cancelled by rollback")),
      });
      fake.tx.update.mockImplementationOnce((() => ({
        set: vi.fn(() => ({
          where: vi.fn(() => new Promise((_resolve, reject) => {
            rejectPendingQuery = reject;
            signalQueryStarted();
          })),
        })),
      })) as any);
      mocks.getDb.mockResolvedValue(fake.db);
      vi.spyOn(console, "error").mockImplementation(() => undefined);

      const finalization = finishSidecarVideoGeneration("12345678-1234-1234-1234-123456789abc", "failed");
      await queryStarted;
      await vi.advanceTimersByTimeAsync(2_000);
      await finalization;

      expect(fake.db.$client.begin).toHaveBeenCalledOnce();
      expect(fake.rawTransactions[0].rollback).toHaveBeenCalledOnce();
      expect(fake.rawTransactions[0].rolledBack).toBe(true);
    } finally {
      vi.useRealTimers();
    }
  });

  it("finalizes a reservation after the request deadline with its own bounded cleanup window", async () => {
    const fake = makeDatabase([]);
    mocks.getDb.mockResolvedValue(fake.db);
    const requestDeadlineAt = Date.now() - 1;
    expect(Date.now()).toBeGreaterThan(requestDeadlineAt);

    await finishSidecarVideoGeneration("12345678-1234-1234-1234-123456789abc", "failed");

    expect(fake.db.$client.begin).toHaveBeenCalledOnce();
    const timeoutMs = Number(fake.executedSql[0].match(/'([0-9]+)ms'/)?.[1]);
    expect(timeoutMs).toBeGreaterThan(0);
    expect(timeoutMs).toBeLessThanOrEqual(2_000);
    expect(fake.tx.update.mock.results[0].value.set.mock.results[0].value.where).toHaveBeenCalledOnce();
  });
});
