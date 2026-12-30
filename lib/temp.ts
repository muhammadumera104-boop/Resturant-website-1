import "server-only";
import { cookies } from "next/headers";

export const getTemp = async () => ((await cookies()).get("temp")?.value === "cold" ? "cold" as const : "hot" as const);
