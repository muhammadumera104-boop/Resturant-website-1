import { revalidateTag } from "next/cache";
import { parse, route } from "@/lib/api";
import { db } from "@/lib/db";
import { AppError } from "@/lib/errors";
import { audit } from "@/lib/notify";
import { resourceFor } from "@/lib/resources";
import { flags } from "@/lib/schemas";

const roles = ["OWNER", "MANAGER"] as const;

export const PUT = route({ roles: [...roles] }, async ({ request, params, user }) => {
  const resource = resourceFor(params.resource, user);
  if (!resource.save || !resource.schema) throw new AppError("Not found.", 404);
  const data = parse(resource.schema, await request.json().catch(() => ({})));
  await db.$transaction(async (tx) => {
    const saved = await resource.save!(tx, params.id, data);
    await audit(tx, user.id, "update", resource.label, saved.id, `Changed ${saved.name ?? saved.title ?? saved.description ?? ""}`);
  }, { timeout: 15_000 });
  if (resource.tag) revalidateTag(resource.tag, { expire: 0 });
});

export const PATCH = route({ roles: [...roles], schema: flags }, async ({ params, body, user }) => {
  const resource = resourceFor(params.resource, user);
  const changes = Object.entries(body) as [keyof typeof body, boolean][];
  await db.$transaction(async (tx) => {
    for (const [flag, on] of changes) {
      const apply = resource.toggle?.[flag];
      if (!apply) throw new AppError("That cannot be switched here.", 422);
      await apply(tx, params.id, on);
      await audit(tx, user.id, "update", resource.label, params.id, `${flag}: ${on ? "on" : "off"}`);
    }
  });
  if (resource.tag) revalidateTag(resource.tag, { expire: 0 });
});

export const DELETE = route({ roles: [...roles] }, async ({ params, user }) => {
  const resource = resourceFor(params.resource, user);
  if (!resource.remove) throw new AppError("Not found.", 404);
  await db.$transaction(async (tx) => {
    await resource.remove!(tx, params.id);
    await audit(tx, user.id, "delete", resource.label, params.id, `Removed ${resource.label.toLowerCase()}`);
  });
  if (resource.tag) revalidateTag(resource.tag, { expire: 0 });
});
