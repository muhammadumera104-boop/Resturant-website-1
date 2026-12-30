"use client";
import { useState } from "react";
import type { Settings } from "@/lib/settings";
import { Check, patch, Pick, SaveBar, Text, useSave } from "./editor";
import { UploadButton } from "./upload";

const dayNames = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const toTime = (m: number) => `${String(Math.floor((m % 1440) / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
const toMinutes = (t: string) => { const [h, m] = t.split(":").map(Number); return h * 60 + m; };

const textFields = ["name", "nameUrdu", "tagline", "about", "logoUrl", "faviconUrl", "primaryColor", "secondaryColor", "accentColor", "coldAccentColor", "displayFont", "email", "phone", "whatsapp", "address", "mapUrl", "instagramUrl", "facebookUrl", "tiktokUrl", "currency", "timezone", "taxLabel", "taxRate", "pauseMessage", "managerMaxDiscountPct", "receiptFooter"] as const;
type TextField = (typeof textFields)[number];
const flagFields = ["acceptingOrders", "deliveryEnabled", "pickupEnabled", "dineInEnabled"] as const;

export function SettingsForm({ settings, uploads }: { settings: Settings; uploads: boolean }) {
  const [t, setT] = useState(() => Object.fromEntries(textFields.map((f) => [f, String(settings[f] ?? "")])) as Record<TextField, string>);
  const [flags, setFlags] = useState(() => Object.fromEntries(flagFields.map((f) => [f, settings[f]])) as Record<(typeof flagFields)[number], boolean>);
  const [hours, setHours] = useState(() => dayNames.map((_, day) => { const h = settings.hours.find((x) => x.day === day); return { day, closed: h?.closed ?? true, opens: toTime(h?.opensAt ?? 720), closes: toTime(h?.closesAt ?? 1380) }; }));
  const state = useSave();
  const field = (name: TextField) => ({ value: t[name], onChange: (value: string) => setT((old) => ({ ...old, [name]: value })) });
  const flag = (name: keyof typeof flags) => ({ checked: flags[name], onChange: (on: boolean) => setFlags((old) => ({ ...old, [name]: on })) });
  const colours: [TextField, string][] = [["primaryColor", "Garam colour"], ["accentColor", "Garam accent"], ["secondaryColor", "Thanda colour"], ["coldAccentColor", "Thanda accent"]];
  const pictures: [TextField, string][] = [["logoUrl", "Logo"], ["faviconUrl", "Browser tab icon"]];

  const save = () => state.save("/api/admin/settings", "PUT", {
    ...t, ...flags,
    hours: hours.map(({ day, closed, opens, closes }) => {
      const opensAt = toMinutes(opens), closesAt = toMinutes(closes);
      // A closing time at or before opening means the next morning.
      return { day, closed, opensAt, closesAt: closesAt <= opensAt ? closesAt + 1440 : closesAt };
    }),
  });

  return (
    <form className="grid gap-8" onSubmit={(e) => { e.preventDefault(); void save(); }}>
      <Section title="Orders">
        <Check label="Taking online orders" {...flag("acceptingOrders")} />
        <Check label="Delivery" {...flag("deliveryEnabled")} />
        <Check label="Pickup" {...flag("pickupEnabled")} />
        <Check label="Dine in" {...flag("dineInEnabled")} />
        <Text className="sm:col-span-2 lg:col-span-4" label="Message while orders are paused" hint="Shown at the top of the site when online orders are off." maxLength={200} {...field("pauseMessage")} />
      </Section>
      <Section title="Brand">
        <Text label="Name" required maxLength={60} {...field("name")} />
        <Text label="Name in Urdu" maxLength={60} {...field("nameUrdu")} />
        <Text className="sm:col-span-2" label="Tagline" required maxLength={140} {...field("tagline")} />
        <Text className="sm:col-span-2 lg:col-span-4" label="About" area required maxLength={2000} {...field("about")} />
        {colours.map(([name, label]) => <Text key={name} type="color" label={label} {...field(name)} />)}
        <Pick label="Heading font" options={[{ value: "dela", label: "Dela Gothic One" }, { value: "hanken", label: "Hanken Grotesk" }]} {...field("displayFont")} />
        {pictures.map(([name, label]) => (
          <div key={name} className="grid content-start gap-2 sm:col-span-2">
            <span className="label">{label}</span>
            {/* eslint-disable-next-line @next/next/no-img-element -- owner's logo can be any size or shape */}
            {t[name] ? <img src={t[name]} alt={`Current ${label.toLowerCase()}`} className="h-14 w-fit" /> : <span className="hint">Using the built-in {label.toLowerCase()}.</span>}
            {t[name] && <button type="button" className="btn btn-line btn-small w-fit" onClick={() => field(name).onChange("")}>Go back to the built-in one</button>}
            <UploadButton label={`Upload ${label.toLowerCase()}`} enabled={uploads} onDone={(photo) => field(name).onChange(photo.url)} />
          </div>
        ))}
      </Section>
      <Section title="Contact and social">
        <Text label="Email" type="email" required {...field("email")} />
        <Text label="Phone" type="tel" required {...field("phone")} />
        <Text label="WhatsApp" type="tel" {...field("whatsapp")} />
        <Text label="Address" required maxLength={250} {...field("address")} />
        <Text label="Google Maps link" type="url" {...field("mapUrl")} />
        <Text label="Instagram link" type="url" {...field("instagramUrl")} />
        <Text label="Facebook link" type="url" {...field("facebookUrl")} />
        <Text label="TikTok link" type="url" {...field("tiktokUrl")} />
      </Section>
      <section className="grid gap-3" aria-labelledby="hours">
        <h2 id="hours" className="text-xl font-bold">Opening hours</h2>
        <p className="hint">Closing after midnight is fine: 12:00 to 01:00 means open until 1 at night.</p>
        <ul className="panel divide-y divide-line px-4">
          {hours.map((h, i) => (
            <li key={h.day} className="grid items-center gap-3 py-3 sm:grid-cols-[8rem_8rem_1fr_1fr]">
              <strong>{dayNames[h.day]}</strong>
              <Check label="Open" checked={!h.closed} onChange={(on) => setHours(patch(hours, i, { closed: !on }))} />
              {!h.closed && <>
                <Text hideLabel type="time" required label={`${dayNames[h.day]} opens`} value={h.opens} onChange={(opens) => setHours(patch(hours, i, { opens }))} />
                <Text hideLabel type="time" required label={`${dayNames[h.day]} closes`} value={h.closes} onChange={(closes) => setHours(patch(hours, i, { closes }))} />
              </>}
            </li>
          ))}
        </ul>
      </section>
      <Section title="Money and receipts">
        <Text label="Currency code" required maxLength={3} hint="Like PKR" {...field("currency")} />
        <Text label="Time zone" required hint="Like Asia/Karachi" {...field("timezone")} />
        <Text label="Tax name" required {...field("taxLabel")} />
        <Text label="Tax %" inputMode="decimal" required {...field("taxRate")} />
        <Text label="Most a manager can discount %" type="number" min={0} required {...field("managerMaxDiscountPct")} />
        <Text className="sm:col-span-2 lg:col-span-3" label="Line at the bottom of receipts" maxLength={200} {...field("receiptFooter")} />
      </Section>
      <SaveBar state={state} label="Save settings" />
    </form>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return <section className="grid gap-3"><h2 className="text-xl font-bold">{title}</h2><div className="panel grid gap-4 p-4 sm:grid-cols-2 lg:grid-cols-4">{children}</div></section>;
}
