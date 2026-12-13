import { readNotebook, removeNotebookItem, setNotebookItem } from "./notebook-storage.ts";
import { notebookItemUrl, type NotebookItem } from "./notebook-model.ts";
import { renderStatePanel } from "./state-panel.ts";
import { COUNTRIES } from "utils";

export function renderSavedFinds(): HTMLElement {
  const section = document.createElement("section");
  section.id = "saved-finds";
  section.className = "field-notebook";
  const heading = document.createElement("h2");
  heading.textContent = "Field notebook";
  heading.tabIndex = -1;
  const intro = document.createElement("p");
  intro.textContent = "Saved finds stay in this browser. Clearing its site data will remove them.";
  const options = document.createElement("div");
  options.className = "notebook-options";
  const makeFilter = (labelText: string, entries: [string, string][]) => {
    const label = document.createElement("label");
    label.textContent = labelText;
    const select = document.createElement("select");
    select.setAttribute("aria-label", labelText);
    for (const [value, text] of entries) select.add(new Option(text, value));
    label.append(select);
    options.append(label);
    return select;
  };
  const era = makeFilter("Era", [
    ["all", "All eras"],
    ["Paleozoic", "Paleozoic"],
    ["Mesozoic", "Mesozoic"],
    ["Cenozoic", "Cenozoic"],
  ]);
  const kind = makeFilter("Find type", [
    ["all", "All finds"],
    ["explore", "Fossil records"],
    ["prehistoric-life", "Prehistoric animals"],
  ]);
  const soundLabel = document.createElement("label");
  soundLabel.className = "notebook-sound";
  const sound = document.createElement("input");
  sound.type = "checkbox";
  soundLabel.append(sound, " Page sounds");
  options.append(soundLabel);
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
  pageNumber.setAttribute("aria-live", "polite");
  pageNumber.setAttribute("aria-atomic", "true");
  controls.append(previous, pageNumber, next);
  page.append(list, context, controls);
  section.append(heading, intro, options, page);
  let index = 0;
  let message = "";
  let removedItem: NotebookItem | null = null;
  const pageSize = 4;
  const update = () => {
    const { items: allItems, available } = readNotebook();
    const items = allItems.filter(
      (item) =>
        (era.value === "all" || item.era === era.value) &&
        (kind.value === "all" || item.kind === kind.value),
    );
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
      const name = document.createElement("strong");
      name.textContent = item.displayName;
      const detail = document.createElement("span");
      detail.className = "notebook-entry-detail";
      const country =
        item.kind === "explore"
          ? (COUNTRIES.find((entry) => entry.countryCode === item.country)?.name ?? item.country)
          : "Prehistoric animal";
      detail.textContent = `${item.scientificName !== item.displayName ? `${item.scientificName} · ` : ""}${country} · ${item.era}`;
      link.append(name, detail);
      const remove = document.createElement("button");
      remove.type = "button";
      remove.className = "saved-list-remove";
      remove.textContent = "Remove";
      remove.setAttribute("aria-label", `Remove ${item.displayName} from saved finds`);
      remove.addEventListener("click", () => {
        const removed = removeNotebookItem(item);
        removedItem = removed ? item : null;
        message = removed
          ? `${item.displayName} removed.`
          : "Browser storage refused the change. Try again.";
        update();
        (
          context.querySelector<HTMLButtonElement>(".notebook-undo") ??
          list.querySelector<HTMLElement>("a") ??
          heading
        ).focus();
      });
      row.append(link, remove);
      list.append(row);
    }
    if (items.length)
      context.textContent =
        message || `${items.length} saved ${items.length === 1 ? "find" : "finds"}`;
    else if (allItems.length) {
      context.textContent = "No finds match these filters. ";
      const clear = document.createElement("button");
      clear.type = "button";
      clear.className = "notebook-clear";
      clear.textContent = "Clear filters";
      clear.addEventListener("click", () => {
        era.value = "all";
        kind.value = "all";
        index = 0;
        update();
        era.focus();
      });
      context.append(clear);
    } else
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
    if (removedItem) {
      if (!items.length) {
        const notice = document.createElement("span");
        notice.textContent = `${message} `;
        context.prepend(notice);
      }
      const undo = document.createElement("button");
      undo.type = "button";
      undo.className = "notebook-undo";
      undo.textContent = "Undo";
      undo.setAttribute("aria-label", `Restore ${removedItem.displayName} to notebook`);
      undo.addEventListener("click", () => {
        const item = removedItem;
        if (!item) return;
        if (setNotebookItem(item, true)) {
          message = `${item.displayName} restored.`;
          removedItem = null;
        } else message = "Could not restore this find. Check browser storage and try again.";
        update();
        (
          context.querySelector<HTMLButtonElement>(".notebook-undo") ??
          list.querySelector<HTMLElement>("a") ??
          heading
        ).focus();
      });
      context.append(" ", undo);
    }
  };
  const turnPage = (direction: number) => {
    if (sound.checked) {
      try {
        const audio = new AudioContext();
        const buffer = audio.createBuffer(1, audio.sampleRate * 0.12, audio.sampleRate);
        const samples = buffer.getChannelData(0);
        for (let i = 0; i < samples.length; i++)
          samples[i] = (Math.random() * 2 - 1) * (1 - i / samples.length) * 0.025;
        const source = audio.createBufferSource();
        source.buffer = buffer;
        source.connect(audio.destination);
        source.onended = () => void audio.close();
        source.start();
      } catch {
        /* Sound is optional. */
      }
    }
    index += direction;
    message = "";
    removedItem = null;
    update();
    list.classList.remove("notebook-turn");
    void list.offsetWidth;
    list.classList.add("notebook-turn");
  };
  for (const filter of [era, kind])
    filter.addEventListener("change", () => {
      index = 0;
      message = "";
      update();
    });
  previous.addEventListener("click", () => {
    turnPage(-1);
    if (previous.disabled) next.focus();
  });
  next.addEventListener("click", () => {
    turnPage(1);
    if (next.disabled) previous.focus();
  });
  update();
  window.addEventListener("saved-finds-change", update);
  window.addEventListener("storage", update);
  return section;
}
