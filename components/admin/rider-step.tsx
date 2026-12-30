import { ActionButton } from "@/components/action-button";
import type { DeliveryStatus, OrderStatus } from "@/generated/prisma/client";

/** The one next thing a rider can do. The server checks the same order of steps. */
export function RiderStep({ id, status, orderStatus, due, paid }: { id: string; status: DeliveryStatus; orderStatus: OrderStatus; due: string; paid: boolean }) {
  const url = `/api/rider/deliveries/${id}`;
  const big = "btn w-full min-h-14 text-lg";
  if (status === "ASSIGNED") return <ActionButton url={url} body={{ action: "accept" }} className={big}>Accept delivery</ActionButton>;
  if (status === "ACCEPTED") return orderStatus === "READY"
    ? <ActionButton url={url} body={{ action: "pickup" }} className={big}>Picked up, on my way</ActionButton>
    : <p className="rounded-md bg-steel p-4 text-center font-semibold">The kitchen is still cooking. Pick up opens when it is ready.</p>;
  if (status === "PICKED_UP") return <ActionButton url={url} body={{ action: "deliver" }} confirm={paid ? "Order handed over?" : `Handed over and ${due} collected?`} goTo="/rider" className={`${big} btn-glow`}>{paid ? "Delivered" : `Delivered, collected ${due}`}</ActionButton>;
  return null;
}
