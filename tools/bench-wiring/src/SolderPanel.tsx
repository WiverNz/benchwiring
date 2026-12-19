import { useState } from "react";
import { GitCompareArrows, Layers2 } from "lucide-react";
import { catalog } from "./catalog.ts";
import { typesWith, partOf } from "./components/hardware/registry.ts";
import { ui } from "./i18n.ts";
import type { openWork, BoardChoice, NetRow } from "./solderPlan.ts";

const marks: Record<NetRow["state"], string> = { open: "○", drawn: "…", verified: "✓" };
export const boardTypes = typesWith("solder");

export function NetList({ nets, joined, show }: { nets: NetRow[]; joined: [string, string][]; show?: (contact: string) => void }) {
  return (
    <ul className="netList">
      {joined.map(([a, b]) => (
        <li key={a + b} data-net="joined">
          <b aria-hidden="true">!</b> {a} ↔ {b} <small>{ui("net.joined")}</small>
        </li>
      ))}
      {nets.map((n) => (
        <li key={n.contacts.join()} data-net={n.state}>
          <button type="button" disabled={!show} onClick={() => show?.(n.contacts[0])}>
            <b aria-hidden="true">{marks[n.state]}</b> {n.contacts.join(" · ")}
          </button>
          <small>
            {ui("net." + n.state)}
            {n.missing.length > 0 && " · " + ui("Not in this diagram") + ": " + n.missing.join(" ")}
          </small>
        </li>
      ))}
    </ul>
  );
}

// State of a soldered board, and the way from a breadboard to a first plan.
export function SolderPanel({ work, source, create, compare, show }: {
  work?: ReturnType<typeof openWork>;
  // The diagram has a breadboard that can be taken over.
  source: boolean;
  create: (choice: BoardChoice) => void;
  compare: () => void;
  show: (contact: string) => void;
}) {
  const [type, setType] = useState(boardTypes[0]);
  const size = partOf(type)!.solder!.size;
  const [mm, setMm] = useState<[number, number]>(size?.initial ?? [80, 50]);
  const valid = !size || mm.every((n) => n >= size.min && n <= size.max);
  if (!work && !source) return null;
  const loose = work?.boards.flatMap((b) => b.unsoldered).length ?? 0;
  return (
    <details className="erc solderPanel" data-solder-panel>
      <summary>
        <Layers2 /> {ui("Soldered board")}
        {work && (
          <span data-count={work.joined.length ? "error" : work.openNets || loose ? "risk" : "unchecked"}>
            {ui("Open nets")} {work.openNets} · {ui("Not soldered")} {loose}
          </span>
        )}
      </summary>
      {work ? (
        <>
          <p>{ui("Compares the plan with the intended nets. It does not test the real board.")}</p>
          {work.unplaced.length > 0 && <p data-unplaced>{ui("Not placed yet")}: {work.unplaced.join(", ")}</p>}
          <button type="button" onClick={compare}><GitCompareArrows /> {ui("Compare with the recorded breadboard")}</button>
          <NetList nets={work.nets} joined={work.joined} show={show} />
        </>
      ) : (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            create({ type, ...(size && { outline: mm }) });
          }}
        >
          <p>{ui("Starts a new diagram with the same nets. You place the parts, draw the links and set the joints.")}</p>
          <label>
            {ui("Board")}
            <select name="solderType" value={type} onChange={(e) => setType(e.target.value)}>
              {boardTypes.map((t) => <option key={t} value={t}>{ui(catalog[t].name)}</option>)}
            </select>
          </label>
          {size && [0, 1].map((i) => (
            <label key={i}>
              {ui(i ? "Board height" : "Board width")}
              <input type="number" name={i ? "solderH" : "solderW"} min={size.min} max={size.max} step="any" required value={mm[i]} onChange={(e) => setMm(mm.map((n, j) => (j === i ? Number(e.target.value) : n)) as [number, number])} /> mm
            </label>
          ))}
          <button className="primary" disabled={!valid}>{ui("Plan a soldered board")}</button>
        </form>
      )}
    </details>
  );
}
