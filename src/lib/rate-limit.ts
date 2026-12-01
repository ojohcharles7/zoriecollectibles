type Entry = { count: number; reset: number };

const buckets = new Map<string, Entry>();

export function rateLimit(key: string, limit = 10, windowMs = 60_000) {
  const now = Date.now();
  const existing = buckets.get(key);
  if (!existing || existing.reset < now) {
    buckets.set(key, { count: 1, reset: now + windowMs });
    return { ok: true, remaining: limit - 1 };
  }
  existing.count += 1;
  if (existing.count > limit) return { ok: false, remaining: 0 };
  return { ok: true, remaining: limit - existing.count };
}

export function clientIp(req: Request) {
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim();
  return req.headers.get("x-real-ip") || "unknown";
}

export function sameOrigin(req: Request) {
  const origin = req.headers.get("origin");
  if (!origin) return true;
  try {
    const originUrl = new URL(origin);
    const hosts = [req.headers.get("x-forwarded-host"), req.headers.get("host")]
      .filter(Boolean)
      .flatMap((value) => (value as string).split(","))
      .map((value) => value.trim())
      .filter(Boolean);
    // Some tunnels and reverse proxies rewrite `host`; accept any forwarded host
    // that matches so phone testing over such URLs still signs in.
    return hosts.some((host) => host === originUrl.host);
  } catch {
    return false;
  }
}
