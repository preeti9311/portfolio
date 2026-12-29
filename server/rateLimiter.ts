interface RateBucket {
  minuteHits: number[];
  hourHits: number[];
}

export interface RateLimitResult {
  allowed: boolean;
  retryAfterSeconds: number;
}

const MINUTE_MS = 60 * 1000;
const HOUR_MS = 60 * 60 * 1000;
const MAX_PER_MINUTE = 15;
const MAX_PER_HOUR = 60;
const MAX_TRACKED_KEYS = 5000;

const buckets = new Map<string, RateBucket>();
let lastPruneAt = Date.now();

function pruneExpired(now: number): void {
  if (now - lastPruneAt < 5 * MINUTE_MS && buckets.size < MAX_TRACKED_KEYS) {
    return;
  }
  lastPruneAt = now;
  for (const [key, bucket] of buckets.entries()) {
    bucket.hourHits = bucket.hourHits.filter((ts) => now - ts < HOUR_MS);
    bucket.minuteHits = bucket.minuteHits.filter((ts) => now - ts < MINUTE_MS);
    if (bucket.hourHits.length === 0) {
      buckets.delete(key);
    }
  }
}

export function checkChatRateLimit(clientKey: string): RateLimitResult {
  const now = Date.now();
  pruneExpired(now);

  let bucket = buckets.get(clientKey);
  if (!bucket) {
    if (buckets.size >= MAX_TRACKED_KEYS) {
      const oldestKey = buckets.keys().next().value;
      if (oldestKey !== undefined) {
        buckets.delete(oldestKey);
      }
    }
    bucket = { minuteHits: [], hourHits: [] };
    buckets.set(clientKey, bucket);
  }

  bucket.minuteHits = bucket.minuteHits.filter((ts) => now - ts < MINUTE_MS);
  bucket.hourHits = bucket.hourHits.filter((ts) => now - ts < HOUR_MS);

  if (bucket.minuteHits.length >= MAX_PER_MINUTE) {
    const oldest = bucket.minuteHits[0] ?? now;
    const retryAfterSeconds = Math.max(1, Math.ceil((MINUTE_MS - (now - oldest)) / 1000));
    return { allowed: false, retryAfterSeconds };
  }

  if (bucket.hourHits.length >= MAX_PER_HOUR) {
    const oldest = bucket.hourHits[0] ?? now;
    const retryAfterSeconds = Math.max(1, Math.ceil((HOUR_MS - (now - oldest)) / 1000));
    return { allowed: false, retryAfterSeconds };
  }

  bucket.minuteHits.push(now);
  bucket.hourHits.push(now);
  return { allowed: true, retryAfterSeconds: 0 };
}
