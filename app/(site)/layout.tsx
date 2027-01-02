import { cookies } from "next/headers";
import { Footer } from "@/components/site/footer";
import { Header } from "@/components/site/header";
import { getUser, homeFor } from "@/lib/auth";
import { getSettings } from "@/lib/settings";

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const [s, user, jar] = await Promise.all([getSettings(), getUser(), cookies()]);
  return (
    <div className="site flex flex-1 flex-col">
      <Header name={s.name} logoUrl={s.logoUrl} temp={jar.get("temp")?.value === "cold" ? "cold" : "hot"}
        user={user && { name: user.name, home: homeFor(user.role) }} />
      {!s.acceptingOrders && (
        <p role="status" className="no-print bg-coal px-5 py-3 text-center font-semibold text-white">{s.pauseMessage || "We are not taking online orders right now. Please call us."}</p>
      )}
      <main id="main" tabIndex={-1} className="flex-1 outline-none">{children}</main>
      <Footer s={s} />
    </div>
  );
}
