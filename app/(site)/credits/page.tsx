import type { Metadata } from "next";
import { Band } from "@/components/site/band";
import photos from "@/prisma/photos.json";

export const metadata: Metadata = { title: "Photo credits", alternates: { canonical: "/credits" } };

export default function CreditsPage() {
  return (
    <>
      <Band photo="chicken-tikka" title="Photo credits" lead="Every food photo here was taken by a person with a camera. Some were cropped or cut out from their background." />
      <ul className="wrap columns-1 gap-10 py-10 md:columns-2 lg:columns-3">
        {Object.entries(photos as Record<string, { by: string; url: string; license: string }>).map(([slug, p]) => (
          <li key={slug} className="mb-3 break-inside-avoid"><a className="link capitalize" href={p.url} target="_blank" rel="noreferrer">{slug.replaceAll("-", " ")}</a><span className="block text-muted">{p.by} · {p.license}</span></li>
        ))}
      </ul>
    </>
  );
}
