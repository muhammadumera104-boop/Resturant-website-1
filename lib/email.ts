import "server-only";
import nodemailer from "nodemailer";
import { db } from "./db";
import { money, typeLabel } from "./format";
import { getSettings } from "./settings";

const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASSWORD, EMAIL_FROM } = process.env;
export const emailReady = Boolean(SMTP_HOST && SMTP_USER && SMTP_PASSWORD && EMAIL_FROM);
export const appUrl = (path = "") => `${process.env.APP_URL?.replace(/\/$/, "") ?? "http://localhost:3000"}${path}`;

const transport = emailReady ? nodemailer.createTransport({ host: SMTP_HOST, port: Number(SMTP_PORT || 587), secure: SMTP_PORT === "465", auth: { user: SMTP_USER, pass: SMTP_PASSWORD } }) : null;
const escape = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

type Mail = { to: string; subject: string; lines: string[]; action?: { label: string; url: string }; rows?: [string, string][] };

/** Returns false when nothing was sent. A failed email never breaks an order or a sign-up. */
export async function sendEmail({ to, subject, lines, action, rows = [] }: Mail): Promise<boolean> {
  if (!transport) {
    if (process.env.NODE_ENV !== "production") console.info(`[email is not set up] ${subject}${action ? ` -> ${action.url}` : ""}`);
    return false;
  }
  const s = await getSettings();
  const html = `<div style="background:#F3F5F4;padding:32px 16px;font-family:Helvetica,Arial,sans-serif;color:#16130F"><div style="max-width:520px;margin:auto;background:#fff;padding:32px">
<p style="margin:0 0 24px;font-size:22px;font-weight:800;color:${s.primaryColor}">${escape(s.name)}</p>
${lines.map((l) => `<p style="margin:0 0 14px;font-size:16px;line-height:1.5">${escape(l)}</p>`).join("")}
${rows.length ? `<table style="width:100%;border-collapse:collapse;font-size:15px;margin:8px 0 16px">${rows.map(([a, b]) => `<tr><td style="padding:7px 0;border-bottom:1px dashed #bbb">${escape(a)}</td><td style="padding:7px 0;border-bottom:1px dashed #bbb;text-align:right">${escape(b)}</td></tr>`).join("")}</table>` : ""}
${action ? `<p style="margin:24px 0"><a href="${escape(action.url)}" style="background:${s.primaryColor};color:#fff;text-decoration:none;padding:14px 22px;font-weight:700;display:inline-block">${escape(action.label)}</a></p>` : ""}
<p style="margin:24px 0 0;font-size:13px;color:#5b5750">${escape(s.name)}, ${escape(s.address)}. ${escape(s.phone)}</p></div></div>`;
  const plain = [...lines, ...rows.map(([a, b]) => `${a}: ${b}`), action ? `${action.label}: ${action.url}` : ""].join("\n\n");
  try {
    await transport.sendMail({ from: EMAIL_FROM, to, subject, html, text: plain });
    return true;
  } catch (error) {
    console.error("Email failed:", subject, error instanceof Error ? error.message : error);
    return false;
  }
}

const orderText = {
  NEW: ["We have your order", "Thank you! The kitchen will confirm it in a moment."],
  READY: ["Your order is ready", "It is packed and waiting for you at the counter."],
  OUT_FOR_DELIVERY: ["Your order is on the way", "The rider has your food. Please keep your phone close."],
  COMPLETED: ["Thank you for eating with us", "Your order is complete. We would love to hear how it was."],
  CANCELLED: ["Your order was cancelled", "We are sorry. Nothing will be charged."],
} as const;

export async function emailOrder(orderId: string, status: string) {
  if (!(status in orderText)) return;
  const order = await db.order.findUnique({ where: { id: orderId }, include: { items: true } });
  if (!order?.customerEmail || order.isDemo || (status === "READY" && order.type === "DELIVERY")) return;
  const { currency } = await getSettings();
  const [title, line] = orderText[status as keyof typeof orderText];
  await sendEmail({
    to: order.customerEmail, subject: `${title} (#${order.number})`,
    lines: [`Hello ${order.customerName},`, line, ...(status === "CANCELLED" && order.cancelReason ? [`Reason: ${order.cancelReason}`] : [])],
    rows: [["Order", `#${order.number}, ${typeLabel[order.type]}`], ...order.items.map((i): [string, string] => [`${i.quantity} x ${i.productName}${i.variantName ? `, ${i.variantName}` : ""}`, money(Number(i.lineTotal), currency)]), ["Total", money(Number(order.total), currency)]],
    action: { label: "See the order", url: appUrl(`/orders/${order.id}`) },
  });
}
