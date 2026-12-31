import type { Metadata } from "next";
import { Band } from "@/components/site/band";
import { Hours } from "@/components/site/footer";
import { db } from "@/lib/db";
import { money } from "@/lib/format";
import { getSettings, getZones } from "@/lib/settings";

export async function generateMetadata(): Promise<Metadata> {
  const s = await getSettings();
  return { title: "Locations and delivery areas", description: `Where to find ${s.name}, opening hours, and the areas we deliver to.`, alternates: { canonical: "/locations" } };
}

export default async function LocationsPage() {
  const [s, zones, places] = await Promise.all([getSettings(), getZones(), db.location.findMany({ where: { active: true }, orderBy: { sortOrder: "asc" } })]);
  return (
    <>
      <Band title="Find us" side="cold" lead="Come to the counter, collect, or have it brought to you." />
      <div className="wrap grid items-start gap-12 py-10 lg:grid-cols-2 lg:py-16">
        <section className="grid min-w-0 gap-6">
          {(places.length ? places : [{ id: "main", name: s.name, address: s.address, phone: s.phone, mapUrl: s.mapUrl, note: null }]).map((p) => (
            <article key={p.id} className="panel p-6">
              <h2 className="text-2xl font-bold">{p.name}</h2>
              <address className="mt-2 text-lg not-italic">{p.address}</address>
              {p.note && <p className="mt-1">{p.note}</p>}
              <div className="mt-4 flex flex-wrap gap-3">
                <a className="btn" target="_blank" rel="noreferrer" href={p.mapUrl ?? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(p.address)}`}>Open in Maps</a>
                {p.phone && <a className="btn btn-line" href={`tel:${p.phone.replace(/[^\d+]/g, "")}`}>Call</a>}
              </div>
            </article>
          ))}
          <div><h2 className="mb-2 text-xl font-bold">Opening hours</h2><Hours hours={s.hours} /></div>
        </section>
        <section className="min-w-0">
          <h2 className="mb-4 text-2xl font-bold">Where we deliver</h2>
          <div className="overflow-x-auto" role="region" aria-label="Delivery areas" tabIndex={0}>
            <table className="table table-stack">
              <thead><tr><th>Area</th><th className="num">Fee</th><th className="num">Minimum</th><th className="num">Usual time</th></tr></thead>
              <tbody>{zones.map((z) => <tr key={z.id}><td>{z.name}{z.freeAbove !== null && <span className="hint block">Free above {money(z.freeAbove, s.currency)}</span>}</td><td className="num" data-label="Fee">{money(z.fee, s.currency)}</td><td className="num" data-label="Minimum">{money(z.minOrder, s.currency)}</td><td className="num" data-label="Usual time">{z.etaMinutes} min</td></tr>)}</tbody>
            </table>
          </div>
        </section>
      </div>
    </>
  );
}
