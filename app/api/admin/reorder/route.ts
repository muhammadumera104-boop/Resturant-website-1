import { revalidateTag } from "next/cache";
import { route } from "@/lib/api";
import { db } from "@/lib/db";
import { resourceFor } from "@/lib/resources";
import { reorder } from "@/lib/schemas";

export const POST = route({ roles: ["OWNER", "MANAGER"], schema: reorder }, async ({ body: { resource, ids }, user }) => {
  const { tag } = resourceFor(resource, user);
  await db.$transaction(ids.map((id, sortOrder) => {
    const change = { where: { id }, data: { sortOrder } };
    return resource === "categories" ? db.category.update(change) : resource === "products" ? db.product.update(change) : db.deliveryZone.update(change);
  }) as never);
  if (tag) revalidateTag(tag, { expire: 0 });
});
