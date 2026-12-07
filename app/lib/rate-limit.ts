// Fixed-window rate limit held in module memory.
//
// On Vercel each serverless instance has its own memory, so this stops a single client
// hammering one instance; it is not a global quota. For that, swap the Map for Upstash
// Redis or a similar shared store.
type Bucket = { count: number; resetAt: number };

const buckets = new Map<string, Bucket>();
const MAX_BUCKETS = 5000;

export type RateLimitResult = {
    ok: boolean;
    retryAfter: number;
};

export function rateLimit(
    key: string,
    limit: number,
    windowMs: number
): RateLimitResult {
    const now = Date.now();
    const bucket = buckets.get(key);

    if (!bucket || bucket.resetAt <= now) {
        if (buckets.size >= MAX_BUCKETS) {
            for (const [k, b] of buckets) {
                if (b.resetAt <= now) buckets.delete(k);
            }
            // Still full of live buckets: drop the oldest insertion.
            if (buckets.size >= MAX_BUCKETS) {
                const oldest = buckets.keys().next().value;
                if (oldest !== undefined) buckets.delete(oldest);
            }
        }
        buckets.set(key, { count: 1, resetAt: now + windowMs });
        return { ok: true, retryAfter: 0 };
    }

    if (bucket.count >= limit) {
        return {
            ok: false,
            retryAfter: Math.max(1, Math.ceil((bucket.resetAt - now) / 1000)),
        };
    }

    bucket.count += 1;
    return { ok: true, retryAfter: 0 };
}

// Vercel sets x-forwarded-for; fall back to x-real-ip for other hosts.
export function clientKey(request: Request): string {
    const forwarded = request.headers.get('x-forwarded-for');
    const ip =
        forwarded?.split(',')[0]?.trim() ||
        request.headers.get('x-real-ip')?.trim() ||
        'unknown';
    return ip;
}
