import { taxonNameLabels } from "utils";
import { readSavedFinds, toggleSaved } from "./selection.ts";
import { serializeUrl, type Era } from "../url.ts";
import { renderStatePanel } from "./state-panel.ts";
import { notebookItemFromFind, notebookItemUrl } from "./notebook-model.ts";

export function renderSavedFinds(): HTMLElement {
  const section = document.createElement("div");
  section.id = "saved-finds";

  const eyebrow = document.createElement("p");
  eyebrow.className = "eyebrow";
  eyebrow.textContent = "Your collection";

  const heading = document.createElement("h2");
  heading.textContent = "Saved finds";

  const introduction = document.createElement("p");
  introduction.textContent =
    "Saved finds stay in this browser. Clearing its site data will remove them.";

  const list = document.createElement("div");
  list.className = "saved-list";
  const context = document.createElement("div");
  context.className = "saved-context";
  section.append(eyebrow, heading, introduction, list, context);

  let storageMessage = "";
  const updateSaved = () => {
    const { finds, available } = readSavedFinds();
    list.replaceChildren();
    context.replaceChildren();
    if (!available) {
      context.append(
        renderStatePanel({
          kind: "error",
          icon: "CircleAlert",
          title: "Saved finds unavailable",
          description:
            "Browser storage cannot be read right now. Saved finds cannot be loaded or changed.",
        }),
      );
      return;
    }
    for (const find of finds) {
      const row = document.createElement("div");
      row.className = "saved-list-item";
      const link = document.createElement("a");
      const notebookItem = notebookItemFromFind(find);
      link.href = notebookItem
        ? (notebookItemUrl(notebookItem) ?? "/explore")
        : `?${serializeUrl(find.country, find.era as Era, find.card.tid)}`;
      const labels = taxonNameLabels(find.card);
      link.textContent = `${labels.primary}${labels.scientific ? ` (${labels.scientific})` : ""} · ${find.country} · ${find.era}`;
      const remove = document.createElement("button");
      remove.type = "button";
      remove.className = "saved-list-remove";
      remove.textContent = "Remove";
      remove.setAttribute("aria-label", `Remove ${labels.primary} from saved finds`);
      remove.addEventListener("click", () => {
        storageMessage = toggleSaved(find)
          ? ""
          : "Browser storage refused the change. Check your browser settings and try again.";
        updateSaved();
      });
      row.append(link, remove);
      list.append(row);
    }

    if (finds.length) {
      context.textContent = `${finds.length} saved ${finds.length === 1 ? "find" : "finds"}`;
      if (storageMessage) {
        context.append(
          renderStatePanel({
            kind: "error",
            icon: "CircleAlert",
            title: "Could not update saved finds",
            description: storageMessage,
          }),
        );
      }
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
