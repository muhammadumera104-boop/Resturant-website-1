import type { Metadata } from "next";
import Link from "next/link";
import { ActionButton } from "@/components/action-button";
import { Bell } from "@/components/admin/bell";
import { Logo } from "@/components/logo";
import { TabLinks } from "@/components/tab-links";
import { requirePage } from "@/lib/auth";
import { getSettings } from "@/lib/settings";

export async function generateMetadata(): Promise<Metadata> {
  const { name } = await getSettings();
  // Its own template: a plain title here would drop the brand from every page below.
  return { title: { default: `Rider | ${name}`, template: `%s | ${name}` }, robots: { index: false } };
}

export default async function RiderLayout({ children }: { children: React.ReactNode }) {
  const user = await requirePage(["RIDER"], "/rider");
  const s = await getSettings();
  return (
    <div className="mx-auto min-h-dvh max-w-xl">
      <header className="sticky top-0 z-10 bg-paper">
        <div className="flex h-16 items-center gap-3 px-4"><Logo name={s.name} logoUrl={s.logoUrl} /><span className="ml-auto truncate font-semibold">{user.name}</span><Bell /></div>
        <TabLinks links={[["/rider", "My deliveries"], ["/rider/history", "History"]]} />
      </header>
      <main id="main" className="p-4 pb-10">{children}</main>
      <footer className="space-y-2 px-4 pb-10"><Link href="/change-password" className="btn btn-line w-full">Change password</Link><ActionButton url="/api/auth/logout" goTo="/login" className="btn btn-line w-full">Log out</ActionButton></footer>
    </div>
  );
}
