"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

export function TabLinks({ links }: { links: [href: string, label: string][] }) {
  const path = usePathname();
  return (
    <nav aria-label="Section" className="no-bar flex gap-1 overflow-x-auto border-b border-line">
      {links.map(([href, label]) => (
        <Link key={href} href={href} aria-current={path === href ? "page" : undefined} className="flex min-h-11 items-center whitespace-nowrap border-b-4 border-transparent px-4 font-semibold hover:bg-steel aria-[current=page]:border-world">{label}</Link>
      ))}
    </nav>
  );
}
