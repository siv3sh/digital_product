import type { PersistResult } from "@/types";

export async function fetchApi(
  url: string,
  method: string,
  body?: unknown
): Promise<PersistResult> {
  const res = await fetch(url, {
    method,
    headers: body ? { "Content-Type": "application/json" } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });
  if (res.ok) return { ok: true };
  const data = await res.json().catch(() => ({}));
  return { ok: false, error: data.error ?? "Request failed." };
}
