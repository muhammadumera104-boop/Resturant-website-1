import type { MetadataRoute } from "next";
import { appUrl } from "@/lib/email";
import { getMenu } from "@/lib/menu";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const menu = await getMenu();
  return ["/", "/menu", "/offers", "/about", "/locations", "/contact", "/faq", "/privacy", "/chai", "/dastarkhwan", "/reserve", ...menu.categories.map((c) => `/menu/${c.slug}`), ...menu.products.map((p) => `/item/${p.slug}`)].map((path) => ({ url: appUrl(path) }));
}
