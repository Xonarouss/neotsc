import mark from "../../assets/logos/neotsc-icon.png";
import { SITE } from "../content/data";
import { FAQ, type FaqItem } from "../content/faq";
import { absolute } from "./routes";

const ENTITIES: Record<string, string> = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;",
};

const esc = (text: string) => text.replace(/[&<>"']/g, (c) => ENTITIES[c]);

export interface Meta {
  title: string;
  description: string;
  path: string;
  noindex?: boolean;
  type?: "website" | "article";
  schema?: object[];
}

export const OG_IMAGE = { path: "og.png", width: 1200, height: 630 };

export const DESCRIPTION =
  "NeoTSC is a modern 64-bit Rust engine for Train Simulator Classic. It reads your existing routes, ChrisTrains rolling stock, and DLC directly.";

const ORG = {
  "@type": "Organization",
  "@id": `${SITE}#org`,
  name: "Xonarous Inc",
  url: SITE,
  logo: new URL(mark, SITE).href,
};

const WEBSITE = {
  "@type": "WebSite",
  "@id": `${SITE}#website`,
  name: "NeoTSC",
  url: SITE,
  inLanguage: "en",
  publisher: { "@id": ORG["@id"] },
};

const APP = {
  "@type": "SoftwareApplication",
  "@id": `${SITE}#app`,
  name: "NeoTSC",
  description: DESCRIPTION,
  url: SITE,
  downloadUrl: absolute("/download/"),
  image: absolute(OG_IMAGE.path),
  applicationCategory: "GameApplication",
  applicationSubCategory: "Train simulator",
  operatingSystem: "Windows 10, Windows 11",
  softwareRequirements: "An installed copy of Train Simulator Classic",
  programmingLanguage: "Rust",
  isAccessibleForFree: true,
  offers: { "@type": "Offer", price: "0", priceCurrency: "EUR" },
  publisher: { "@id": ORG["@id"] },
};

const faqPage = (list: FaqItem[]) => ({
  "@type": "FAQPage",
  mainEntity: list.map(({ q, a }) => ({
    "@type": "Question",
    name: q,
    acceptedAnswer: { "@type": "Answer", text: a },
  })),
});

const crumbs = (...items: [string, string][]) => ({
  "@type": "BreadcrumbList",
  itemListElement: [["NeoTSC", "/"] as [string, string], ...items].map(
    ([name, path], i) => ({
      "@type": "ListItem",
      position: i + 1,
      name,
      item: absolute(path),
    }),
  ),
});

const STATIC: Record<string, Omit<Meta, "path">> = {
  "/": {
    title: "NeoTSC: Train Simulator Classic rebuilt for modern systems",
    description: DESCRIPTION,
    schema: [APP],
  },
  "/download": {
    title: "Download NeoTSC — Coming soon",
    description: "Download NeoTSC for Windows. Public builds are coming soon.",
    schema: [APP, crumbs(["Download", "/download/"])],
  },
  "/releases": {
    title: "NeoTSC releases and changelog",
    description: "NeoTSC release history and changelogs — coming soon.",
    schema: [crumbs(["Releases", "/releases/"])],
  },
  "/roadmap": {
    title: "NeoTSC development roadmap",
    description:
      "NeoTSC development roadmap: Simulation Engine & DLC support in active development, Multiplayer and Live 3D CTA planned (TBA).",
    schema: [crumbs(["Roadmap", "/roadmap/"])],
  },
  "/issues": {
    title: "NeoTSC issues",
    description: "NeoTSC issue tracker — coming soon.",
    schema: [crumbs(["Issues", "/issues/"])],
  },
  "/faq": {
    title: "NeoTSC FAQ: compatibility, installation and supported systems",
    description:
      "Answers about NeoTSC: Train Simulator Classic requirements, ChrisTrains compatibility, walkable stations, live CTAs, and multiplayer.",
    schema: [faqPage(FAQ), crumbs(["FAQ", "/faq/"])],
  },
  "/privacy": {
    title: "Privacy Policy | NeoTSC",
    description: "Privacy Policy for NeoTSC by Xonarous Inc.",
    type: "article",
  },
  "/terms": {
    title: "Terms of Service | NeoTSC",
    description: "Terms of Service for NeoTSC by Xonarous Inc.",
    type: "article",
  },
  "/privacy/telemetry": {
    title: "Performance report privacy | NeoTSC",
    description:
      "What optional NeoTSC performance reports contain, how they help improve the engine, and how long they are retained.",
    type: "article",
  },
};

export const PAGES = Object.keys(STATIC);

export function meta(path: string): Meta {
  const page = STATIC[path];
  if (page) return { ...page, path };

  return {
    title: "Page not found | NeoTSC",
    description: DESCRIPTION,
    path,
    noindex: true,
  };
}

const canonical = (path: string) =>
  absolute(path === "/" || /\/\d+$/.test(path) ? path : `${path}/`);

const json = (value: unknown) => JSON.stringify(value).replace(/</g, "\\u003c");

export function headTags(m: Meta) {
  const url = canonical(m.path);
  const image = absolute(OG_IMAGE.path);
  const tags = [
    `<title>${esc(m.title)}</title>`,
    `<meta name="description" content="${esc(m.description)}">`,
    `<meta name="robots" content="${m.noindex ? "noindex, follow" : "index, follow, max-image-preview:large, max-snippet:-1"}">`,
    `<meta property="og:type" content="${m.type ?? "website"}">`,
    '<meta property="og:site_name" content="NeoTSC">',
    '<meta property="og:locale" content="en_US">',
    `<meta property="og:title" content="${esc(m.title)}">`,
    `<meta property="og:description" content="${esc(m.description)}">`,
    `<meta property="og:url" content="${url}">`,
    `<meta property="og:image" content="${image}">`,
    `<meta property="og:image:width" content="${OG_IMAGE.width}">`,
    `<meta property="og:image:height" content="${OG_IMAGE.height}">`,
    '<meta property="og:image:alt" content="NeoTSC, Train Simulator Classic recreated in Rust">',
    '<meta name="twitter:card" content="summary_large_image">',
    `<meta name="twitter:title" content="${esc(m.title)}">`,
    `<meta name="twitter:description" content="${esc(m.description)}">`,
    `<meta name="twitter:image" content="${image}">`,
  ];
  if (!m.noindex) tags.splice(3, 0, `<link rel="canonical" href="${url}">`);
  const schema = m.path === "/" ? [ORG, WEBSITE, ...(m.schema ?? [])] : (m.schema ?? []);
  for (const node of schema) {
    tags.push(
      `<script type="application/ld+json">${json({ "@context": "https://schema.org", ...node })}</script>`,
    );
  }
  return tags.join("\n");
}
