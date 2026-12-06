import { selectFind, onSelection, selectedFind } from "../../ui/selection.ts";
import type { GeoJSONSource, Map as MapLibreMap } from "maplibre-gl";
import {
  placeCallouts,
  artworkFor,
  leaders,
  taxonNameLabels,
  type TaxonCard,
  type PositionedCallout,
} from "utils";

export function render(
  map: MapLibreMap,
  items: PositionedCallout[],
  wrap: HTMLElement,
  activeTid: string | null = null,
) {
  const bounds = wrap.getBoundingClientRect();
  const features = items.flatMap((item) => {
    const button = [...wrap.querySelectorAll<HTMLElement>(".callout")].find(
      (el) => el.dataset.tid === item.tid,
    );
    if (!button) return [];
    const rect = button.getBoundingClientRect();
    const x = rect.left - bounds.left + rect.width / 2;
    const y = rect.top - bounds.top + rect.height / 2;
    if (x < 0 || x > bounds.width) return [];
    return [
      {
        type: "Feature" as const,
        properties: { tid: item.tid, active: item.tid === activeTid },
        geometry: {
          type: "LineString" as const,
          coordinates: [item.anchor, map.unproject([x, y]).toArray()],
        },
      },
    ];
  });
  const data = { type: "FeatureCollection" as const, features };
  const source = map.getSource("leaders") as GeoJSONSource | undefined;
  if (source) void source.setData(data);
  else map.addSource("leaders", { type: "geojson", data });
  if (!map.getLayer("leaders"))
    map.addLayer({
      id: "leaders",
      type: "line",
      source: "leaders",
      paint: {
        "line-color": "#2F7D62",
        "line-width": ["case", ["get", "active"], 4.5, 3],
        "line-opacity": ["case", ["get", "active"], 0.78, 0.18],
      },
    });
  const anchors = {
    type: "FeatureCollection" as const,
    features: items.map((item) => ({
      type: "Feature" as const,
      properties: { active: item.tid === activeTid },
      geometry: { type: "Point" as const, coordinates: item.anchor },
    })),
  };
  const anchorSource = map.getSource("findspots") as GeoJSONSource | undefined;
  if (anchorSource) void anchorSource.setData(anchors);
  else map.addSource("findspots", { type: "geojson", data: anchors });
  if (!map.getLayer("findspots"))
    map.addLayer({
      id: "findspots",
      type: "circle",
      source: "findspots",
      paint: {
        "circle-radius": ["case", ["get", "active"], 7, 4],
        "circle-stroke-width": ["case", ["get", "active"], 2, 0],
        "circle-stroke-color": "#fff",
        "circle-color": "#2F7D62",
      },
    });
}

export function renderCallouts(
  map: MapLibreMap,
  wrap: HTMLElement,
  cards: TaxonCard[],
  onPick: (tid: string, button: HTMLButtonElement) => void,
): () => void {
  if (!cards.length && !map.getSource("leaders") && !map.getSource("findspots")) {
    wrap.querySelectorAll(".callout, .callout-rail").forEach((el) => el.remove());
    return () => {};
  }
  let activeTid: string | null = selectedFind();
  let positioned: PositionedCallout[] = [];
  let rail: HTMLDivElement | null = null;
  const buttons = new Map<string, HTMLButtonElement>();
  const redraw = () => render(map, positioned, wrap, activeTid);
  const layoutFor = (tid: string | null) => {
    const candidates = leaders(cards, 8, tid);
    const projected = new Map(
      candidates.map(({ tid: id, anchor }) => {
        const point = map.project(anchor);
        return [id, [point.x, point.y] as [number, number]] as const;
      }),
    );
    return placeCallouts(
      candidates,
      { width: wrap.clientWidth, height: wrap.clientHeight },
      projected,
    );
  };
  const createButton = (item: PositionedCallout) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "callout";
    button.dataset.tid = item.tid;
    const labels = taxonNameLabels(item);
    button.setAttribute(
      "aria-label",
      labels.scientific ? `${labels.primary}, ${labels.scientific}` : labels.primary,
    );
    const art = document.createElement("span");
    art.className = "callout-art";
    const kind = artworkFor(item.tna, item);
    art.dataset.kind = kind;
    art.style.setProperty("--silhouette", `url('/sprites/${kind}.svg')`);
    art.setAttribute("aria-hidden", "true");
    const name = document.createElement("span");
    name.className = "callout-name";
    name.textContent = labels.primary;
    if (labels.scientific) {
      const scientific = document.createElement("small");
      scientific.className = "callout-scientific-name";
      scientific.textContent = labels.scientific;
      name.append(scientific);
    }
    button.append(art, name);
    button.addEventListener("click", (event) => {
      event.stopPropagation();
      onPick(item.tid, button);
    });
    button.addEventListener("dblclick", (event) => event.stopPropagation());
    button.addEventListener("mouseenter", () => selectFind(item.tid));
    button.addEventListener("mouseleave", () => {
      if (document.activeElement !== button) selectFind(null);
    });
    button.addEventListener("focus", () => selectFind(item.tid));
    button.addEventListener("blur", () => {
      if (
        button.dataset.removing !== "true" &&
        !button.matches(":hover") &&
        !document.querySelector("dialog[open]")
      )
        selectFind(null);
    });
    return button;
  };
  const reconcile = (next: PositionedCallout[]) => {
    const desired = new Set(next.map((item) => item.tid));
    for (const [tid, button] of buttons) {
      if (desired.has(tid)) continue;
      button.dataset.removing = "true";
      button.remove();
      buttons.delete(tid);
    }
    const useRail = next.some((item) => item.rail);
    if (useRail && !rail) {
      rail = document.createElement("div");
      rail.className = "callout-rail";
      rail.addEventListener("scroll", redraw);
      wrap.append(rail);
    } else if (!useRail && rail) {
      for (const button of rail.querySelectorAll<HTMLButtonElement>(".callout"))
        wrap.append(button);
      rail.remove();
      rail = null;
    }
    for (const item of next) {
      let button = buttons.get(item.tid);
      if (!button) {
        button = createButton(item);
        buttons.set(item.tid, button);
      }
      button.classList.toggle("is-selected", item.tid === activeTid);
      if (item.tid === activeTid) button.setAttribute("aria-current", "true");
      else button.removeAttribute("aria-current");
      button.dataset.side = item.callout[0] > wrap.clientWidth / 2 ? "right" : "left";
      const parent = item.rail ? rail : wrap;
      if (parent && button.parentElement !== parent) parent.append(button);
      if (item.rail) {
        button.style.removeProperty("left");
        button.style.removeProperty("top");
      } else {
        button.style.left = `${item.callout[0]}px`;
        button.style.top = `${item.callout[1]}px`;
      }
    }
    positioned = next;
  };
  const updateSelection = (tid: string | null) => {
    activeTid = tid;
    const next = layoutFor(tid);
    reconcile(next);
    redraw();
  };
  wrap.querySelectorAll(".callout, .callout-rail").forEach((el) => el.remove());
  positioned = layoutFor(activeTid);
  reconcile(positioned);
  onSelection(wrap, updateSelection);
  redraw();
  return redraw;
}
