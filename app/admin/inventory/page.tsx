import type { Field } from "@/components/api-form";
import { FormDialog } from "@/components/admin/form-dialog";
import { Remove, Toggle } from "@/components/admin/row";
import { Empty, Head, TableBox } from "@/components/admin/ui";
import type { Ingredient } from "@/generated/prisma/client";
import { requirePage } from "@/lib/auth";
import { db } from "@/lib/db";
import { dateTime, money } from "@/lib/format";
import { getSettings } from "@/lib/settings";

const kinds = { PURCHASE: "Bought", SALE: "Used in an order", RETURN: "Back from a cancelled order", WASTE: "Wasted", ADJUSTMENT: "Counted" };
const amount = (value: unknown) => Number(value).toLocaleString("en", { maximumFractionDigits: 3 });
const fields = (i?: Ingredient): Field[] => [
  { name: "name", label: "Name", value: i?.name, required: true },
  { name: "unit", label: "Unit", value: i?.unit ?? "kg", required: true, hint: "kg, litre, piece" },
  { name: "lowStock", label: "Warn me at", type: "number", step: "0.001", value: i ? Number(i.lowStock) : 0 },
  { name: "unitCost", label: "Cost per unit", type: "number", step: "0.01", value: i ? Number(i.unitCost) : 0 },
  { name: "active", label: "In use", type: "checkbox", value: i?.active ?? true },
];
const stockFields: Field[] = [
  { name: "type", label: "What happened", type: "select", value: "PURCHASE", options: [{ value: "PURCHASE", label: "Bought more" }, { value: "WASTE", label: "Wasted or spoiled" }, { value: "ADJUSTMENT", label: "Counted the shelf" }] },
  { name: "quantity", label: "Quantity", type: "number", step: "0.001", required: true, hint: "For a count, write what is on the shelf now." },
  { name: "note", label: "Note", wide: true, maxLength: 200 },
];

export const metadata = { title: "Stock" };

export default async function Inventory() {
  const user = await requirePage(["OWNER", "MANAGER"], "/admin/inventory");
  const s = await getSettings();
  const [rows, moves] = await Promise.all([
    db.ingredient.findMany({ orderBy: [{ active: "desc" }, { name: "asc" }], include: { _count: { select: { recipes: true } } } }),
    db.inventoryMovement.findMany({ orderBy: { createdAt: "desc" }, take: 40, include: { ingredient: { select: { name: true, unit: true } }, user: { select: { name: true } }, order: { select: { number: true } } } }),
  ]);
  const low = rows.filter((i) => i.active && i.stock.lte(i.lowStock));
  const worth = rows.reduce((sum, i) => sum + Math.max(0, Number(i.stock)) * Number(i.unitCost), 0);
  const edit = user.canManageInventory;
  return (
    <>
      <Head title="Stock" lead={`${low.length ? `${low.length} running low. ` : "Nothing is running low. "}Stock on hand is worth about ${money(worth, s.currency)}.`}>
        {edit && <FormDialog trigger="Add ingredient" title="Add ingredient" form={{ url: "/api/admin/ingredients", fields: fields(), submit: "Add ingredient", clear: true, columns: true }} />}
      </Head>
      {!edit && <p className="panel mb-5 p-4">You can see stock but not change it. The owner can allow that on the Staff page.</p>}
      {!rows.length ? <Empty>No ingredients yet.</Empty> : (
        <TableBox label="Ingredients">
          <thead><tr><th>Ingredient</th><th className="num">In stock</th><th className="num">Warn at</th><th className="num">Unit cost</th><th className="num">Recipe lines</th>{edit && <><th>Stock</th><th>Change</th></>}</tr></thead>
          <tbody>
            {[...low, ...rows.filter((i) => !low.includes(i))].map((i) => (
              <tr key={i.id}>
                <td className="font-semibold">{i.name}{!i.active && <span className="tag ml-2">Not in use</span>}</td>
                <td className="num whitespace-nowrap">{amount(i.stock)} {i.unit}{low.includes(i) && <><br /><strong className="text-bad">Low</strong></>}</td>
                <td className="num">{amount(i.lowStock)}</td><td className="num">{money(i.unitCost, s.currency)}</td><td className="num">{i._count.recipes}</td>
                {edit && (
                  <>
                    <td><FormDialog className="btn btn-small" trigger="Update" label={`Update stock of ${i.name}`} title={`${i.name}: update stock`} lead={`Now: ${amount(i.stock)} ${i.unit}`} form={{ url: "/api/admin/movements", extra: { ingredientId: i.id }, fields: stockFields, submit: "Save", clear: true, columns: true }} /></td>
                    <td><span className="flex gap-2">
                      <FormDialog className="btn btn-line btn-small" trigger="Edit" label={`Edit ${i.name}`} title={`Edit ${i.name}`} form={{ url: `/api/admin/ingredients/${i.id}`, method: "PUT", fields: fields(i), submit: "Save", columns: true }} />
                      <Toggle resource="ingredients" id={i.id} flag="active" on={i.active} name={i.name} words={["In use", "Off"]} />
                      <Remove resource="ingredients" id={i.id} name={i.name} />
                    </span></td>
                  </>
                )}
              </tr>
            ))}
          </tbody>
        </TableBox>
      )}
      <h2 className="mb-3 mt-10 text-2xl font-extrabold">Latest stock changes</h2>
      {!moves.length ? <Empty>No stock has moved yet.</Empty> : (
        <TableBox label="Latest stock changes">
          <thead><tr><th>When</th><th>Ingredient</th><th className="num">Change</th><th>Why</th><th>By</th></tr></thead>
          <tbody>
            {moves.map((m) => (
              <tr key={m.id}>
                <td className="whitespace-nowrap">{dateTime(m.createdAt, s.timezone)}</td><td>{m.ingredient.name}</td>
                <td className="num whitespace-nowrap">{m.quantity.gt(0) ? "+" : ""}{amount(m.quantity)} {m.ingredient.unit}</td>
                <td>{kinds[m.type]}{m.order && ` ${m.order.number}`}{m.note && <><br /><span className="text-muted">{m.note}</span></>}</td><td>{m.user?.name ?? "—"}</td>
              </tr>
            ))}
          </tbody>
        </TableBox>
      )}
    </>
  );
}
