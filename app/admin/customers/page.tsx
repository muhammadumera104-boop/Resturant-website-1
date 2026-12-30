import Link from "next/link";
import { Empty, Head, TableBox } from "@/components/admin/ui";
import { pageOf, Pager } from "@/components/pager";
import type { Prisma } from "@/generated/prisma/client";
import { requirePage } from "@/lib/auth";
import { db } from "@/lib/db";
import { dateOnly, money } from "@/lib/format";
import { getSettings } from "@/lib/settings";

const size = 30;

export const metadata = { title: "Customers" };

export default async function Customers({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  await requirePage(["OWNER", "MANAGER"], "/admin/customers");
  const query = await searchParams;
  const s = await getSettings();
  const q = (query.q ?? "").trim().slice(0, 80);
  const like = { contains: q, mode: "insensitive" as const };
  const where: Prisma.UserWhereInput = { role: "CUSTOMER", ...(q && { OR: [{ name: like }, { email: like }, { phone: like }] }) };
  const [rows, count] = await Promise.all([
    db.user.findMany({ where, orderBy: { createdAt: "desc" }, skip: (pageOf(query) - 1) * size, take: size, select: { id: true, name: true, email: true, phone: true, createdAt: true } }),
    db.user.count({ where }),
  ]);
  const totals = await db.order.groupBy({ by: ["customerId"], where: { customerId: { in: rows.map((u) => u.id) }, status: { not: "CANCELLED" } }, _count: true, _sum: { total: true }, _max: { createdAt: true } });
  return (
    <>
      <Head title="Customers" lead={`${count} ${q ? "found" : "registered"}. Walk-in guests are not listed here.`} />
      <form className="mb-5 flex max-w-lg items-end gap-2">
        <div className="grow"><label className="label" htmlFor="q">Name, phone or email</label><input id="q" name="q" type="search" className="field" defaultValue={q} /></div>
        <button className="btn">Search</button>
      </form>
      {!rows.length ? <Empty>{q ? "Nobody matches that search." : "No customers have registered yet."}</Empty> : (
        <TableBox label="Customers">
          <thead><tr><th>Name</th><th>Contact</th><th>Joined</th><th className="num">Orders</th><th className="num">Spent</th><th>Last order</th><th>Orders</th></tr></thead>
          <tbody>
            {rows.map((u) => {
              const t = totals.find((row) => row.customerId === u.id);
              return (
                <tr key={u.id}>
                  <td className="font-semibold">{u.name}</td>
                  <td>{u.email}<br /><span className="text-muted">{u.phone}</span></td>
                  <td className="whitespace-nowrap">{dateOnly(u.createdAt, s.timezone)}</td>
                  <td className="num">{t?._count ?? 0}</td><td className="num">{money(t?._sum.total ?? 0, s.currency)}</td>
                  <td className="whitespace-nowrap">{t?._max.createdAt ? dateOnly(t._max.createdAt, s.timezone) : "—"}</td>
                  <td>{u.phone && <Link className="link" href={`/admin/orders?view=all&q=${encodeURIComponent(u.phone)}`} aria-label={`Orders by ${u.name}`}>See</Link>}</td>
                </tr>
              );
            })}
          </tbody>
        </TableBox>
      )}
      <Pager query={query} count={count} size={size} />
    </>
  );
}
