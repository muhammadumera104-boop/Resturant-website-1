import Link from "next/link";
import { Remove } from "@/components/admin/row";
import { Head, TableBox } from "@/components/admin/ui";
import { requirePage } from "@/lib/auth";
import { db } from "@/lib/db";

export const metadata = { title: "Choices & extras" };

export default async function Modifiers() {
  await requirePage(["OWNER", "MANAGER"], "/admin/modifiers");
  const groups = await db.modifierGroup.findMany({ orderBy: { internalName: "asc" }, include: { options: { orderBy: { sortOrder: "asc" }, select: { name: true } }, _count: { select: { products: true } } } });
  return (
    <>
      <Head title="Choices & extras" lead="Sets of choices such as spice, sauces and toppings. Add a set to any dish from the dish's own page."><Link className="btn" href="/admin/modifiers/new">Add choices</Link></Head>
      <TableBox label="Sets of choices">
        <thead><tr><th>Set</th><th>Customers see</th><th>Rule</th><th>Options</th><th className="num">Dishes</th><th>Change</th></tr></thead>
        <tbody>
          {groups.map((g) => (
            <tr key={g.id}>
              <td className="font-semibold">{g.internalName}</td>
              <td>{g.name}</td>
              <td>{g.countFromVariant ? "Size decides" : `${g.minSelect ? "Required" : "Optional"}, ${g.maxSelect === 1 ? "pick one" : `up to ${g.maxSelect}`}`}</td>
              <td className="max-w-72">{g.options.map((o) => o.name).join(", ")}</td>
              <td className="num">{g._count.products}</td>
              <td><span className="flex gap-2"><Link className="btn btn-line btn-small" href={`/admin/modifiers/${g.id}`} aria-label={`Edit ${g.internalName}`}>Edit</Link><Remove resource="modifier-groups" id={g.id} name={g.internalName} /></span></td>
            </tr>
          ))}
        </tbody>
      </TableBox>
    </>
  );
}
