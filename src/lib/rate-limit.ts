import { Ratelimit, type Duration } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";

export type RateLimitName =
  | "signup"
  | "login"
  | "forgot-password"
  | "reset-password";

export const RATE_LIMITS: Record<RateLimitName, { limit: number; window: Duration }> = {
  signup: { limit: 5, window: "15 m" },
  login: { limit: 5, window: "15 m" },
  "forgot-password": { limit: 3, window: "1 h" },
  "reset-password": { limit: 5, window: "15 m" },
};

const PATH_TO_LIMITER: Record<string, RateLimitName> = {
  "/api/auth/signup": "signup",
  "/api/auth/callback/credentials": "login",
  "/api/auth/forgot-password": "forgot-password",
  "/api/auth/reset-password": "reset-password",
};

export const RATE_LIMITED_MESSAGE = "Too many attempts, please try again later";

export function limiterNameForPath(pathname: string): RateLimitName | null {
  return PATH_TO_LIMITER[pathname] ?? null;
}

export function retryAfterSec(resetMs: number, now = Date.now()): number {
  return Math.max(1, Math.ceil((resetMs - now) / 1000));
}

export function clientIp(request: { ip?: string | null; headers: Headers }): string {
  const vercel = request.headers.get("x-vercel-forwarded-for");
  if (vercel) return vercel.split(",")[0]!.trim();
  if (request.ip) return request.ip;
  return request.headers.get("x-real-ip") ?? "unknown";
}

export type RateLimitCheck = {
  ok: boolean;
  retryAfterSec: number;
  pending?: Promise<unknown>;
};

export const MISSING_UPSTASH_PRODUCTION_WARNING =
  "[CRITICAL] Rate limiting is DISABLED in production: Upstash env vars are not set. Signup/login/reset endpoints have no abuse protection.";

function redisConfigured(): boolean {
  return Boolean(
    process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN
  );
}

export function warnIfProductionMissingUpstash(): void {
  if (process.env.NODE_ENV !== "production") return;
  if (redisConfigured()) return;
  console.error(MISSING_UPSTASH_PRODUCTION_WARNING);
}

warnIfProductionMissingUpstash();

let redis: Redis | null = null;
const limiters = new Map<string, Ratelimit>();

function getRedis(): Redis | null {
  if (!redisConfigured()) return null;
  if (!redis) {
    redis = new Redis({
      url: process.env.UPSTASH_REDIS_REST_URL!,
      token: process.env.UPSTASH_REDIS_REST_TOKEN!,
    });
  }
  return redis;
}

function getLimiter(name: RateLimitName, override?: { limit: number; window: Duration }): Ratelimit | null {
  const client = getRedis();
  if (!client) return null;

  const spec = override ?? RATE_LIMITS[name];
  const cacheKey = `${name}:${spec.limit}:${spec.window}`;
  const existing = limiters.get(cacheKey);
  if (existing) return existing;

  const limiter = new Ratelimit({
    redis: client,
    limiter: Ratelimit.slidingWindow(spec.limit, spec.window),
    prefix: `the-ledger:${name}`,
    ephemeralCache: false,
  });
  limiters.set(cacheKey, limiter);
  return limiter;
}

export function evaluateLimitResult(
  result: { success: boolean; reset: number; pending?: Promise<unknown> },
  now = Date.now()
): RateLimitCheck {
  if (result.success) {
    return { ok: true, retryAfterSec: 0, pending: result.pending };
  }
  return {
    ok: false,
    retryAfterSec: retryAfterSec(result.reset, now),
    pending: result.pending,
  };
}

export async function rateLimit(
  identifier: string,
  name: RateLimitName,
  override?: { limit: number; window: Duration }
): Promise<RateLimitCheck> {
  const limiter = getLimiter(name, override);
  if (!limiter) {
    return { ok: true, retryAfterSec: 0 };
  }

  const result = await limiter.limit(identifier);
  return evaluateLimitResult(result);
}
