import { z } from "zod";
import { counterSeats } from "./booking";

// Shared by the forms and the API. The API is the one that counts.
const text = (label: string, max: number, min = 1) => z.string({ error: `${label} is needed.` }).trim().min(min, min > 1 ? `${label} needs at least ${min} characters.` : `${label} is needed.`).max(max, `${label} can be up to ${max} characters.`);
const optional = (max: number) => z.string().trim().max(max, `Use up to ${max} characters.`).nullish().transform((v) => v || null);
export const phone = z.string({ error: "Phone number is needed." }).trim().regex(/^\+?[\d\s()-]{7,20}$/, "Write a phone number, like 0300 1234567.").refine((v) => v.replace(/\D/g, "").length >= 10, "That phone number looks too short.");
export const email = z.string({ error: "Email is needed." }).trim().toLowerCase().max(200).pipe(z.email("Write an email like name@example.com."));
export const password = z.string({ error: "Password is needed." }).min(10, "Use at least 10 characters.").max(200, "Use up to 200 characters.");
const id = z.string().min(1).max(60);
const amount = (label: string) => z.coerce.number({ error: `${label} must be a number.` }).min(0, `${label} cannot be below zero.`).max(9_999_999, `${label} is too large.`).transform((n) => Math.round(n * 100) / 100);
const amountOrNone = (label: string) => z.union([z.literal("").transform(() => null), z.null(), amount(label)]).optional().transform((v) => v ?? null);
const whole = (label: string, min: number, max: number) => z.coerce.number({ error: `${label} must be a number.` }).int(`${label} must be a whole number.`).min(min, `${label} must be ${min} or more.`).max(max, `${label} must be ${max} or less.`);
const wholeOrNone = (label: string, min: number, max: number) => z.union([z.literal("").transform(() => null), z.null(), whole(label, min, max)]).optional().transform((v) => v ?? null);
const link = z.union([z.literal("").transform(() => null), z.null(), z.string().trim().max(500).regex(/^https:\/\//, "The link must start with https://")]).optional().transform((v) => v ?? null);
const image = z.string().trim().max(500).regex(/^(\/food\/[\w.-]+|https:\/\/[\w-]+\.public\.blob\.vercel-storage\.com\/\S+)$/, "Upload the photo here, or use one already on the site.");
const dateOrNone = z.union([z.literal("").transform(() => null), z.null(), z.coerce.date()]).optional().transform((v) => v ?? null);

export const address = z.object({ label: text("Name", 40).default("Home"), line1: text("Address", 200, 5), line2: optional(200), zoneId: optional(60), instructions: optional(300), isDefault: z.boolean().default(false) });
export const register = z.object({ name: text("Name", 80, 2), email, phone, password, line1: optional(200), zoneId: optional(60) });
export const login = z.object({ email, password: z.string().min(1, "Password is needed.").max(200) });
export const forgot = z.object({ email });
export const reset = z.object({ token: z.string().min(20).max(100), password });
export const verify = z.object({ token: z.string().min(20).max(100) });
export const profile = z.object({ name: text("Name", 80, 2), phone });
export const changePassword = z.object({ current: z.string().min(1, "Write your current password.").max(200), password });
export const contact = z.object({ name: text("Name", 80, 2), email, phone: optional(30), subject: text("Subject", 120, 3), message: text("Message", 2000, 10) });
export const booking = z.object({
  date: z.string({ error: "Pick a day." }).regex(/^\d{4}-\d{2}-\d{2}$/, "Pick a day."),
  minutes: whole("Time", 0, 1439),
  seats: z.array(whole("Seat", 1, counterSeats)).min(1, "Pick at least one seat.").max(counterSeats).refine((s) => new Set(s).size === s.length, "Pick each seat once."),
  name: text("Name", 80, 2), phone, note: optional(300),
});
export const feedback = z.object({ rating: whole("Rating", 1, 5), comment: text("Comment", 600, 3) });

const selection = z.object({ productId: id, variantId: id.nullish(), optionIds: z.array(id).max(60).default([]), quantity: whole("Quantity", 1, 50), note: z.string().trim().max(200, "Keep the note under 200 characters.").optional() });
const orderType = z.enum(["DELIVERY", "PICKUP", "DINE_IN"]);
const manualDiscount = z.object({ type: z.enum(["PERCENT", "FIXED"]), value: amount("Discount") }).nullish();
export const quote = z.object({ source: z.enum(["WEB", "POS"]).default("WEB"), type: orderType, items: z.array(selection).max(60, "That is more dishes than one order can hold."), code: optional(40), zoneId: optional(60), manualDiscount, customerId: optional(60) });
export const checkout = z.object({
  idempotencyKey: z.uuid(), type: orderType, items: z.array(selection).min(1, "Your cart is empty.").max(60), code: optional(40), zoneId: optional(60),
  name: text("Name", 80, 2), phone, addressLine: optional(300), instructions: optional(300), tableNo: optional(20), method: z.enum(["COD", "COUNTER"]), expectedTotal: z.number(),
});
export const pos = z.object({
  idempotencyKey: z.uuid(), type: orderType, items: z.array(selection).min(1, "Add a dish first.").max(60), code: optional(40), zoneId: optional(60), manualDiscount,
  customerId: optional(60), name: optional(80), phone: z.union([z.literal(""), z.null(), phone]).optional().transform((v) => v || null), addressLine: optional(300), instructions: optional(300), tableNo: optional(20),
  method: z.enum(["COD", "COUNTER", "CASH"]), tendered: amountOrNone("Cash received"), expectedTotal: z.number(),
});
export const orderAction = z.discriminatedUnion("action", [
  z.object({ action: z.literal("status"), status: z.enum(["CONFIRMED", "PREPARING", "READY", "OUT_FOR_DELIVERY", "COMPLETED"]) }),
  z.object({ action: z.literal("cancel"), reason: text("Reason", 300, 3) }),
  z.object({ action: z.literal("assign"), riderId: id }),
  z.object({ action: z.literal("pay"), tendered: amountOrNone("Cash received") }),
]);
export const riderStep = z.object({ action: z.enum(["accept", "pickup", "deliver"]) });

const temperature = z.enum(["HOT", "COLD", "BOTH"]);
export const slugOf = (name: string) => name.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60);
export const category = z.object({ name: text("Name", 60, 2), description: optional(200), imageUrl: z.union([z.literal("").transform(() => null), z.null(), image]).optional().transform((v) => v ?? null), temperature, active: z.boolean() });
export const product = z.object({
  categoryId: id, name: text("Name", 80, 2), description: text("Description", 500, 5), basePrice: amount("Price"), discountedPrice: amountOrNone("Sale price"), temperature,
  prepMinutes: whole("Prep time", 1, 240), dietary: z.array(z.string().trim().min(1).max(30)).max(10), available: z.boolean(), featured: z.boolean(), seasonal: z.boolean(),
  images: z.array(z.object({ url: image, publicId: optional(200), alt: text("Photo description", 160), credit: optional(300) })).max(8),
  variants: z.array(z.object({ id: id.optional(), name: text("Size name", 40), priceDelta: z.coerce.number().min(-999_999).max(999_999), selectionCount: wholeOrNone("Choices", 1, 20), isDefault: z.boolean(), available: z.boolean() })).max(12),
  groupIds: z.array(id).max(20),
  recipe: z.array(z.object({ ingredientId: id, variantId: optional(60), quantity: z.coerce.number().positive("Recipe amounts must be above zero.").max(100_000) })).max(60),
}).refine((p) => p.discountedPrice === null || p.discountedPrice < p.basePrice, { path: ["discountedPrice"], message: "The sale price must be below the normal price." })
  .refine((p) => p.variants.every((v) => (p.discountedPrice ?? p.basePrice) + v.priceDelta >= 0), { path: ["variants"], message: "A size cannot bring the price below zero." });
export const modifierGroup = z.object({
  name: text("Name", 60, 2), internalName: text("Internal name", 80, 2), minSelect: whole("Minimum", 0, 30), maxSelect: whole("Maximum", 1, 30), countFromVariant: z.boolean(), showWhenOptionId: optional(60),
  options: z.array(z.object({ id: id.optional(), name: text("Option name", 60), priceDelta: amount("Extra price"), available: z.boolean(), isDefault: z.boolean(), requiresOptionId: optional(60) })).min(1, "Add at least one option.").max(40),
}).refine((g) => g.maxSelect >= g.minSelect, { path: ["maxSelect"], message: "The maximum cannot be below the minimum." })
  .refine((g) => g.options.length >= g.minSelect, { path: ["minSelect"], message: "There are fewer options than the minimum." });
export const discount = z.object({
  code: z.string().trim().toUpperCase().regex(/^[A-Z0-9]{3,20}$/, "Use 3 to 20 letters and numbers."), title: text("Title", 80, 3), description: optional(200), type: z.enum(["PERCENT", "FIXED"]), value: amount("Value").refine((n) => n > 0, "The value must be above zero."),
  minSubtotal: amount("Minimum order"), maxDiscount: amountOrNone("Maximum discount"), startsAt: dateOrNone, endsAt: dateOrNone, usageLimit: wholeOrNone("Total uses", 1, 1_000_000), perCustomerLimit: wholeOrNone("Uses per customer", 1, 1000), active: z.boolean(), isPublic: z.boolean(),
}).refine((d) => d.type === "FIXED" || d.value <= 100, { path: ["value"], message: "A percentage cannot be above 100." })
  .refine((d) => !d.startsAt || !d.endsAt || d.endsAt > d.startsAt, { path: ["endsAt"], message: "The end must be after the start." });
export const zone = z.object({ name: text("Name", 60, 2), fee: amount("Fee"), minOrder: amount("Minimum order"), freeAbove: amountOrNone("Free above"), etaMinutes: whole("Travel minutes", 1, 240), active: z.boolean() });
export const location = z.object({ name: text("Name", 80, 2), address: text("Address", 250, 5), phone: optional(30), mapUrl: link, note: optional(200), active: z.boolean() });
export const ingredient = z.object({ name: text("Name", 80, 2), unit: text("Unit", 12), lowStock: amount("Low-stock level"), unitCost: amount("Unit cost"), active: z.boolean() });
export const movement = z.object({ ingredientId: id, type: z.enum(["PURCHASE", "WASTE", "ADJUSTMENT"]), quantity: z.coerce.number({ error: "Quantity must be a number." }).min(0, "Quantity cannot be below zero.").max(1_000_000), note: optional(200) });
export const expense = z.object({ category: text("Category", 40, 2), description: text("Description", 200, 2), amount: amount("Amount").refine((n) => n > 0, "The amount must be above zero."), spentOn: z.coerce.date({ error: "Choose a date." }) });
export const staff = z.object({ name: text("Name", 80, 2), email, phone, role: z.enum(["OWNER", "MANAGER", "RIDER"]), active: z.boolean(), canManageInventory: z.boolean(), vehicle: optional(60), password: z.union([z.literal("").transform(() => undefined), password]).optional() });
export const flags = z.object({ available: z.boolean(), active: z.boolean(), featured: z.boolean(), published: z.boolean(), handled: z.boolean() }).partial();
export const reorder = z.object({ resource: z.enum(["categories", "products", "zones"]), ids: z.array(id).min(1).max(500) });
const colour = z.string().regex(/^#[0-9a-fA-F]{6}$/, "Use a colour like #C4125A.");
const minutes = z.number().int().min(0).max(2880);
export const settings = z.object({
  name: text("Name", 60, 2), nameUrdu: z.string().trim().max(60), tagline: text("Tagline", 140, 3), about: text("About", 2000, 10), logoUrl: z.union([z.literal("").transform(() => null), z.null(), image]), faviconUrl: z.union([z.literal("").transform(() => null), z.null(), image]),
  primaryColor: colour, secondaryColor: colour, accentColor: colour, coldAccentColor: colour, displayFont: z.enum(["dela", "hanken"]),
  email, phone, whatsapp: optional(30), address: text("Address", 250, 5), mapUrl: link, instagramUrl: link, facebookUrl: link, tiktokUrl: link,
  currency: z.string().regex(/^[A-Z]{3}$/, "Use a 3-letter code like PKR."), timezone: z.string().max(60).refine((z) => { try { new Intl.DateTimeFormat("en", { timeZone: z }); return true; } catch { return false; } }, "Use a timezone like Asia/Karachi."),
  taxLabel: text("Tax name", 30, 2), taxRate: z.coerce.number().min(0, "Tax cannot be below 0%.").max(50, "Tax cannot be above 50%."), acceptingOrders: z.boolean(), pauseMessage: optional(200),
  deliveryEnabled: z.boolean(), pickupEnabled: z.boolean(), dineInEnabled: z.boolean(), managerMaxDiscountPct: z.coerce.number().min(0).max(100), receiptFooter: z.string().trim().max(200),
  hours: z.array(z.object({ day: z.number().int().min(0).max(6), closed: z.boolean(), opensAt: minutes, closesAt: minutes })).length(7),
}).refine((s) => s.hours.every((h) => h.closed || (h.closesAt > h.opensAt && h.closesAt - h.opensAt <= 1440 && h.opensAt < 1440)), { path: ["hours"], message: "Each open day needs a closing time after its opening time." });
