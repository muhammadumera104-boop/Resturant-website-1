import type { Metadata } from "next";
import Link from "next/link";
import { ApiForm } from "@/components/api-form";
import { AuthShell } from "@/components/site/auth-shell";
import { emailReady } from "@/lib/email";
import { getSettings } from "@/lib/settings";

export const metadata: Metadata = { title: "Reset your password", robots: { index: false } };

export default async function ForgotPage() {
  const s = await getSettings();
  return (
    <AuthShell title="Reset your password" lead="Write your email and we will send a link to choose a new password.">
      {!emailReady && <p className="panel mb-5 p-4">Email sending is not switched on yet, so the link will not arrive. Please call {s.phone}.</p>}
      <ApiForm url="/api/auth/forgot" submit="Send the link" clear success="If that email has an account, the link is on its way. It works for one hour." fields={[{ name: "email", label: "Email", type: "email", autoComplete: "email" }]} />
      <p className="mt-6"><Link className="link" href="/login">Back to log in</Link></p>
    </AuthShell>
  );
}
