import Link from "next/link";
import { Logo } from "@/components/logo";
import { clock } from "@/lib/format";
import type { Settings } from "@/lib/settings";

export const days = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

/** Days with the same times are joined: "Monday to Thursday, 12:00 pm to 1:00 am". */
export function Hours({ hours }: { hours: Settings["hours"] }) {
  const week = [1, 2, 3, 4, 5, 6, 0].flatMap((d) => hours.filter((h) => h.day === d));
  const text = (h: Settings["hours"][number]) => (h.closed ? "Closed" : `${clock(h.opensAt)} to ${clock(h.closesAt)}`);
  const runs: { from: number; to: number; text: string }[] = [];
  for (const h of week) {
    const last = runs.at(-1);
    if (last?.text === text(h)) last.to = h.day; else runs.push({ from: h.day, to: h.day, text: text(h) });
  }
  return (
    <dl className="grid gap-2">
      {runs.map((r) => (
        <div key={r.from} className="flex flex-wrap justify-between gap-x-6">
          <dt>{r.from === r.to ? days[r.from] : `${days[r.from]} to ${days[r.to]}`}</dt><dd className="font-semibold tabular-nums">{r.text}</dd>
        </div>
      ))}
    </dl>
  );
}

export function Footer({ s }: { s: Settings }) {
  const social = [["Instagram", s.instagramUrl], ["Facebook", s.facebookUrl], ["TikTok", s.tiktokUrl]].filter((x): x is [string, string] => Boolean(x[1]));
  const columns = [
    ["Order", [["/menu", "Full menu"], ["/offers", "Offers"], ["/dastarkhwan", "Dastarkhwan"], ["/chai", "How chai is made"], ["/cart", "Cart"], ["/account/orders", "Track an order"]]],
    ["Restaurant", [["/reserve", "Book a table"], ["/about", "About"], ["/locations", "Locations"], ["/contact", "Contact"], ["/faq", "Questions"], ["/privacy", "Privacy"], ["/credits", "Photo credits"]]],
  ] as const;
  return (
    <footer style={{ viewTransitionName: "site-footer" }} className="no-print mt-auto border-t border-line bg-steel text-ink">
      <div className="wrap grid grid-cols-2 gap-x-6 gap-y-8 py-10 lg:grid-cols-[1.6fr_1fr_1fr_1.6fr]">
        <div className="col-span-2 lg:col-span-1">
          <Logo name={s.name} logoUrl={s.logoUrl} />
          <p lang="ur" dir="rtl" className="urdu mt-3 w-fit text-2xl">{s.nameUrdu}</p>
          <address className="mt-4 grid gap-1 not-italic">
            <span>{s.address}</span>
            <a className="link w-fit py-1" href={`tel:${s.phone.replace(/[^+\d]/g, "")}`}>{s.phone}</a>
            <a className="link w-fit py-1" href={`mailto:${s.email}`}>{s.email}</a>
          </address>
        </div>
        {columns.map(([title, list]) => (
          <nav key={title} aria-label={title}>
            <h2 className="font-bold">{title}</h2>
            <ul className="mt-2">{list.map(([href, text]) => <li key={href}><Link href={href} className="inline-block py-1.5 text-muted hover:text-ink hover:underline">{text}</Link></li>)}</ul>
          </nav>
        ))}
        <div className="col-span-2 lg:col-span-1">
          <h2 className="mb-2 font-bold">Opening hours</h2>
          <Hours hours={s.hours} />
          {social.length > 0 && <p className="mt-5 flex gap-4">{social.map(([text, href]) => <a key={text} href={href} className="link py-1" rel="noreferrer" target="_blank">{text}</a>)}</p>}
        </div>
      </div>
      <p className="wrap border-t border-line py-4 text-sm text-muted">© {new Date().getFullYear()} {s.name}. Prices are in {s.currency}.</p>
    </footer>
  );
}
