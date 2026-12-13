// Run after a worldwide audit. Refresh earlier matches too, since they no longer
// appear in the gaps report. This runs offline from the user's browsing session.
import { readFile, writeFile } from "node:fs/promises";
import { setTimeout as delay } from "node:timers/promises";
import { iconEvidence } from "../packages/utils/src/icon-evidence.ts";

const { samples, failures, gaps } = JSON.parse(await readFile(".icon-audit/report.json", "utf8"));
if (!samples.length || failures.length)
  throw new Error("Complete the audit before updating icon evidence");
const ids = [
  ...new Set([
    ...Object.values(iconEvidence).flat(),
    ...gaps.filter((g) => g.reason === "missing ranks").map((g) => g.tid),
  ]),
].sort((a, b) => a.localeCompare(b));
const groups = { plant: [], trail: [], microfossil: [] };
for (let i = 0; i < ids.length; i += 75) {
  const batch = ids.slice(i, i + 75);
  await delay(550);
  const url = new URL("https://paleobiodb.org/data1.2/taxa/list.json");
  url.searchParams.set("show", "parent,class");
  url.searchParams.set("id", batch.join(","));
  const response = await fetch(url, { signal: AbortSignal.timeout(15000) });
  if (!response.ok) throw new Error("PBDB HTTP " + response.status);
  const { records } = await response.json();
  const taxa = new Map(records.map((t) => [t.oid, t]));
  for (const id of batch) {
    const taxon = taxa.get(id);
    // PBDB may redirect synonyms. Never transfer evidence across IDs.
    if (!taxon) {
      if (Object.values(iconEvidence).flat().includes(id))
        throw new Error("Review redirected taxon " + id);
      console.warn("Skipping unmatched ID", id);
      continue;
    }
    if (taxon.prl === "Ichnofossils" || taxon.flg?.includes("I")) groups.trail.push(id);
    else if (taxon.kgl === "Plantae") groups.plant.push(id);
    else if (taxon.prl === "Acritarcha") groups.microfossil.push(id);
  }
}
await writeFile(
  "packages/utils/src/icon-evidence.ts",
  "// Generated from PBDB taxa/list by scripts/refresh-icon-evidence.mjs.\nexport const iconEvidence: Record<'plant'|'trail'|'microfossil', string[]> = " +
    JSON.stringify(groups) +
    ";\n",
);
