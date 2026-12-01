import { useEffect, useRef } from "react";
import mark from "../assets/logos/neotsc-icon.png";
import wordmark from "../assets/logos/neotsc-logo.png";
import wordmarkLight from "../assets/logos/neotsc-logo-light.png";
import { useRoute } from "./lib/hooks";
import { Icon } from "./components/icons";
import { Download } from "./pages/Download";
import { Faq } from "./pages/Faq";
import { Home } from "./pages/Home";
import { Issue, Issues } from "./pages/Issues";
import { NotFound } from "./pages/NotFound";
import { Privacy } from "./pages/Privacy";
import { Releases } from "./pages/Releases";
import { Roadmap } from "./pages/Roadmap";
import { TelemetryPrivacy } from "./pages/TelemetryPrivacy";
import { Terms } from "./pages/Terms";
import { BASE, docPath, navigate, url, type Route } from "./lib/routes";
import { DISCORD, DOCS_SITE, GITHUB, MAP_SITE } from "./content/data";
import { headTags, meta } from "./lib/seo";
import { useTheme } from "./lib/theme";

const NAV: [string, string, string | undefined, boolean?][] = [
  ["Docs", DOCS_SITE, undefined],
  ["Map", MAP_SITE, undefined],
  ["Roadmap", url("/roadmap/"), "/roadmap"],
  ["FAQ", url("/faq/"), "/faq"],
  ["Releases", url("/releases/"), "/releases"],
  ["Issues", url("/issues/"), "/issues"],
  ["GitHub", GITHUB, undefined, false],
  ["Discord", DISCORD, undefined, false],
];

function Header({ path }: { path: string }) {
  const { theme, toggle } = useTheme();
  const light = theme === "light";
  return (
    <header className="fixed inset-x-0 top-0 z-50 bg-page">
      <div
        className="wrap flex flex-wrap items-center gap-x-4 sm:gap-x-8 py-3 sm:h-16 sm:py-0"
      >
        <a
          href={url("/")}
          className="flex shrink-0 items-center"
          aria-label="NeoTSC home"
        >
          <img className="size-8 sm:hidden" src={mark} alt="NeoTSC" />
          <img
            className="logo-dark hidden h-7 w-auto sm:block"
            src={wordmark}
            alt="NeoTSC"
          />
          <img
            className="logo-light hidden h-7 w-auto sm:block"
            src={wordmarkLight}
            alt="NeoTSC"
          />
        </a>
        <div className="ml-auto flex shrink-0 items-center gap-2 sm:order-last sm:ml-0">
          <button
            type="button"
            className="theme-toggle"
            onClick={toggle}
            aria-label={light ? "Switch to dark mode" : "Switch to light mode"}
          >
            <Icon name={light ? "dark_mode" : "light_mode"} size={20} />
          </button>
          <a
            className="btn gap-1.5 px-3 py-1.5 text-[14px] sm:px-4 sm:text-[15px]"
            href={url("/download/")}
          >
            <Icon name="download" size={18} />
            Download
          </a>
        </div>
        <nav
          id="nav"
          aria-label="Main"
          className="flex w-full min-w-0 gap-5 overflow-x-auto pt-2 pb-0.5 font-medium sm:ml-auto sm:w-auto sm:gap-6 sm:pt-0 sm:pb-0"
        >
          {NAV.map(([label, href, route, noop]) => (
            <a
              key={label}
              href={href}
              onClick={noop ? (e) => e.preventDefault() : undefined}
              className={
                route && (path === route || path.startsWith(route + "/"))
                  ? "active"
                  : undefined
              }
            >
              {label}
            </a>
          ))}
        </nav>
      </div>
    </header>
  );
}

const Footer = () => (
  <footer>
    <div className="wrap flex max-w-[max(70vw,1360px)] flex-wrap items-start justify-between gap-x-12 gap-y-4 py-10 text-[15px] text-muted xl:flex-nowrap">
      <p className="max-w-[38em] xl:max-w-none xl:flex-[0_1_44em]">
        NeoTSC is an independent project, not affiliated with Dovetail Games or
        Train Simulator Classic. A legal Train Simulator Classic installation is
        required to play.{" "}
        <a
          className="text-ink hover:underline"
          href="https://choosealicense.com/licenses/agpl-3.0/"
          target="_blank"
          rel="noopener noreferrer"
        >
          GNU AGPL v3
        </a>
        .
      </p>
      <nav className="flex min-w-0 flex-wrap gap-x-5 gap-y-1 xl:flex-[0_1_auto]">
        <a className="hover:text-ink" href={DOCS_SITE}>
          Docs
        </a>
        <a className="hover:text-ink" href={MAP_SITE}>
          Map
        </a>
        <a className="hover:text-ink" href={url("/roadmap/")}>
          Roadmap
        </a>
        <a className="hover:text-ink" href={docPath("COMPATIBILITY")}>
          Compatibility
        </a>
        <a className="hover:text-ink" href={docPath("CONTRIBUTING")}>
          Contributing
        </a>
        <a className="hover:text-ink" href={docPath("SERVER")}>
          Dedicated server
        </a>
        <a className="hover:text-ink" href={url("/faq/")}>
          FAQ
        </a>
        <a className="hover:text-ink" href={url("/privacy/")}>
          Privacy Policy
        </a>
        <a className="hover:text-ink" href={url("/terms/")}>
          Terms of Service
        </a>
        <a className="hover:text-ink" href={url("/privacy/telemetry/")}>
          Telemetry privacy
        </a>
        <a
          className="hover:text-ink"
          href="https://buymeacoffee.com/xonarous"
          target="_blank"
          rel="noopener noreferrer"
        >
          Buy me a beer
        </a>
        <a
          className="hover:text-ink"
          href={GITHUB}
          target="_blank"
          rel="noopener noreferrer"
        >
          GitHub
        </a>
        <a
          className="hover:text-ink"
          href={DISCORD}
          target="_blank"
          rel="noopener noreferrer"
        >
          Discord
        </a>
      </nav>
      <p className="xl:shrink-0 xl:text-right">
        <span className="block">Next-gen 64-bit Rust engine for TSC.</span>
        <span className="block xl:whitespace-nowrap">
          Built with ❤️ by{" "}
          <a
            className="font-semibold text-ink brand-accent-hover"
            href="https://xonarous.nl"
            target="_blank"
            rel="noopener noreferrer"
          >
            Xonarous Inc
          </a>
        </span>
        <span className="block mt-1 text-[11px] opacity-50">
          Website template by{" "}
          <a
            href="https://neoomsi.com/"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:opacity-100 underline underline-offset-2"
          >
            NeoOmsi
          </a>
        </span>
      </p>
    </div>
  </footer>
);

function Page({ path }: { path: string }) {
  if (path === "/") return <Home />;
  if (path === "/download") return <Download />;
  if (path === "/releases") return <Releases />;
  if (path === "/roadmap") return <Roadmap />;
  if (path === "/issues") return <Issues />;
  if (path === "/faq") return <Faq />;
  if (path === "/privacy") return <Privacy />;
  if (path === "/terms") return <Terms />;
  if (path === "/privacy/telemetry") return <TelemetryPrivacy />;
  const issue = path.match(/^\/issues\/(\d+)$/)?.[1];
  if (issue) return <Issue key={issue} n={issue} />;
  return <NotFound />;
}

function follow(e: MouseEvent) {
  if (
    e.defaultPrevented ||
    e.button !== 0 ||
    e.metaKey ||
    e.ctrlKey ||
    e.shiftKey ||
    e.altKey
  )
    return;
  const a = (e.target as Element).closest("a");
  if (!a || a.target || a.hasAttribute("download")) return;
  const to = new URL(a.href, location.href);
  if (to.origin !== location.origin || !to.pathname.startsWith(BASE)) return;
  e.preventDefault();
  navigate(to.pathname + to.hash);
}

function applyHead(path: string) {
  document.head.querySelectorAll("[data-head]").forEach((e) => e.remove());
  const t = document.createElement("template");
  t.innerHTML = headTags(meta(path));
  document.head.append(t.content);
}

export function App({ route }: { route?: Route }) {
  const { path, anchor } = useRoute(route);
  const first = useRef(true);

  useEffect(() => {
    document.addEventListener("click", follow);
    return () => document.removeEventListener("click", follow);
  }, []);

  useEffect(() => applyHead(path), [path]);

  useEffect(() => {
    const target = anchor && document.getElementById(anchor);
    if (target) target.scrollIntoView();
    else if (!first.current) window.scrollTo(0, 0);
    first.current = false;
  }, [path, anchor]);

  return (
    <>
      <svg
        className="pointer-events-none absolute size-0"
        aria-hidden="true"
        focusable="false"
      >
        <defs>
          <linearGradient id="brand-gradient" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="var(--brand-start)" />
            <stop offset="55%" stopColor="var(--brand-middle)" />
            <stop offset="100%" stopColor="var(--brand-end)" />
          </linearGradient>
        </defs>
      </svg>
      <Header path={path} />
      <main className="min-h-[60vh] overflow-x-clip">
        <Page path={path} />
      </main>
      <Footer />
    </>
  );
}
