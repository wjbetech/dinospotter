import { Bookmark, CircleAlert, Database, MapPin, SearchX, createIcons } from "lucide";

const stateIcons = { Bookmark, CircleAlert, Database, MapPin, SearchX };
type StateIcon = keyof typeof stateIcons;
const iconNames: Record<StateIcon, string> = {
  Bookmark: "bookmark",
  CircleAlert: "circle-alert",
  Database: "database",
  MapPin: "map-pin",
  SearchX: "search-x",
};

interface StateAction {
  label: string;
  onClick: () => void;
  quiet?: boolean;
}

export function renderStatePanel(options: {
  kind: "empty" | "no-results" | "saved-empty" | "error";
  icon: StateIcon;
  title: string;
  description: string;
  actions?: StateAction[];
}): HTMLElement {
  const panel = document.createElement("section");
  panel.className = `state-panel state-panel--${options.kind}`;
  panel.setAttribute("aria-live", "polite");

  const mark = document.createElement("span");
  mark.className = "state-panel__mark";
  mark.setAttribute("aria-hidden", "true");
  const icon = document.createElement("i");
  icon.setAttribute("data-lucide", iconNames[options.icon]);
  mark.append(icon);

  const content = document.createElement("div");
  content.className = "state-panel__content";
  const title = document.createElement("h3");
  title.textContent = options.title;
  const description = document.createElement("p");
  description.textContent = options.description;
  content.append(title, description);

  panel.append(mark, content);
  if (options.actions?.length) {
    const actions = document.createElement("div");
    actions.className = "state-panel__actions";
    for (const action of options.actions) {
      const button = document.createElement("button");
      button.type = "button";
      button.className = action.quiet ? "state-action state-action--quiet" : "state-action";
      button.textContent = action.label;
      button.addEventListener("click", action.onClick);
      actions.append(button);
    }
    panel.append(actions);
  }

  createIcons({ icons: stateIcons, root: panel });
  return panel;
}
