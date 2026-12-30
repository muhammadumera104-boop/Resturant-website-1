import { after } from "next/server";
import { route } from "@/lib/api";
import { emailOrder } from "@/lib/email";
import { changeStatus } from "@/lib/orders";

export const POST = route({ roles: ["CUSTOMER"] }, async ({ params, user }) => {
  await changeStatus(params.id, "CANCELLED", user);
  after(() => emailOrder(params.id, "CANCELLED"));
});
