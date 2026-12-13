import { inject, pageview, type BeforeSendEvent } from "@vercel/analytics";

function allowedPath(path: string): boolean {
  return path === "/" || path === "/explore" || path === "/prehistoric-life";
}

/** Keep page measurement to known screens and never transmit URL state. */
export function redactAnalyticsEvent(event: BeforeSendEvent): BeforeSendEvent | null {
  if (event.type !== "pageview") return null;

  try {
    const url = new URL(event.url);
    if (!allowedPath(url.pathname)) return null;
    return { ...event, url: `${url.origin}${url.pathname}` };
  } catch {
    return null;
  }
}

let started = false;
export function startAnalytics(): void {
  const path = window.location.pathname;
  if (started || !allowedPath(path)) return;
  started = true;
  inject({
    mode: "production",
    disableAutoTrack: true,
    beforeSend: redactAnalyticsEvent,
  });
  // Disabling history tracking also disables the initial page view.
  pageview({ path });
}
