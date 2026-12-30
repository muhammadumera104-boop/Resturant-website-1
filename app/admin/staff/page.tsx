import type { Field } from "@/components/api-form";
import { FormDialog } from "@/components/admin/form-dialog";
import { Head, TableBox } from "@/components/admin/ui";
import type { Prisma } from "@/generated/prisma/client";
import { requirePage } from "@/lib/auth";
import { db } from "@/lib/db";
import { dateOnly } from "@/lib/format";
import { getSettings } from "@/lib/settings";

type Member = Prisma.UserGetPayload<{ include: { staffProfile: true } }>;
const roles = { OWNER: "Owner", MANAGER: "Manager", RIDER: "Rider", CUSTOMER: "Customer" };
const fields = (u?: Member): Field[] => [
  { name: "name", label: "Name", value: u?.name, required: true, autoComplete: "off" },
  { name: "role", label: "Role", type: "select", value: u?.role ?? "RIDER", options: (["RIDER", "MANAGER", "OWNER"] as const).map((value) => ({ value, label: roles[value] })), hint: "Managers also run the counter." },
  { name: "email", label: "Email (used to log in)", type: "email", value: u?.email, required: true, autoComplete: "off" },
  { name: "phone", label: "Phone", type: "tel", value: u?.phone, required: true, autoComplete: "off" },
  { name: "vehicle", label: "Vehicle", value: u?.staffProfile?.vehicle, hint: "Riders only, like LEA 1234." },
  { name: "password", label: u ? "New password" : "First password", type: "password", autoComplete: "new-password", required: !u, hint: u ? "Leave empty to keep the old one." : "At least 10 characters. Ask them to change it." },
  { name: "canManageInventory", label: "Manager may change stock", type: "checkbox", value: u?.staffProfile?.canManageInventory ?? false },
  { name: "active", label: "Can log in", type: "checkbox", value: u?.active ?? true },
];

export const metadata = { title: "Staff" };

export default async function Staff() {
  await requirePage(["OWNER"], "/admin/staff");
  const s = await getSettings();
  const rows = await db.user.findMany({ where: { role: { not: "CUSTOMER" } }, orderBy: [{ active: "desc" }, { role: "asc" }, { name: "asc" }], include: { staffProfile: true } });
  return (
    <>
      <Head title="Staff" lead="Switching off “Can log in” ends that person’s sessions at once."><FormDialog trigger="Add staff" title="Add staff member" form={{ url: "/api/admin/staff", fields: fields(), submit: "Add staff member", clear: true, columns: true }} /></Head>
      <TableBox label="Staff">
        <thead><tr><th>Name</th><th>Role</th><th>Contact</th><th>Joined</th><th>Access</th><th>Change</th></tr></thead>
        <tbody>
          {rows.map((u) => (
            <tr key={u.id}>
              <td className="font-semibold">{u.name}</td>
              <td>{roles[u.role]}{u.role === "MANAGER" && u.staffProfile?.canManageInventory && <><br /><span className="text-muted">and stock</span></>}{u.staffProfile?.vehicle && <><br /><span className="text-muted">{u.staffProfile.vehicle}</span></>}</td>
              <td>{u.email}<br /><span className="text-muted">{u.phone}</span></td>
              <td className="whitespace-nowrap">{dateOnly(u.staffProfile?.joinedAt ?? u.createdAt, s.timezone)}</td>
              <td className={u.active ? "font-semibold text-ok" : "font-semibold text-bad"}>{u.active ? "Active" : "Switched off"}</td>
              <td><FormDialog className="btn btn-line btn-small" trigger="Edit" label={`Edit ${u.name}`} title={`Edit ${u.name}`} form={{ url: `/api/admin/staff/${u.id}`, method: "PUT", fields: fields(u), submit: "Save", columns: true }} /></td>
            </tr>
          ))}
        </tbody>
      </TableBox>
    </>
  );
}
