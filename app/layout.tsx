import type { Metadata, Viewport } from "next";
import { Marcellus, Hanken_Grotesk, Noto_Nastaliq_Urdu } from "next/font/google";
import { cookies } from "next/headers";
import type { CSSProperties } from "react";
import { textOn } from "@/lib/colour";
import { appUrl } from "@/lib/email";
import { getSettings } from "@/lib/settings";
import "./globals.css";

const marcellus = Marcellus({ weight: "400", subsets: ["latin"], variable: "--font-marcellus" });
const hanken = Hanken_Grotesk({ subsets: ["latin"], variable: "--font-body" });
const nastaliq = Noto_Nastaliq_Urdu({ subsets: ["arabic"], variable: "--font-nastaliq", preload: false });

export async function generateMetadata(): Promise<Metadata> {
  const s = await getSettings();
  return {
    metadataBase: new URL(appUrl("/")),
    title: { default: `${s.name}: ${s.tagline}`, template: `%s | ${s.name}` },
    description: s.about.slice(0, 200),
    icons: { icon: s.faviconUrl || "/icon.svg" },
    openGraph: { siteName: s.name, type: "website", images: ["/food/chicken-karahi.jpg"] },
  };
}
export const viewport: Viewport = { width: "device-width", initialScale: 1 };

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const [s, jar] = await Promise.all([getSettings(), cookies()]);
  const colours = {
    "--hot": s.primaryColor, "--cold": s.secondaryColor, "--hot-accent": s.accentColor, "--cold-accent": s.coldAccentColor,
    "--on-hot": textOn(s.primaryColor), "--on-cold": textOn(s.secondaryColor),
    "--on-hot-accent": textOn(s.accentColor), "--on-cold-accent": textOn(s.coldAccentColor),
    "--font-poster": s.displayFont === "hanken" ? "var(--font-body)" : "var(--font-marcellus)",
  } as CSSProperties;
  return (
    <html lang="en" data-temp={jar.get("temp")?.value === "cold" ? "cold" : "hot"} style={colours}
      className={`${marcellus.variable} ${hanken.variable} ${nastaliq.variable}`} suppressHydrationWarning>
      <body className="flex min-h-dvh flex-col">{children}</body>
    </html>
  );
}
