/**
 * Простое ограничение частоты заявок с одного IP.
 *
 * ВАЖНО: на Vercel каждая серверная функция может работать в своём экземпляре,
 * поэтому это ОРИЕНТИРОВОЧНАЯ защита от массовых запросов с одного адреса,
 * а не гарантированный лимит. Для строгой защиты используйте правила Vercel Firewall
 * (Rate Limiting) — см. README.md.
 */

type Bucket = number[];

const buckets = new Map<string, Bucket>();

export type RateLimitOptions = {
  limit?: number;
  windowMs?: number;
  now?: number;
};

export function checkRateLimit(key: string, options: RateLimitOptions = {}): { allowed: boolean; remaining: number } {
  const limit = options.limit ?? 5;
  const windowMs = options.windowMs ?? 15 * 60 * 1000;
  const now = options.now ?? Date.now();

  // Очистка памяти: удаляем устаревшие записи, если их стало много.
  if (buckets.size > 5000) {
    for (const [bucketKey, hits] of buckets) {
      const fresh = hits.filter((t) => now - t < windowMs);
      if (fresh.length === 0) buckets.delete(bucketKey);
      else buckets.set(bucketKey, fresh);
    }
  }

  const hits = (buckets.get(key) ?? []).filter((t) => now - t < windowMs);
  if (hits.length >= limit) {
    buckets.set(key, hits);
    return { allowed: false, remaining: 0 };
  }
  hits.push(now);
  buckets.set(key, hits);
  return { allowed: true, remaining: limit - hits.length };
}

/** Сбрасывает счётчики (нужно только для тестов). */
export function resetRateLimitForTests(): void {
  buckets.clear();
}
