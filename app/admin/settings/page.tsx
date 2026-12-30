import type { Metadata } from "next";
import type { Field } from "@/components/api-form";
import { FormDialog } from "@/components/admin/form-dialog";
import { Mover, Remove, Toggle } from "@/components/admin/row";
import { SettingsForm } from "@/components/admin/settings-form";
import { Empty, Head, TableBox } from "@/components/admin/ui";
import type { DeliveryZone, Location } from "@/generated/prisma/client";
import { requirePage } from "@/lib/auth";
import { db } from "@/lib/db";
import { money } from "@/lib/format";
import { loadSettings } from "@/lib/settings";
import { uploadsReady } from "@/lib/uploads";

export const metadata: Metadata = { title: "Settings" };

const zoneFields = (z?: DeliveryZone): Field[] => [
  { name: "name", label: "Area", value: z?.name, required: true, maxLength: 80, wide: true },
  { name: "fee", label: "Delivery fee", type: "number", value: z ? Number(z.fee) : "", required: true },
  { name: "minOrder", label: "Smallest order", type: "number", value: z ? Number(z.minOrder) : 0, required: true },
  { name: "freeAbove", label: "Free delivery from", type: "number", value: z?.freeAbove ? Number(z.freeAbove) : "", hint: "Leave empty for never" },
  { name: "etaMinutes", label: "Usual minutes", type: "number", value: z?.etaMinutes ?? 45, required: true },
  { name: "active", label: "Delivering here", type: "checkbox", value: z?.active ?? true, wide: true },
];
const placeFields = (l?: Location): Field[] => [
  { name: "name", label: "Name", value: l?.name, required: true, maxLength: 80 },
  { name: "phone", label: "Phone", type: "tel", value: l?.phone ?? "" },
  { name: "address", label: "Address", value: l?.address, required: true, maxLength: 250, wide: true },
  { name: "mapUrl", label: "Google Maps link", type: "url", value: l?.mapUrl ?? "", wide: true },
  { name: "note", label: "Note", value: l?.note ?? "", hint: "Parking, family hall, and so on", wide: true },
  { name: "active", label: "Show on the site", type: "checkbox", value: l?.active ?? true, wide: true },
];

export default async function SettingsPage() {
  await requirePage(["OWNER"], "/admin/settings");
  const [s, zones, places] = await Promise.all([loadSettings(), db.deliveryZone.findMany({ orderBy: { sortOrder: "asc" } }), db.location.findMany({ orderBy: { sortOrder: "asc" } })]);
  return (
    <>
      <Head title="Settings" lead="Changes here show on the site, receipts and emails straight away." />
      <SettingsForm settings={s} uploads={uploadsReady()} />
      <section className="mt-12 grid gap-3">
        <div className="flex flex-wrap items-center justify-between gap-3"><h2 className="text-xl font-bold">Delivery areas</h2><FormDialog trigger="Add an area" title="Add an area" form={{ url: "/api/admin/zones", fields: zoneFields(), submit: "Add area", clear: true, columns: true }} /></div>
        {!zones.length ? <Empty>No delivery areas yet, so customers cannot order delivery.</Empty> : (
          <TableBox label="Delivery areas">
            <thead><tr><th>Area</th><th className="num">Fee</th><th className="num">Smallest order</th><th className="num">Free from</th><th className="num">Minutes</th><th>Delivering</th><th>Order</th><th>Change</th></tr></thead>
            <tbody>{zones.map((z, i) => (
              <tr key={z.id}>
                <td>{z.name}</td><td className="num">{money(z.fee, s.currency)}</td><td className="num">{money(z.minOrder, s.currency)}</td><td className="num">{z.freeAbove ? money(z.freeAbove, s.currency) : "—"}</td><td className="num">{z.etaMinutes}</td>
                <td><Toggle resource="zones" id={z.id} flag="active" on={z.active} name={z.name} words={["On", "Off"]} /></td>
                <td><Mover resource="zones" ids={zones.map((x) => x.id)} index={i} name={z.name} /></td>
                <td><span className="flex gap-2"><FormDialog className="btn btn-line btn-small" trigger="Edit" label={`Edit ${z.name}`} title={z.name} form={{ url: `/api/admin/zones/${z.id}`, method: "PUT", fields: zoneFields(z), submit: "Save", columns: true }} /><Remove resource="zones" id={z.id} name={z.name} /></span></td>
              </tr>))}</tbody>
          </TableBox>
        )}
      </section>
      <section className="mt-12 grid gap-3">
        <div className="flex flex-wrap items-center justify-between gap-3"><h2 className="text-xl font-bold">Locations</h2><FormDialog trigger="Add a location" title="Add a location" form={{ url: "/api/admin/locations", fields: placeFields(), submit: "Add location", clear: true, columns: true }} /></div>
        {!places.length ? <Empty>No locations yet.</Empty> : (
          <TableBox label="Locations">
            <thead><tr><th>Name</th><th>Address</th><th>Phone</th><th>On the site</th><th>Change</th></tr></thead>
            <tbody>{places.map((l) => (
              <tr key={l.id}><td>{l.name}</td><td>{l.address}</td><td>{l.phone ?? "—"}</td>
                <td><Toggle resource="locations" id={l.id} flag="active" on={l.active} name={l.name} words={["Shown", "Hidden"]} /></td>
                <td><span className="flex gap-2"><FormDialog className="btn btn-line btn-small" trigger="Edit" label={`Edit ${l.name}`} title={l.name} form={{ url: `/api/admin/locations/${l.id}`, method: "PUT", fields: placeFields(l), submit: "Save", columns: true }} /><Remove resource="locations" id={l.id} name={l.name} /></span></td>
              </tr>))}</tbody>
          </TableBox>
        )}
      </section>
    </>
  );
}
