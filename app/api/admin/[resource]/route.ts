import { revalidateTag } from "next/cache";
import { parse, route } from "@/lib/api";
import { db } from "@/lib/db";
import { AppError } from "@/lib/errors";
import { audit } from "@/lib/notify";
import { resourceFor } from "@/lib/resources";

export const POST = route({ roles: ["OWNER", "MANAGER"] }, async ({ request, params, user }) => {
  const resource = resourceFor(params.resource, user);
  if (!resource.save || !resource.schema) throw new AppError("Not found.", 404);
  const data = parse(resource.schema, await request.json().catch(() => ({})));
  const row = await db.$transaction(async (tx) => {
    const saved = await resource.save!(tx, null, data);
    await audit(tx, user.id, "create", resource.label, saved.id, `Added ${saved.name ?? saved.title ?? saved.description ?? ""}`);
    return saved;
  }, { timeout: 15_000 });
  if (resource.tag) revalidateTag(resource.tag, { expire: 0 });
  return { id: row.id };
});
