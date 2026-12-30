import type { Field } from "@/components/api-form";
import { FormDialog } from "@/components/admin/form-dialog";
import { Remove, Toggle } from "@/components/admin/row";
import { Empty, Head, TableBox } from "@/components/admin/ui";
import type { Discount } from "@/generated/prisma/client";
import { requirePage } from "@/lib/auth";
import { db } from "@/lib/db";
import { dateTime, money } from "@/lib/format";
import { getSettings } from "@/lib/settings";

// shortcut: edited in the browser's own clock, add a zone picker if the owner works from another country.
const local = (value: Date | null | undefined, timeZone: string) => (value ? new Intl.DateTimeFormat("sv-SE", { timeZone, dateStyle: "short", timeStyle: "short" }).format(value).replace(" ", "T") : "");
const fields = (tz: string, d?: Discount): Field[] => [
  { name: "code", label: "Code", value: d?.code, required: true, maxLength: 24, hint: "Letters and numbers, like EID20." },
  { name: "title", label: "Title", value: d?.title, required: true, maxLength: 80 },
  { name: "description", label: "What customers read", type: "textarea", value: d?.description, wide: true },
  { name: "type", label: "Kind", type: "select", value: d?.type ?? "PERCENT", options: [{ value: "PERCENT", label: "Percent off" }, { value: "FIXED", label: "Fixed amount off" }] },
  { name: "value", label: "Value", type: "number", step: "0.01", value: d ? Number(d.value) : "", required: true },
  { name: "minSubtotal", label: "Smallest order", type: "number", step: "0.01", value: d ? Number(d.minSubtotal) : 0 },
  { name: "maxDiscount", label: "Most it can take off", type: "number", step: "0.01", value: d?.maxDiscount ? Number(d.maxDiscount) : "", hint: "Leave empty for no limit." },
  { name: "startsAt", label: "Starts", type: "datetime-local", value: local(d?.startsAt, tz) },
  { name: "endsAt", label: "Ends", type: "datetime-local", value: local(d?.endsAt, tz) },
  { name: "usageLimit", label: "Total uses", type: "number", value: d?.usageLimit, hint: "Leave empty for no limit." },
  { name: "perCustomerLimit", label: "Uses per customer", type: "number", value: d?.perCustomerLimit },
  { name: "active", label: "Switched on", type: "checkbox", value: d?.active ?? true },
  { name: "isPublic", label: "Show on the Offers page", type: "checkbox", value: d?.isPublic ?? false },
];

export const metadata = { title: "Offers & codes" };

export default async function Discounts() {
  await requirePage(["OWNER"], "/admin/discounts");
  const s = await getSettings();
  const rows = await db.discount.findMany({ orderBy: [{ active: "desc" }, { createdAt: "desc" }] });
  return (
    <>
      <Head title="Offers & codes" lead="Codes work on the website and at the counter."><FormDialog trigger="Add code" title="Add discount code" form={{ url: "/api/admin/discounts", fields: fields(s.timezone), submit: "Add code", clear: true, columns: true }} /></Head>
      {!rows.length ? <Empty>No codes yet.</Empty> : (
        <TableBox label="Discount codes">
          <thead><tr><th>Code</th><th>Gives</th><th>Rules</th><th className="num">Used</th><th>Status</th><th>Change</th></tr></thead>
          <tbody>
            {rows.map((d) => (
              <tr key={d.id}>
                <td><strong>{d.code}</strong><br /><span className="text-muted">{d.title}</span></td>
                <td className="whitespace-nowrap">{d.type === "PERCENT" ? `${Number(d.value)}%` : money(d.value, s.currency)}{d.maxDiscount && <><br /><span className="text-muted">up to {money(d.maxDiscount, s.currency)}</span></>}</td>
                <td className="min-w-52">From {money(d.minSubtotal, s.currency)}{d.endsAt && <><br />Until {dateTime(d.endsAt, s.timezone)}</>}<br /><span className="text-muted">{d.isPublic ? "On the Offers page" : "Private"}</span></td>
                <td className="num">{d.usedCount}{d.usageLimit ? ` / ${d.usageLimit}` : ""}</td>
                <td><Toggle resource="discounts" id={d.id} flag="active" on={d.active} name={d.code} words={["On", "Off"]} /></td>
                <td><span className="flex gap-2">
                  <FormDialog className="btn btn-line btn-small" trigger="Edit" label={`Edit ${d.code}`} title={`Edit ${d.code}`} form={{ url: `/api/admin/discounts/${d.id}`, method: "PUT", fields: fields(s.timezone, d), submit: "Save", columns: true }} />
                  <Remove resource="discounts" id={d.id} name={d.code} />
                </span></td>
              </tr>
            ))}
          </tbody>
        </TableBox>
      )}
    </>
  );
}
