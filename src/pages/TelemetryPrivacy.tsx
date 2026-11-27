import { useTitle } from "../lib/hooks";

export function TelemetryPrivacy() {
  useTitle("Performance report privacy");
  return (
    <article className="wrap max-w-3xl py-28">
      <h1 className="text-4xl font-bold">Performance report privacy</h1>
      <p className="mt-6 text-muted">
        Optional performance reports help the NeoTSC team find slow frames and
        identify which parts of the game need attention. Sharing is off by
        default and can be turned off in the game's Privacy and diagnostics
        options.
      </p>
      <h2 className="mt-10 text-2xl font-semibold">What a report contains</h2>
      <p className="mt-3 text-muted">
        A report contains the game version; operating system, processor
        architecture, logical thread count and approximate memory; GPU adapter
        model; session duration; average FPS, frame time percentiles, worst
        frame time and hitch counts from gameplay redraws; selected CPU work
        stages; GPU render-pass timings when supported; performance summaries
        grouped by camera view, traffic amount and pause state; and selected
        graphics settings. Reports also include build version details, display
        settings (window mode, refresh rate, resolution), processor model name,
        operating system version, graphics memory size, peak memory use, and
        frame, hitch, and scene summaries. Hidden idle redraws are skipped,
        while slow acquisition hitches are retained. CPU stage timings subtract
        nested child timings from parents and omit known waits and broad
        aggregate scopes.
      </p>
      <p className="mt-3 text-muted">
        GPU timing may begin after the next game launch if you opt in while the
        game is already running.
      </p>
      <p className="mt-3 text-muted">
        Reports do not contain logs, account or device identifiers, map or
        vehicle names, file paths, command-line arguments, or raw
        frame-by-frame traces. Reports are sent once when a gameplay session
        ends. If sending fails, the game discards the report and does not retry.
      </p>
      <div className="mt-6 overflow-hidden rounded-lg border border-line p-5">
        <p className="text-muted italic">No report sample available as of now.</p>
        <p className="mt-2 text-sm text-muted">
          Full telemetry details:{" "}
          <a className="link" href="https://neotsc.com/privacy/telemetry/">
            neotsc.com/privacy/telemetry/
          </a>
        </p>
      </div>
      <h2 className="mt-10 text-2xl font-semibold">Who receives it and retention</h2>
      <p className="mt-3 text-muted">
        Reports are sent to NeoTSC's performance collection service when
        enabled, and stored without player identifiers. Reports are
        automatically deleted after 30 days.
      </p>
      <h2 className="mt-10 text-2xl font-semibold">Your choice</h2>
      <p className="mt-3 text-muted">
        Sharing is voluntary. Turn off "Share anonymous performance reports" at
        any time to stop future collection and sending. Reports have no player
        identifier, so maintainers cannot look up or delete one person's report.
      </p>
    </article>
  );
}
