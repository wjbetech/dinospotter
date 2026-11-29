const fieldClass =
  "min-h-11 w-full rounded-[var(--radius-control)]! border-boundary! bg-surface! px-3! py-2! text-ink shadow-inner focus-visible:border-moss! focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-focus";
const labelClass = "mb-2 block text-[length:var(--text-caption)] font-semibold text-muted";

export function createSearchControls() {
  const controls = document.createElement("section");
  controls.className = "mt-5 border-t border-boundary pt-5";
  controls.innerHTML = `
    <label class="${labelClass}" for="find-search">Find ancient life</label>
    <div class="flex gap-2">
      <input class="${fieldClass} min-w-0 flex-1" id="find-search" type="search" placeholder="Taxon name" />
      <button class="shrink-0 rounded-[var(--radius-control)]! border-boundary! bg-surface! px-3! py-2! text-sm! text-ink hover:border-moss! focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus" type="button">Reset</button>
    </div>
    <label class="${labelClass} mt-4" for="find-category">Fossil category</label>
    <select class="${fieldClass}" id="find-category" aria-describedby="category-help">
    </select>
    <label class="${labelClass} mt-4" for="find-formation">Geological formation</label>
    <select class="${fieldClass}" id="find-formation"><option value="">All formations</option></select>
    <label class="${labelClass} mt-4" for="find-interval">Geological interval</label>
    <select class="${fieldClass}" id="find-interval"><option value="">All intervals</option></select>
      <p id="category-help" class="mt-2 text-[length:var(--text-caption)] leading-relaxed text-muted">Categories use PBDB classification where available. Name-based groupings are estimates; unclassified records remain visible under Other.</p>
      <p class="results-summary mt-3 text-[length:var(--text-caption)] leading-relaxed text-muted" role="status"></p>
  `;
  return {
    controls,
    input: controls.querySelector<HTMLInputElement>("#find-search")!,
    category: controls.querySelector<HTMLSelectElement>("#find-category")!,
    formation: controls.querySelector<HTMLSelectElement>("#find-formation")!,
    interval: controls.querySelector<HTMLSelectElement>("#find-interval")!,
    reset: controls.querySelector<HTMLButtonElement>("button")!,
    summary: controls.querySelector<HTMLElement>(".results-summary")!,
  };
}
