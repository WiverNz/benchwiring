import { useState } from "react";
import { GitCompareArrows, ListOrdered, X } from "lucide-react";
import { ui } from "./i18n";
import type { Comparison, Change } from "./compare.ts";
import { signs } from "./compare.ts";

// The difference to the recorded bench. Reading only, until the person asks
// for an assembly guide, which is a separate preview.
export function Changes({
  comparison,
  empty,
  shared,
  picked,
  pick,
  close,
  build,
}: {
  comparison: Comparison;
  empty: boolean;
  shared: boolean;
  picked?: string;
  pick: (c: Change) => void;
  close: () => void;
  build: () => Promise<string>;
}) {
  const [guide, setGuide] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const { changes, renamed, power } = comparison;
  return (
    <section className="changes" data-changes aria-label={ui("Changes from the bench")}>
      <div className="line">
        <strong>
          <GitCompareArrows /> {ui("Changes from the bench")} ({changes.length})
        </strong>
        <button type="button" aria-label={ui("Close")} title={ui("Close")} onClick={close}>
          <X />
        </button>
      </div>
      {empty && <p>{ui("The recorded bench state is empty, so the real wiring is unknown.")}</p>}
      {!changes.length && <p>{ui("No physical difference. Bends, colors, names and positions are ignored.")}</p>}
      <ol>
        {changes.map((c, i) => (
          <li key={c.id} data-change={c.change} data-kind={c.kind}>
            <button type="button" aria-pressed={picked === c.id} title={ui("Show on the diagram")} onClick={() => pick(c)}>
              <b>
                {signs[c.change]}
                {i + 1} {ui("change." + c.change)}
              </b>{" "}
              {c.kind === "device" && (c.after ?? c.before) + " "}
              {c.from && c.from !== "-" && <span>{c.from}</span>}
              {c.from && c.to && " ⇒ "}
              {c.to && (c.to !== "-" || c.from) && <span>{c.to}</span>}
            </button>
          </li>
        ))}
      </ol>
      {power && (
        <small>
          {ui("Power")}: {ui(power.before.toUpperCase())} ⇒ {ui(power.after.toUpperCase())}
        </small>
      )}
      {renamed.length > 0 && (
        <small>
          {ui("Only renamed")}: {renamed.map((r) => r.before + " = " + r.after).join(", ")}
        </small>
      )}
      <small>
        {shared && ui("Test leads belong to steps and are not compared here.") + " "}
        {ui("Compares two drawings. Check the real bench.")}
      </small>
      {changes.length > 0 &&
        (guide ? (
          <a data-assembly href={guide} target="_blank" rel="noopener noreferrer">
            {ui("Open assembly guide")} ↗
          </a>
        ) : (
          <button
            type="button"
            disabled={busy}
            onClick={async () => {
              setBusy(true);
              setError("");
              try {
                setGuide(await build());
              } catch (e) {
                setError((e as Error).message);
              } finally {
                setBusy(false);
              }
            }}
          >
            <ListOrdered /> {ui("Create assembly guide")}
          </button>
        ))}
      {error && <small role="alert">{ui(error)}</small>}
    </section>
  );
}
