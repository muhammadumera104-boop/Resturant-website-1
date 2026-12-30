import type { Field } from "@/components/api-form";

type Saved = { label: string; line1: string; line2: string | null; zoneId: string | null; instructions: string | null; isDefault: boolean };

export const addressFields = (zones: { id: string; name: string }[], a?: Saved): Field[] => [
  { name: "label", label: "Call it", value: a?.label ?? "Home", maxLength: 40 },
  { name: "zoneId", label: "Area", type: "select", value: a?.zoneId, options: [{ value: "", label: "Choose your area" }, ...zones.map((z) => ({ value: z.id, label: z.name }))] },
  { name: "line1", label: "House, street, block", value: a?.line1, autoComplete: "address-line1", maxLength: 200, wide: true },
  { name: "line2", label: "Landmark", value: a?.line2, hint: "Optional", maxLength: 200 },
  { name: "instructions", label: "Directions for the rider", value: a?.instructions, hint: "Optional", maxLength: 300 },
  { name: "isDefault", label: "Use this address first", type: "checkbox", value: a?.isDefault, wide: true },
];
