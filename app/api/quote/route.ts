import { rateLimit, route } from "@/lib/api";
import { quote } from "@/lib/orders";
import { quote as schema } from "@/lib/schemas";

export const POST = route({ schema }, async ({ body, user }) => {
  const staff = user?.role === "OWNER" || user?.role === "MANAGER";
  // Codes could be guessed here, so signed-out visitors get a limit.
  if (!staff) await rateLimit("quote", 240, 600, user?.id);
  const { customerId, manualDiscount, ...input } = body;
  const pos = staff && body.source === "POS";
  const q = await quote({ ...input, source: pos ? "POS" : "WEB", manualDiscount: pos ? manualDiscount : null }, user, pos ? customerId : user?.role === "CUSTOMER" ? user.id : null);
  return {
    totals: q.totals, problems: [...new Set(q.problems)], codeError: q.codeError, discountLabel: q.discount?.label ?? null, etaMinutes: q.etaMinutes, taxRate: q.taxRate, taxLabel: q.taxLabel, currency: q.currency,
    lines: q.lines.map((l) => ({ ok: l.ok, error: l.errors[0]?.message ?? null, unitPrice: l.unitPrice, lineTotal: l.lineTotal })),
  };
});
