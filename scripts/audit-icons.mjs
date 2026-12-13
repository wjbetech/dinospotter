import { mkdir, readFile, readdir, writeFile } from "node:fs/promises";
import { createHash } from "node:crypto";
import { setTimeout as delay } from "node:timers/promises";
import { COUNTRIES } from "../packages/utils/src/countries.ts";
import {
  buildOccsUrls,
  dinosaurGroups,
  dinosaurQuery,
  groupByTid,
  normalizeCc,
  parseOccs,
} from "../packages/utils/src/pbdb.ts";
import { spriteFor } from "../packages/utils/src/silhouette.ts";
import { leaders } from "../packages/utils/src/leaders.ts";

const args = process.argv.slice(2);
const all = COUNTRIES.map((c) => normalizeCc(c.countryCode));
const countries = args.includes("--all")
  ? all
  : args.filter((a) => !a.startsWith("--")).map(normalizeCc);
if (!countries.length || countries.some((cc) => !all.includes(cc)))
  throw new Error("Pass country codes or --all. Add --refresh to replace cached samples.");
const dir = ".icon-audit";
await mkdir(dir, { recursive: true });
const assets = new Set(await readdir("apps/website/public/sprites"));
const gaps = [],
  samples = [],
  failures = [];
const counts = new Map();

async function readSample(url) {
  const file = dir + "/" + createHash("sha256").update(String(url)).digest("hex") + ".json";
  if (!args.includes("--refresh")) {
    try {
      return JSON.parse(await readFile(file, "utf8"));
    } catch (error) {
      if (error.code !== "ENOENT") throw error;
    }
  }
  await delay(500);
  const response = await fetch(url, { signal: AbortSignal.timeout(15000) });
  if (!response.ok) throw new Error("PBDB HTTP " + response.status);
  const { records } = await response.json();
  if (!Array.isArray(records)) throw new Error("Expected PBDB records");
  await writeFile(file, JSON.stringify({ records }));
  return { records };
}

scan: for (const cc of new Set(countries)) {
  for (const era of ["Paleozoic", "Mesozoic", "Cenozoic"]) {
    const queries = buildOccsUrls(cc, era).map((url) => ({ url }));
    if (era === "Mesozoic")
      for (const [clade, verifiedGroup] of dinosaurGroups)
        queries.push({ url: dinosaurQuery(cc, clade), verifiedGroup });
    const rows = [];
    let dropped = 0;
    for (const { url, verifiedGroup } of queries) {
      try {
        const parsed = parseOccs(await readSample(url));
        dropped += parsed.dropped;
        for (const row of parsed.rows) rows.push({ ...row, verifiedGroup });
      } catch (error) {
        failures.push({ cc, era, url: String(url), error: error.message });
        process.exitCode = 1;
        console.error(cc, era, error.message);
        if (error.message.includes("429")) break scan;
      }
    }
    const cards = groupByTid(
      era === "Mesozoic" ? [...new Map(rows.map((row) => [row.oid, row])).values()] : rows,
    );
    const start = gaps.length;
    let recovered = 0;
    for (const card of cards) {
      const icon = spriteFor(card.tna, card);
      const [leader] = leaders([card]);
      const mismatch = !leader || spriteFor(leader.tna, leader) !== icon;
      if (
        card.plantPart &&
        icon !== "fallback" &&
        spriteFor(card.tna, { ...card, plantPart: undefined }) === "fallback"
      )
        recovered++;
      const ranks = [card.phylum, card.taxonClass, card.taxonOrder, card.taxonFamily].filter(
        Boolean,
      );
      const missing = !assets.has(icon + ".svg");
      if (!missing && !mismatch && icon !== "fallback") continue;
      if (missing || mismatch) process.exitCode = 1;
      const reason = mismatch
        ? "callout mismatch"
        : missing
          ? "missing SVG"
          : ranks.length
            ? "unmapped or broad rank"
            : "missing ranks";
      const key = reason + " / " + (missing ? icon : ranks.join(" > ") || card.tna);
      counts.set(key, (counts.get(key) ?? 0) + 1);
      gaps.push({
        cc,
        era,
        tid: card.tid,
        name: card.tna,
        icon,
        reason,
        ranks,
        occurrences: card.sites.length,
      });
    }
    const summary = {
      cc,
      era,
      groups: cards.length,
      gaps: gaps.length - start,
      recovered,
      dropped,
      partial: failures.some((f) => f.cc === cc && f.era === era),
    };
    samples.push(summary);
    console.log(
      cc,
      era,
      cards.length,
      "groups,",
      summary.gaps,
      "gaps,",
      recovered,
      "resolved by plant evidence",
      summary.partial ? "(partial)" : "",
    );
  }
}
const priorities = Object.fromEntries([...counts].sort((a, b) => b[1] - a[1]));
const totals = {
  groups: samples.reduce((sum, s) => sum + s.groups, 0),
  gaps: gaps.length,
  failures: failures.length,
};
console.log(totals, "See .icon-audit/report.json");
await writeFile(
  dir + "/report.json",
  JSON.stringify({ totals, samples, failures, priorities, gaps }, null, 2),
);
