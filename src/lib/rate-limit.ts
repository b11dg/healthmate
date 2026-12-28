type Bucket = {
    count: number;
    resetAt: number;
};

const buckets = new Map<string, Bucket>();
let lastCleanup = 0;

export function checkRateLimit(
    key: string,
    limit: number,
    windowMs: number,
): { allowed: boolean; retryAfterMs: number } {
    const now = Date.now();
    if (now - lastCleanup > windowMs) {
        for (const [bucketKey, bucket] of buckets) {
            if (bucket.resetAt <= now) buckets.delete(bucketKey);
        }
        lastCleanup = now;
    }

    const existing = buckets.get(key);
    if (!existing || existing.resetAt <= now) {
        buckets.set(key, { count: 1, resetAt: now + windowMs });
        return { allowed: true, retryAfterMs: 0 };
    }

    if (existing.count >= limit) {
        return {
            allowed: false,
            retryAfterMs: Math.max(0, existing.resetAt - now),
        };
    }

    existing.count++;
    return { allowed: true, retryAfterMs: 0 };
}

export function resetRateLimitsForTests() {
    buckets.clear();
    lastCleanup = 0;
}

export function getClientIp(headers: {
    get(name: string): string | null;
}): string {
    const realIp = headers.get("x-real-ip")?.trim();
    if (realIp) return realIp;

    const forwarded = headers.get("x-forwarded-for");
    if (forwarded) {
        const hops = forwarded
            .split(",")
            .map((hop) => hop.trim())
            .filter(Boolean);
        const rightmost = hops[hops.length - 1];
        if (rightmost) return rightmost;
    }

    return "unknown";
}
