import { taxonNameLabels } from "utils";
import { savedFinds } from "./selection.ts";
import { serializeUrl, type Era } from "../url.ts";
import { renderStatePanel } from "./state-panel.ts";

export function renderSavedFinds(): HTMLElement {
  const section = document.createElement("div");
  section.id = "saved-finds";

  const eyebrow = document.createElement("p");
  eyebrow.className = "eyebrow";
  eyebrow.textContent = "Your collection";

  const heading = document.createElement("h2");
  heading.textContent = "Saved finds";

  const introduction = document.createElement("p");
  introduction.textContent = "Finds you save from a specimen view appear here.";

  const list = document.createElement("div");
  list.className = "saved-list";
  const context = document.createElement("div");
  context.className = "saved-context";
  section.append(eyebrow, heading, introduction, list, context);

  const updateSaved = () => {
    const finds = savedFinds();
    list.replaceChildren();
    for (const find of finds) {
      const link = document.createElement("a");
      link.href = `?${serializeUrl(find.country, find.era as Era, find.card.tid)}`;
      const labels = taxonNameLabels(find.card);
      link.textContent = `${labels.primary}${labels.scientific ? ` (${labels.scientific})` : ""} · ${find.country} · ${find.era}`;
      list.append(link);
    }

    context.replaceChildren();
    if (finds.length) {
      context.textContent = `${finds.length} saved ${finds.length === 1 ? "find" : "finds"}`;
      return;
    }

    context.append(
      renderStatePanel({
        kind: "saved-empty",
        icon: "Bookmark",
        title: "No finds saved yet",
        description: "Save a fossil from its specimen view and it will be kept in this browser.",
        actions: [
          {
            label: "Choose a country",
            onClick: () => {
              const picker = document.querySelector<HTMLSelectElement>(
                'select[aria-label="Country"]',
              );
              picker?.scrollIntoView({ behavior: "smooth", block: "center" });
              picker?.focus({ preventScroll: true });
            },
          },
        ],
      }),
    );
  };

  updateSaved();
  window.addEventListener("saved-finds-change", updateSaved);
  window.addEventListener("storage", updateSaved);
  return section;
}
