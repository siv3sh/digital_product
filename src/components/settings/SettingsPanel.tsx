"use client";

import { useEffect, useState } from "react";
import { signOut, useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { formatCurrency } from "@/lib/format";
import type { NumberFormat } from "@/types";

type Account = {
  email: string;
  name: string;
  plan: "free" | "pro";
  numberFormat: NumberFormat;
};

export function SettingsPanel() {
  const { data: session } = useSession();
  const router = useRouter();
  const [account, setAccount] = useState<Account | null>(null);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState("");
  const [confirmText, setConfirmText] = useState("");
  const [busy, setBusy] = useState<"format" | "export" | "delete" | null>(null);

  useEffect(() => {
    fetch("/api/account")
      .then((res) => (res.ok ? res.json() : Promise.reject()))
      .then((json: Account) => setAccount(json))
      .catch(() => setError("Could not load account settings."));
  }, []);

  async function saveFormat(numberFormat: NumberFormat) {
    if (!account) return;
    setBusy("format");
    setError("");
    setSaved("");
    const res = await fetch("/api/account", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ numberFormat }),
    });
    if (!res.ok) {
      const data = await res.json();
      setError(data.error ?? "Could not update number format.");
      setBusy(null);
      return;
    }
    const json: Account = await res.json();
    setAccount(json);
    setSaved("Number format saved.");
    setBusy(null);
  }

  async function exportData() {
    setBusy("export");
    setError("");
    const res = await fetch("/api/account/export");
    if (!res.ok) {
      setError("Could not export your data.");
      setBusy(null);
      return;
    }
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `the-ledger-export-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setBusy(null);
  }

  async function deleteAccount(e: React.FormEvent) {
    e.preventDefault();
    if (!window.confirm("This permanently deletes your account and every budget. Continue?")) {
      return;
    }
    setBusy("delete");
    setError("");
    const res = await fetch("/api/account", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ confirm: confirmText }),
    });
    if (!res.ok) {
      const data = await res.json();
      setError(data.error ?? "Could not delete account.");
      setBusy(null);
      return;
    }
    await signOut({ redirect: false });
    router.push("/signup");
    router.refresh();
  }

  if (!account) {
    return (
      <p className="text-ink/70 font-sans">
        {error || "Loading settings…"}
      </p>
    );
  }

  const grouping = account.numberFormat;

  return (
    <div className="space-y-10 max-w-lg">
      {error && <p className="error-text">{error}</p>}
      {saved && <p className="text-sm text-sage font-sans">{saved}</p>}

      <section>
        <h2 className="font-display text-lg text-ink mb-1">Signed in as</h2>
        <p className="text-sm text-ink/70 font-sans">
          {account.name} · {account.email}
        </p>
        <p className="text-xs uppercase tracking-widest text-ink/70 font-sans mt-2">
          {account.plan === "pro" ? "Pro" : "Free"} plan
        </p>
      </section>

      <section>
        <h2 className="font-display text-lg text-ink mb-2">Number format</h2>
        <p className="text-sm text-ink/70 font-sans mb-4">
          Amounts are stored as numbers. This only changes how they appear.
        </p>
        <div className="space-y-3">
          <label className="flex items-start gap-3 cursor-pointer">
            <input
              type="radio"
              name="numberFormat"
              checked={grouping === "indian"}
              onChange={() => saveFormat("indian")}
              disabled={busy === "format"}
              className="mt-1"
            />
            <span>
              <span className="block text-sm text-ink font-sans">Indian (lakh / crore)</span>
              <span className="ledger-mono text-sm text-ink/70">
                {formatCurrency(150000, "INR", "indian")}
              </span>
            </span>
          </label>
          <label className="flex items-start gap-3 cursor-pointer">
            <input
              type="radio"
              name="numberFormat"
              checked={grouping === "international"}
              onChange={() => saveFormat("international")}
              disabled={busy === "format"}
              className="mt-1"
            />
            <span>
              <span className="block text-sm text-ink font-sans">International</span>
              <span className="ledger-mono text-sm text-ink/70">
                {formatCurrency(150000, "INR", "international")}
              </span>
            </span>
          </label>
        </div>
      </section>

      <section>
        <h2 className="font-display text-lg text-ink mb-2">Export my data</h2>
        <p className="text-sm text-ink/70 font-sans mb-4">
          Download a JSON file of your budgets, categories, vendors, and payments.
        </p>
        <button
          type="button"
          onClick={exportData}
          disabled={busy === "export"}
          className="btn-secondary text-sm"
        >
          {busy === "export" ? "Preparing…" : "Download JSON"}
        </button>
      </section>

      <section className="border border-rose/40 p-4">
        <h2 className="font-display text-lg text-ink mb-2">Delete my account</h2>
        <p className="text-sm text-ink/70 font-sans mb-4">
          Permanently removes you and every associated budget, category, vendor, and payment.
          Type <span className="ledger-mono text-ink">DELETE</span> or{" "}
          <span className="ledger-mono text-ink">{account.email}</span> to confirm.
        </p>
        <form onSubmit={deleteAccount} className="space-y-3">
          <input
            type="text"
            value={confirmText}
            onChange={(e) => setConfirmText(e.target.value)}
            className="input-field"
            placeholder="DELETE"
            autoComplete="off"
            required
          />
          <button
            type="submit"
            disabled={busy === "delete" || !confirmText.trim()}
            className="btn-primary text-sm bg-rose text-ink hover:bg-rose/80"
          >
            {busy === "delete" ? "Deleting…" : "Delete account"}
          </button>
        </form>
      </section>

      {session?.user && (
        <button
          type="button"
          onClick={() => signOut({ callbackUrl: "/login" })}
          className="btn-ghost text-sm px-0"
        >
          Sign out
        </button>
      )}
    </div>
  );
}
