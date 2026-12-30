import type { Metadata } from "next";
import Link from "next/link";
import { ApiForm } from "@/components/api-form";
import { AuthShell } from "@/components/site/auth-shell";

export const metadata: Metadata = { title: "Choose a new password", robots: { index: false }, referrer: "no-referrer" };

export default async function ResetPage({ searchParams }: { searchParams: Promise<{ token?: string }> }) {
  const { token } = await searchParams;
  return (
    <AuthShell title="Choose a new password">
      {token ? <ApiForm url="/api/auth/reset" submit="Save password" extra={{ token }} goTo="/login" fields={[{ name: "password", label: "New password", type: "password", autoComplete: "new-password", hint: "At least 10 characters. You will be logged out everywhere else." }]} />
        : <p>This link is not complete. <Link className="link" href="/forgot-password">Ask for a new one</Link>.</p>}
    </AuthShell>
  );
}
