/**
 * Distributed Redis Cache with In-Memory Fallback & Circuit Breaker
 * ---------------------------------------------------------------------------
 * Uses `ioredis` when REDIS_URL is configured, protected by a 3-state
 * CircuitBreaker and strict 1.5s operation timeouts. When Redis is not
 * configured or temporarily degraded, falls back transparently to a bounded
 * in-memory TTL cache so stateless single-node/CI runs remain fast & resilient.
 */

import Redis from "ioredis";
import { serverEnv } from "./config/server-env";
import { logger } from "./observability/logger";
import { recordCacheAccess } from "./observability/metrics";
import { withSpan } from "./observability/telemetry";
import { getCircuitBreaker } from "./resilience/circuit-breaker";
import { withTimeout } from "./resilience/timeout";

interface MemoryEntry {
  value: string;
  expiresAt: number | null;
}

const MAX_MEMORY_ENTRIES = 5000;

const globalCache = globalThis as unknown as {
  __nyayRedisClient?: Redis | null;
  __nyayMemoryCache?: Map<string, MemoryEntry>;
  __nyayInflightLoads?: Map<string, Promise<unknown>>;
};

const memoryStore =
  globalCache.__nyayMemoryCache ??
  (globalCache.__nyayMemoryCache = new Map<string, MemoryEntry>());

const inflightLoads =
  globalCache.__nyayInflightLoads ??
  (globalCache.__nyayInflightLoads = new Map<string, Promise<unknown>>());

const redisBreaker = getCircuitBreaker("redis", {
  failureThreshold: 3,
  resetTimeoutMs: 15_000,
  callTimeoutMs: 1500,
});

function getRedisClient(): Redis | null {
  const url = serverEnv.redisUrl;
  if (!url) return null;

  if (!globalCache.__nyayRedisClient) {
    const client = new Redis(url, {
      lazyConnect: true,
      maxRetriesPerRequest: 1,
      connectTimeout: 1500,
      enableOfflineQueue: false,
      retryStrategy: () => null,
    });
    client.on("error", (err) => {
      logger.warn("Redis connection error; circuit/fallback active", {
        error: err.message,
      });
    });
    globalCache.__nyayRedisClient = client;
  }
  return globalCache.__nyayRedisClient;
}

function pruneMemoryEntryIfExpired(key: string): MemoryEntry | null {
  const entry = memoryStore.get(key);
  if (!entry) return null;
  if (entry.expiresAt !== null && entry.expiresAt <= Date.now()) {
    memoryStore.delete(key);
    return null;
  }
  return entry;
}

function memorySet(key: string, value: string, ttlSeconds?: number): void {
  if (memoryStore.size >= MAX_MEMORY_ENTRIES && !memoryStore.has(key)) {
    const oldestKey = memoryStore.keys().next().value;
    if (oldestKey !== undefined) {
      memoryStore.delete(oldestKey);
    }
  }
  memoryStore.set(key, {
    value,
    expiresAt: ttlSeconds ? Date.now() + ttlSeconds * 1000 : null,
  });
}

export function getCacheBackendStatus(): {
  configured: boolean;
  backend: "redis" | "memory";
  circuitState: string;
} {
  const configured = Boolean(serverEnv.redisUrl);
  const state = redisBreaker.getState();
  return {
    configured,
    backend: configured && state !== "OPEN" ? "redis" : "memory",
    circuitState: state,
  };
}

export async function cacheGet<T>(key: string): Promise<T | null> {
  return withSpan("cache.get", { "cache.key": key }, async () => {
    const redis = getRedisClient();
    let raw: string | null = null;

    if (redis) {
      raw = await redisBreaker.execute(
        async () => {
          if (redis.status === "wait") {
            await withTimeout(redis.connect(), 1500, "redis.connect");
          }
          return redis.get(key);
        },
        () => pruneMemoryEntryIfExpired(key)?.value ?? null
      );
    } else {
      raw = pruneMemoryEntryIfExpired(key)?.value ?? null;
    }

    if (raw === null) {
      recordCacheAccess(false);
      return null;
    }

    recordCacheAccess(true);
    try {
      return JSON.parse(raw) as T;
    } catch {
      return null;
    }
  });
}

export async function cacheSet<T>(
  key: string,
  value: T,
  ttlSeconds = 60
): Promise<void> {
  const serialized = JSON.stringify(value);
  return withSpan(
    "cache.set",
    { "cache.key": key, "cache.ttl_s": ttlSeconds },
    async () => {
      // Keep memory store synchronized when Redis is disabled or as L1 fallback
      memorySet(key, serialized, ttlSeconds);

      const redis = getRedisClient();
      if (!redis) return;

      await redisBreaker.execute(
        async () => {
          if (redis.status === "wait") {
            await withTimeout(redis.connect(), 1500, "redis.connect");
          }
          await redis.set(key, serialized, "EX", ttlSeconds);
        },
        () => undefined
      );
    }
  );
}

export async function cacheDel(key: string): Promise<void> {
  memoryStore.delete(key);
  const redis = getRedisClient();
  if (!redis) return;

  await redisBreaker.execute(
    async () => {
      if (redis.status === "wait") {
        await withTimeout(redis.connect(), 1500, "redis.connect");
      }
      await redis.del(key);
    },
    () => undefined
  );
}

export async function cacheDelByPrefix(prefix: string): Promise<void> {
  for (const key of Array.from(memoryStore.keys())) {
    if (key.startsWith(prefix)) {
      memoryStore.delete(key);
    }
  }

  const redis = getRedisClient();
  if (!redis) return;

  await redisBreaker.execute(
    async () => {
      if (redis.status === "wait") {
        await withTimeout(redis.connect(), 1500, "redis.connect");
      }
      let cursor = "0";
      do {
        const [nextCursor, keys] = await redis.scan(
          cursor,
          "MATCH",
          `${prefix}*`,
          "COUNT",
          100
        );
        cursor = nextCursor;
        if (keys.length > 0) {
          await redis.del(...keys);
        }
      } while (cursor !== "0");
    },
    () => undefined
  );
}

/**
 * Atomic compare-and-set (SET NX EX) for distributed locks & idempotency keys.
 */
export async function cacheSetNx(
  key: string,
  value: unknown,
  ttlSeconds: number
): Promise<boolean> {
  const serialized = JSON.stringify(value);
  const redis = getRedisClient();

  if (redis) {
    return redisBreaker.execute(
      async () => {
        if (redis.status === "wait") {
          await withTimeout(redis.connect(), 1500, "redis.connect");
        }
        const res = await redis.set(key, serialized, "EX", ttlSeconds, "NX");
        return res === "OK";
      },
      () => {
        const existing = pruneMemoryEntryIfExpired(key);
        if (existing) return false;
        memorySet(key, serialized, ttlSeconds);
        return true;
      }
    );
  }

  const existing = pruneMemoryEntryIfExpired(key);
  if (existing) return false;
  memorySet(key, serialized, ttlSeconds);
  return true;
}

/**
 * Atomic counter increment with window TTL for distributed rate limiting.
 */
export async function cacheIncrWithWindow(
  key: string,
  windowSeconds: number
): Promise<{ count: number; resetAtMs: number }> {
  const redis = getRedisClient();

  if (redis) {
    return redisBreaker.execute(
      async () => {
        if (redis.status === "wait") {
          await withTimeout(redis.connect(), 1500, "redis.connect");
        }
        const count = await redis.incr(key);
        if (count === 1) {
          await redis.expire(key, windowSeconds);
        }
        const ttl = await redis.pttl(key);
        const resetAtMs = Date.now() + (ttl > 0 ? ttl : windowSeconds * 1000);
        return { count, resetAtMs };
      },
      () => memoryIncrWithWindow(key, windowSeconds)
    );
  }

  return memoryIncrWithWindow(key, windowSeconds);
}

function memoryIncrWithWindow(
  key: string,
  windowSeconds: number
): { count: number; resetAtMs: number } {
  const existing = pruneMemoryEntryIfExpired(key);
  if (!existing) {
    const resetAtMs = Date.now() + windowSeconds * 1000;
    memoryStore.set(key, { value: "1", expiresAt: resetAtMs });
    return { count: 1, resetAtMs };
  }
  const nextCount = Number(existing.value || "0") + 1;
  const resetAtMs = existing.expiresAt ?? Date.now() + windowSeconds * 1000;
  memoryStore.set(key, { value: String(nextCount), expiresAt: resetAtMs });
  return { count: nextCount, resetAtMs };
}

/**
 * Cache-aside helper with singleflight deduplication to prevent cache stampedes.
 */
export async function cacheGetOrLoad<T>(
  key: string,
  ttlSeconds: number,
  loader: () => Promise<T>
): Promise<{ value: T; cached: boolean }> {
  const hit = await cacheGet<T>(key);
  if (hit !== null) {
    return { value: hit, cached: true };
  }

  const inflight = inflightLoads.get(key) as Promise<T> | undefined;
  if (inflight) {
    const value = await inflight;
    return { value, cached: true };
  }

  const promise = (async () => {
    const loaded = await loader();
    await cacheSet(key, loaded, ttlSeconds);
    return loaded;
  })();

  inflightLoads.set(key, promise);
  try {
    const value = await promise;
    return { value, cached: false };
  } finally {
    inflightLoads.delete(key);
  }
}

export function clearMemoryCacheForTests(): void {
  memoryStore.clear();
}
