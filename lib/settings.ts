import "server-only";
import { unstable_cache } from "next/cache";
import { db } from "./db";
import { openState } from "./hours";

export async function loadSettings() {
  const [row, hours] = await Promise.all([
    db.restaurantSettings.findUniqueOrThrow({ where: { id: 1 } }),
    db.openingHour.findMany({ orderBy: { day: "asc" } }),
  ]);
  const { updatedAt: _updatedAt, taxRate, ...rest } = row;
  return { ...rest, taxRate: Number(taxRate), managerMaxDiscountPct: Number(rest.managerMaxDiscountPct), hours };
}
export type Settings = Awaited<ReturnType<typeof loadSettings>>;

/** For pages. Anything that changes money reads loadSettings() so it never sees an old value. */
export const getSettings = unstable_cache(loadSettings, ["settings"], { tags: ["settings"], revalidate: 300 });

export const loadZones = async () =>
  (await db.deliveryZone.findMany({ where: { active: true }, orderBy: { sortOrder: "asc" } }))
    .map((z) => ({ id: z.id, name: z.name, fee: Number(z.fee), minOrder: Number(z.minOrder), freeAbove: z.freeAbove === null ? null : Number(z.freeAbove), etaMinutes: z.etaMinutes }));
export const getZones = unstable_cache(loadZones, ["zones"], { tags: ["settings"], revalidate: 300 });
export type Zone = Awaited<ReturnType<typeof loadZones>>[number];

export const isOpen = (s: Settings) => openState(s.hours, s.timezone);

/** Ways to order that are switched on, in the order customers see them. */
export const orderTypes = (s: Pick<Settings, "deliveryEnabled" | "pickupEnabled" | "dineInEnabled">) =>
  (["DELIVERY", "PICKUP", "DINE_IN"] as const).filter((t) => ({ DELIVERY: s.deliveryEnabled, PICKUP: s.pickupEnabled, DINE_IN: s.dineInEnabled })[t]);
