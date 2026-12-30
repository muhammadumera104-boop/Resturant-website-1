import type { Field } from "@/components/api-form";
import { FormDialog } from "@/components/admin/form-dialog";
import { Mover, Remove, Toggle } from "@/components/admin/row";
import { Head, TableBox } from "@/components/admin/ui";
import type { Category } from "@/generated/prisma/client";
import { requirePage } from "@/lib/auth";
import { db } from "@/lib/db";

const temperatures = [{ value: "HOT", label: "Garam (hot)" }, { value: "COLD", label: "Thanda (cold)" }, { value: "BOTH", label: "Both" }];
const fields = (c?: Category): Field[] => [
  { name: "name", label: "Name", value: c?.name, required: true, maxLength: 60 },
  { name: "temperature", label: "Counter", type: "select", options: temperatures, value: c?.temperature ?? "HOT" },
  { name: "description", label: "Description", type: "textarea", value: c?.description, wide: true },
  { name: "imageUrl", label: "Photo address", value: c?.imageUrl, hint: "A /food/ photo or an uploaded photo address. Copy one from a dish.", wide: true },
  { name: "active", label: "Show on the menu", type: "checkbox", value: c?.active ?? true },
];

export const metadata = { title: "Categories" };

export default async function Categories() {
  await requirePage(["OWNER", "MANAGER"], "/admin/categories");
  const rows = await db.category.findMany({ orderBy: { sortOrder: "asc" }, include: { _count: { select: { products: { where: { archived: false } } } } } });
  const ids = rows.map((c) => c.id);
  return (
    <>
      <Head title="Categories" lead="The order here is the order on the menu."><FormDialog trigger="Add category" title="Add category" form={{ url: "/api/admin/categories", fields: fields(), submit: "Add category", clear: true, columns: true }} /></Head>
      <TableBox label="Categories">
        <thead><tr><th>Name</th><th>Counter</th><th className="num">Dishes</th><th>Menu</th><th>Order</th><th>Change</th></tr></thead>
        <tbody>
          {rows.map((c, i) => (
            <tr key={c.id}>
              <td className="font-semibold">{c.name}</td>
              <td>{temperatures.find((t) => t.value === c.temperature)!.label}</td>
              <td className="num">{c._count.products}</td>
              <td><Toggle resource="categories" id={c.id} flag="active" on={c.active} name={c.name} words={["Shown", "Hidden"]} /></td>
              <td><Mover resource="categories" ids={ids} index={i} name={c.name} /></td>
              <td><span className="flex gap-2">
                <FormDialog className="btn btn-line btn-small" trigger="Edit" label={`Edit ${c.name}`} title={`Edit ${c.name}`} form={{ url: `/api/admin/categories/${c.id}`, method: "PUT", fields: fields(c), submit: "Save", columns: true }} />
                <Remove resource="categories" id={c.id} name={c.name} />
              </span></td>
            </tr>
          ))}
        </tbody>
      </TableBox>
    </>
  );
}
