export function renderSkeleton(count = 6, context = ""): HTMLElement {
  const section = document.createElement("section");
  section.className = "records-loading";
  section.setAttribute("aria-busy", "true");
  section.setAttribute("aria-label", "Loading featured fossil records");

  const heading = document.createElement("div");
  heading.className = "records-loading__heading";
  heading.setAttribute("role", "status");
  const title = document.createElement("strong");
  title.textContent = "Searching the fossil record";
  const detail = document.createElement("span");
  detail.textContent = context || "Finding featured fossil records…";
  heading.append(title, detail);

  const list = document.createElement("ul");
  list.className = "records-skeleton";
  list.setAttribute("aria-hidden", "true");
  for (let index = 0; index < count; index++) {
    const row = document.createElement("li");
    row.className = "records-skeleton__row";
    const art = document.createElement("span");
    art.className = "records-skeleton__art";
    const copy = document.createElement("span");
    copy.className = "records-skeleton__copy";
    const name = document.createElement("span");
    name.className = "records-skeleton__name";
    const meta = document.createElement("span");
    meta.className = "records-skeleton__meta";
    copy.append(name, meta);
    row.append(art, copy);
    list.append(row);
  }
  section.append(heading, list);
  return section;
}
