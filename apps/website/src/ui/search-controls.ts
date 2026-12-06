import { ChevronDown, createIcons } from "lucide";

const fieldClass =
  "min-h-11 w-full rounded-[var(--radius-control)]! border-boundary! bg-surface! px-3! py-2! text-ink shadow-inner focus-visible:border-moss! focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-focus";
const labelClass = "mb-2 block text-[length:var(--text-caption)] font-semibold text-muted";

export function createSearchControls() {
  const controls = document.createElement("section");
  controls.className = "workspace-filters";
  controls.setAttribute("aria-label", "Search and filter fossil records");
  controls.innerHTML = `
    <label class="${labelClass}" for="find-search">Search records</label>
    <div class="workspace-search">
      <input class="${fieldClass} min-w-0 flex-1" id="find-search" type="search" placeholder="Common or scientific name" />
      <button class="workspace-reset rounded-[var(--radius-control)]! border-boundary! bg-surface! px-3! py-2! text-sm! text-ink hover:border-moss! focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus" type="button">Reset</button>
    </div>
    <label class="${labelClass} mt-4" for="find-category">Fossil group</label>
    <select class="${fieldClass}" id="find-category" aria-describedby="category-help">
    </select>
    <p id="category-help" class="workspace-filter-help">Groups follow PBDB taxonomy where available; unclear records remain under Other.</p>
    <details class="workspace-advanced-filters">
      <summary>Formation and interval <i data-lucide="chevron-down" aria-hidden="true"></i></summary>
      <div class="workspace-advanced-fields">
        <label class="${labelClass}" for="find-formation">Geological formation</label>
        <select class="${fieldClass}" id="find-formation"><option value="">All formations</option></select>
        <label class="${labelClass}" for="find-interval">Geological interval</label>
        <select class="${fieldClass}" id="find-interval"><option value="">All intervals</option></select>
      </div>
    </details>
  `;
  createIcons({ icons: { ChevronDown }, root: controls });
  const advancedFilters = controls.querySelector<HTMLDetailsElement>(
    ".workspace-advanced-filters",
  )!;
  return {
    controls,
    advancedFilters,
    input: controls.querySelector<HTMLInputElement>("#find-search")!,
    category: controls.querySelector<HTMLSelectElement>("#find-category")!,
    formation: controls.querySelector<HTMLSelectElement>("#find-formation")!,
    interval: controls.querySelector<HTMLSelectElement>("#find-interval")!,
    reset: controls.querySelector<HTMLButtonElement>(".workspace-reset")!,
  };
}
