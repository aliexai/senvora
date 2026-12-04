/**
 * Idempotent database seed — creates the admin account, default services,
 * website content, settings and clearly-labelled sample projects.
 *
 * Run with:  npx tsx scripts/seed.ts
 * The application also runs the same seed automatically on first request,
 * so this script is only needed when you want to see the output directly.
 */
import "../src/db/seed";

async function main() {
  const { ensureSeeded } = await import("../src/db/seed");
  await ensureSeeded();
  console.log("[senvora] Seed complete.");
  process.exit(0);
}

main().catch((err) => {
  console.error("[senvora] Seed failed:", err);
  process.exit(1);
});
