import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Band } from "@/components/site/band";
import { getSettings } from "@/lib/settings";

export async function generateMetadata(): Promise<Metadata> {
  const s = await getSettings();
  return { title: "About", description: s.about.slice(0, 155), alternates: { canonical: "/about" } };
}

const parts = [
  { src: "/food/story-flame.jpg", alt: "Flame under a pan in a kitchen", title: "The garam counter", text: "Karahi, nihari, tikka, naan, burgers and chai. Everything here is cooked after you order it, which is why each dish shows its minutes on the menu." },
  { src: "/food/mint-margarita.jpg", alt: "Mint margarita in a tall glass", title: "The thanda counter", text: "Lassi, mint margarita, shakes, scoops, kulfi and falooda. Drinks and ice cream are packed last, so they do not wait beside the hot food." },
  { src: "/food/story-pour.jpg", alt: "Tea being poured", title: "One kitchen between them", text: "Both counters work from the same order. You can mix hot and cold in one cart and it leaves in one go." },
];

export default async function AboutPage() {
  const s = await getSettings();
  return (
    <>
      <Band photo="seekh-kebab" title={s.tagline} lead={s.about} />
      <div className="wrap grid gap-14 py-12 lg:gap-20 lg:py-20">
        {parts.map((p, i) => (
          <section key={p.title} className="grid items-center gap-6 lg:grid-cols-2 lg:gap-14">
            <Image src={p.src} alt={p.alt} width={900} height={675} sizes="(min-width: 1024px) 45vw, 100vw" className={`aspect-4/3 w-full object-cover ${i % 2 ? "lg:order-2" : ""}`} />
            <div><h2 className="display text-3xl lg:text-5xl">{p.title}</h2><p className="mt-4 max-w-prose text-lg">{p.text}</p></div>
          </section>
        ))}
        <div className="flex flex-wrap gap-3"><Link className="btn" href="/menu">See the menu</Link><Link className="btn btn-line" href="/locations">Find us</Link></div>
      </div>
    </>
  );
}
