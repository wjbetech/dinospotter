import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const sourceUrl =
  "https://raw.githubusercontent.com/nvkelso/natural-earth-vector/v5.1.2/geojson/ne_50m_admin_0_countries.geojson";
const source = process.argv[2]
  ? JSON.parse(readFileSync(process.argv[2], "utf8"))
  : await fetch(sourceUrl).then((response) => {
      if (!response.ok) throw new Error(`Natural Earth download failed: ${response.status}`);
      return response.json();
    });
const base = JSON.parse(readFileSync("apps/website/public/geo/countries.geojson", "utf8"));
const outputDirectory = "apps/website/public/geo/countries-50m";
const countries = new Map(
  base.features
    .map((feature) => [feature.properties.ISO2, feature])
    .filter(([code]) => code && code !== "-99"),
);
const taiwanFeature = countries.get("CN-TW");
if (taiwanFeature && !countries.has("TW")) {
  countries.set("TW", {
    ...taiwanFeature,
    properties: { ...taiwanFeature.properties, ISO2: "TW" },
  });
}
const detailByCode = new Map();

for (const feature of source.features) {
  const rawCode =
    feature.properties.ISO_A2 === "-99" ? feature.properties.ISO_A2_EH : feature.properties.ISO_A2;
  const code = rawCode === "GB" ? "UK" : rawCode;
  const codes = code === "CN-TW" ? ["CN-TW", "TW"] : [code];
  for (const countryCode of codes) {
    if (!countries.has(countryCode)) continue;
    const features = detailByCode.get(countryCode) ?? [];
    features.push(feature);
    detailByCode.set(countryCode, features);
  }
}

const missing = [...countries.keys()].filter((code) => !detailByCode.has(code));
if (missing.length) throw new Error(`Natural Earth 50m is missing: ${missing.join(", ")}`);

mkdirSync(outputDirectory, { recursive: true });
let totalBytes = 0;
for (const [code, baseFeature] of countries) {
  const features = detailByCode.get(code);
  const polygons = features.flatMap((feature) => {
    if (feature.geometry.type === "Polygon") return [feature.geometry.coordinates];
    if (feature.geometry.type === "MultiPolygon") return feature.geometry.coordinates;
    throw new Error(`${code} has an unsupported geometry: ${feature.geometry.type}`);
  });
  const detail = {
    type: "FeatureCollection",
    features: [
      {
        type: "Feature",
        geometry: { type: "MultiPolygon", coordinates: polygons },
        properties: baseFeature.properties,
      },
    ],
  };
  const json = JSON.stringify(detail);
  totalBytes += Buffer.byteLength(json);
  writeFileSync(join(outputDirectory, `${code}.geojson`), json);
}

console.log(
  `Generated ${countries.size} focused 50m country outlines (${totalBytes} bytes total).`,
);
