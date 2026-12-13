import { majorCities, type City } from "utils";
import { renderCallouts } from "./leaders.ts";
import { store } from "../../store.ts";
import { pickCountry } from "../../globe/pick.ts";
import { zoomDuration, zoomTo } from "../../globe/zoom.ts";
import { selectEra } from "../../ui/era-strip.ts";
import { openCardModal } from "../../ui/cards.ts";
import { serializeUrl } from "../../url.ts";
import { getFilteredRecords, subscribeFilteredRecords } from "../../ui/filtered-records.ts";
import type { FeatureCollection, Point, MultiPolygon, Polygon } from "geojson";
import type { GeoJSONSource } from "maplibre-gl";

type CountryProperties = {
  ISO2: string;
  NAME: string;
  LABEL_X: number;
  LABEL_Y: number;
  LABELRANK: number;
  BORDER_COLOR?: string;
};

type CountryFeatureCollection = FeatureCollection<Polygon | MultiPolygon, CountryProperties>;

const emptyCountryCollection: CountryFeatureCollection = {
  type: "FeatureCollection",
  features: [],
};

const borderPalette = ["#347F91", "#C46F50", "#B18A2D", "#527B55", "#8065A4"];

function bboxFor(coords: unknown): [number, number, number, number] {
  let west = Infinity,
    south = Infinity,
    east = -Infinity,
    north = -Infinity;
  const visit = (node: unknown): void => {
    if (!Array.isArray(node) || !node.length) return;
    if (typeof node[0] === "number" && typeof node[1] === "number") {
      west = Math.min(west, node[0]);
      south = Math.min(south, node[1]);
      east = Math.max(east, node[0]);
      north = Math.max(north, node[1]);
    } else node.forEach(visit);
  };
  visit(coords);
  return [west, south, east, north];
}

export async function initGlobe(el: HTMLElement) {
  await import("maplibre-gl/dist/maplibre-gl.css");
  const { Map, setWorkerUrl, NavigationControl } = await import("maplibre-gl");
  setWorkerUrl((await import("maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url")).default);
  const overviewZoom = () =>
    el.id === "home-globe"
      ? 1.5
      : Math.log2((Math.min(el.clientWidth, el.clientHeight) * 0.78) / 153);
  const map = new Map({
    container: el,
    style: "/styles/light.json",
    center: [0, 20],
    zoom: overviewZoom(),
    attributionControl: false,
  });
  if (el.id === "globe") {
    map.addControl(new NavigationControl({ showCompass: false }), "bottom-right");
    map.on("resize", () => {
      if (!store.getState().countryCode) map.setZoom(overviewZoom());
    });
  }
  let failed = false;
  const failMap = () => {
    if (failed) return;
    failed = true;
    const back = el.parentElement?.querySelector<HTMLButtonElement>("#back-to-globe");
    if (back) {
      back.hidden = true;
      back.onclick = null;
    }
    map.remove();
    el.dispatchEvent(new Event("map-unavailable"));
  };
  map.once("error", failMap);
  map.on("load", () => {
    map.off("error", failMap);
    void (async () => {
      const geo = (await fetch("/geo/countries.geojson").then((r) => {
        if (!r.ok) throw new Error("Country outlines unavailable");
        return r.json();
      })) as FeatureCollection<Polygon | MultiPolygon, CountryProperties>;
      let citiesPromise: Promise<City[]> | undefined;
      const loadCities = (): Promise<City[]> => {
        citiesPromise ??= fetch("/geo/places.geojson")
          .then((r) => r.json() as Promise<FeatureCollection<Point, Omit<City, "lng" | "lat">>>)
          .then((places) =>
            places.features.map((f) => ({
              ...f.properties,
              lng: f.geometry.coordinates[0],
              lat: f.geometry.coordinates[1],
            })),
          );
        return citiesPromise;
      };
      geo.features.forEach((feature, index) => {
        feature.properties.BORDER_COLOR = borderPalette[index % borderPalette.length]!;
      });
      map.addSource("countries", { type: "geojson", data: geo });
      const waterContours = new Image(192, 192);
      waterContours.src = "/styles/water-contours.svg";
      await waterContours.decode();
      map.addImage("water-contours", waterContours);
      if (el.id === "globe") {
        map.addLayer(
          { id: "globe-water", type: "background", paint: { "background-color": "#BFD9DC" } },
          "bg",
        );
      }
      map.setPaintProperty("bg", "background-pattern", "water-contours");
      const landRelief = new Image(192, 192);
      landRelief.src = "/styles/land-relief.svg";
      await landRelief.decode();
      map.addImage("land-relief", landRelief);
      map.addLayer({
        id: "land",
        type: "fill",
        source: "countries",
        paint: { "fill-color": "#F2F2E8" },
      });
      // A fixed tile gives the land a quiet paper grain without another data source.
      const grain = new Image(16, 16);
      grain.src =
        "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAAAfElEQVR4nKXNyxWCAAADwSAqqIgCAn6phCpswP67cFNDDnPct/p9V+GECRuccccWFzyxR4c3agxYcHQ8okCDGSVaPLDDFS9U6PHBATfPo7vnSu6eK7l7ruTuuZK750runiu5e67k7rmSu+dK7p4ruXuu5O65krvnSu6e/wFHofvklT1hCQAAAABJRU5ErkJggg==";
      await grain.decode();
      map.addImage("grain", grain);
      map.addLayer({
        id: "grain",
        type: "fill",
        source: "countries",
        paint: { "fill-pattern": "grain", "fill-opacity": 0.35 },
      });
      map.addLayer({
        id: "land-relief",
        type: "fill",
        source: "countries",
        paint: { "fill-pattern": "land-relief", "fill-opacity": 0.19 },
      });
      map.addLayer({
        id: "country-borders",
        type: "line",
        source: "countries",
        paint: {
          "line-color": [
            "case",
            ["==", ["get", "ISO2"], store.getState().countryCode ?? ""],
            "#5B6545",
            ["get", "BORDER_COLOR"],
          ],
          "line-width": ["interpolate", ["linear"], ["zoom"], 0, 0.7, 4, 1.6],
          "line-opacity": 0.95,
        },
      });
      map.addSource("focused-country", {
        type: "geojson",
        data: emptyCountryCollection,
      });
      map.addLayer({
        id: "focused-land",
        type: "fill",
        source: "focused-country",
        paint: { "fill-color": "#D4B97D" },
      });
      map.addLayer({
        id: "focused-grain",
        type: "fill",
        source: "focused-country",
        paint: { "fill-pattern": "grain", "fill-opacity": 0.1 },
      });
      map.addLayer({
        id: "focused-relief",
        type: "fill",
        source: "focused-country",
        paint: { "fill-pattern": "land-relief", "fill-opacity": 0.06 },
      });
      map.addLayer({
        id: "focused-border",
        type: "line",
        source: "focused-country",
        paint: {
          "line-color": "#5B6545",
          "line-width": ["interpolate", ["linear"], ["zoom"], 0, 0.7, 4, 1.6],
          "line-opacity": 1,
        },
      });
      map.addLayer({ id: "hit", type: "fill", source: "countries", paint: { "fill-opacity": 0 } });
      map.addSource("labels", {
        type: "geojson",
        data: {
          type: "FeatureCollection",
          features: geo.features.map((f) => ({
            type: "Feature",
            properties: f.properties,
            geometry: { type: "Point", coordinates: [f.properties.LABEL_X, f.properties.LABEL_Y] },
          })),
        },
      });
      for (const small of [false, true])
        map.addLayer({
          id: small ? "labels-small" : "labels-big",
          type: "symbol",
          source: "labels",
          minzoom: small ? 4 : 1,
          filter: [small ? ">" : "<=", ["get", "LABELRANK"], 3],
          layout: {
            "text-field": ["get", "NAME"],
            "text-font": ["Inter"],
            "text-size": 12,
            "text-allow-overlap": false,
          },
          paint: { "text-color": "#324C47", "text-halo-color": "#F2F2E8", "text-halo-width": 1.5 },
        });
      map.addSource("cities", {
        type: "geojson",
        data: { type: "FeatureCollection", features: [] },
      });
      map.addLayer({
        id: "cities",
        type: "symbol",
        source: "cities",
        minzoom: 3,
        layout: {
          "text-field": ["get", "name"],
          "text-font": ["Inter"],
          "text-size": 12,
          "text-allow-overlap": false,
          "symbol-sort-key": ["get", "order"],
        },
        paint: { "text-color": "#253C36", "text-halo-color": "#F2F2E8", "text-halo-width": 2 },
      });
      let focused: string | null | undefined;
      let returnCenter: [number, number] | null = null;
      let boundaryCode: string | null | undefined;
      let boundaryRequest = 0;
      let cityRequest = 0;
      map.on("remove", () => {
        boundaryRequest++;
        cityRequest++;
      });
      let focusedGeometry: CountryFeatureCollection["features"] = [];
      const setBaseCountryFilter = (countryCode: string | null) => {
        const filter = countryCode ? (["!=", "ISO2", countryCode] as const) : null;
        for (const layerId of ["land", "grain", "land-relief", "country-borders"])
          map.setFilter(layerId, filter as Parameters<typeof map.setFilter>[1]);
      };
      const loadFocusedBoundary = (countryCode: string | null) => {
        if (countryCode === boundaryCode) return;
        boundaryCode = countryCode;
        const request = ++boundaryRequest;
        focusedGeometry = [];
        void (map.getSource("focused-country") as GeoJSONSource).setData(emptyCountryCollection);
        setBaseCountryFilter(null);
        el.dataset.boundaryScale = "110m";
        if (!countryCode) return;

        void fetch(`/geo/countries-50m/${encodeURIComponent(countryCode)}.geojson`)
          .then((response) => {
            if (!response.ok) throw new Error(`Boundary request failed: ${response.status}`);
            return response.json() as Promise<CountryFeatureCollection>;
          })
          .then((detail) => {
            if (request !== boundaryRequest || store.getState().countryCode !== countryCode) return;
            const feature = detail.features[0];
            if (!feature) throw new Error(`No 50m boundary found for ${countryCode}`);
            void (map.getSource("focused-country") as GeoJSONSource).setData(detail);
            focusedGeometry = detail.features;
            setBaseCountryFilter(countryCode);
            el.dataset.boundaryScale = "50m";
          })
          .catch(() => {
            if (request === boundaryRequest) el.dataset.boundaryScale = "110m";
          });
      };
      let redraw = () => {};
      let filteredRecords = getFilteredRecords();
      const renderCurrentCallouts = () => {
        const { payload, status } = store.getState();
        const cards =
          status === "loading" || status === "idle"
            ? []
            : filteredRecords.active
              ? filteredRecords.records
              : (payload?.cards ?? []);
        redraw = renderCallouts(map, el, cards, (tid, button) => {
          const card = cards.find((candidate) => candidate.tid === tid);
          if (card) void openCardModal(card, button);
        });
      };
      const unsubscribeFilteredRecords = subscribeFilteredRecords((state) => {
        filteredRecords = state;
        renderCurrentCallouts();
      });
      const sync = () => {
        const { countryCode } = store.getState();
        if (countryCode !== focused) {
          const initialGlobe = focused === undefined && countryCode === null;
          focused = countryCode;
          if (initialGlobe) {
            boundaryCode = null;
            el.dataset.boundaryScale = "110m";
          } else {
            loadFocusedBoundary(countryCode);
          }
          if (!initialGlobe) {
            for (const small of [false, true]) {
              const rankFilter = [small ? ">" : "<=", "LABELRANK", 3] as const;
              map.setFilter(
                small ? "labels-small" : "labels-big",
                (countryCode
                  ? ["all", rankFilter, ["==", "ISO2", countryCode]]
                  : rankFilter) as unknown as Parameters<typeof map.setFilter>[1],
              );
            }
          }
          const projection = countryCode ? "mercator" : "globe";
          if (map.getProjection().type !== projection) map.setProjection({ type: projection });
          el.dataset.projection = projection;
          if (!initialGlobe && map.getLayer("globe-water")) {
            map.setLayoutProperty("globe-water", "visibility", countryCode ? "none" : "visible");
          }
          if (!initialGlobe) {
            map.setPaintProperty("land", "fill-color", [
              "case",
              ["==", ["get", "ISO2"], countryCode ?? ""],
              "#D4B97D",
              "#F2F2E8",
            ]);
            map.setPaintProperty("land", "fill-opacity", [
              "case",
              ["==", ["get", "ISO2"], countryCode ?? ""],
              1,
              countryCode ? 0.44 : 1,
            ]);
            map.setPaintProperty("grain", "fill-opacity", countryCode ? 0.1 : 0.35);
            map.setPaintProperty("land-relief", "fill-opacity", countryCode ? 0.06 : 0.19);
            map.setPaintProperty("country-borders", "line-color", [
              "case",
              ["==", ["get", "ISO2"], countryCode ?? ""],
              "#5B6545",
              ["get", "BORDER_COLOR"],
            ]);
            map.setPaintProperty("country-borders", "line-opacity", [
              "case",
              ["==", ["get", "ISO2"], countryCode ?? ""],
              1,
              countryCode ? 0.42 : 0.95,
            ]);
          }
          const country = geo.features.find((f) => f.properties.ISO2 === countryCode);
          if (country) zoomTo(map, bboxFor(country.geometry.coordinates));
          else if (!initialGlobe) {
            const center = returnCenter ?? [0, 20];
            map.easeTo({ center, zoom: overviewZoom(), duration: zoomDuration() });
            if (returnCenter) el.dataset.globeCenter = returnCenter.join(",");
            returnCenter = null;
          }
          el.dataset.country = countryCode ?? "";
          const backButton = el
            .closest("#map-panel")
            ?.querySelector<HTMLButtonElement>("#back-to-globe");
          if (backButton) {
            backButton.hidden = !countryCode;
            backButton.onclick = (event) => {
              event.stopPropagation();
              const center = map.getCenter();
              returnCenter = [center.lng, center.lat];
              const { era } = store.getState();
              history.pushState(null, "", "?" + serializeUrl(null, era));
              store.setState({
                countryCode: null,
                payload: null,
                status: "idle",
                dataSource: null,
              });
            };
          }
          const cityLoad = ++cityRequest;
          const citySource = map.getSource("cities") as GeoJSONSource;
          if (!countryCode) {
            el.dataset.cities = "";
            if (!initialGlobe) void citySource.setData({ type: "FeatureCollection", features: [] });
          } else {
            void loadCities()
              .then((cities) => {
                if (cityLoad !== cityRequest || store.getState().countryCode !== countryCode)
                  return;
                const selected = majorCities(cities, countryCode);
                el.dataset.cities = selected.map((city) => city.name).join(", ");
                void citySource.setData({
                  type: "FeatureCollection",
                  features: selected.map((city, order) => ({
                    type: "Feature",
                    properties: { name: city.name, order },
                    geometry: { type: "Point", coordinates: [city.lng, city.lat] },
                  })),
                });
              })
              .catch(() => {
                citiesPromise = undefined;
              });
          }
        }
        renderCurrentCallouts();
      };
      map.on("move", () => redraw());
      map.on("resize", sync);
      const unsubscribe = store.subscribe(sync);
      map.on("remove", unsubscribe);
      map.on("remove", unsubscribeFilteredRecords);
      map.on("webglcontextlost", failMap);
      map.on("click", (event) => {
        const clickFeatures = focusedGeometry.length
          ? [
              ...geo.features.filter((feature) => feature.properties.ISO2 !== focused),
              ...focusedGeometry,
            ]
          : geo.features;
        const countryCode = pickCountry([event.lngLat.lng, event.lngLat.lat], clickFeatures);
        if (!countryCode) return;
        store.setState({ countryCode, payload: null, status: "loading", dataSource: null });
        void selectEra(store.getState().era);
      });
      sync();
    })().catch(failMap);
  });
  return map;
}
