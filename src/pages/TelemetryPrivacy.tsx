import { useState } from "react";
import { Icon } from "../components/icons";
import { EXAMPLE_REPORT } from "../../telemetry/example-report";
import { useTitle } from "../lib/hooks";

const EXAMPLE_JSON = JSON.stringify(EXAMPLE_REPORT, null, 2);
const EXAMPLE_LINES = EXAMPLE_JSON.split("\n").length;

const CONTAINS_ITEMS = [
  "Engine version, build profile, and enabled features",
  "OS, CPU model, core/thread count, and total RAM",
  "GPU, graphics backend, driver version, and VRAM",
  "Resolution class, refresh rate, VSync, and graphics preset",
  "Frame-time percentiles, hitch causes, CPU/GPU split, and scene buckets (AI counts, rain, time of day)",
];

const NEVER_ITEMS = [
  "No account IDs, usernames, machine names, or device fingerprints",
  "No route names, consist/train names, mod lists, file paths, or RailWorks contents",
  "No IP addresses stored in the database (Cloudflare uses request IP transiently for rate limiting only)",
  "No unrecognized keys or payloads over 32 KiB (rejected by schema validation)",
];

function LockIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      className="size-[18px] shrink-0 text-heading"
      aria-hidden="true"
    >
      <rect x="4" y="11" width="16" height="9" rx="2" />
      <path d="M8 11V7a4 4 0 0 1 8 0v4" />
    </svg>
  );
}

function ClockBadge() {
  return (
    <span
      className="grid size-9 shrink-0 place-items-center rounded-full bg-sky-500/15 text-[var(--brand-end)]"
      aria-hidden="true"
    >
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="size-5">
        <circle cx="12" cy="12" r="9" />
        <path d="M12 7v5l3 2" strokeLinecap="round" />
      </svg>
    </span>
  );
}

export function TelemetryPrivacy() {
  useTitle("Performance report privacy");
  const [expanded, setExpanded] = useState(true);
  const [copied, setCopied] = useState(false);

  const copyJson = async () => {
    try {
      await navigator.clipboard.writeText(EXAMPLE_JSON);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard unavailable in restricted embeds
    }
  };

  return (
    <article className="wrap max-w-4xl py-28">
      <h1 className="text-4xl font-bold tracking-tight">Performance report privacy</h1>
      <p className="mt-4 text-muted">
        Optional performance reports help the NeoTSC team track down slow frames, shader stalls,
        and frame-pacing hitches across hardware setups. Sharing is disabled by default and
        controlled by <strong className="font-semibold text-heading">Share anonymous performance reports</strong>{" "}
        under <strong className="font-semibold text-heading">Options → General → Privacy &amp; diagnostics</strong>.
      </p>

      <div className="mt-8 grid gap-5 sm:grid-cols-2">
        <section className="rounded-xl border border-line bg-[var(--card)] p-6">
          <div className="flex items-center gap-3">
            <span className="grid size-7 shrink-0 place-items-center rounded-full bg-[var(--brand-middle)] text-[var(--brand-foreground)]">
              <Icon name="check" size={16} />
            </span>
            <h2 className="text-xl font-semibold">What a report contains</h2>
          </div>
          <ul className="mt-5 space-y-3 text-[15px] leading-snug text-muted">
            {CONTAINS_ITEMS.map((item) => (
              <li key={item} className="flex items-start gap-2.5">
                <span className="mt-0.5 shrink-0 text-[var(--brand-end)]">
                  <Icon name="check" size={17} />
                </span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="rounded-xl border border-line bg-[var(--card)] p-6">
          <div className="flex items-center gap-3">
            <span className="grid size-7 shrink-0 place-items-center rounded-full bg-sunken">
              <LockIcon />
            </span>
            <h2 className="text-xl font-semibold">What is never collected</h2>
          </div>
          <ul className="mt-5 space-y-3 text-[15px] leading-snug text-muted">
            {NEVER_ITEMS.map((item) => (
              <li key={item} className="flex items-start gap-2.5">
                <span className="mt-0.5 shrink-0 font-mono text-base leading-none text-muted" aria-hidden="true">
                  ×
                </span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <div className="mt-5 flex items-center gap-4 rounded-xl border border-line bg-[var(--card)] px-6 py-4">
        <ClockBadge />
        <div>
          <h2 className="text-base font-semibold">30-day retention</h2>
          <p className="text-sm text-muted">
            Reports are sent once when a gameplay session ends (discarded with no retries on network failure) and purged automatically after 30 days.
          </p>
        </div>
      </div>

      <section className="mt-6 rounded-xl border border-line bg-[var(--card)] p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h2 className="text-xl font-semibold">Example report payload (schema v3)</h2>
            <p className="mt-1 text-sm text-muted">
              Accepted payloads at <code>telemetry.neotsc.com</code> must match this schema.
            </p>
          </div>
          <button
            type="button"
            onClick={copyJson}
            className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-line-strong bg-sunken px-3.5 py-2 text-sm font-medium text-heading transition-colors hover:border-line"
          >
            <Icon name={copied ? "check" : "content_copy"} size={16} />
            {copied ? "Copied JSON" : "Copy JSON"}
          </button>
        </div>

        <div className="mt-4 overflow-hidden rounded-lg border border-line bg-page">
          <button
            type="button"
            onClick={() => setExpanded((v) => !v)}
            aria-expanded={expanded}
            className="flex w-full cursor-pointer items-center justify-between border-b border-line px-4 py-3 text-left text-sm font-medium text-heading hover:bg-sunken/60"
          >
            <span>Example JSON ({EXAMPLE_LINES} lines)</span>
            <Icon name={expanded ? "expand_less" : "expand_more"} size={18} />
          </button>
          {expanded && (
            <pre className="max-h-[480px] overflow-auto p-4 font-mono text-[13px] leading-relaxed text-ink">
              <code>{EXAMPLE_JSON}</code>
            </pre>
          )}
        </div>
      </section>

      <h2 className="mt-10 text-2xl font-semibold">Your choice</h2>
      <p className="mt-3 text-muted">
        Sharing is strictly voluntary and off by default. Turn off &ldquo;Share anonymous performance reports&rdquo; at
        any time in Options to stop collection and sending. Because reports contain no player or installation identifiers,
        maintainers cannot look up or delete an individual report.
      </p>
    </article>
  );
}
