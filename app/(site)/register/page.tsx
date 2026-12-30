import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ApiForm } from "@/components/api-form";
import { AuthShell } from "@/components/site/auth-shell";
import { getUser, homeFor } from "@/lib/auth";
import { nextPath } from "@/lib/next-path";
import { getZones } from "@/lib/settings";

export const metadata: Metadata = { title: "Make an account", robots: { index: false } };

export default async function RegisterPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const [{ next }, user, zones] = await Promise.all([searchParams, getUser(), getZones()]);
  if (user) redirect(homeFor(user.role));
  const goTo = nextPath(next);
  return (
    <AuthShell title="Make an account" lead="You need one to order, so we know who is eating and where to bring it.">
      <ApiForm url="/api/auth/register" submit="Make account" goTo={goTo} columns fields={[
        { name: "name", label: "Name", autoComplete: "name", maxLength: 80 },
        { name: "phone", label: "Phone", type: "tel", autoComplete: "tel" },
        { name: "email", label: "Email", type: "email", autoComplete: "email", wide: true },
        { name: "password", label: "Password", type: "password", autoComplete: "new-password", hint: "At least 10 characters.", wide: true },
        { name: "line1", label: "Delivery address", autoComplete: "street-address", maxLength: 200, hint: "Optional. You can add it at checkout." },
        { name: "zoneId", label: "Area", type: "select", options: [{ value: "", label: "Choose your area" }, ...zones.map((z) => ({ value: z.id, label: z.name }))] },
      ]} />
      <p className="mt-6">We use these details for your orders only. <Link className="link" href="/privacy">How we handle them</Link>.</p>
      <p className="mt-3">Already have one? <Link className="link" href={goTo === "home" ? "/login" : `/login?next=${encodeURIComponent(goTo)}`}>Log in</Link></p>
    </AuthShell>
  );
}
