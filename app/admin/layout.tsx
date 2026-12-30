import type { Metadata } from "next";
import Link from "next/link";
import { ActionButton } from "@/components/action-button";
import { Bell } from "@/components/admin/bell";
import { AdminNav } from "@/components/admin/nav";
import { Logo } from "@/components/logo";
import { requirePage } from "@/lib/auth";
import { getSettings } from "@/lib/settings";

export async function generateMetadata(): Promise<Metadata> {
  const { name } = await getSettings();
  // Its own template: a plain title here would drop the brand from every page below.
  return { title: { default: `Back office | ${name}`, template: `%s | ${name}` }, robots: { index: false } };
}

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  // Every page below checks again: a layout alone does not protect a page.
  const user = await requirePage(["OWNER", "MANAGER"], "/admin");
  const s = await getSettings();
  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[16rem_1fr]">
      <AdminNav owner={user.role === "OWNER"} logo={<Logo name={s.name} logoUrl={s.logoUrl} />} foot={
        <>
          <p className="font-bold">{user.name}</p>
          <p className="mb-3 text-sm text-white/65">{user.role === "OWNER" ? "Owner" : "Manager"}</p>
          <div className="flex flex-wrap items-start gap-x-4 gap-y-1 text-white">
            <Link href="/" className="inline-flex min-h-11 items-center underline">See the website</Link>
            <Link href="/change-password" className="inline-flex min-h-11 items-center underline">Change password</Link>
            <ActionButton url="/api/auth/logout" goTo="/login" className="min-h-11 underline">Log out</ActionButton>
          </div>
        </>} />
      <div className="min-w-0">
        <div className="no-print sticky top-0 z-10 flex h-16 items-center justify-end gap-3 border-b border-line bg-paper px-4 lg:px-8">
          {!s.acceptingOrders && <span className="tag mr-auto ml-14 lg:ml-0">Web orders paused</span>}
          <Bell />
        </div>
        <main id="main" className="mx-auto max-w-[90rem] p-4 pb-16 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
