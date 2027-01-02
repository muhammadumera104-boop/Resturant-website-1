import type { Metadata } from "next";
import { ApiForm } from "@/components/api-form";
import { Band } from "@/components/site/band";
import { Hours } from "@/components/site/footer";
import { getUser } from "@/lib/auth";
import { getSettings } from "@/lib/settings";

export async function generateMetadata(): Promise<Metadata> {
  const s = await getSettings();
  return { title: "Contact", description: `Call, email or write to ${s.name}. ${s.address}.`, alternates: { canonical: "/contact" } };
}

export default async function ContactPage() {
  const [s, user] = await Promise.all([getSettings(), getUser()]);
  const digits = (v: string) => v.replace(/[^\d+]/g, "");
  return (
    <>
      <Band photo="doodh-patti" title="Contact" lead="For an order that is already cooking, please call. It is quicker than a message." />
      <div className="wrap grid items-start gap-10 py-10 lg:grid-cols-[1fr_22rem] lg:py-16">
        <section className="panel p-5 lg:p-8">
          <h2 className="mb-5 text-2xl font-bold">Write to us</h2>
          <ApiForm url="/api/contact" submit="Send message" success="Message received. We will reply by email or phone." clear columns fields={[
            { name: "name", label: "Name", value: user?.name, autoComplete: "name", maxLength: 80 },
            { name: "phone", label: "Phone", type: "tel", value: user?.phone, autoComplete: "tel", hint: "Optional" },
            { name: "email", label: "Email", type: "email", value: user?.email, autoComplete: "email", wide: true },
            { name: "subject", label: "What is it about?", maxLength: 120, wide: true },
            { name: "message", label: "Message", type: "textarea", maxLength: 2000 },
          ]} />
        </section>
        <aside className="grid gap-8">
          <div><h2 className="text-xl font-bold">Call or email</h2><p className="mt-2 grid gap-1 text-lg"><a className="link" href={`tel:${digits(s.phone)}`}>{s.phone}</a><a className="link" href={`mailto:${s.email}`}>{s.email}</a>{s.whatsapp && <a className="link" href={`https://wa.me/${s.whatsapp.replace(/\D/g, "")}`}>WhatsApp</a>}</p></div>
          <div><h2 className="text-xl font-bold">Address</h2><p className="mt-2 text-lg">{s.address}</p></div>
          <div><h2 className="mb-2 text-xl font-bold">Opening hours</h2><Hours hours={s.hours} /></div>
        </aside>
      </div>
    </>
  );
}
