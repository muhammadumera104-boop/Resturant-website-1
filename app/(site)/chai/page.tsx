import type { Metadata } from "next";
import { ChaiSteps } from "@/components/site/chai-steps";
import { dishPicker } from "@/lib/dishes";
import { getMenu } from "@/lib/menu";
import { getSettings } from "@/lib/settings";

export async function generateMetadata(): Promise<Metadata> {
  const s = await getSettings();
  return { title: "How we make chai", description: `Doodh patti, masala and Kashmiri chai at ${s.name}, step by step from the boil to the first sip.`, alternates: { canonical: "/chai" } };
}

export default async function ChaiPage() {
  const [s, { products }] = await Promise.all([getSettings(), getMenu()]);
  return <ChaiSteps cups={dishPicker(products, s.currency)(["doodh-patti", "masala-chai", "kashmiri-chai"])} />;
}
