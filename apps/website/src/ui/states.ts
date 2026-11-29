import type { Era } from "../url.ts";
import type { Status } from "../store.ts";

export function copyFor(status: Status, country: string | null, era: Era): string {
  if (!country) {
    return "Choose a country to see its featured fossil records.";
  }

  if (status == "loading") {
    return "Loading fossil records...";
  }

  if (status === "degraded") {
    return "The Paleobiology Database is unavailable. Try again to load fossil records.";
  }

  if (status === "empty") {
    return `No fossil records found for ${country} in the ${era}. Choose another era to explore more records.`;
  }

  if (status === "error") {
    return "Fossil records could not be loaded. Try again.";
  }

  return "";
}

export function renderFootnote(): HTMLElement {
  const footnoteEl = document.createElement("p");

  footnoteEl.textContent = "Fossil sites are shown at their present-day coordinates.";

  return footnoteEl;
}
