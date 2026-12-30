"use client";
import { ActionButton } from "@/components/action-button";
import { FormDialog } from "@/components/admin/form-dialog";
import { money } from "@/lib/format";
import type { OrderStatus, OrderType } from "@/generated/prisma/client";

const verb: Partial<Record<OrderStatus, string>> = { CONFIRMED: "Accept order", PREPARING: "Start cooking", READY: "Mark ready", COMPLETED: "Hand over and finish" };
type Rider = { id: string; name: string; busy: number };
type Props = {
  id: string; number: number; type: OrderType; status: OrderStatus; next: OrderStatus | null; paid: boolean; total: number; currency: string;
  riders: Rider[]; riderId: string | null; small?: boolean;
};

export function OrderActions({ id, number, type, status, next, paid, total, currency, riders, riderId, small }: Props) {
  if (status === "CANCELLED" || status === "COMPLETED") return null;
  const url = `/api/staff/orders/${id}`;
  const size = small ? " btn-small" : "";
  // The rider moves a delivery from READY onwards, and counter orders are paid before they are handed over.
  const byRider = type === "DELIVERY" && (status === "READY" || status === "OUT_FOR_DELIVERY");
  const mustPay = type !== "DELIVERY" && status === "READY" && !paid;
  return (
    <div className="flex flex-wrap items-start gap-2">
      {next && verb[next] && !byRider && !mustPay && <ActionButton url={url} method="PATCH" body={{ action: "status", status: next }} className={`btn${size}`} label={`${verb[next]}, order ${number}`}>{verb[next]}</ActionButton>}
      {type !== "DELIVERY" && !paid && (
        <FormDialog trigger="Take cash" className={`btn btn-glow${size}`} label={`Take cash for order ${number}`} title={`Cash for order #${number}`} lead={`Amount due: ${money(total, currency)}`} form={{
          url, method: "PATCH", extra: { action: "pay" }, submit: "Record payment",
          fields: [{ name: "tendered", label: "Cash received", type: "number", value: total, step: "any", required: true, hint: "Change is worked out for you." }],
        }} />
      )}
      {type === "DELIVERY" && status !== "OUT_FOR_DELIVERY" && status !== "NEW" && (
        <FormDialog trigger={riderId ? "Change rider" : "Assign rider"} className={`btn ${riderId ? "btn-line" : "btn-glow"}${size}`} label={`${riderId ? "Change" : "Assign"} rider, order ${number}`} title={`Rider for order #${number}`} lead={riders.length ? undefined : "No active riders. The owner adds them under Staff."} form={{
          url, method: "PATCH", extra: { action: "assign" }, submit: "Assign",
          fields: [{ name: "riderId", label: "Rider", type: "select", value: riderId ?? riders[0]?.id ?? "", required: true, options: riders.map((r) => ({ value: r.id, label: `${r.name} (${r.busy} on the go)` })) }],
        }} />
      )}
      {status !== "OUT_FOR_DELIVERY" && (
        <FormDialog trigger="Cancel" className={`btn btn-line${size}`} label={`Cancel order ${number}`} title={`Cancel order #${number}?`} lead="The customer is told, and any stock used goes back." form={{
          url, method: "PATCH", extra: { action: "cancel" }, submit: "Cancel the order",
          fields: [{ name: "reason", label: "Reason", type: "textarea", required: true, maxLength: 200, hint: "The customer sees this." }],
        }} />
      )}
    </div>
  );
}
