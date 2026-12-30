import type { Metadata } from "next";
import Link from "next/link";
import { ActionButton } from "@/components/action-button";
import { AuthShell } from "@/components/site/auth-shell";

export const metadata: Metadata = { title: "Confirm your email", robots: { index: false }, referrer: "no-referrer" };

// The button matters: mail scanners open links, and a plain visit must not use up the token.
export default async function VerifyPage({ searchParams }: { searchParams: Promise<{ token?: string }> }) {
  const { token } = await searchParams;
  return (
    <AuthShell title="Confirm your email" lead={token ? "One tap and you are done." : undefined}>
      {token ? <ActionButton url="/api/auth/verify" body={{ token }} done="Confirmed. Thank you.">Confirm my email</ActionButton> : <p>This link is not complete. Open it again from the email, or send a new one from <Link className="link" href="/account">your account</Link>.</p>}
    </AuthShell>
  );
}
