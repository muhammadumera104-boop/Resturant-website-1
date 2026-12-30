import type { Metadata } from "next";
import Link from "next/link";
import { Band } from "@/components/site/band";
import { getSettings, orderTypes } from "@/lib/settings";

export const metadata: Metadata = { title: "Questions", description: "Ordering, payment, delivery, changes and allergies.", alternates: { canonical: "/faq" } };

export default async function FaqPage() {
  const s = await getSettings();
  const types = orderTypes(s) as string[];
  const all: [string, React.ReactNode][] = [
    ["Do I need an account to order?", <>You can look around and fill the cart without one. To place the order you <Link className="link" href="/register">make an account</Link>, so the rider has a name, phone number and address.</>],
    ["How do I pay?", <>{types.includes("DELIVERY") && "Cash to the rider for delivery. "}Pay at the counter when you collect or eat here. We do not take card payments on this website.</>],
    ["Where do you deliver?", <>Fees, minimum orders and usual times for every area are on the <Link className="link" href="/locations">locations page</Link>.</>],
    ["Can I change or cancel an order?", <>You can cancel from the order page until the kitchen confirms it. After that, call {s.phone}.</>],
    ["How do I follow my order?", "Open it from your account. The page updates by itself while the food is being cooked and delivered."],
    ["Can I choose how spicy it is?", "Dishes that can be adjusted show the choice on their page. For anything else, use the note box on the dish."],
    ["I have an allergy. What should I do?", <>Call {s.phone} before ordering. Nuts, dairy, gluten and egg are all used in one kitchen, so we cannot promise that a dish is free of any of them.</>],
    ["My code does not work.", "Most codes have a minimum order, an end date, or a limit per person. The cart tells you which one it is."],
  ];
  return (
    <>
      <Band title="Questions" side="cold" />
      <div className="wrap max-w-3xl py-10 lg:py-16">
        {all.map(([q, a]) => (
          <details key={q} className="border-b border-line">
            <summary className="flex min-h-14 cursor-pointer items-center py-3 text-lg font-bold">{q}</summary>
            <p className="pb-5 text-lg">{a}</p>
          </details>
        ))}
        <p className="mt-8 text-lg">Something else? <Link className="link" href="/contact">Write to us</Link>.</p>
      </div>
    </>
  );
}
