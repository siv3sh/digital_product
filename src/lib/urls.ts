const PUBLIC_EXACT = new Set([
  "/login",
  "/signup",
  "/forgot-password",
  "/reset-password",
  "/demo",
  "/share",
]);

export function isPublicPath(pathname: string): boolean {
  if (PUBLIC_EXACT.has(pathname)) return true;
  if (pathname.startsWith("/share/")) return true;
  if (pathname.startsWith("/api/auth/") || pathname === "/api/auth") return true;
  if (pathname.startsWith("/api/share/")) return true;
  if (pathname.startsWith("/api/webhooks/stripe")) return true;
  return false;
}

export function safeCallbackUrl(raw: string | null | undefined): string {
  if (!raw) return "/";
  if (!raw.startsWith("/")) return "/";
  if (raw.startsWith("//") || raw.startsWith("/\\")) return "/";
  if (raw.includes("://") || raw.includes("\\")) return "/";
  return raw;
}
