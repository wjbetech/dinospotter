import { expect, test } from "vite-plus/test";
import { redactAnalyticsEvent } from "./analytics.ts";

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
