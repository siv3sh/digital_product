"use client";

import { useEffect, useState } from "react";

type BillingStatus = {
  plan: "free" | "pro";
  enabled: boolean;
};

export function UnlockProButton() {
  const [status, setStatus] = useState<BillingStatus | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    fetch("/api/billing/status")
      .then((res) => (res.ok ? res.json() : null))
      .then((json: BillingStatus | null) => {
        if (!cancelled && json) setStatus(json);
      })
      .catch(() => {
        if (!cancelled) setStatus(null);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  async function startCheckout() {
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/checkout", { method: "POST" });
      const json = await res.json();
      if (!res.ok || !json.url) {
        setError(json.error || "Could not start checkout.");
        setBusy(false);
        return;
      }
      window.location.href = json.url;
    } catch {
      setError("Could not start checkout.");
      setBusy(false);
    }
  }

  if (!status) return null;

  if (status.plan === "pro") {
    return (
      <span className="text-xs uppercase tracking-widest text-gold font-sans">
        Pro
      </span>
    );
  }

  if (!status.enabled) return null;

  return (
    <div className="flex flex-col items-end">
      <button
        type="button"
        onClick={startCheckout}
        disabled={busy}
        className="btn-ghost text-xs"
      >
        {busy ? "Opening checkout…" : "Unlock Pro"}
      </button>
      {error && <p className="error-text text-[11px] max-w-[12rem] text-right">{error}</p>}
    </div>
  );
}
