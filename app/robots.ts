import type { MetadataRoute } from "next";
import { appUrl } from "@/lib/email";

export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", allow: "/", disallow: ["/admin", "/rider", "/api", "/account", "/cart", "/checkout", "/orders", "/receipt"] }, sitemap: appUrl("/sitemap.xml") };
}
