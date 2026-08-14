"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { safeCallbackUrl } from "@/lib/urls";

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = safeCallbackUrl(searchParams.get("callbackUrl"));

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    const result = await signIn("credentials", {
      email,
      password,
      redirect: false,
    });

    if (result?.status === 429) {
      setError("Too many attempts, please try again later.");
      setLoading(false);
      return;
    }

    if (result?.error) {
      setError("Email or password is incorrect. Check both and try again.");
      setLoading(false);
      return;
    }

    router.push(callbackUrl);
    router.refresh();
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {error && <p className="error-text">{error}</p>}

      <div>
        <label htmlFor="email" className="label-text">Email</label>
        <input
          id="email"
          type="email"
          required
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="input-field"
        />
      </div>

      <div>
        <label htmlFor="password" className="label-text">Password</label>
        <input
          id="password"
          type="password"
          required
          maxLength={72}
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="input-field"
        />
      </div>

      <button type="submit" disabled={loading} className="btn-primary w-full">
        {loading ? "Signing in…" : "Sign in"}
      </button>

      <p className="text-sm text-ink/50 text-center font-sans">
        <Link href="/demo" className="text-gold hover:underline">
          Try it without signing up
        </Link>
      </p>

      <p className="text-sm text-ink/50 text-center font-sans">
        <Link href="/forgot-password" className="text-gold hover:underline">
          Forgot password?
        </Link>
      </p>

      <p className="text-sm text-ink/50 text-center font-sans">
        No account?{" "}
        <Link href="/signup" className="text-gold hover:underline">
          Create one
        </Link>
      </p>
    </form>
  );
}
