import { after } from "next/server";
import { route } from "@/lib/api";
import { emailOrder } from "@/lib/email";
import { riderAction } from "@/lib/orders";
import { riderStep } from "@/lib/schemas";

export const POST = route({ roles: ["RIDER"], schema: riderStep }, async ({ params, body, user }) => {
  const job = await riderAction(params.id, body.action, user);
  if (body.action !== "accept") after(() => emailOrder(job.orderId, body.action === "pickup" ? "OUT_FOR_DELIVERY" : "COMPLETED"));
});
