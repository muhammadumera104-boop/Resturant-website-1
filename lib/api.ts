import "server-only";
import { headers } from "next/headers";
import { NextResponse, type NextRequest } from "next/server";
import type { z } from "zod";
import { Prisma, type Role } from "@/generated/prisma/client";
import { getUser, type CurrentUser } from "./auth";
import { db } from "./db";
import { AppError } from "./errors";

type Context<B, U> = { request: NextRequest; params: Record<string, string>; body: B; user: U };
type Options<S> = { roles?: Role[]; schema?: S };

export function parse(schema: z.ZodType, input: unknown) {
  const parsed = schema.safeParse(input);
  if (parsed.success) return parsed.data as never;
  const fields: Record<string, string> = {};
  for (const issue of parsed.error.issues) fields[issue.path.join(".") || "form"] ??= issue.message;
  throw new AppError(Object.values(fields)[0], 422, fields);
}

/** Every API route goes through here: origin check, sign-in and role check, input validation, error shape. */
export function route<S extends z.ZodType = z.ZodType<undefined>>(options: Options<S> & { roles: Role[] }, handler: (c: Context<z.infer<S>, CurrentUser>) => Promise<unknown>): (r: NextRequest, c: { params: Promise<Record<string, string>> }) => Promise<Response>;
export function route<S extends z.ZodType = z.ZodType<undefined>>(options: Options<S>, handler: (c: Context<z.infer<S>, CurrentUser | null>) => Promise<unknown>): (r: NextRequest, c: { params: Promise<Record<string, string>> }) => Promise<Response>;
export function route(options: Options<z.ZodType>, handler: (c: Context<never, never>) => Promise<unknown>) {
  return async (request: NextRequest, context: { params: Promise<Record<string, string>> }) => {
    try {
      if (request.method !== "GET") {
        const origin = request.headers.get("origin");
        if (!origin || new URL(origin).host !== request.headers.get("host")) throw new AppError("This request came from another site.", 403);
      }
      const user = await getUser();
      if (options.roles) {
        if (!user) throw new AppError("Please sign in first.", 401);
        if (!options.roles.includes(user.role)) throw new AppError("Your account cannot do this.", 403);
      }
      let body: unknown;
      if (options.schema) {
        body = parse(options.schema, await request.json().catch(() => ({})));
      }
      const result = await handler({ request, params: await context.params, body, user } as never);
      return result instanceof Response ? result : NextResponse.json(result ?? { ok: true });
    } catch (error) {
      if (error instanceof AppError) return NextResponse.json({ error: error.message, fields: error.fields }, { status: error.status });
      if (error instanceof Prisma.PrismaClientKnownRequestError) {
        if (error.code === "P2002") return NextResponse.json({ error: "That name, code or email is already in use." }, { status: 409 });
        if (error.code === "P2025") return NextResponse.json({ error: "Not found. It may have been removed." }, { status: 404 });
        if (error.code === "P2003" || error.code === "P2014") return NextResponse.json({ error: "Something else still uses this, so it cannot be removed." }, { status: 409 });
      }
      console.error(request.method, request.nextUrl.pathname, error);
      return NextResponse.json({ error: "Something went wrong on our side. Please try again." }, { status: 500 });
    }
  };
}

/** Counts attempts in the database, so the limit holds across serverless instances. */
export async function rateLimit(name: string, max: number, seconds: number, who?: string) {
  const ip = (await headers()).get("x-forwarded-for")?.split(",")[0].trim() ?? "local";
  const key = `${name}:${who ?? ip}`;
  const now = new Date();
  const resetAt = new Date(now.getTime() + seconds * 1000);
  const [row] = await db.$queryRaw<{ count: number }[]>`
    INSERT INTO "RateLimit" ("key", "count", "resetAt") VALUES (${key}, 1, ${resetAt})
    ON CONFLICT ("key") DO UPDATE SET
      "count" = CASE WHEN "RateLimit"."resetAt" < ${now} THEN 1 ELSE "RateLimit"."count" + 1 END,
      "resetAt" = CASE WHEN "RateLimit"."resetAt" < ${now} THEN ${resetAt} ELSE "RateLimit"."resetAt" END
    RETURNING "count"`;
  if (row.count > max) throw new AppError("Too many attempts. Please wait a few minutes and try again.", 429);
}
