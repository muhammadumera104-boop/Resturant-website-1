import type { Metadata } from "next";
import Link from "next/link";
import { PasswordForm } from "@/components/password-form";
import { requirePage } from "@/lib/auth";

export const metadata: Metadata = { title: "Change password", robots: { index: false } };

// For staff: customers have the same form on their profile.
export default async function ChangePasswordPage() {
  const user = await requirePage(["OWNER", "MANAGER", "RIDER"], "/change-password");
  return (
    <div className="wrap max-w-xl py-10 lg:py-16">
      <h1 className="display mb-6 text-4xl">Change password</h1>
      <section className="panel p-5"><PasswordForm /></section>
      <Link href={user.role === "RIDER" ? "/rider" : "/admin"} className="mt-4 inline-flex min-h-11 items-center underline">Back to work</Link>
    </div>
  );
}
