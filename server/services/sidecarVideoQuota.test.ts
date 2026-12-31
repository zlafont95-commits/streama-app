import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({ getDb: vi.fn() }));
vi.mock("../db", () => ({ getDb: mocks.getDb }));

import { PgDialect } from "drizzle-orm/pg-core";
import { TRPCError } from "@trpc/server";
import {
  finishSidecarVideoGeneration,
  reserveSidecarVideoGeneration,
} from "./sidecarVideoQuota";

function makeDatabase(
  counts: number[],
  options: {
    now?: () => Date;
    resolveCount?: (condition: unknown, rows: unknown[]) => number;
  } = {},
) {
  const whereConditions: unknown[] = [];
  const deleteConditions: unknown[] = [];
  const executedSql: string[] = [];
  const insertedRows: unknown[] = [];
  const dialect = new PgDialect();
  const tx = {
    execute: vi.fn(async (query: any) => {
      executedSql.push(dialect.sqlToQuery(query).sql);
      return [];
    }),
    delete: vi.fn(() => ({ where: vi.fn(async (condition: unknown) => {
      deleteConditions.push(condition);
      const statement = dialect.sqlToQuery(condition as any).sql.toLowerCase();
      if (statement.includes('"expires_at" <=')) {
        const now = options.now?.() ?? new Date();
        for (let index = insertedRows.length - 1; index >= 0; index -= 1) {
          const row = insertedRows[index] as any;
          if (row.status === "running" && row.expiresAt instanceof Date && row.expiresAt <= now) {
            insertedRows.splice(index, 1);
          }
        }
      }
      return [];
    }) })),
    update: vi.fn(() => ({ set: vi.fn(() => ({ where: vi.fn().mockResolvedValue([]) })) })),
    select: vi.fn(() => ({
      from: vi.fn(() => ({
        where: vi.fn(async (condition: unknown) => {
          whereConditions.push(condition);
          return [{ count: options.resolveCount?.(condition, insertedRows) ?? counts.shift() ?? 0 }];
        }),
      })),
    })),
    insert: vi.fn(() => ({ values: vi.fn(async (row: unknown) => { insertedRows.push(row); return []; }) })),
  };
  const db = {
    transaction: vi.fn(async (callback: (transaction: typeof tx) => Promise<unknown>) => callback(tx)),
  };
  return { db, tx, whereConditions, deleteConditions, executedSql, insertedRows };
}

describe("durable Sidecar video quota ledger", () => {
  beforeEach(() => mocks.getDb.mockReset());
  afterEach(() => vi.restoreAllMocks());

  it("serializes quota decisions and reserves a running job for an admitted account", async () => {
    const fake = makeDatabase([2, 0, 0]);
    mocks.getDb.mockResolvedValue(fake.db);
    const now = new Date();
    const deadlineAt = Date.now() + 10_000;

    const id = await reserveSidecarVideoGeneration(17, now, deadlineAt);

    expect(id).toMatch(/^[0-9a-f-]{36}$/);
    expect(fake.db.transaction).toHaveBeenCalledOnce();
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

  it("bounds a stalled quota transaction by the supplied end-to-end deadline", async () => {
    mocks.getDb.mockResolvedValue({ transaction: vi.fn(() => new Promise(() => undefined)) });
    await expect(reserveSidecarVideoGeneration(26, new Date(), Date.now() + 20))
      .rejects.toMatchObject({ code: "TIMEOUT" });
  });

  it("leases a late-committing reservation through the deadline and excludes it from quota afterward", async () => {
    let queryNow = new Date();
    const dialect = new PgDialect();
    const fake = makeDatabase([], {
      now: () => queryNow,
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
    let releaseCommit!: () => void;
    let signalCommit!: () => void;
    const commitGate = new Promise<void>(resolve => { releaseCommit = resolve; });
    const committed = new Promise<void>(resolve => { signalCommit = resolve; });
    fake.db.transaction.mockImplementationOnce(async callback => {
      const result = await callback(fake.tx);
      await commitGate;
      signalCommit();
      return result;
    });
    mocks.getDb.mockResolvedValue(fake.db);

    const deadlineAt = Date.now() + 30;
    const startedAt = new Date();
    await expect(reserveSidecarVideoGeneration(27, startedAt, deadlineAt))
      .rejects.toMatchObject({ code: "TIMEOUT" });

    releaseCommit();
    await committed;
    expect(fake.insertedRows[0]).toMatchObject({
      userId: 27,
      status: "running",
      expiresAt: new Date(deadlineAt),
    });

    const lateRowId = (fake.insertedRows[0] as { id: string }).id;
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

    const lateReservationCleanup = dialect.sqlToQuery(fake.deleteConditions[3] as any);
    expect(lateReservationCleanup.sql).toContain('"status" =');
    expect(lateReservationCleanup.sql).toContain('"expires_at" <=');
    const dailyQuery = dialect.sqlToQuery(fake.whereConditions[3] as any);
    expect(dailyQuery.sql).toContain('"started_at" >=');
    expect(dailyQuery.sql).toContain('"expires_at" >');
    expect(dailyQuery.sql).toContain('"status" in');
    expect(fake.insertedRows.some((row: any) => row.id === lateRowId)).toBe(false);
    expect(fake.insertedRows.filter((row: any) => row.status === "running")).toHaveLength(1);
  });

  it("marks a completed or failed reservation terminal", async () => {
    const fake = makeDatabase([]);
    mocks.getDb.mockResolvedValue(fake.db);

    await finishSidecarVideoGeneration("12345678-1234-1234-1234-123456789abc", "completed");
    expect(fake.db.transaction).toHaveBeenCalledOnce();
    expect(fake.executedSql).toHaveLength(1);
    expect(fake.executedSql[0]).toMatch(/^SET LOCAL statement_timeout = '\d+ms'$/);
    expect(fake.tx.update).toHaveBeenCalledOnce();
    expect(fake.tx.update.mock.results[0].value.set).toHaveBeenCalledWith(expect.objectContaining({ status: "completed", finishedAt: expect.any(Date) }));
  });

  it("finalizes a reservation after the request deadline with its own bounded cleanup window", async () => {
    const fake = makeDatabase([]);
    mocks.getDb.mockResolvedValue(fake.db);
    const requestDeadlineAt = Date.now() - 1;
    expect(Date.now()).toBeGreaterThan(requestDeadlineAt);

    await finishSidecarVideoGeneration("12345678-1234-1234-1234-123456789abc", "failed");

    expect(fake.db.transaction).toHaveBeenCalledOnce();
    const timeoutMs = Number(fake.executedSql[0].match(/'([0-9]+)ms'/)?.[1]);
    expect(timeoutMs).toBeGreaterThan(0);
    expect(timeoutMs).toBeLessThanOrEqual(2_000);
    expect(fake.tx.update.mock.results[0].value.set.mock.results[0].value.where).toHaveBeenCalledOnce();
  });
});
