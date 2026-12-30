import { createHash } from "node:crypto";
import { route } from "@/lib/api";
import { AppError } from "@/lib/errors";

/** Signs one browser-to-Cloudinary upload. The secret never leaves the server. */
export const POST = route({ roles: ["OWNER", "MANAGER"] }, async () => {
  const { CLOUDINARY_CLOUD_NAME: cloud, CLOUDINARY_API_KEY: apiKey, CLOUDINARY_API_SECRET: secret } = process.env;
  if (!cloud || !apiKey || !secret) throw new AppError("Photo uploads are not connected yet. Add the Cloudinary keys to the environment.", 503);
  const params = { allowed_formats: "jpg,jpeg,png,webp,avif", folder: "thanda-garam", timestamp: String(Math.floor(Date.now() / 1000)) };
  const signature = createHash("sha1").update(Object.entries(params).map(([k, v]) => `${k}=${v}`).join("&") + secret).digest("hex");
  return { url: `https://api.cloudinary.com/v1_1/${cloud}/image/upload`, fields: { ...params, api_key: apiKey, signature } };
});
