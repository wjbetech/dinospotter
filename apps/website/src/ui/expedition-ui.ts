import { PREHISTORIC_EXPEDITIONS, PREHISTORIC_TAXA, type PrehistoricExpedition } from "utils";
import type { ExpeditionProgress } from "./expedition-storage.ts";

function button(label: string, className: string, icon?: string): HTMLButtonElement {
  const element = document.createElement("button");
  element.type = "button";
  element.className = className;
  if (icon) {
    const iconElement = document.createElement("i");
    iconElement.dataset.lucide = icon;
    iconElement.setAttribute("aria-hidden", "true");
    element.append(iconElement, document.createTextNode(label));
  } else element.textContent = label;
  return element;
}

function link(label: string, href: string, className: string): HTMLAnchorElement {
  const element = document.createElement("a");
  element.className = className;
  element.href = href;
  element.target = "_blank";
  element.rel = "noreferrer";
  element.textContent = label;
  return element;
}

export function renderExpeditionCards(
  progress: Record<string, ExpeditionProgress>,
  storageAvailable: boolean,
  onStart: (expedition: PrehistoricExpedition, stop: number) => void,
): HTMLElement {
  const section = document.createElement("section");
  section.className = "life-expeditions";
  section.setAttribute("aria-labelledby", "life-expeditions-title");
  const header = document.createElement("div");
  header.className = "life-expeditions__header";
  const titleGroup = document.createElement("div");
  const eyebrow = document.createElement("p");
  eyebrow.className = "life-expedition__eyebrow";
  eyebrow.textContent = "Optional field trips";
  const title = document.createElement("h2");
  title.id = "life-expeditions-title";
  title.textContent = "Follow a fossil story";
  titleGroup.append(eyebrow, title);
  const note = document.createElement("p");
  note.className = "life-expeditions__note";
  note.textContent = "Short, self-paced journeys. Jump back into the collection whenever you like.";
  header.append(titleGroup, note);
  section.append(header);

  for (const expedition of PREHISTORIC_EXPEDITIONS) {
    const taxon = PREHISTORIC_TAXA.find(
      (candidate) => candidate.slug === expedition.stops[0]?.taxonSlug,
    );
    const saved = progress[expedition.id];
    const card = document.createElement("article");
    card.className = "life-expedition-card";
    const visual = document.createElement("div");
    visual.className = "life-expedition-card__visual";
    visual.dataset.era = expedition.era.toLowerCase();
    const tag = document.createElement("span");
    tag.className = "life-expedition-card__tag";
    tag.textContent = expedition.era + " · " + expedition.stops.length + " stops";
    visual.append(tag);
    if (taxon) {
      const image = new Image();
      image.src = "/sprites/" + taxon.artwork + ".svg";
      image.alt = "";
      image.className = "life-expedition-card__art";
      visual.append(image);
    }
    const copy = document.createElement("div");
    copy.className = "life-expedition-card__copy";
    const heading = document.createElement("h3");
    heading.textContent = expedition.title;
    const subtitle = document.createElement("p");
    subtitle.className = "life-expedition-card__subtitle";
    subtitle.textContent = expedition.subtitle;
    const intro = document.createElement("p");
    intro.textContent = expedition.introduction;
    const action = button(
      saved?.completed ? "Take this trip again" : saved ? "Resume field trip" : "Start field trip",
      "life-expedition-card__action",
      saved?.completed ? "rotate-ccw" : "arrow-right",
    );
    action.addEventListener("click", () =>
      onStart(expedition, saved && !saved.completed ? saved.currentStop : 0),
    );
    copy.append(heading, subtitle, intro, action);
    if (saved && !saved.completed) {
      const progressLabel = document.createElement("p");
      progressLabel.className = "life-expedition-card__progress";
      progressLabel.textContent =
        "Paused at stop " + (saved.currentStop + 1) + " of " + expedition.stops.length;
      copy.insertBefore(progressLabel, action);
    } else if (saved?.completed) {
      const done = document.createElement("p");
      done.className = "life-expedition-card__progress";
      done.textContent = "Field trip completed";
      copy.insertBefore(done, action);
    }
    card.append(visual, copy);
    section.append(card);
  }

  if (!storageAvailable) {
    const unavailable = document.createElement("p");
    unavailable.className = "life-expeditions__storage";
    unavailable.setAttribute("role", "status");
    unavailable.textContent =
      "This browser can’t save trip progress right now. You can still explore the stops in this visit.";
    section.append(unavailable);
  }
  return section;
}

export function renderExpeditionJourney(
  expedition: PrehistoricExpedition,
  activeStop: number,
  progress: ExpeditionProgress | undefined,
  storageAvailable: boolean,
  onOpenMap: (stopIndex: number) => void,
  onSelectStop: (stopIndex: number) => void,
  onExit: () => void,
  onFinish: () => void,
): HTMLElement {
  const stopIndex = Math.max(0, Math.min(activeStop, expedition.stops.length - 1));
  const stop = expedition.stops[stopIndex]!;
  const taxon = PREHISTORIC_TAXA.find((entry) => entry.slug === stop.taxonSlug);
  const section = document.createElement("section");
  section.className = "life-expedition-view";
  section.setAttribute("aria-labelledby", "life-expedition-title");
  const header = document.createElement("header");
  header.className = "life-expedition-view__header";
  const back = button("Back to animals", "life-expedition-view__back", "arrow-left");
  back.addEventListener("click", onExit);
  const context = document.createElement("p");
  context.className = "life-expedition__eyebrow";
  context.textContent = "Field trip · " + expedition.era;
  const title = document.createElement("h2");
  title.id = "life-expedition-title";
  title.textContent = expedition.title;
  header.append(back, context, title);
  const body = document.createElement("div");
  body.className = "life-expedition-view__body";
  const storyCard = document.createElement("article");
  storyCard.className = "life-expedition-stop";
  const index = document.createElement("p");
  index.className = "life-expedition-stop__index";
  index.textContent = "Stop " + (stopIndex + 1) + " of " + expedition.stops.length;
  const heading = document.createElement("h3");
  heading.textContent = taxon?.name ?? stop.taxonSlug;
  const scientific = document.createElement("p");
  scientific.className = "life-expedition-stop__scientific";
  scientific.textContent = taxon?.scientificName ?? "";
  const story = document.createElement("p");
  story.className = "life-expedition-stop__story";
  story.textContent = stop.story;
  const place = document.createElement("p");
  place.className = "life-expedition-stop__place";
  place.textContent = stop.place;
  const formation = document.createElement("p");
  formation.className = "life-expedition-stop__formation";
  formation.textContent = stop.formation + " · " + stop.age;
  const mapNote = document.createElement("p");
  mapNote.className = "life-expedition-stop__note";
  mapNote.textContent = stop.mapNote ?? "Fossil coordinates are recorded at present-day locations.";
  const sources = document.createElement("div");
  sources.className = "life-expedition-stop__sources";
  const occurrenceUrl =
    "https://paleobiodb.org/data1.2/occs/single.txt?id=" +
    encodeURIComponent(stop.occurrenceId) +
    "&show=loc,strat,ref";
  sources.append(
    link("PBDB occurrence record", occurrenceUrl, "life-expedition-source"),
    link(stop.interpretationLabel, stop.interpretationUrl, "life-expedition-source"),
  );
  const mapAction = button("See mapped fossil finds", "life-expedition-stop__map", "map-pinned");
  mapAction.addEventListener("click", () => onOpenMap(stopIndex));
  const controls = document.createElement("div");
  controls.className = "life-expedition-controls";
  const previous = button("Previous", "life-expedition-controls__previous", "arrow-left");
  previous.disabled = stopIndex === 0;
  previous.addEventListener("click", () => onSelectStop(stopIndex - 1));
  const next = button(
    stopIndex === expedition.stops.length - 1 ? "Finish field trip" : "Next stop",
    "life-expedition-controls__next",
    stopIndex === expedition.stops.length - 1 ? "check" : "arrow-right",
  );
  next.addEventListener("click", () =>
    stopIndex === expedition.stops.length - 1 ? onFinish() : onSelectStop(stopIndex + 1),
  );
  controls.append(previous, next);
  storyCard.append(
    index,
    heading,
    scientific,
    story,
    place,
    formation,
    mapNote,
    mapAction,
    sources,
    controls,
  );

  const route = document.createElement("aside");
  route.className = "life-expedition-route";
  const routeHeading = document.createElement("h3");
  routeHeading.textContent = "Your route";
  const description = document.createElement("p");
  description.textContent = expedition.subtitle;
  const list = document.createElement("ol");
  list.className = "life-expedition-route__list";
  expedition.stops.forEach((routeStop, routeIndex) => {
    const item = document.createElement("li");
    const routeTaxon = PREHISTORIC_TAXA.find((entry) => entry.slug === routeStop.taxonSlug);
    const select = button(
      (progress?.completed || routeIndex < stopIndex ? "✓  " : "") +
        "Stop " +
        (routeIndex + 1) +
        " · " +
        (routeTaxon?.name ?? routeStop.taxonSlug),
      "life-expedition-route__stop" + (routeIndex === stopIndex ? " is-current" : ""),
    );
    select.setAttribute("aria-current", routeIndex === stopIndex ? "step" : "false");
    select.addEventListener("click", () => onSelectStop(routeIndex));
    item.append(select);
    list.append(item);
  });
  route.append(routeHeading, description, list);
  if (!storageAvailable) {
    const warning = document.createElement("p");
    warning.className = "life-expedition-route__storage";
    warning.setAttribute("role", "status");
    warning.textContent = "Progress saving is unavailable in this browser.";
    route.append(warning);
  }
  body.append(storyCard, route);
  section.append(header, body);
  return section;
}
