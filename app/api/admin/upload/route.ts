import { generateClientTokenFromReadWriteToken } from "@vercel/blob/client";
import { route } from "@/lib/api";
import { AppError } from "@/lib/errors";

/** Hands out a ten-minute pass for one browser-to-Blob photo upload. The store's own token never leaves the server. */
export const POST = route({ roles: ["OWNER", "MANAGER"] }, async () => {
  const token = process.env.BLOB_READ_WRITE_TOKEN;
  if (!token) throw new AppError("Photo uploads are not connected yet. Connect a Vercel Blob store to the project.", 503);
  const pathname = `photos/${crypto.randomUUID()}`;
  const pass = await generateClientTokenFromReadWriteToken({
    token,
    pathname,
    allowedContentTypes: ["image/jpeg", "image/png", "image/webp"],
    maximumSizeInBytes: 8_000_000,
    validUntil: Date.now() + 600_000,
  });
  return { pathname, pass };
});
