// styles
import "./styles/theme.css";
import "./styles/tokens.css";
import "./styles/explore.css";
import "./styles/tailwind.css";
import "@fontsource/space-grotesk/latin-500.css";
import "@fontsource/space-grotesk/latin-700.css";
import "@fontsource/atkinson-hyperlegible-next/latin-400.css";
import "@fontsource/atkinson-hyperlegible-next/latin-500.css";

// utils
import { renderFieldGuide } from "./ui/field-guide.ts";
import { mountWorkspace } from "./ui/workspace.ts";
import { store } from "./store.ts";
import { parseUrl, serializeUrl } from "./url.ts";
import { COUNTRIES } from "utils";
import { ArrowLeft, ArrowUp, ArrowUpRight, createIcons } from "lucide";

// components
import { openCardModal } from "./ui/cards.ts";
import { renderSkeleton } from "./ui/skeleton.ts";
import { renderCountryListBox } from "./ui/country-listbox.ts";
import { renderEraStrip } from "./ui/era-strip.ts";
import { renderBadge } from "./ui/badge.ts";
import { selectEra } from "./ui/era-strip.ts";
import { copyFor } from "./ui/states.ts";
import { renderHeader } from "./ui/shell/header.ts";
import { renderFooter } from "./ui/shell/footer.ts";
import { selectFind } from "./ui/selection.ts";
import { renderStatePanel } from "./ui/state-panel.ts";

const isHome = location.pathname === "/" && !parseUrl(location.search).countryCode;
const isPrehistoricLife = location.pathname === "/prehistoric-life";
renderHeader(isHome, isPrehistoricLife);
renderFooter(isHome, isPrehistoricLife);
createIcons({ icons: { ArrowLeft, ArrowUp, ArrowUpRight } });

const navLinks = document.querySelectorAll<HTMLAnchorElement>("header nav a");
function syncNavigation(): void {
  const current =
    location.hash === "#field-guide" || location.hash === "#saved-finds" ? location.hash : "";
  navLinks.forEach((link) => {
    if (isPrehistoricLife && link.dataset.nav === "prehistoric-life")
      link.setAttribute("aria-current", "page");
    else if (
      location.pathname === "/explore" &&
      ((link.hash && link.hash === current) || (!current && link.dataset.nav === "explore"))
    )
      link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  });
}
window.addEventListener("hashchange", syncNavigation);
syncNavigation();
document.getElementById("startup")?.remove();
if (isHome) {
  document.body.classList.add("is-home");
  const home = document.querySelector<HTMLElement>("#home")!;
  home.hidden = false;
  const globe = home.querySelector<HTMLElement>("#home-globe")!;
  const hideGlobe = () => globe.remove();
  globe.addEventListener("map-unavailable", hideGlobe, { once: true });
  void import("./components/globe/index.ts")
    .then(async ({ initGlobe }) => {
      const map = await initGlobe(globe);
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      let active = true;
      map.on("remove", () => {
        active = false;
      });
      let last = performance.now();
      const rotate = (now: number) => {
        if (active) {
          if (document.visibilityState !== "visible") last = now;
          else if (now - last >= 32) {
            const elapsed = Math.min(now - last, 200);
            map.setCenter([map.getCenter().lng + elapsed * 0.006, 20]);
            globe.dataset.longitude = String(map.getCenter().lng);
            last = now;
          }
          requestAnimationFrame(rotate);
        }
      };
      requestAnimationFrame(rotate);
    })
    .catch(hideGlobe);
}
const shareButton = document.querySelector<HTMLButtonElement>("#share-view-button");
shareButton?.addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(location.href);
    shareButton.textContent = "Link copied";
    window.setTimeout(() => {
      shareButton.textContent = "Share view";
    }, 2200);
  } catch {
    shareButton.textContent = "Copy unavailable";
  }
});
if (isPrehistoricLife) {
  document.body.classList.add("is-prehistoric-life");
  const page = document.querySelector<HTMLElement>("#prehistoric-life");
  if (page)
    void import("./ui/prehistoric-life.ts")
      .then(({ mountPrehistoricLife }) => mountPrehistoricLife(page))
      .catch(() => {
        const title = document.createElement("h1");
        title.textContent = "Prehistoric Life couldn’t load";
        const retry = document.createElement("button");
        retry.type = "button";
        retry.className = "home-cta";
        retry.textContent = "Reload page";
        retry.addEventListener("click", () => location.reload());
        page.replaceChildren(title, retry);
        page.hidden = false;
      });
} else if (!isHome) {
  const app = document.querySelector<HTMLElement>("#app")!;
  app.hidden = false;
  if (!app.querySelector("#drawer")) {
    app.insertAdjacentHTML("beforeend", `<aside id="drawer"></aside>`);
  }

  const globeEl = document.querySelector("#globe");
  const drawer = document.querySelector("#drawer");
  let globeLoaded = false;

  function showMapUnavailable(): void {
    if (globeEl instanceof HTMLElement && !globeEl.querySelector(".map-unavailable")) {
      globeEl.replaceChildren();
      const notice = document.createElement("div");
      notice.className = "map-unavailable";
      notice.setAttribute("role", "status");
      const title = document.createElement("h2");
      title.textContent = "Map unavailable";
      const copy = document.createElement("p");
      copy.textContent = "You can still choose a country and explore fossil records in the list.";
      const retry = document.createElement("button");
      retry.type = "button";
      retry.textContent = "Reload page";
      retry.addEventListener("click", () => location.reload());
      notice.append(title, copy, retry);
      globeEl.append(notice);
    }
  }

  globeEl?.addEventListener("map-unavailable", showMapUnavailable);
  function loadGlobe(): void {
    if (location.hash !== "#field-guide" && globeEl instanceof HTMLElement && !globeLoaded) {
      globeLoaded = true;
      void import("./components/globe/index.ts")
        .then((m) => m.initGlobe(globeEl))
        .catch(showMapUnavailable);
    }
  }

  const guide = renderFieldGuide(parseUrl(location.search).era);
  app.after(guide);
  function showExploreSection() {
    const reading = location.hash === "#field-guide";
    document.body.classList.toggle("reading-guide", reading);
    guide.hidden = !reading;
    if (reading) window.scrollTo({ top: 0, behavior: "instant" });
    else loadGlobe();
  }
  window.addEventListener("hashchange", showExploreSection);
  showExploreSection();

  if (drawer instanceof HTMLElement) {
    drawer.insertAdjacentHTML(
      "beforeend",
      '<label class="scope-label" for="explore-country">Country</label>',
    );
    drawer.append(
      renderCountryListBox([...COUNTRIES], (c) => {
        const era = store.getState().era;
        workspace.clearFilters();
        loadGlobe();
        store.setState({
          countryCode: c.countryCode,
          payload: null,
          status: "loading",
          dataSource: null,
        });
        void selectEra(era);
      }),
    );

    drawer.insertAdjacentHTML("beforeend", '<span class="scope-label">Geological era</span>');
    drawer.append(renderEraStrip(store.getState().era));

    const workspace = mountWorkspace(drawer);
    window.addEventListener("popstate", () => {
      workspace.setFilters(parseUrl(location.search).filters);
    });
    let currentContext = `${store.getState().countryCode ?? ""}:${store.getState().era}`;

    store.subscribe(() => {
      const { payload, status, countryCode, era, dataSource, retryAfterSeconds } = store.getState();
      drawer.dataset.mode = countryCode ? "records" : "start";
      const nextContext = `${countryCode ?? ""}:${era}`;
      if (nextContext !== currentContext) {
        currentContext = nextContext;
        selectFind(null);
        workspace.setFilters(parseUrl(location.search).filters);
      }

      drawer
        .querySelectorAll(
          ".skeleton, .card, .empty-message, .badge, .sentinel, .missing-saved-record",
        )
        .forEach((el) => el.remove());

      workspace.reset();

      if (status === "loading" && !payload) {
        const countryName =
          COUNTRIES.find((country) => country.countryCode === countryCode)?.name ??
          countryCode ??
          "";
        const s = renderSkeleton(6, `${countryName} · ${era}`);
        s.classList.add("skeleton");
        workspace.showState(s);
      } else if (status === "empty") {
        const countryName = COUNTRIES.find((country) => country.countryCode === countryCode)?.name;
        workspace.showState(
          renderStatePanel({
            kind: "empty",
            icon: "MapPin",
            title: "No fossil records in this era",
            description: copyFor("empty", countryName ?? countryCode, era),
            actions: [
              {
                label: "Choose another country",
                onClick: () =>
                  drawer.querySelector<HTMLSelectElement>('select[aria-label="Country"]')?.focus(),
              },
              {
                label: "Change era",
                quiet: true,
                onClick: () => {
                  const eraOptions = drawer.querySelector<HTMLElement>('[role="radiogroup"]');
                  eraOptions?.scrollIntoView({ behavior: "smooth", block: "center" });
                  eraOptions
                    ?.querySelector<HTMLButtonElement>("button")
                    ?.focus({ preventScroll: true });
                },
              },
            ],
          }),
        );
      } else if (status === "error" && !payload) {
        const countryName =
          COUNTRIES.find((country) => country.countryCode === countryCode)?.name ??
          countryCode ??
          "this country";
        workspace.showState(
          renderStatePanel({
            kind: "error",
            icon: "CircleAlert",
            title: "Could not load fossil records",
            description: copyFor("error", countryName, era),
            actions: [{ label: "Retry", onClick: () => void selectEra(era) }],
          }),
        );
      } else {
        const badge = renderBadge(
          status,
          () => void selectEra(store.getState().era),
          dataSource === "seed",
          dataSource === "session",
          retryAfterSeconds,
        );
        if (badge) drawer.append(badge);
        if (payload)
          workspace.render(
            payload.cards,
            payload.records ?? payload.cards,
            payload.recordsTotal ?? payload.records?.length ?? payload.cards.length,
            payload.recordsCapped ?? false,
          );
      }

      drawer.querySelectorAll<HTMLButtonElement>('[role="radio"]').forEach((btn) => {
        btn.setAttribute("aria-checked", String(btn.dataset.era === era));
        btn.tabIndex = btn.dataset.era === era ? 0 : -1;
      });

      const picker = drawer.querySelector(
        'select[aria-label="Country"]',
      ) as HTMLSelectElement | null;

      if (picker) picker.value = countryCode ?? "";
      const heading = drawer.querySelector("h1");
      const intro = drawer.querySelector(".drawer-intro");
      if (heading)
        heading.textContent = countryCode
          ? picker?.selectedOptions[0]?.textContent || countryCode
          : "Explore the fossil record";
      if (intro)
        intro.textContent = countryCode
          ? [era, payload && `${payload.cards.length} featured fossil groups`]
              .filter(Boolean)
              .join(" · ")
          : "Select a country on the globe or choose one below.";

      const txn = parseUrl(location.search).txn;

      if (txn && payload) {
        const hit = [...(payload.records ?? []), ...payload.cards].find(
          (c) => c.tid === txn || c.tid === `txn:${txn}`,
        );
        if (hit) void openCardModal(hit, document.body);
        else if (status === "ready" || status === "empty" || status === "stale") {
          const notice = renderStatePanel({
            kind: "no-results",
            icon: "SearchX",
            title: "Saved record not in this sample",
            description:
              "This fossil may have moved or may not appear in the current sample. You can still explore the available records.",
            actions: [
              {
                label: "Show available records",
                onClick: () => {
                  const current = parseUrl(location.search);
                  history.replaceState(
                    null,
                    "",
                    `?${serializeUrl(current.countryCode, current.era, null, current.filters)}${location.hash}`,
                  );
                  notice.remove();
                },
              },
            ],
          });
          notice.classList.add("missing-saved-record");
          drawer.append(notice);
        }
      }
    });
  }

  const init = parseUrl(location.search);

  store.setState({ countryCode: init.countryCode, era: init.era });
  if (init.countryCode && location.hash !== "#field-guide") void selectEra(init.era);
}

// Optional measurement must never gate rendering or navigation.
if (import.meta.env.PROD && __DINOSPOTTER_VERCEL_ENV__ === "production") {
  void import("./analytics.ts")
    .then(({ startAnalytics }) => startAnalytics())
    .catch(() => {
      // Respect blocked or unavailable analytics without retrying.
    });
}
