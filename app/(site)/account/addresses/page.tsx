import type { Metadata } from "next";
import { ActionButton } from "@/components/action-button";
import { ApiForm } from "@/components/api-form";
import { addressFields } from "@/components/site/address-fields";
import { requirePage } from "@/lib/auth";
import { db } from "@/lib/db";
import { getZones } from "@/lib/settings";

export const metadata: Metadata = { title: "My addresses", robots: { index: false } };

export default async function AddressesPage() {
  const user = await requirePage(["CUSTOMER"], "/account/addresses");
  const [zones, saved] = await Promise.all([getZones(), db.address.findMany({ where: { userId: user.id }, include: { zone: true }, orderBy: [{ isDefault: "desc" }, { label: "asc" }] })]);
  return (
    <div className="grid items-start gap-10 lg:grid-cols-2">
      <section>
        <h2 className="mb-4 text-2xl font-bold">Saved addresses</h2>
        {!saved.length && <p>Nothing saved yet.</p>}
        <ul className="grid gap-4">
          {saved.map((a) => (
            <li key={a.id} className="panel p-5">
              <p className="font-bold">{a.label} {a.isDefault && <span className="tag ml-2">Used first</span>}</p>
              <p>{[a.line1, a.line2, a.zone?.name].filter(Boolean).join(", ")}</p>
              {a.instructions && <p className="hint">{a.instructions}</p>}
              <div className="mt-3 flex flex-wrap items-start gap-3">
                <details className="w-full"><summary className="link min-h-11 cursor-pointer py-2">Edit</summary><div className="pt-3"><ApiForm url={`/api/me/addresses/${a.id}`} method="PUT" fields={addressFields(zones, a)} submit="Save address" success="Saved." columns /></div></details>
                <ActionButton url={`/api/me/addresses/${a.id}`} method="DELETE" className="btn btn-line btn-small" label={`Remove ${a.label}`} confirm={`Remove the address "${a.label}"?`}>Remove</ActionButton>
              </div>
            </li>
          ))}
        </ul>
      </section>
      <section className="panel p-5">
        <h2 className="mb-4 text-xl font-bold">Add an address</h2>
        <ApiForm url="/api/me/addresses" fields={addressFields(zones)} submit="Add address" success="Address added." clear columns />
      </section>
    </div>
  );
}
