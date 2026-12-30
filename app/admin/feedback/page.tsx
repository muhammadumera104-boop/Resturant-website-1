import Link from "next/link";
import { Remove, Toggle } from "@/components/admin/row";
import { Empty, Head } from "@/components/admin/ui";
import { pageOf, Pager } from "@/components/pager";
import { requirePage } from "@/lib/auth";
import { db } from "@/lib/db";
import { dateOnly } from "@/lib/format";
import { getSettings } from "@/lib/settings";

const size = 20;

export const metadata = { title: "Reviews" };

export default async function FeedbackPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  await requirePage(["OWNER", "MANAGER"], "/admin/feedback");
  const query = await searchParams;
  const s = await getSettings();
  const [rows, all] = await Promise.all([
    db.feedback.findMany({ orderBy: { createdAt: "desc" }, skip: (pageOf(query) - 1) * size, take: size, include: { order: { select: { id: true, number: true } } } }),
    db.feedback.aggregate({ where: { isSample: false }, _avg: { rating: true }, _count: true }),
  ]);
  const count = await db.feedback.count();
  return (
    <>
      <Head title="Reviews" lead={all._count ? `${all._avg.rating!.toFixed(1)} out of 5 from ${all._count} real ${all._count === 1 ? "review" : "reviews"}. Published ones show on the home page.` : "Customers can review an order once it is completed. Published reviews show on the home page."} />
      {!rows.length ? <Empty>No reviews yet.</Empty> : (
        <ul className="grid gap-4 lg:grid-cols-2">
          {rows.map((f) => (
            <li key={f.id} className="panel flex flex-col gap-3 p-5">
              <p className="flex flex-wrap items-center gap-x-3 gap-y-1"><strong>{f.name}</strong><span>{f.rating} out of 5</span><span className="text-muted">{dateOnly(f.createdAt, s.timezone)}</span>{f.isSample && <span className="tag">Sample</span>}</p>
              <p className="grow whitespace-pre-wrap break-words">{f.comment}</p>
              <div className="flex flex-wrap items-center gap-2">
                <Toggle resource="feedback" id={f.id} flag="published" on={f.published} name={`Review by ${f.name}`} words={["Published", "Not published"]} />
                <Remove resource="feedback" id={f.id} name={`the review by ${f.name}`} />
                {f.order && <Link className="link" href={`/admin/orders/${f.order.id}`}>Order {f.order.number}</Link>}
              </div>
            </li>
          ))}
        </ul>
      )}
      <Pager query={query} count={count} size={size} />
    </>
  );
}
