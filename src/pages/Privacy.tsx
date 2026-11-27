import { useTitle } from "../lib/hooks";

export function Privacy() {
  useTitle("Privacy Policy");
  return (
    <article className="wrap max-w-3xl py-28">
      <h1 className="text-4xl font-bold">Privacy Policy</h1>
      <p className="mt-4 text-sm text-muted">Last updated: November 2026</p>

      <h2 className="mt-10 text-2xl font-semibold">1. Overview</h2>
      <p className="mt-3 text-muted">
        Xonarous Inc respects your privacy. NeoTSC is designed to run locally on your machine and
        reads your Train Simulator Classic installation directly without requiring an account to
        launch or play offline.
      </p>

      <h2 className="mt-10 text-2xl font-semibold">2. Website Data</h2>
      <p className="mt-3 text-muted">
        This website stores only your selected color theme preference (<code>dark</code> or{" "}
        <code>light</code>) in your browser&apos;s <code>localStorage</code>. We do not use
        advertising trackers or sell personal data.
      </p>

      <h2 className="mt-10 text-2xl font-semibold">3. Optional Diagnostics &amp; Multiplayer</h2>
      <p className="mt-3 text-muted">
        Any optional performance diagnostics in NeoTSC are disabled by default and contain no
        personal identifiers or file paths. When multiplayer features are used, your chosen
        nickname and session state are shared only with the server you connect to.
      </p>

      <h2 className="mt-10 text-2xl font-semibold">4. Contact</h2>
      <p className="mt-3 text-muted">
        If you have questions about this Privacy Policy, please reach out via{" "}
        <a className="link" href="https://xonarous.nl" target="_blank" rel="noopener noreferrer">
          xonarous.nl
        </a>
        .
      </p>
    </article>
  );
}
