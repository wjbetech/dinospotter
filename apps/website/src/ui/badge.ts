import { CircleAlert, Clock, Database, LoaderCircle, TriangleAlert, createIcons } from "lucide";

const badgeIcons = { CircleAlert, Clock, Database, LoaderCircle, TriangleAlert };
const badgeCopy: Record<string, { title: string; message: string; icon: keyof typeof badgeIcons }> =
  {
    loading: {
      title: "Updating fossil records",
      message: "The featured list is being refreshed.",
      icon: "LoaderCircle",
    },
    cached: {
      title: "Showing your saved snapshot",
      message: "Showing the last saved record snapshot while we check for updates.",
      icon: "Database",
    },
    stale: {
      title: "Using an older PBDB snapshot",
      message: "The Paleobiology Database returned an older cached snapshot.",
      icon: "Database",
    },
    "rate-limited": {
      title: "Request limit reached",
      message:
        "The Paleobiology Database is rate-limiting requests. Please wait a moment, then try again.",
      icon: "Clock",
    },
    degraded: {
      title: "Showing available records",
      message: "The Paleobiology Database is unavailable. Try again to refresh fossil records.",
      icon: "TriangleAlert",
    },
    error: {
      title: "Could not load fossil records",
      message: "Live fossil records are unavailable. Check your connection and try again.",
      icon: "CircleAlert",
    },
  };

export function renderBadge(
  status: string,
  onRetry: () => void,
  hasSampleRecords = false,
  hasCachedRecords = false,
  retryAfterSeconds = 0,
): HTMLElement | null {
  if (!(status in badgeCopy)) return null;
  const copy = badgeCopy[status]!;
  let message = copy.message;
  if (status === "rate-limited" && hasCachedRecords)
    message =
      "The Paleobiology Database is rate-limiting requests. Showing the last saved records; try again shortly.";
  if (status === "degraded" && hasCachedRecords)
    message = "The Paleobiology Database is unavailable. Showing the last saved records.";
  else if (status === "degraded" && hasSampleRecords)
    message = "The Paleobiology Database is unavailable. Showing sample records instead.";

  const panel = document.createElement("section");
  panel.className = "badge state-banner";
  panel.dataset.state = status;
  const icon = document.createElement("span");
  icon.className = "state-banner__icon";
  icon.setAttribute("aria-hidden", "true");
  const iconElement = document.createElement("i");
  iconElement.setAttribute("data-lucide", iconName(copy.icon));
  icon.append(iconElement);

  const content = document.createElement("div");
  content.className = "state-banner__copy";
  content.setAttribute("role", "status");
  content.setAttribute("aria-live", "polite");
  const title = document.createElement("strong");
  title.textContent = copy.title;
  const description = document.createElement("p");
  description.textContent = message;
  content.append(title, description);

  const button = document.createElement("button");
  button.className = "state-banner__action";
  button.type = "button";
  button.textContent =
    status === "loading" || status === "cached" ? "Checking for updates…" : "Retry";
  button.disabled = status === "loading" || status === "cached";
  button.addEventListener("click", onRetry);
  if (status === "rate-limited" && retryAfterSeconds > 0) {
    let remaining = Math.ceil(retryAfterSeconds);
    button.disabled = true;
    button.textContent = `Retry in ${remaining}s`;
    const updateCountdown = () => {
      if (!panel.isConnected) return;
      remaining--;
      if (remaining <= 0) {
        button.disabled = false;
        button.textContent = "Retry";
        return;
      }
      button.textContent = `Retry in ${remaining}s`;
      window.setTimeout(updateCountdown, 1000);
    };
    window.setTimeout(updateCountdown, 1000);
  }

  panel.append(icon, content, button);
  createIcons({ icons: badgeIcons, root: panel });
  return panel;
}

function iconName(icon: keyof typeof badgeIcons): string {
  return icon.replace(/[A-Z]/g, (letter, index) => `${index ? "-" : ""}${letter.toLowerCase()}`);
}
