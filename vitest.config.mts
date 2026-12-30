import path from "node:path";
import { defineConfig } from "vitest/config";

const url = process.env.TEST_DATABASE_URL ?? "postgresql://thanda:local-only@localhost:54329/thanda_test";

export default defineConfig({
  resolve: { alias: { "@": path.resolve("."), "server-only": path.resolve("tests/empty.ts") } },
  // The test database is always set here, so a test run can never touch the real one.
  test: { env: { DATABASE_URL: url, DIRECT_URL: url, SMTP_HOST: "" }, fileParallelism: false, testTimeout: 20_000 },
});
