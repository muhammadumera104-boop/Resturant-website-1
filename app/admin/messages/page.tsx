import { Toggle } from "@/components/admin/row";
import { Empty, Head } from "@/components/admin/ui";
import { pageOf, Pager } from "@/components/pager";
import { requirePage } from "@/lib/auth";
import { db } from "@/lib/db";
import { dateTime } from "@/lib/format";
import { getSettings } from "@/lib/settings";

const size = 20;

export const metadata = { title: "Messages" };

export default async function Messages({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  await requirePage(["OWNER", "MANAGER"], "/admin/messages");
  const query = await searchParams;
  const s = await getSettings();
  const [rows, count] = await Promise.all([
    db.contactMessage.findMany({ orderBy: [{ handledAt: { sort: "asc", nulls: "first" } }, { createdAt: "desc" }], skip: (pageOf(query) - 1) * size, take: size }),
    db.contactMessage.count(),
  ]);
  return (
    <>
      <Head title="Messages" lead="Sent from the Contact page. Open ones come first." />
      {!rows.length ? <Empty>No messages yet.</Empty> : (
        <ul className="grid gap-4">
          {rows.map((m) => (
            <li key={m.id} className="panel p-5">
              <h2 className="text-xl font-bold">{m.subject}</h2>
              <p className="text-muted">{m.name}, {dateTime(m.createdAt, s.timezone)}</p>
              <p className="my-3 max-w-3xl whitespace-pre-wrap break-words">{m.message}</p>
              <div className="flex flex-wrap items-center gap-3">
                <a className="btn btn-line btn-small" href={`mailto:${encodeURIComponent(m.email)}?subject=${encodeURIComponent(`Re: ${m.subject}`)}`}>Reply by email</a>
                {m.phone && <a className="btn btn-line btn-small" href={`tel:${m.phone.replace(/[^\d+]/g, "")}`}>Call {m.phone}</a>}
                <Toggle resource="messages" id={m.id} flag="handled" on={Boolean(m.handledAt)} name={m.subject} words={["Done", "Open"]} />
              </div>
            </li>
          ))}
        </ul>
      )}
      <Pager query={query} count={count} size={size} />
    </>
  );
}
