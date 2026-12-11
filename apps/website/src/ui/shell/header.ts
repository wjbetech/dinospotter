const navLink =
  "rounded-full px-4 py-2 text-[0.9375rem] font-medium text-muted no-underline transition-colors hover:bg-surface hover:text-moss focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus aria-[current=page]:bg-surface aria-[current=page]:text-moss aria-[current=page]:shadow-sm";

export function renderHeader(isHome: boolean, isPrehistoricLife = false): void {
  const mount = document.querySelector("#header-mount");
  if (!mount) return;

  const header = document.createElement("header");
  header.className =
    "site-header relative z-10 grid min-h-[4.75rem] grid-cols-2 items-center gap-x-4 gap-y-2 border-b border-boundary bg-surface/95 px-4 py-3 shadow-sm md:grid-cols-[1fr_auto_1fr] md:px-10";
  header.dataset.page = isPrehistoricLife ? "prehistoric-life" : isHome ? "home" : "explore";
  header.innerHTML = `
    <a class="justify-self-start font-[var(--font-display)] text-[length:var(--text-brand)] font-bold leading-none tracking-[-0.04em] text-ink no-underline" href="/">DinoSpotter</a>
    <button class="mobile-menu-toggle" type="button" aria-label="Open menu" aria-expanded="false" aria-controls="main-navigation"><svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 6h16M4 12h16M4 18h16"/></svg></button>
    <nav id="main-navigation" class="main-nav col-span-2 row-start-2 flex justify-center gap-1 rounded-full border border-boundary bg-paper p-1 md:col-span-1 md:row-auto" aria-label="Main navigation">
      <a class="${navLink}" href="/explore" data-nav="explore">Explore</a>
      <a class="${navLink}" href="/prehistoric-life" data-nav="prehistoric-life">Prehistoric life</a>
      <a class="${navLink}" href="/explore#field-guide">Field guide</a>
      <a class="${navLink}" href="/explore#saved-finds">Saved finds</a>
    </nav>
    ${isHome ? "" : '<button id="share-view-button" class="justify-self-end rounded-[var(--radius-control)]! border-moss! bg-moss! px-4! py-2! text-sm font-semibold text-on-moss! shadow-sm transition-colors hover:bg-moss-hover! focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus disabled:cursor-not-allowed disabled:opacity-50" type="button">Share view</button>'}
  `;
  const toggle = header.querySelector<HTMLButtonElement>(".mobile-menu-toggle")!;
  const nav = header.querySelector<HTMLElement>(".main-nav")!;
  const setOpen = (open: boolean) => {
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  };
  toggle.addEventListener("click", () => setOpen(toggle.getAttribute("aria-expanded") !== "true"));
  nav.addEventListener("click", (event) => {
    if ((event.target as Element).closest("a")) setOpen(false);
  });
  header.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && toggle.getAttribute("aria-expanded") === "true") {
      setOpen(false);
      toggle.focus();
    }
  });
  document.addEventListener("click", (event) => {
    if (!header.contains(event.target as Node)) setOpen(false);
  });
  window.matchMedia("(min-width: 768px)").addEventListener("change", () => setOpen(false));
  mount.replaceWith(header);
}
