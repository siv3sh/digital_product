import { Resend } from "resend";

function appUrl(): string {
  return (process.env.NEXTAUTH_URL ?? "http://localhost:3000").replace(/\/$/, "");
}

export async function sendPasswordResetEmail(to: string, rawToken: string): Promise<void> {
  const resetUrl = `${appUrl()}/reset-password?token=${encodeURIComponent(rawToken)}`;
  const apiKey = process.env.RESEND_API_KEY;

  if (!apiKey) {
    console.warn("[email] RESEND_API_KEY is not set. Password reset email was not sent.");
    return;
  }

  const from = process.env.RESEND_FROM ?? "The Ledger <beth.t@example.com>";
  const resend = new Resend(apiKey);
  const result = await resend.emails.send({
    from,
    to,
    subject: "Reset your Ledger password",
    text: `Reset your password using this link (expires in 1 hour):\n\n${resetUrl}\n\nIf you did not request this, you can ignore this email.`,
  });

  if (result.error) {
    throw new Error(result.error.message);
  }
}
