import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ApiForm } from "@/components/api-form";
import { AuthShell } from "@/components/site/auth-shell";
import { getUser, homeFor } from "@/lib/auth";
import { nextPath } from "@/lib/next-path";

export const metadata: Metadata = { title: "Log in", robots: { index: false } };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const [{ next }, user] = await Promise.all([searchParams, getUser()]);
  if (user) redirect(homeFor(user.role));
  const goTo = nextPath(next);
  return (
    <AuthShell title="Log in" lead={goTo === "/checkout" ? "One step before checkout. Your cart is safe." : undefined}>
      <ApiForm url="/api/auth/login" submit="Log in" goTo={goTo} fields={[
        { name: "email", label: "Email", type: "email", autoComplete: "email" },
        { name: "password", label: "Password", type: "password", autoComplete: "current-password" },
      ]} />
      <p className="mt-6"><Link className="link" href="/forgot-password">Forgot your password?</Link></p>
      <p className="mt-3">New here? <Link className="link" href={goTo === "home" ? "/register" : `/register?next=${encodeURIComponent(goTo)}`}>Make an account</Link></p>
    </AuthShell>
  );
}
