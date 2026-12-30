"use client";
import { BarChart3, Boxes, CalendarDays, ClipboardList, History, LayoutDashboard, Menu, MessageSquare, Percent, Receipt, Settings, ShoppingBasket, SlidersHorizontal, Star, Tags, Users, UserCog, UtensilsCrossed, X, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

type Item = [href: string, label: string, icon: LucideIcon, ownerOnly?: boolean];
const groups: [string, Item[]][] = [
  ["Service", [["/admin", "Today", LayoutDashboard], ["/admin/orders", "Orders", ClipboardList], ["/admin/pos", "Counter (POS)", ShoppingBasket], ["/admin/bookings", "Bookings", CalendarDays]]],
  ["Menu", [["/admin/products", "Dishes", UtensilsCrossed], ["/admin/categories", "Categories", Tags], ["/admin/modifiers", "Choices & extras", SlidersHorizontal], ["/admin/inventory", "Stock", Boxes]]],
  ["People", [["/admin/customers", "Customers", Users], ["/admin/feedback", "Reviews", Star], ["/admin/messages", "Messages", MessageSquare], ["/admin/staff", "Staff", UserCog, true]]],
  ["Business", [["/admin/reports", "Reports", BarChart3], ["/admin/expenses", "Expenses", Receipt, true], ["/admin/discounts", "Offers & codes", Percent, true], ["/admin/settings", "Settings", Settings, true], ["/admin/audit", "Change history", History, true]]],
];

export function AdminNav({ owner, logo, foot }: { owner: boolean; logo: React.ReactNode; foot: React.ReactNode }) {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" className="icon-btn fixed left-3 top-3 z-40 bg-paper lg:hidden" aria-expanded={open} aria-controls="admin-nav" aria-label={open ? "Close menu" : "Open menu"} onClick={() => setOpen(!open)}>{open ? <X aria-hidden /> : <Menu aria-hidden />}</button>
      {open && <button type="button" tabIndex={-1} aria-hidden className="fixed inset-0 z-20 bg-black/50 lg:hidden" onClick={() => setOpen(false)} />}
      <nav id="admin-nav" aria-label="Back office" className={`${open ? "flex" : "hidden"} no-print fixed inset-y-0 left-0 z-30 w-64 flex-col overflow-y-auto bg-ink px-3 pb-4 pt-16 text-white lg:sticky lg:top-0 lg:flex lg:h-dvh lg:pt-5`}>
        <div className="px-3 pb-4">{logo}</div>
        {groups.map(([name, items]) => (
          <div key={name} className="mb-4">
            <p className="px-3 pb-1 text-sm font-semibold text-white/65">{name}</p>
            <ul>
              {items.filter((i) => owner || !i[3]).map(([href, label, Icon]) => {
                const here = href === "/admin" ? path === href : path === href || path.startsWith(`${href}/`);
                return (
                  <li key={href}>
                    <Link href={href} aria-current={here ? "page" : undefined} onClick={() => setOpen(false)} className={`flex min-h-11 items-center gap-3 rounded-md px-3 font-semibold ${here ? "bg-hot-accent text-on-hot-accent" : "hover:bg-white/10"}`}>
                      <Icon aria-hidden size={18} />{label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
        <div className="mt-auto border-t border-white/20 px-3 pt-4">{foot}</div>
      </nav>
    </>
  );
}
