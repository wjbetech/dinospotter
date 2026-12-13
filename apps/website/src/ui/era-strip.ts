import { type Era, parseUrl, serializeUrl } from "../url.ts";
import { toBlurb } from "utils";
import type { EpochBlurb, SitePayload } from "utils";
import { store } from "../store.ts";

type TimescaleJson = {
  records: {
    nam: string;
    eag: number;
    lag: number;
    col: string;
    itp: string;
  }[];
};

let cache: EpochBlurb[] | null = null;

export async function loadBlurbs(): Promise<EpochBlurb[]> {
  if (cache) return cache;

  try {
    const json = await fetch("/data/timescale.json").then(
      (r) => r.json() as Promise<TimescaleJson>,
    );

    cache = json.records.map(toBlurb);

    return cache;
  } catch (error) {
    console.error("Failed to load epoch blurbs:", error);
    return [];
  }
}

export function renderEraStrip(active: Era, onPick: (era: Era) => void = selectEra): HTMLElement {
  const group = document.createElement("div");
  group.className = "my-4 flex gap-2";

  group.setAttribute("role", "radiogroup");
  group.setAttribute("aria-label", "Geological era");

  for (const era of ["Paleozoic", "Mesozoic", "Cenozoic"] as Era[]) {
    const btn = document.createElement("button");
    btn.className = "min-w-0 flex-1 transition-colors";
    btn.setAttribute("role", "radio");
    btn.setAttribute("aria-checked", String(era === active));
    const artwork = { Paleozoic: "marine", Mesozoic: "theropod", Cenozoic: "rhino" };
    const descriptions = {
      Paleozoic: "Ancient seas",
      Mesozoic: "Age of dinosaurs",
      Cenozoic: "Age of mammals",
    };
    btn.tabIndex = era === active ? 0 : -1;
    btn.dataset.era = era;
    btn.setAttribute("aria-label", era);
    btn.innerHTML = `<img aria-hidden="true" alt="" src="/sprites/${artwork[era]}.svg"><span>${era}<small>${descriptions[era]}</small></span>`;
    btn.addEventListener("keydown", (event) => {
      const step = ["ArrowDown", "ArrowRight"].includes(event.key)
        ? 1
        : ["ArrowLeft", "ArrowUp"].includes(event.key)
          ? -1
          : 0;
      if (!step) return;
      event.preventDefault();
      const buttons = Array.from(group.querySelectorAll("button"));
      const next = buttons[(buttons.indexOf(btn) + step + buttons.length) % buttons.length]!;
      next.focus();
      next.click();
    });

    group.append(btn);
    btn.addEventListener("click", () => {
      for (const option of group.querySelectorAll("button")) {
        option.setAttribute("aria-checked", String(option === btn));
        option.tabIndex = option === btn ? 0 : -1;
      }
      onPick(era);
    });
  }

  return group;
}

export function selectCountry(countryCode: string): void {
  const state = store.getState();
  if (state.countryCode === countryCode) return;
  history.pushState(null, "", `?${serializeUrl(countryCode, state.era)}`);
  store.setState({ countryCode, payload: null, status: "loading", dataSource: null });
  void selectEra(state.era, false);
}

export async function selectEra(era: Era, pushHistory = true): Promise<void> {
  const { countryCode } = store.getState();
  const sequence = store.nextSeq();
  const key = `${countryCode}:${era}`;
  const current = parseUrl(location.search);
  const txn = current.countryCode === countryCode && current.era === era ? current.txn : null;
  const filters =
    current.countryCode !== countryCode
      ? { query: "", category: "all" as const, formation: "", interval: "" }
      : current.era === era
        ? current.filters
        : { ...current.filters, formation: "", interval: "" };
  if (pushHistory && (current.countryCode !== countryCode || current.era !== era)) {
    history.pushState(null, "", "?" + serializeUrl(countryCode, era, txn, filters));
  }
  const cached = store.loadSession(key) as { payload?: SitePayload | null } | null;
  const cachedPayload = Array.isArray(cached?.payload?.cards)
    ? { ...cached.payload, cards: cached.payload.cards.slice(0, 12) }
    : null;
  store.setState({
    era,
    payload: cachedPayload,
    status: !countryCode ? "idle" : cachedPayload ? "cached" : "loading",
    dataSource: cachedPayload ? "session" : null,
    retryAfterSeconds: 0,
    sequence,
  });
  if (!countryCode) return;
  try {
    const res = await fetch(`/api/occs?cc=${countryCode}&era=${era}`);
    if (res.status === 429) {
      const retryAfterSeconds = Number(res.headers.get("Retry-After") ?? "2");
      store.setState({
        era,
        payload: cachedPayload,
        status: "rate-limited",
        dataSource: cachedPayload ? "session" : null,
        retryAfterSeconds:
          Number.isFinite(retryAfterSeconds) && retryAfterSeconds > 0 ? retryAfterSeconds : 2,
        sequence,
      });
      return;
    }
    if (!res.ok) throw new Error("upstream");
    const response = (await res.json()) as SitePayload;
    const usableCards = (value: unknown): value is SitePayload["cards"] =>
      Array.isArray(value) &&
      value.every(
        (card) =>
          card &&
          typeof card === "object" &&
          typeof card.tid === "string" &&
          typeof card.tna === "string" &&
          Array.isArray(card.sites),
      );
    if (
      !usableCards(response.cards) ||
      (response.records !== undefined && !usableCards(response.records))
    )
      throw new Error("schema");
    const edgeStale = res.headers.get("x-vercel-cache")?.toUpperCase() === "STALE";
    const payload = {
      ...response,
      stale: Boolean(response.stale || edgeStale),
      cards: response.cards.slice(0, 12),
    };
    store.setState({
      era,
      payload,
      status:
        payload.stale && payload.cards.length ? "stale" : payload.cards.length ? "ready" : "empty",
      dataSource: "network",
      retryAfterSeconds: 0,
      sequence,
    });
  } catch {
    if (cachedPayload) {
      store.setState({
        era,
        payload: cachedPayload,
        status: "degraded",
        dataSource: "session",
        sequence,
      });
      return;
    }
    if (countryCode === "US" && era === "Mesozoic") {
      try {
        const seed = (await fetch("/data/seed/US-Mesozoic.json").then((r) =>
          r.json(),
        )) as SitePayload;
        store.setState({
          era,
          payload: { ...seed, cards: seed.cards.slice(0, 12) },
          status: "degraded",
          dataSource: "seed",
          sequence,
        });
        return;
      } catch {
        /* The regular error state also covers a missing seed. */
      }
    }
    store.setState({ era, payload: null, status: "error", dataSource: null, sequence });
  }
}

const init = parseUrl(location.search);
const isExploreRoute =
  location.pathname === "/explore" || (location.pathname === "/" && !!init.countryCode);
if (isExploreRoute)
  history.replaceState(
    null,
    "",
    "?" + serializeUrl(init.countryCode, init.era, init.txn, init.filters) + location.hash,
  );
if (isExploreRoute)
  window.addEventListener("popstate", () => {
    const { countryCode, era } = parseUrl(location.search);
    const dialog = document.querySelector<HTMLDialogElement>("dialog[open].modal-panel");
    if (dialog) {
      dialog.dataset.historyNavigation = "true";
      dialog.close();
    }
    store.setState({ countryCode, payload: null, status: "idle", dataSource: null });
    void selectEra(era, false);
  });
