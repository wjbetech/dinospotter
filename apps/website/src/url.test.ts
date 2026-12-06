import { describe, expect, it } from "vite-plus/test";
import { parseUrl, serializeUrl } from "./url.ts";

describe("parseUrl helper", () => {
  it("gb→UK + mesozoic→Mesozoic", () => {
    expect(parseUrl("?cc=gb&era=mesozoic")).toEqual({
      countryCode: "UK",
      era: "Mesozoic",
      txn: null,
      filters: { query: "", category: "all", formation: "", interval: "" },
    });
  });

  it("round-trips shareable exploration filters and ignores unknown categories", () => {
    const search = serializeUrl("KR", "Cenozoic", null, {
      query: "Hyaena",
      category: "mammal",
      formation: "Shanwang",
      interval: "Miocene",
    });
    expect(parseUrl(search)).toEqual({
      countryCode: "KR",
      era: "Cenozoic",
      txn: null,
      filters: { query: "Hyaena", category: "mammal", formation: "Shanwang", interval: "Miocene" },
    });
    expect(parseUrl("?category=not-a-filter").filters.category).toBe("all");
  });
});
