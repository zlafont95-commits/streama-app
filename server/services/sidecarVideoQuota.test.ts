import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({ getDb: vi.fn() }));
vi.mock("../db", () => ({ getDb: mocks.getDb }));

import { PgDialect } from "drizzle-orm/pg-core";
import { TRPCError } from "@trpc/server";
import {
  finishSidecarVideoGeneration,
  reserveSidecarVideoGeneration,
} from "./sidecarVideoQuota";

function makeDatabase(counts: number[]) {
  const whereConditions: unknown[] = [];
  const executedSql: string[] = [];
  const insertedRows: unknown[] = [];
  const dialect = new PgDialect();
  const tx = {
    execute: vi.fn(async (query: any) => {
      executedSql.push(dialect.sqlToQuery(query).sql);
      return [];
    }),
    delete: vi.fn(() => ({ where: vi.fn().mockResolvedValue([]) })),
    update: vi.fn(() => ({ set: vi.fn(() => ({ where: vi.fn().mockResolvedValue([]) })) })),
    select: vi.fn(() => ({
      from: vi.fn(() => ({
        where: vi.fn(async (condition: unknown) => {
          whereConditions.push(condition);
          return [{ count: counts.shift() ?? 0 }];
        }),
      })),
    })),
    insert: vi.fn(() => ({ values: vi.fn(async (row: unknown) => { insertedRows.push(row); return []; }) })),
  };
  const db = {
    transaction: vi.fn(async (callback: (transaction: typeof tx) => Promise<unknown>) => callback(tx)),
  };
  return { db, tx, whereConditions, executedSql, insertedRows };
}

describe("durable Sidecar video quota ledger", () => {
  beforeEach(() => mocks.getDb.mockReset());
  afterEach(() => vi.restoreAllMocks());

  it("serializes quota decisions and reserves a running job for an admitted account", async () => {
    const fake = makeDatabase([2, 0, 0]);
    mocks.getDb.mockResolvedValue(fake.db);

    const id = await reserveSidecarVideoGeneration(17);

    expect(id).toMatch(/^[0-9a-f-]{36}$/);
    expect(fake.db.transaction).toHaveBeenCalledOnce();
    expect(fake.executedSql.some(statement => statement.includes("pg_advisory_xact_lock(31877, 902)"))).toBe(true);
    expect(fake.executedSql).toContain("SET LOCAL lock_timeout = '2000ms'");
    expect(fake.executedSql).toContain("SET LOCAL statement_timeout = '5000ms'");
    expect(fake.tx.delete).toHaveBeenCalledOnce();
    expect(fake.tx.update).toHaveBeenCalledOnce();
    expect(fake.whereConditions).toHaveLength(3);
    const dailyQuery = new PgDialect().sqlToQuery(fake.whereConditions[0] as any);
    expect(dailyQuery.sql).toContain('"user_id" = $1');
    expect(dailyQuery.params).toContain(17);
    expect(fake.insertedRows).toHaveLength(1);
    expect(fake.insertedRows[0]).toMatchObject({ userId: 17, status: "running", id });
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
});
