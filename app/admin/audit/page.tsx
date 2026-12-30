import { Empty, Head, TableBox } from "@/components/admin/ui";
import { pageOf, Pager } from "@/components/pager";
import { requirePage } from "@/lib/auth";
import { db } from "@/lib/db";
import { dateTime } from "@/lib/format";
import { getSettings } from "@/lib/settings";

const size = 50;

export const metadata = { title: "Change history" };

export default async function Audit({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  await requirePage(["OWNER"], "/admin/audit");
  const query = await searchParams;
  const s = await getSettings();
  const [rows, count] = await Promise.all([
    db.auditLog.findMany({ orderBy: [{ createdAt: "desc" }, { id: "desc" }], skip: (pageOf(query) - 1) * size, take: size, include: { actor: { select: { name: true } } } }),
    db.auditLog.count(),
  ]);
  return (
    <>
      <Head title="Change history" lead="Who changed what. Nobody can edit or delete these lines here." />
      {!rows.length ? <Empty>Nothing has been changed yet.</Empty> : (
        <TableBox label="Activity log">
          <thead><tr><th>When</th><th>Who</th><th>What</th></tr></thead>
          <tbody>{rows.map((a) => <tr key={a.id}><td className="whitespace-nowrap">{dateTime(a.createdAt, s.timezone)}</td><td>{a.actor?.name ?? "System"}</td><td>{a.summary}</td></tr>)}</tbody>
        </TableBox>
      )}
      <Pager query={query} count={count} size={size} />
    </>
  );
}
