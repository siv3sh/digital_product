import { describe, it, mock } from "node:test";
import assert from "node:assert/strict";
import {
  MISSING_UPSTASH_PRODUCTION_WARNING,
  RATE_LIMITS,
  clientIp,
  evaluateLimitResult,
  limiterNameForPath,
  rateLimit,
  retryAfterSec,
  warnIfProductionMissingUpstash,
} from "./rate-limit";

function setNodeEnv(value: string | undefined) {
  const env = process.env as { NODE_ENV?: string };
  if (value === undefined) delete env.NODE_ENV;
  else env.NODE_ENV = value;
}

describe("clientIp", () => {
  it("prefers the platform client IP over x-forwarded-for", () => {
    const headers = new Headers({
      "x-forwarded-for": "1.2.3.4",
      "x-vercel-forwarded-for": "9.9.9.9",
    });
    assert.equal(clientIp({ headers }), "9.9.9.9");
  });
});

describe("limiterNameForPath", () => {
  it("maps auth endpoints to named limiters", () => {
    assert.equal(limiterNameForPath("/api/auth/signup"), "signup");
    assert.equal(limiterNameForPath("/api/auth/callback/credentials"), "login");
    assert.equal(limiterNameForPath("/api/auth/forgot-password"), "forgot-password");
    assert.equal(limiterNameForPath("/api/auth/reset-password"), "reset-password");
  });

  it("ignores unrelated paths", () => {
    assert.equal(limiterNameForPath("/api/budgets"), null);
  });
});

describe("RATE_LIMITS", () => {
  it("uses per-endpoint windows", () => {
    assert.equal(RATE_LIMITS.signup.limit, 5);
    assert.equal(RATE_LIMITS.signup.window, "15 m");
    assert.equal(RATE_LIMITS.login.limit, 5);
    assert.equal(RATE_LIMITS.login.window, "15 m");
    assert.equal(RATE_LIMITS["forgot-password"].limit, 3);
    assert.equal(RATE_LIMITS["forgot-password"].window, "1 h");
    assert.equal(RATE_LIMITS["reset-password"].limit, 5);
    assert.equal(RATE_LIMITS["reset-password"].window, "15 m");
  });
});

describe("retryAfterSec", () => {
  it("returns seconds until reset, at least 1", () => {
    assert.equal(retryAfterSec(10_000, 0), 10);
    assert.equal(retryAfterSec(500, 0), 1);
  });
});

describe("evaluateLimitResult", () => {
  it("allows requests under the limit", () => {
    const result = evaluateLimitResult({ success: true, reset: 60_000 }, 0);
    assert.equal(result.ok, true);
    assert.equal(result.retryAfterSec, 0);
  });

  it("blocks past the limit and reports retry-after", () => {
    const result = evaluateLimitResult({ success: false, reset: 15_000 }, 0);
    assert.equal(result.ok, false);
    assert.equal(result.retryAfterSec, 15);
  });

  it("resets after the window elapses", () => {
    const blocked = evaluateLimitResult({ success: false, reset: 10_000 }, 5_000);
    const afterWindow = evaluateLimitResult({ success: true, reset: 20_000 }, 10_001);
    assert.equal(blocked.ok, false);
    assert.equal(blocked.retryAfterSec, 5);
    assert.equal(afterWindow.ok, true);
  });
});

describe("warnIfProductionMissingUpstash", () => {
  it("logs a critical warning in production when Upstash vars are missing, and still allows requests", async () => {
    const previous = {
      NODE_ENV: process.env.NODE_ENV,
      UPSTASH_REDIS_REST_URL: process.env.UPSTASH_REDIS_REST_URL,
      UPSTASH_REDIS_REST_TOKEN: process.env.UPSTASH_REDIS_REST_TOKEN,
    };
    const error = mock.method(console, "error", () => {});

    try {
      setNodeEnv("production");
      delete process.env.UPSTASH_REDIS_REST_URL;
      delete process.env.UPSTASH_REDIS_REST_TOKEN;

      warnIfProductionMissingUpstash();

      assert.equal(error.mock.callCount(), 1);
      assert.equal(error.mock.calls[0]!.arguments[0], MISSING_UPSTASH_PRODUCTION_WARNING);

      const result = await rateLimit("1.1.1.1", "login");
      assert.equal(result.ok, true);
      assert.equal(result.retryAfterSec, 0);
    } finally {
      error.mock.restore();
      setNodeEnv(previous.NODE_ENV);
      if (previous.UPSTASH_REDIS_REST_URL === undefined) {
        delete process.env.UPSTASH_REDIS_REST_URL;
      } else {
        process.env.UPSTASH_REDIS_REST_URL = previous.UPSTASH_REDIS_REST_URL;
      }
      if (previous.UPSTASH_REDIS_REST_TOKEN === undefined) {
        delete process.env.UPSTASH_REDIS_REST_TOKEN;
      } else {
        process.env.UPSTASH_REDIS_REST_TOKEN = previous.UPSTASH_REDIS_REST_TOKEN;
      }
    }
  });

  it("does not log in non-production environments", () => {
    const previous = process.env.NODE_ENV;
    const error = mock.method(console, "error", () => {});
    try {
      setNodeEnv("test");
      warnIfProductionMissingUpstash();
      assert.equal(error.mock.callCount(), 0);
    } finally {
      error.mock.restore();
      setNodeEnv(previous);
    }
  });
});
