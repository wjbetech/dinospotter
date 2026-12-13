import { expect, test, vi } from "vite-plus/test";
import { inject, pageview } from "@vercel/analytics";
import { redactAnalyticsEvent, startAnalytics } from "./analytics.ts";

vi.mock("@vercel/analytics", () => ({ inject: vi.fn(), pageview: vi.fn() }));

test("only the first recognized document queues a path-only view", () => {
  const location = new URL("https://dinospotter.example/private?cc=US");
  vi.stubGlobal("window", { location });
  try {
    startAnalytics();
    expect(inject).not.toHaveBeenCalled();
    location.pathname = "/explore";
    startAnalytics();
    location.hash = "#saved-finds";
    startAnalytics();
    expect(inject).toHaveBeenCalledExactlyOnceWith({
      mode: "production",
      disableAutoTrack: true,
      beforeSend: redactAnalyticsEvent,
    });
    expect(pageview).toHaveBeenCalledExactlyOnceWith({ path: "/explore" });
  } finally {
    vi.unstubAllGlobals();
  }
});

test("analytics page views omit country, era, selection and fragment state", () => {
  const event = redactAnalyticsEvent({
    type: "pageview",
    url: "https://dinospotter.example/explore?cc=PL&era=Mesozoic&txn=123#saved-finds",
  });

  expect(event).toEqual({ type: "pageview", url: "https://dinospotter.example/explore" });
});

test("analytics ignores unknown routes and custom events", () => {
  expect(
    redactAnalyticsEvent({
      type: "pageview",
      url: "https://dinospotter.example/private/person/123?token=secret",
    }),
  ).toBeNull();
  expect(
    redactAnalyticsEvent({ type: "event", url: "https://dinospotter.example/explore" }),
  ).toBeNull();
});

test("analytics allows the prehistoric life route without its filter or selection state", () => {
  const event = redactAnalyticsEvent({
    type: "pageview",
    url: "https://dinospotter.example/prehistoric-life?era=Cenozoic&q=mammoth&species=woolly-mammoth",
  });
  expect(event).toEqual({
    type: "pageview",
    url: "https://dinospotter.example/prehistoric-life",
  });
});
