import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { pathToFileURL } from "node:url";
import sharp from "sharp";

const dist = join(import.meta.dirname, "dist");
const bundle = join(import.meta.dirname, "dist-server", "server.js");
const s: typeof import("./src/server") = await import(
  pathToFileURL(bundle).href
);

const template = readFileSync(join(dist, "index.html"), "utf8");

const write = (file: string, content: string | Buffer) => {
  mkdirSync(dirname(join(dist, file)), { recursive: true });
  writeFileSync(join(dist, file), content);
};

const page = (path: string, body: string) =>
  template
    .replace("</head>", `${s.headTags(s.meta(path))}\n</head>`)
    .replace('<div id="root"></div>', `<div id="root">${body}</div>`);

for (const path of s.PAGES)
  write(
    path === "/" ? "index.html" : `${path.slice(1)}/index.html`,
    page(path, s.render(path)),
  );

write("404.html", page("/404", ""));

const canonical = (path: string) => s.absolute(path === "/" ? "" : `${path}/`);

write(
  "sitemap.xml",
  `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${s.PAGES.map((p) => `  <url><loc>${canonical(p)}</loc></url>`).join("\n")}
</urlset>
`,
);

write(
  "robots.txt",
  `User-agent: *\nAllow: /\n\nSitemap: ${s.absolute("sitemap.xml")}\n`,
);

const logoAsset = (file: string) =>
  join(import.meta.dirname, "assets/logos", file);
const iconSrc = logoAsset("neotsc-icon.png");
const wordmarkSrc = logoAsset("neotsc-logo.png");
const icoSrc = join(import.meta.dirname, "../crates/neorail_app/assets/app.ico");

const faviconBytes = readFileSync(icoSrc);
write("favicon.ico", faviconBytes);
const icon192 = await sharp(iconSrc).resize(192, 192, { fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 } }).png().toBuffer();
const icon512 = await sharp(iconSrc).resize(512, 512, { fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 } }).png().toBuffer();
write("icon-192.png", icon192);
write("icon-512.png", icon512);
// iOS fills transparent touch icons with black, so the page background is baked in.
const appleTouchIcon = await sharp(iconSrc)
  .resize(180, 180, { fit: "contain", background: "#171614" })
  .flatten({ background: "#171614" })
  .png()
  .toBuffer();
write("apple-touch-icon.png", appleTouchIcon);

const webmanifest = JSON.stringify(
  {
    id: "/",
    name: "NeoTSC",
    short_name: "NeoTSC",
    description: s.DESCRIPTION,
    start_url: s.url("/"),
    scope: s.url("/"),
    display: "standalone",
    background_color: "#0f0f0f",
    theme_color: "#0095ff",
    icons: [
      { src: `${s.url("/icon-192.png")}?v=4`, sizes: "192x192", type: "image/png", purpose: "any" },
      { src: `${s.url("/icon-512.png")}?v=4`, sizes: "512x512", type: "image/png", purpose: "any" },
    ],
  },
  null,
  2,
);
write("site.webmanifest", webmanifest);
writeFileSync(join(import.meta.dirname, "public/site.webmanifest"), webmanifest);
writeFileSync(join(import.meta.dirname, "public/icon-192.png"), icon192);
writeFileSync(join(import.meta.dirname, "public/icon-512.png"), icon512);
writeFileSync(join(import.meta.dirname, "public/apple-touch-icon.png"), appleTouchIcon);
writeFileSync(join(import.meta.dirname, "public/favicon.ico"), faviconBytes);

write(
  ".well-known/security.txt",
  `Contact: https://github.com/${s.REPO}/security/advisories/new
Expires: ${new Date(Date.now() + 365 * 86_400_000).toISOString()}
Preferred-Languages: en, de
Canonical: ${s.absolute(".well-known/security.txt")}
`,
);

write(
  "_headers",
  `/*
  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin
  X-Frame-Options: DENY
  Permissions-Policy: camera=(), microphone=(), geolocation=()

/assets/*
  Cache-Control: public, max-age=31536000, immutable
`,
);

const docs = s.DOCS.map(
  (d) => `- [${d.title}](${s.DOCS_SITE}${d.path})`,
);

const summary = `# NeoTSC

> ${s.DESCRIPTION}

NeoTSC requires a legal Steam installation of Train Simulator Classic and contains no copyrighted game content of its own. It targets exact parity with Train Simulator Classic on a modern 64-bit Rust / wgpu engine.
`;

write(
  "llms.txt",
  `${summary}
## Pages

- [Download](${canonical("/download")}): Builds for Windows (Coming soon)
- [FAQ](${canonical("/faq")}): Purpose, requirements, 64-bit architecture, and ChrisTrains compatibility
- [Releases](${canonical("/releases")}): Published engine versions and changelogs

## Docs

All player, server, creator, and compatibility guides:

- [Documentation site](${s.DOCS_SITE}/)
${docs.join("\n")}

## Optional

- [Full text](${s.absolute("llms-full.txt")}): The FAQ and every document in one file
- [Releases repository](https://github.com/${s.REPO}): The NeoTSC repository on GitHub
`,
);

const answers = (list: { q: string; a: string }[]) =>
  list.map(({ q, a }) => `### ${q}\n\n${a}`).join("\n\n");

write(
  "llms-full.txt",
  `${summary}
## Frequently asked questions

${answers(s.FAQ)}

${s.DOCS.map(
  (d) =>
    `## ${d.title}\n\nSource: ${s.DOCS_SITE}${d.path}\n\n${readFileSync(join(import.meta.dirname, "docs-site", "docs", d.source), "utf8").trim()}`,
).join("\n\n")}
`,
);

const { width, height } = s.OG_IMAGE;
const mark = await sharp(iconSrc)
  .trim()
  .resize({ height: 220 })
  .png()
  .toBuffer();
const wordmark = await sharp(wordmarkSrc)
  .trim()
  .resize({ width: 600 })
  .png()
  .toBuffer();
const [m, w] = await Promise.all([
  sharp(mark).metadata(),
  sharp(wordmark).metadata(),
]);
const gap = 64;
const left = Math.round((width - m.width! - gap - w.width!) / 2);
write(
  s.OG_IMAGE.path,
  await sharp({ create: { width, height, channels: 3, background: "#171614" } })
    .composite([
      { input: mark, left, top: Math.round((height - m.height!) / 2) },
      {
        input: wordmark,
        left: left + m.width! + gap,
        top: Math.round((height - w.height!) / 2),
      },
    ])
    .png()
    .toBuffer(),
);

rmSync(join(import.meta.dirname, "dist-server"), {
  recursive: true,
  force: true,
});
console.log(`Prerendered ${s.PAGES.length} pages`);
