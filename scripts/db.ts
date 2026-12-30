// Local PostgreSQL for development and tests. Keep it running in its own terminal.
import EmbeddedPostgres from "embedded-postgres";
import { existsSync } from "node:fs";
import path from "node:path";

const dir = path.resolve(".pgdata");
const pg = new EmbeddedPostgres({
  databaseDir: dir,
  user: "thanda",
  password: "local-only",
  port: 54329,
  persistent: true,
  initdbFlags: ["--encoding=UTF8", "--locale=C"],
  onLog: () => {},
});

async function main() {
  if (!existsSync(path.join(dir, "PG_VERSION"))) await pg.initialise();
  await pg.start();
  for (const name of ["thanda", "thanda_test"]) {
    try {
      await pg.createDatabase(name);
    } catch {
      // already there
    }
  }
  console.log("PostgreSQL ready on localhost:54329 (Ctrl+C stops it)");
  const stop = async () => {
    await pg.stop();
    process.exit(0);
  };
  process.on("SIGINT", stop);
  process.on("SIGTERM", stop);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
