import { useTitle } from "../lib/hooks";

export function Terms() {
  useTitle("Terms of Service");
  return (
    <article className="wrap max-w-3xl py-28">
      <h1 className="text-4xl font-bold">Terms of Service</h1>
      <p className="mt-4 text-sm text-muted">Last updated: November 2026</p>

      <h2 className="mt-10 text-2xl font-semibold">1. Independent Project &amp; Ownership</h2>
      <p className="mt-3 text-muted">
        NeoTSC is an independent software project built by Xonarous Inc and is not affiliated with,
        endorsed by, or sponsored by Dovetail Games or Train Simulator Classic. NeoTSC does not
        include or distribute any copyrighted Train Simulator Classic assets, routes, rolling stock,
        or third-party DLC.
      </p>

      <h2 className="mt-10 text-2xl font-semibold">2. Required Licensed Installation</h2>
      <p className="mt-3 text-muted">
        To use NeoTSC with Train Simulator Classic content, you must own a valid, legally obtained
        installation of Train Simulator Classic and any third-party add-ons (such as ChrisTrains
        packs or freeware routes) that you choose to load. NeoTSC reads those files locally in
        read-only mode.
      </p>

      <h2 className="mt-10 text-2xl font-semibold">3. Acceptable Use</h2>
      <p className="mt-3 text-muted">
        You agree not to use NeoTSC to bypass DRM, redistribute copyrighted add-ons, or disrupt
        multiplayer sessions. You are responsible for ensuring your use of third-party assets
        complies with their respective licenses.
      </p>

      <h2 className="mt-10 text-2xl font-semibold">4. Disclaimer of Warranty</h2>
      <p className="mt-3 text-muted">
        NeoTSC is provided “as is”, without warranty of any kind, express or implied. Xonarous Inc
        is not liable for any damages or data loss arising from the use of pre-release or alpha
        builds.
      </p>

      <h2 className="mt-10 text-2xl font-semibold">5. Contact</h2>
      <p className="mt-3 text-muted">
        For questions regarding these Terms of Service, visit{" "}
        <a className="link" href="https://xonarous.nl" target="_blank" rel="noopener noreferrer">
          xonarous.nl
        </a>
        .
      </p>
    </article>
  );
}
