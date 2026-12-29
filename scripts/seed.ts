import { ensureReady } from "../src/lib/db";

async function main() {
  if (!process.env.DATABASE_URL?.trim()) {
    console.log("seed: skipped because DATABASE_URL is not set");
    return;
  }
  await ensureReady();
  console.log("seed: ready");
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : "seed failed");
  process.exit(1);
});
