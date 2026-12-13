import { readNotebook, removeNotebookItem } from "./notebook-storage.ts";
import { notebookItemUrl } from "./notebook-model.ts";
import { renderStatePanel } from "./state-panel.ts";

export function renderSavedFinds(): HTMLElement {
  const section = document.createElement("section");
  section.id = "saved-finds";
  section.className = "field-notebook";
  const heading = document.createElement("h2");
  heading.textContent = "Field notebook";
  const intro = document.createElement("p");
  intro.textContent = "Saved finds stay in this browser. Clearing its site data will remove them.";
  const page = document.createElement("div");
  page.className = "notebook-page";
  const list = document.createElement("div");
  list.className = "saved-list";
  const context = document.createElement("div");
  context.className = "saved-context";
  context.setAttribute("role", "status");
  const controls = document.createElement("nav");
  controls.className = "notebook-controls";
  controls.setAttribute("aria-label", "Notebook pages");
  const previous = document.createElement("button");
  previous.type = "button";
  previous.textContent = "Previous page";
  const next = document.createElement("button");
  next.type = "button";
  next.textContent = "Next page";
  const pageNumber = document.createElement("span");
  controls.append(previous, pageNumber, next);
  page.append(list, context, controls);
  section.append(heading, intro, page);
  let index = 0;
  let message = "";
  const pageSize = 4;
  const update = () => {
    const { items, available } = readNotebook();
    list.replaceChildren();
    context.replaceChildren();
    if (!available) {
      controls.hidden = true;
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
    const pages = Math.max(1, Math.ceil(items.length / pageSize));
    index = Math.min(index, pages - 1);
    controls.hidden = items.length === 0;
    previous.disabled = index === 0;
    next.disabled = index === pages - 1;
    pageNumber.textContent = `Page ${index + 1} of ${pages}`;
    for (const item of items.slice(index * pageSize, (index + 1) * pageSize)) {
      const row = document.createElement("div");
      row.className = "saved-list-item";
      const link = document.createElement("a");
      link.href = notebookItemUrl(item) ?? "/prehistoric-life";
      link.textContent = `${item.displayName}${item.scientificName !== item.displayName ? ` (${item.scientificName})` : ""} · ${item.kind === "explore" ? `${item.country} · ` : ""}${item.era}`;
      const remove = document.createElement("button");
      remove.type = "button";
      remove.className = "saved-list-remove";
      remove.textContent = "Remove";
      remove.setAttribute("aria-label", `Remove ${item.displayName} from saved finds`);
      remove.addEventListener("click", () => {
        message = removeNotebookItem(item)
          ? `${item.displayName} removed.`
          : "Browser storage refused the change. Try again.";
        update();
      });
      row.append(link, remove);
      list.append(row);
    }
    if (items.length)
      context.textContent =
        message || `${items.length} saved ${items.length === 1 ? "find" : "finds"}`;
    else
      context.append(
        renderStatePanel({
          kind: "saved-empty",
          icon: "Bookmark",
          title: "No finds saved yet",
          description: "Save a fossil or prehistoric animal to add it to your notebook.",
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
  previous.addEventListener("click", () => {
    index--;
    message = "";
    update();
  });
  next.addEventListener("click", () => {
    index++;
    message = "";
    update();
  });
  update();
  window.addEventListener("saved-finds-change", update);
  window.addEventListener("storage", update);
  return section;
}
