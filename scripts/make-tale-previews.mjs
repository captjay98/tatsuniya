// MKT 6.3. Writes src/lib/marketing/tale-previews.json from the compiled tales. Usage: node scripts/make-tale-previews.mjs
// Exit: 0 written, 2 read or write error.
import fs from "node:fs";
import path from "node:path";
import { buildJourneys, buildPreviews } from "./lib/tale-previews.mjs";

const root = path.resolve(import.meta.dirname, "..");
try {
  const p = buildPreviews(root);
  fs.writeFileSync(path.join(root, "src/lib/marketing/tale-previews.json"), JSON.stringify(p, null, 2) + "\n");
  fs.writeFileSync(path.join(root, "src/lib/marketing/tale-journeys.json"), JSON.stringify(buildJourneys(root), null, 2) + "\n");
  console.log(`tale-previews: ${Object.keys(p).length} tale(s): ${Object.keys(p).join(", ")}`);
} catch (e) {
  console.error(`tale-previews: ${e.message}`);
  process.exit(2);
}
