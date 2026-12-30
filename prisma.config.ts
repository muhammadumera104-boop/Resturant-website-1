import { defineConfig } from "prisma/config";

try {
  process.loadEnvFile(".env");
} catch {
  // hosted builds get their variables from the platform
}

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: { path: "prisma/migrations", seed: "tsx prisma/seed.ts" },
  // Migrations need a direct or session connection; the app may use a transaction pooler.
  datasource: { url: process.env.DIRECT_URL || process.env.DATABASE_URL || "" },
});
