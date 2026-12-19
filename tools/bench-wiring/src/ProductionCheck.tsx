import { useState } from "react";
import { CircuitBoard } from "lucide-react";
import { local, ui } from "./i18n.ts";
import { partOf } from "./components/hardware/registry.ts";
import type { NeedRow, Production as Result } from "./production.ts";

const marks = { drawn: "✓", value: "?", open: "○", decide: "…" };
const levels = ["required", "design", "optional"] as const;

// What a bare module still needs, and where the prototype's signals went. It
// reports on the drawing and never adds or approves anything.
export function ProductionCheck({ result, show, compare }: {
  result: Result;
  show: (contact: string) => void;
  // Loads the recorded bench as the prototype, or drops it again.
  compare: () => Promise<void>;
}) {
  const [busy, setBusy] = useState(false);
  const all = result.modules.flatMap((m) => m.needs);
  const missing = all.filter((n) => n.level === "required" && n.status !== "drawn").length;
  const row = (n: NeedRow) => (
    <li key={n.id} data-need={n.id} data-status={n.status}>
      <button type="button" disabled={!n.contacts.length} title={ui("need." + n.status)} onClick={() => show(n.contacts[0])}>
        <b aria-hidden="true">{marks[n.status]}</b> {local(n.title)}
      </button>
      <small>
        {ui("need." + n.status)}
        {n.devkit && " · " + ui("already on the DevKit")}
        {" · "}
        <a href={n.source} target="_blank" rel="noopener noreferrer">{ui("Source")} ↗</a>
      </small>
      <p>{local(n.why)}</p>
    </li>
  );
  const { comparison } = result;
  return (
    <details className="erc production" data-production>
      <summary>
        <CircuitBoard /> {ui("Production check")}
        <span data-count={missing ? "risk" : "unchecked"}>
          {ui("Required and open")} {missing}
        </span>
      </summary>
      <p>{ui("Compares the drawing with the module documentation. A complete list is not a verified circuit.")}</p>
      {result.modules.map((m) => (
        <div key={m.device}>
          <strong>{partOf(m.type)!.model.name} · {m.device}</strong>
          {levels.map((level) => (
            <details key={level} open={level === "required"} data-level={level}>
              <summary>
                {ui("need." + level)} ({m.needs.filter((n) => n.level === level).length})
              </summary>
              <ul>{m.needs.filter((n) => n.level === level).map(row)}</ul>
            </details>
          ))}
        </div>
      ))}
      <button
        type="button"
        aria-pressed={!!comparison}
        disabled={busy}
        onClick={async () => {
          setBusy(true);
          await compare().finally(() => setBusy(false));
        }}
      >
        {ui("Compare pins with the recorded bench")}
      </button>
      {comparison && (
        <div data-moves>
          <p>
            {partOf(comparison.prototype)!.model.name} ⇒ {partOf(comparison.production)!.model.name}
          </p>
          {comparison.moves.length ? (
            <ul>
              {comparison.moves.map((m) => (
                <li key={m.target + m.contact} data-move={m.state}>
                  {m.target} · {m.contact}: {m.prototype ?? "-"} ⇒ {m.production ?? "-"} <small>{ui("move." + m.state)}</small>
                </li>
              ))}
            </ul>
          ) : (
            <p>{ui("No external contact on a GPIO in either drawing.")}</p>
          )}
        </div>
      )}
    </details>
  );
}
