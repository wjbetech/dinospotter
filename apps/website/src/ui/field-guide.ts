import { renderEraStrip } from "./era-strip.ts";
import type { Era } from "../url.ts";
import { ArrowUpRight, ChevronDown, createIcons } from "lucide";
import "../styles/field-guide.css";

const stories = {
  Paleozoic: [
    "539–252 million years ago",
    "Meet the five-eyed swimmer",
    "Opabinia had five eyes and a long, flexible snout with a little claw at the end. Imagine picking up lunch with your nose.",
    "opabinia",
    "opabinia",
    "Opabinia",
    "sea",
  ],
  Mesozoic: [
    "252–66 million years ago",
    "A tail built like a club",
    "Ankylosaurus wore bony armor and had a heavy club at the end of its tail. One sideways swing could help fend off a predator.",
    "ankylosaur",
    "ankylosaurus",
    "Ankylosaurus",
    "valley",
  ],
  Cenozoic: [
    "66 million years ago to today",
    "A coat for the Ice Age",
    "Woolly mammoths had a thick coat and much smaller ears than modern elephants. Small ears helped them hang on to body heat.",
    "mammoth",
    "woolly-mammoth",
    "the woolly mammoth",
    "ice",
  ],
} as const;

const tips = [
  [
    "footprint",
    "What counts as a fossil?",
    "Bones, shells and even footprints can become fossils. A footprint tells us what an animal did, even when we never find the animal itself.",
  ],
  [
    "ammonite",
    "Why are some names so general?",
    "Sometimes a shell gives us enough clues to name a species. Other times we can only tell which group it belongs to. We show the name the researchers recorded.",
  ],
  [
    "theropod",
    "What do the dots mean?",
    "Each dot marks a reported find on today’s map. Several records can come from one place. More records don’t necessarily mean more animals lived there.",
  ],
];

export function renderFieldGuide(initial: Era) {
  const guide = document.createElement("main");
  guide.id = "field-guide";
  guide.className = "field-guide";
  guide.innerHTML = `
 <h1>Field guide</h1>
 <p>Pick an era and meet one of its residents.</p>
 <div class="guide-stage">
 <div class="guide-picker"></div>
 <article aria-live="polite"></article>
 </div>
 <h2>Fossil questions</h2>
 <div class="guide-tips"></div>
 <p class="guide-source">Our maps show a sample of finds from the <a href="https://paleobiodb.org/" target="_blank" rel="noreferrer">Paleobiology Database</a>.</p>`;
  const article = guide.querySelector("article")!;
  const show = (era: Era) => {
    const [range, title, story, sprite, slug, name, scene] = stories[era];
    article.innerHTML = `<div class="guide-scene" data-scene="${scene}"><img src="/sprites/${sprite}.svg" alt=""></div>
 <div class="guide-story"><small>${era} era · ${range}</small><h2>${title}</h2><p>${story}</p>
 <a class="home-cta" href="/prehistoric-life?era=${era}&species=${slug}">Find ${name} <i data-lucide="arrow-up-right" aria-hidden="true"></i></a></div>`;
    createIcons({ icons: { ArrowUpRight }, root: article });
  };
  const picker = renderEraStrip(initial, (era) => {
    show(era);
    const url = new URL(location.href);
    url.search = new URLSearchParams({ era }).toString();
    history.replaceState(null, "", url);
  });
  guide.querySelector(".guide-picker")!.append(picker);
  for (const [sprite, title, copy] of tips) {
    const note = document.createElement("details");
    note.className = "workspace-advanced-filters";
    note.innerHTML = `<summary><img src="/sprites/${sprite}.svg" alt="">${title}<i data-lucide="chevron-down" aria-hidden="true"></i></summary><p>${copy}</p>`;
    guide.querySelector(".guide-tips")!.append(note);
  }
  createIcons({ icons: { ChevronDown }, root: guide });
  show(initial);
  return guide;
}
