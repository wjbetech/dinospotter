export function renderBadge(
  status: string,
  onRetry: () => void,
  hasSampleRecords = false,
  hasCachedRecords = false,
  retryAfterSeconds = 0,
): HTMLElement | null {
  if (
    !(["loading", "cached", "stale", "rate-limited", "degraded", "error"] as string[]).includes(
      status,
    )
  )
    return null;

  const div = document.createElement("div");
  div.className =
    "my-3 rounded-xl border border-amber-300 bg-amber-50 p-4 leading-relaxed text-amber-950";
  div.setAttribute("role", "status");
  div.setAttribute("aria-live", "polite");
  div.dataset.state = status;
  div.textContent =
    status === "loading"
      ? "Updating fossil records…"
      : status === "cached"
        ? "Showing the last saved record snapshot while we check for updates."
        : status === "stale"
          ? "The Paleobiology Database returned an older cached snapshot."
          : status === "rate-limited"
            ? hasCachedRecords
              ? "The Paleobiology Database is rate-limiting requests. Showing the last saved records; try again shortly."
              : "The Paleobiology Database is rate-limiting requests. Please wait a moment, then try again."
            : status === "degraded"
              ? hasCachedRecords
                ? "The Paleobiology Database is unavailable. Showing the last saved records."
                : hasSampleRecords
                  ? "The Paleobiology Database is unavailable. Showing sample records instead."
                  : "The Paleobiology Database is unavailable. Try again to load fossil records."
              : "Live fossil records are unavailable. Check your connection and try again.";

  const btn = document.createElement("button");
  btn.className =
    "mt-3 rounded-lg border border-amber-400 bg-white px-3 py-2 font-semibold text-amber-950 hover:bg-amber-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus";
  btn.textContent = status === "loading" || status === "cached" ? "Checking for updates…" : "Retry";
  btn.disabled = status === "loading" || status === "cached";
  if (status === "rate-limited" && retryAfterSeconds > 0) {
    let remaining = Math.ceil(retryAfterSeconds);
    btn.disabled = true;
    btn.textContent = `Retry in ${remaining}s`;
    const updateCountdown = () => {
      if (!div.isConnected) return;
      remaining--;
      if (remaining <= 0) {
        btn.disabled = false;
        btn.textContent = "Retry";
        return;
      }
      btn.textContent = `Retry in ${remaining}s`;
      window.setTimeout(updateCountdown, 1000);
    };
    window.setTimeout(updateCountdown, 1000);
  }
  btn.addEventListener("click", onRetry);

  div.classList.add("badge");
  div.append(btn);

  return div;
}
