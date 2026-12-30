import { route } from "@/lib/api";
import { db } from "@/lib/db";

export const GET = route({ roles: ["OWNER", "MANAGER"] }, async ({ request }) => {
  const q = request.nextUrl.searchParams.get("q")?.trim() ?? "";
  if (q.length < 2) return [];
  return db.user.findMany({
    where: { role: "CUSTOMER", active: true, OR: [{ name: { contains: q, mode: "insensitive" } }, { phone: { contains: q } }, { email: { contains: q, mode: "insensitive" } }] },
    select: { id: true, name: true, phone: true, email: true, addresses: { select: { line1: true, line2: true, zoneId: true, instructions: true }, orderBy: { isDefault: "desc" }, take: 1 } }, take: 8, orderBy: { name: "asc" },
  });
});
