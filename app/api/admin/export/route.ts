import { route } from "@/lib/api";
import { db } from "@/lib/db";
import { AppError } from "@/lib/errors";
import { dayRange } from "@/lib/reports";
import { loadSettings } from "@/lib/settings";

const cell = (value: unknown) => {
  const text = value === null || value === undefined ? "" : value instanceof Date ? value.toISOString() : String(value);
  // Spreadsheets run cells that start with these characters as formulas.
  const safe = typeof value === "string" && /^[=+\-@\t\r]/.test(text) ? `'${text}` : text;
  return /[",\r\n]/.test(safe) ? `"${safe.replaceAll('"', '""')}"` : safe;
};

export const GET = route({ roles: ["OWNER", "MANAGER"] }, async ({ request, user }) => {
  const query = request.nextUrl.searchParams;
  const type = query.get("type") ?? "orders";
  if (type !== "orders" && type !== "items" && user.role !== "OWNER") throw new AppError("Your account cannot do this.", 403);
  const { timezone } = await loadSettings();
  const { from, to, start, end } = dayRange(query.get("from"), query.get("to"), timezone);
  const createdAt = { gte: start, lt: end };
  let rows: unknown[][];
  if (type === "orders") {
    const orders = await db.order.findMany({ where: { createdAt }, include: { payment: true }, orderBy: { createdAt: "asc" } });
    rows = [["Order", "Placed at (UTC)", "Source", "Type", "Status", "Customer", "Phone", "Subtotal", "Discount", "Code", "Delivery", "Tax", "Total", "Payment", "Payment status", "Demo"], ...orders.map((o) => [o.number, o.createdAt, o.source, o.type, o.status, o.customerName, o.customerPhone, Number(o.subtotal), Number(o.discountTotal), o.discountLabel, Number(o.deliveryFee), Number(o.taxTotal), Number(o.total), o.payment?.method, o.payment?.status, o.isDemo ? "yes" : "no"])];
  } else if (type === "items") {
    const items = await db.orderItem.findMany({ where: { order: { createdAt, status: { not: "CANCELLED" } } }, include: { order: { select: { number: true, createdAt: true } }, modifiers: true }, orderBy: { order: { createdAt: "asc" } } });
    rows = [["Order", "Placed at (UTC)", "Category", "Dish", "Size", "Options", "Quantity", "Unit price", "Line total"], ...items.map((i) => [i.order.number, i.order.createdAt, i.categoryName, i.productName, i.variantName, i.modifiers.map((m) => m.optionName).join("; "), i.quantity, Number(i.unitPrice), Number(i.lineTotal)])];
  } else if (type === "expenses") {
    const expenses = await db.expense.findMany({ where: { spentOn: { gte: new Date(from), lte: new Date(to) } }, orderBy: { spentOn: "asc" } });
    rows = [["Date", "Category", "Description", "Amount", "Demo"], ...expenses.map((e) => [e.spentOn.toISOString().slice(0, 10), e.category, e.description, Number(e.amount), e.isDemo ? "yes" : "no"])];
  } else if (type === "customers") {
    const customers = await db.user.findMany({ where: { role: "CUSTOMER" }, include: { _count: { select: { orders: true } } }, orderBy: { createdAt: "asc" } });
    rows = [["Name", "Email", "Phone", "Joined (UTC)", "Orders"], ...customers.map((c) => [c.name, c.email, c.phone, c.createdAt, c._count.orders])];
  } else throw new AppError("Not found.", 404);
  // The BOM makes Excel read the file as UTF-8.
  return new Response("\uFEFF" + rows.map((r) => r.map(cell).join(",")).join("\r\n"), { headers: { "content-type": "text/csv; charset=utf-8", "content-disposition": `attachment; filename="${type}-${from}-to-${to}.csv"` } });
});
