import type { Metadata } from "next";
import Link from "next/link";
import { Band } from "@/components/site/band";
import { emailReady } from "@/lib/email";
import { getSettings } from "@/lib/settings";

export const metadata: Metadata = { title: "Privacy", description: "What we keep about you when you order, who sees it, and how to have it removed.", alternates: { canonical: "/privacy" } };

export default async function PrivacyPage() {
  const s = await getSettings();
  const all: [string, React.ReactNode][] = [
    ["What we keep", "Your name, phone number, email, saved addresses, orders, reviews and any message you send us. Your password is stored only in a scrambled form that we cannot read."],
    ["Why we keep it", "To cook and deliver your order, to call you if something is wrong with it, and to keep the sales records a restaurant needs."],
    ["Who sees it", "Our owner and managers. A rider sees the name, phone number and address of the deliveries given to them. We do not sell your details or use them for advertising."],
    ["Where it is stored", `On the hosting and database services that run this website${emailReady ? ", and with the service that sends our emails" : ""}. They may be outside Pakistan.`],
    ["Cookies", "One cookie keeps you logged in, and one remembers whether you chose thanda or garam. Your cart is saved in your own browser. There are no advertising or tracking cookies."],
    ["Payment details", "We take cash only through this website, so we never ask for a card number."],
    ["Changing or removing your details", <>You can change your name, phone number and addresses in <Link className="link" href="/account/profile">your account</Link>. To have your account closed and your details removed, <Link className="link" href="/contact">write to us</Link> from the email on the account. We may have to keep the sales record of past orders.</>],
  ];
  return (
    <>
      <Band title="Privacy" lead={`How ${s.name} handles your details.`} side="cold" />
      <div className="wrap grid max-w-3xl gap-8 py-10 lg:py-16">
        {all.map(([title, text]) => (
          <section key={title}><h2 className="text-2xl font-bold">{title}</h2><p className="mt-2 text-lg">{text}</p></section>
        ))}
      </div>
    </>
  );
}
