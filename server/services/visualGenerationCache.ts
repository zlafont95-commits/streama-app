import { createHash } from "node:crypto";

export type CacheEntry<T> = { value: T; expiresAt: number; lastAccessAt: number };

export class TtlLruCache<T> {
  private readonly entries = new Map<string, CacheEntry<T>>();

  constructor(private readonly maxEntries: number, private readonly ttlMs: number) {}

  get(key: string, now = Date.now()): T | undefined {
    const entry = this.entries.get(key);
    if (!entry) return undefined;
    if (entry.expiresAt <= now) {
      this.entries.delete(key);
      return undefined;
    }
    entry.lastAccessAt = now;
    this.entries.delete(key);
    this.entries.set(key, entry);
    return entry.value;
  }

  set(key: string, value: T, now = Date.now()) {
    this.entries.delete(key);
    this.entries.set(key, { value, expiresAt: now + this.ttlMs, lastAccessAt: now });
    while (this.entries.size > this.maxEntries) {
      const oldestKey = this.entries.keys().next().value as string | undefined;
      if (!oldestKey) break;
      this.entries.delete(oldestKey);
    }
  }

  clear() {
    this.entries.clear();
  }

  get size() {
    return this.entries.size;
  }
}

export function visualCacheKey(parts: Record<string, unknown>) {
  const normalized = Object.fromEntries(
    Object.entries(parts).sort(([left], [right]) => left.localeCompare(right)).map(([key, value]) => [
      key,
      Array.isArray(value) ? value.map((item) => String(item).trim().toLowerCase()).sort() : typeof value === "string" ? value.trim().toLowerCase() : value,
    ]),
  );
  return createHash("sha256").update(JSON.stringify(normalized)).digest("hex");
}

export async function mapWithConcurrency<T, R>(items: T[], limit: number, worker: (item: T, index: number) => Promise<R>): Promise<R[]> {
  if (items.length === 0) return [];
  const results = new Array<R>(items.length);
  let nextIndex = 0;
  const workerCount = Math.min(Math.max(1, limit), items.length);

  await Promise.all(Array.from({ length: workerCount }, async () => {
    while (true) {
      const index = nextIndex++;
      if (index >= items.length) return;
      results[index] = await worker(items[index], index);
    }
  }));

  return results;
}

export async function getOrCreateCached<T>(
  cache: TtlLruCache<T>,
  inFlight: Map<string, Promise<T | undefined>>,
  key: string,
  factory: () => Promise<T | undefined>,
): Promise<T | undefined> {
  const cached = cache.get(key);
  if (cached !== undefined) return cached;
  const pending = inFlight.get(key);
  if (pending) return pending;

  const request = factory()
    .then((value) => {
      if (value !== undefined) cache.set(key, value);
      return value;
    })
    .finally(() => inFlight.delete(key));
  inFlight.set(key, request);
  return request;
}
