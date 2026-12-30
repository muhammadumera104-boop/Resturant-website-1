import Link from "next/link";
import { notFound } from "next/navigation";
import { GroupEditor } from "@/components/admin/group-editor";
import { Head } from "@/components/admin/ui";
import { requirePage } from "@/lib/auth";
import { db } from "@/lib/db";

/** Handles /admin/modifiers/new too, so adding and editing share one form. */
export const metadata = { title: "Edit options" };

export default async function Modifier({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  await requirePage(["OWNER", "MANAGER"], `/admin/modifiers/${encodeURIComponent(id)}`);
  const isNew = id === "new";
  const [group, others] = await Promise.all([
    isNew ? null : db.modifierGroup.findUnique({ where: { id }, include: { options: { orderBy: { sortOrder: "asc" } } } }),
    db.modifierOption.findMany({ where: isNew ? {} : { groupId: { not: id } }, include: { group: { select: { internalName: true } } }, orderBy: [{ group: { internalName: "asc" } }, { sortOrder: "asc" }] }),
  ]);
  if (!isNew && !group) notFound();
  return (
    <>
      <Head title={group?.internalName ?? "New choices"} lead={isNew ? undefined : "Changes apply to every dish that uses this set."}><Link className="btn btn-line" href="/admin/modifiers">All choices</Link></Head>
      <GroupEditor
        key={group?.id ?? "new"} id={group?.id}
        otherOptions={others.map((o) => ({ value: o.id, label: `${o.group.internalName}: ${o.name}` }))}
        initial={{
          name: group?.name ?? "", internalName: group?.internalName ?? "", minSelect: String(group?.minSelect ?? 0), maxSelect: String(group?.maxSelect ?? 1), countFromVariant: group?.countFromVariant ?? false, showWhenOptionId: group?.showWhenOptionId ?? "",
          options: group?.options.map((o) => ({ key: o.id, id: o.id, name: o.name, priceDelta: String(o.priceDelta), available: o.available, isDefault: o.isDefault, requiresOptionId: o.requiresOptionId ?? "" })) ?? [{ key: "first", name: "", priceDelta: "0", available: true, isDefault: false, requiresOptionId: "" }],
        }}
      />
    </>
  );
}
