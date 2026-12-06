import { inject, type BeforeSendEvent } from "@vercel/analytics";

/** Keep page measurement to known screens and never transmit URL state. */
export function redactAnalyticsEvent(event: BeforeSendEvent): BeforeSendEvent | null {
  if (event.type !== "pageview") return null;

  try {
    const url = new URL(event.url);
    if (url.pathname !== "/" && url.pathname !== "/explore" && url.pathname !== "/prehistoric-life")
      return null;
    return { ...event, url: `${url.origin}${url.pathname}` };
  } catch {
    return null;
  }
}

export function startAnalytics(): void {
  if (!import.meta.env.PROD || __DINOSPOTTER_VERCEL_ENV__ !== "production") return;

  inject({
    mode: "production",
    disableAutoTrack: true,
    beforeSend: redactAnalyticsEvent,
  });
}
