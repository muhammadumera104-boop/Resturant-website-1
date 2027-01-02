"use client";
import { Menu, ShoppingBag, UserRound, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Logo } from "@/components/logo";
import { useCart } from "./cart";
import { TempSwitch, type Temp } from "./temp-switch";

const links = [["/menu", "Menu"], ["/dastarkhwan", "Dastarkhwan"], ["/reserve", "Book a table"], ["/offers", "Offers"], ["/about", "About"], ["/locations", "Locations"], ["/contact", "Contact"]] as const;

export function Header({ name, logoUrl, temp, user }: { name: string; logoUrl: string | null; temp: Temp; user: { name: string; home: string } | null }) {
  const path = usePathname();
  const [openOn, setOpenOn] = useState<string | null>(null);
  const open = openOn === path; // Moving to another page closes the menu.
  const count = useCart().lines.reduce((n, l) => n + l.quantity, 0);
  const account = user ? { href: user.home, text: user.name.split(" ")[0] } : { href: "/login", text: "Log in" };
  const current = (href: string) => (path === href || path.startsWith(`${href}/`) ? "page" as const : undefined);
  return (
    <header style={{ viewTransitionName: "site-header" }} className="no-print site-header sticky top-0 z-40" data-open={open || undefined} onKeyDown={(e) => e.key === "Escape" && setOpenOn(null)}>
      <a href="#main" className="btn absolute left-2 top-2 z-50 -translate-y-24 focus:translate-y-0">Skip to content</a>
      <div className="wrap flex h-16 items-center gap-3 max-[360px]:gap-1">
        <Link href="/" aria-label={`${name}, home`} className="mr-auto"><Logo name={name} logoUrl={logoUrl} /></Link>
        <nav aria-label="Main" className="hidden gap-1 xl:flex">
          {links.map(([href, text]) => (
            <Link key={href} href={href} aria-current={current(href)}
              className="px-3 py-2 font-semibold decoration-glow decoration-4 underline-offset-8 hover:underline aria-[current=page]:underline">{text}</Link>
          ))}
        </nav>
        <TempSwitch initial={temp} className="hidden md:inline-flex" />
        <Link href={account.href} className="hidden min-h-11 items-center gap-2 px-2 font-semibold hover:underline md:inline-flex">
          <UserRound size={20} aria-hidden />{account.text}
        </Link>
        <Link href="/cart" className="btn relative px-3!" aria-label={`Cart, ${count} ${count === 1 ? "item" : "items"}`}>
          <ShoppingBag size={20} aria-hidden /><span className="tabular-nums">{count}</span>
        </Link>
        <button type="button" className="icon-btn xl:hidden" aria-expanded={open} aria-controls="mobile-menu" aria-label={open ? "Close menu" : "Open menu"}
          onClick={() => setOpenOn(open ? null : path)}>{open ? <X /> : <Menu />}</button>
      </div>
      {open && (
        <nav id="mobile-menu" aria-label="Main" className="wrap grid gap-1 border-t border-line py-4 xl:hidden">
          {[...links, [account.href, user ? "My account" : "Log in"] as const].map(([href, text]) => (
            <Link key={href} href={href} aria-current={current(href)} onClick={() => setOpenOn(null)} className="display py-3 text-2xl aria-[current=page]:text-glow">{text}</Link>
          ))}
          <TempSwitch initial={temp} className="mt-3 inline-flex justify-self-start md:hidden" />
        </nav>
      )}
    </header>
  );
}
