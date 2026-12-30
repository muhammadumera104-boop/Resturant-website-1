import type { Metadata } from "next";
import { ApiForm } from "@/components/api-form";
import { PasswordForm } from "@/components/password-form";
import { requirePage } from "@/lib/auth";

export const metadata: Metadata = { title: "My profile", robots: { index: false } };

export default async function ProfilePage() {
  const user = await requirePage(["CUSTOMER"], "/account/profile");
  return (
    <div className="grid items-start gap-10 lg:grid-cols-2">
      <section className="panel p-5">
        <h2 className="mb-4 text-xl font-bold">Your details</h2>
        <ApiForm url="/api/me" method="PATCH" submit="Save details" success="Saved." fields={[
          { name: "name", label: "Name", value: user.name, autoComplete: "name", maxLength: 80 },
          { name: "phone", label: "Phone", type: "tel", value: user.phone, autoComplete: "tel" },
        ]}><p className="hint">Email: {user.email}. To change it, contact the restaurant.</p></ApiForm>
      </section>
      <section className="panel p-5">
        <h2 className="mb-4 text-xl font-bold">Change password</h2>
        <PasswordForm />
      </section>
    </div>
  );
}
