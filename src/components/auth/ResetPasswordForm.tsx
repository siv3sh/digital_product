"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";

export function ResetPasswordForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get("token") ?? "";

  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    const res = await fetch("/api/auth/reset-password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token, password }),
    });

    const data = await res.json();
    if (!res.ok) {
      setError(data.error ?? "Could not reset password.");
      setLoading(false);
      return;
    }

    router.push("/login");
  };

  if (!token) {
    return (
      <div className="space-y-4 text-center">
        <p className="error-text">This reset link is missing a token.</p>
        <Link href="/forgot-password" className="text-gold hover:underline text-sm font-sans">
          Request a new link
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {error && <p className="error-text">{error}</p>}

      <div>
        <label htmlFor="password" className="label-text">New password</label>
        <input
          id="password"
          type="password"
          required
          minLength={8}
          maxLength={72}
          autoComplete="new-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="input-field"
        />
        <p className="text-xs text-ink/40 mt-1 font-sans">At least 8 characters</p>
      </div>

      <button type="submit" disabled={loading} className="btn-primary w-full">
        {loading ? "Updating…" : "Reset password"}
      </button>

      <p className="text-sm text-ink/50 text-center font-sans">
        <Link href="/login" className="text-gold hover:underline">
          Back to sign in
        </Link>
      </p>
    </form>
  );
}
