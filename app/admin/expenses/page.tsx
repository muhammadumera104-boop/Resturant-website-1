import type { Field } from "@/components/api-form";
import { FormDialog } from "@/components/admin/form-dialog";
import { Remove } from "@/components/admin/row";
import { DemoNote, Empty, Head, TableBox } from "@/components/admin/ui";
import { pageOf, Pager } from "@/components/pager";
import type { Expense } from "@/generated/prisma/client";
import { requirePage } from "@/lib/auth";
import { db } from "@/lib/db";
import { dateOnly, money } from "@/lib/format";
import { today } from "@/lib/reports";
import { getSettings } from "@/lib/settings";

const size = 30;
const kinds = ["Ingredients", "Salaries", "Rent", "Gas and electricity", "Packaging", "Marketing", "Repairs", "Other"];
const fields = (day: string, e?: Expense): Field[] => [
  { name: "category", label: "Category", type: "select", value: e?.category ?? kinds[0], options: [...new Set([...(e ? [e.category] : []), ...kinds])].map((k) => ({ value: k, label: k })) },
  { name: "amount", label: "Amount", type: "number", step: "0.01", value: e ? Number(e.amount) : "", required: true },
  { name: "spentOn", label: "Date", type: "date", value: e ? e.spentOn.toISOString().slice(0, 10) : day, required: true },
  { name: "description", label: "What for", value: e?.description, required: true, maxLength: 200, wide: true },
];

export const metadata = { title: "Expenses" };

export default async function Expenses({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  await requirePage(["OWNER"], "/admin/expenses");
  const query = await searchParams;
  const s = await getSettings();
  const day = today(s.timezone);
  const [rows, count, month, demo] = await Promise.all([
    db.expense.findMany({ orderBy: [{ spentOn: "desc" }, { id: "desc" }], skip: (pageOf(query) - 1) * size, take: size, include: { user: { select: { name: true } } } }),
    db.expense.count(),
    db.expense.aggregate({ _sum: { amount: true }, where: { spentOn: { gte: new Date(`${day.slice(0, 7)}-01`) } } }),
    db.expense.count({ where: { isDemo: true } }),
  ]);
  return (
    <>
      <Head title="Expenses" lead={`${money(month._sum.amount ?? 0, s.currency)} spent this month. Reports subtract these from sales.`}><FormDialog trigger="Add expense" title="Add expense" form={{ url: "/api/admin/expenses", fields: fields(day), submit: "Add expense", clear: true, columns: true }} /></Head>
      {demo > 0 && <DemoNote />}
      {!rows.length ? <Empty>No expenses written down yet.</Empty> : (
        <TableBox label="Expenses">
          <thead><tr><th>Date</th><th>Category</th><th>What for</th><th className="num">Amount</th><th>Added by</th><th>Change</th></tr></thead>
          <tbody>
            {rows.map((e) => (
              <tr key={e.id}>
                <td className="whitespace-nowrap">{dateOnly(e.spentOn, "UTC")}</td><td>{e.category}</td><td>{e.description}</td><td className="num">{money(e.amount, s.currency)}</td><td>{e.isDemo ? "Demo" : e.user?.name ?? "—"}</td>
                <td><span className="flex gap-2">
                  <FormDialog className="btn btn-line btn-small" trigger="Edit" label={`Edit ${e.description}`} title="Edit expense" form={{ url: `/api/admin/expenses/${e.id}`, method: "PUT", fields: fields(day, e), submit: "Save", columns: true }} />
                  <Remove resource="expenses" id={e.id} name={e.description} />
                </span></td>
              </tr>
            ))}
          </tbody>
        </TableBox>
      )}
      <Pager query={query} count={count} size={size} />
    </>
  );
}
