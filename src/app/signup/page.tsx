import Link from "next/link";
import { SignupForm } from "@/components/auth/SignupForm";

export default function SignupPage() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 py-12">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <Link href="/" className="inline-block">
            <h1 className="ledger-heading text-3xl text-ink">The Ledger</h1>
          </Link>
          <p className="text-sm text-ink/70 font-sans mt-2">
            Begin keeping your wedding accounts.
          </p>
        </div>
        <SignupForm />
      </div>
    </div>
  );
}
