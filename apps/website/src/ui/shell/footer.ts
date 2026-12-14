const footerLink =
  "text-sm text-muted no-underline hover:text-moss hover:underline hover:underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus";

export function renderFooter(isHome: boolean, isPrehistoricLife = false): void {
  const mount = document.querySelector("#footer-mount");
  if (!mount) return;

  const footer = document.createElement("footer");
  footer.id = "about";
  footer.className =
    "mt-auto flex flex-col gap-4 border-t border-boundary bg-footer px-4 py-6 sm:flex-row sm:items-center sm:justify-between sm:gap-x-16 md:px-6 lg:gap-x-28";
  footer.innerHTML = `
    <div class="flex flex-col gap-1 sm:max-w-48 lg:max-w-64">
      <strong class="font-[var(--font-display)] text-lg text-ink">DinoSpotter</strong>
      <p class="m-0 max-w-xl text-xs leading-relaxed text-muted">Anonymous, aggregated analytics help improve the site. Saved finds stay in this browser.</p>
    </div>
    <div class="flex flex-wrap items-center gap-x-6 gap-y-3">
      <a class="${footerLink}" href="https://paleobiodb.org/">Paleobiology Database</a>
      <a class="${footerLink}" href="/geo/ATTRIBUTION.md">Data and map sources</a>
      ${isHome ? "" : `<a class="${footerLink}" href="#map-panel">Back to map <i class="inline-block size-4 align-[-0.15em]" data-lucide="arrow-up" aria-hidden="true"></i></a>`}
    </div>
  `;
  if (isHome || isPrehistoricLife) footer.querySelector('a[href="#map-panel"]')?.remove();
  mount.replaceWith(footer);
}
