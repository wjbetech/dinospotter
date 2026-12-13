import { expect, test } from "vite-plus/test";
import { PREHISTORIC_TAXA } from "utils";
import { notebookItemFromTaxon, notebookItemKey, notebookItemUrl } from "./notebook-model.ts";

test("curated animals have stable identities and safe reopen destinations", () => {
  const item = notebookItemFromTaxon(PREHISTORIC_TAXA[0]!);
  expect(notebookItemKey(item)).toContain(PREHISTORIC_TAXA[0]!.slug);
  expect(notebookItemUrl(item)).toBe(
    `/prehistoric-life?${new URLSearchParams({ species: PREHISTORIC_TAXA[0]!.slug })}`,
  );
  if (item.kind === "prehistoric-life") {
    expect(notebookItemUrl({ ...item, slug: "https://example.com" })).toBeNull();
  }
});
