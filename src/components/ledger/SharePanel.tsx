"use client";

import { useState } from "react";

interface SharePanelProps {
  budgetId: string;
  shareToken: string;
}

export function SharePanel({ budgetId, shareToken }: SharePanelProps) {
  const [copied, setCopied] = useState(false);
  const [token, setToken] = useState(shareToken);
  const [loading, setLoading] = useState(false);
  const shareUrl =
    typeof window !== "undefined"
      ? `${window.location.origin}/share/${token}`
      : `/share/${token}`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // fallback: select text
    }
  };

  const handleRegenerate = async () => {
    if (loading) return;
    if (!window.confirm("The current partner link will stop working. Continue?")) {
      return;
    }
    setLoading(true);
    const res = await fetch(`/api/budgets/${budgetId}/share`, { method: "POST" });
    if (res.ok) {
      const data = await res.json();
      setToken(data.shareToken);
    }
    setLoading(false);
  };

  return (
    <div className="flex items-center gap-2">
      <button type="button" onClick={handleCopy} className="btn-secondary text-xs py-2 px-3">
        {copied ? "Copied" : "Copy partner link"}
      </button>
      <button
        type="button"
        onClick={handleRegenerate}
        disabled={loading}
        className="btn-ghost text-xs"
        title="Generate a new link (old link will stop working)"
      >
        {loading ? "Updating…" : "Regenerate"}
      </button>
    </div>
  );
}
