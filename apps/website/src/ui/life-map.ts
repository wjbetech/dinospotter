import type { FeatureCollection, Feature, Point, Polygon, MultiPolygon } from "geojson";
import type { Map, Popup } from "maplibre-gl";

export interface LifeOccurrence {
  id: string;
  lat: number;
  lng: number;
  countryCode?: string;
  region?: string;
  locality?: string;
  formation?: string;
  interval?: string;
  ageOlderMa?: number;
  ageYoungerMa?: number;
  sourceUrl?: string;
}

type CountryProperties = { ISO2: string; BORDER_COLOR?: string };
type SiteProperties = LifeOccurrence;
type WorldCollection = FeatureCollection<Polygon | MultiPolygon, CountryProperties>;
type SiteCollection = FeatureCollection<Point, SiteProperties>;

const borderPalette = ["#347F91", "#C46F50", "#B18A2D", "#527B55", "#8065A4"];

function pointFeature(site: LifeOccurrence): Feature<Point, SiteProperties> {
  return {
    type: "Feature",
    geometry: { type: "Point", coordinates: [site.lng, site.lat] },
    properties: site,
  };
}

function popupContent(site: LifeOccurrence): HTMLElement {
  const content = document.createElement("article");
  content.className = "life-map-popup";
  const heading = document.createElement("strong");
  heading.textContent =
    site.locality ||
    [site.region, site.countryCode].filter(Boolean).join(", ") ||
    "Fossil locality";
  content.append(heading);
  const facts = [site.formation, site.interval].filter(Boolean);
  if (facts.length) {
    const details = document.createElement("p");
    details.textContent = facts.join(" · ");
    content.append(details);
  }
  if (site.sourceUrl) {
    const source = document.createElement("a");
    source.href = site.sourceUrl;
    source.target = "_blank";
    source.rel = "noreferrer";
    source.textContent = "View PBDB collection data (text)";
    content.append(source);
  }
  return content;
}

export interface LifeMap {
  map: Map;
  focus: (siteId: string) => void;
  destroy: () => void;
}

export async function createLifeMap(
  container: HTMLElement,
  sites: LifeOccurrence[],
  onSelect: (site: LifeOccurrence) => void,
): Promise<LifeMap> {
  await import("maplibre-gl/dist/maplibre-gl.css");
  const { Map, Popup, LngLatBounds, setWorkerUrl } = await import("maplibre-gl");
  setWorkerUrl((await import("maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url")).default);
  const map = new Map({
    container,
    style: "/styles/light.json",
    center: [0, 20],
    zoom: 0.7,
    attributionControl: false,
    cooperativeGestures: true,
  });
  let popup: Popup | undefined;
  const showPopup = (site: LifeOccurrence) => {
    onSelect(site);
    popup?.remove();
    popup = new Popup({ closeButton: true, closeOnClick: false, maxWidth: "280px" })
      .setLngLat([site.lng, site.lat])
      .setDOMContent(popupContent(site))
      .addTo(map);
  };

  try {
    await new Promise<void>((resolve, reject) => {
      map.once("error", (event) => reject(event.error));
      map.once("load", () => {
        void (async () => {
          const response = await fetch("/geo/countries.geojson");
          if (!response.ok) throw new Error("Could not load the map outline.");
          const world = (await response.json()) as WorldCollection;
          world.features.forEach((feature, index) => {
            feature.properties.BORDER_COLOR = borderPalette[index % borderPalette.length]!;
          });
          map.addSource("life-countries", { type: "geojson", data: world });

          const water = new Image(192, 192);
          water.src = "/styles/water-contours.svg";
          await water.decode();
          map.addImage("life-water-contours", water);
          if (map.getLayer("bg"))
            map.setPaintProperty("bg", "background-pattern", "life-water-contours");
          map.addLayer({
            id: "life-land",
            type: "fill",
            source: "life-countries",
            paint: { "fill-color": "#F2F2E8" },
          });
          map.addLayer({
            id: "life-country-borders",
            type: "line",
            source: "life-countries",
            paint: {
              "line-color": ["get", "BORDER_COLOR"],
              "line-width": ["interpolate", ["linear"], ["zoom"], 0, 0.45, 4, 1],
              "line-opacity": 0.82,
            },
          });
          const data: SiteCollection = {
            type: "FeatureCollection",
            features: sites.map(pointFeature),
          };
          map.addSource("life-sites", { type: "geojson", data });
          map.addLayer({
            id: "life-site-points",
            type: "circle",
            source: "life-sites",
            paint: {
              "circle-radius": ["interpolate", ["linear"], ["zoom"], 0, 4, 4, 7],
              "circle-color": "#246B52",
              "circle-stroke-color": "#FFFDF7",
              "circle-stroke-width": 1.5,
            },
          });
          map.on("click", "life-site-points", (event) => {
            const feature = event.features?.[0];
            const siteId = feature?.properties?.id;
            const site = sites.find((candidate) => candidate.id === siteId);
            if (site) showPopup(site);
          });
          map.on("mouseenter", "life-site-points", () => {
            map.getCanvas().style.cursor = "pointer";
          });
          map.on("mouseleave", "life-site-points", () => {
            map.getCanvas().style.cursor = "";
          });

          if (sites.length === 1) {
            const site = sites[0]!;
            map.jumpTo({ center: [site.lng, site.lat], zoom: 2.3 });
          } else if (sites.length > 1) {
            const bounds = new LngLatBounds();
            sites.forEach((site) => bounds.extend([site.lng, site.lat]));
            map.fitBounds(bounds, { padding: 48, maxZoom: 4, duration: 0 });
          }
          resolve();
        })().catch(reject);
      });
    });
  } catch (error) {
    map.remove();
    throw error;
  }

  const focus = (siteId: string) => {
    const site = sites.find((candidate) => candidate.id === siteId);
    if (!site) return;
    map.flyTo({
      center: [site.lng, site.lat],
      zoom: Math.max(map.getZoom(), 2.4),
      duration: 350,
    });
    showPopup(site);
  };
  return {
    map,
    focus,
    destroy: () => {
      popup?.remove();
      map.remove();
    },
  };
}
