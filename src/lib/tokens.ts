import { createHash, randomBytes, timingSafeEqual } from "crypto";

export function generateResetToken(): { raw: string; hashed: string } {
  const raw = randomBytes(32).toString("hex");
  return { raw, hashed: hashResetToken(raw) };
}

export function hashResetToken(raw: string): string {
  return createHash("sha256").update(raw).digest("hex");
}

export function tokensMatch(raw: string, hashed: string): boolean {
  const a = Buffer.from(hashResetToken(raw));
  const b = Buffer.from(hashed);
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}
