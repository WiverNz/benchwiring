import { useState } from "react";
import { cordOf, cutSides, heldConductors, rootOf, spanOf } from "./cord.ts";
import { ui } from "./i18n.ts";
import { LiveInput } from "./LiveInput";
import type { Device, Diagram } from "./model.ts";

// The cable of a part: cut it, split off a conductor, strip the cut ends and
// see the other pieces. A cut creates a piece in the shared layout. In a step
// it starts there, and earlier steps keep the whole cable.
export function CordPanel({
  d,
  x,
  change,
  cut,
  split,
  join,
  select,
  scoped,
}: {
  d: Diagram;
  x: Device;
  change: (p: Partial<Device>) => void;
  cut: () => void;
  split: (conductor: string) => void;
  join: () => void;
  select: (id: string) => void;
  scoped: boolean;
}) {
  const cord = cordOf(x.type);
  const held = cord ? heldConductors(cord, x) : [];
  const [conductor, choose] = useState("");
  if (!cord) return null;
  const family = d.devices.filter((o) => o.type === x.type && rootOf(o) === rootOf(x) && o.id !== x.id);
  const [s, e] = spanOf(x);
  const part = x.piece
    ? ui("Piece of {0}", x.piece)
    : family.length
      ? ui("Cut · {0} more pieces", String(family.length))
      : ui("Cable is whole");
  const percent = (n: number) => Math.round(n * 100) + " %";
  return (
    <fieldset className="physical cord" data-cord={x.id}>
      <legend>{ui("Cable")}</legend>
      <p>
        {part}
        {(s > 0 || e < 1) && " · " + percent(s) + " - " + percent(e)}
        {held.length < cord.conductors.length && " · " + held.map((k) => ui(k.name)).join(", ")}
      </p>
      {family.length > 0 && (
        <p>
          {family.map((o) => (
            <button key={o.id} type="button" name="piece" onClick={() => select(o.id)}>
              {o.id}
            </button>
          ))}
        </p>
      )}
      {cutSides(x).map((side) => (
        <label key={side}>
          <input
            type="checkbox"
            name={"stripped-" + side}
            checked={!!x.stripped?.includes(side)}
            onChange={(ev) => {
              const next = (x.stripped ?? []).filter((v) => v !== side).concat(ev.target.checked ? [side] : []).sort() as ("a" | "b")[];
              change({ stripped: next.length ? next : undefined });
            }}
          />
          {ui(side === "a" ? "Cut end toward the part is stripped" : "Cut end toward the far end is stripped")}
        </label>
      ))}
      <label>
        {ui("Planned length, mm")}
        <LiveInput
          type="number"
          name="length"
          min="1"
          step="1"
          placeholder={ui("Not planned")}
          value={x.length ?? ""}
          change={(v) => change({ length: v === "" ? undefined : Number(v) })}
        />
      </label>
      <p>
        <button type="button" name="cut" onClick={cut} title={ui(scoped ? "From this step on. Earlier steps keep the cable whole." : "In every step")}>
          {ui("Cut cable")}
        </button>
        {held.length > 1 && (
          <>
            <select name="conductor" aria-label={ui("Conductor")} value={conductor} onChange={(ev) => choose(ev.target.value)}>
              <option value="">{ui("Conductor")}</option>
              {held.map((k) => (
                <option key={k.id} value={k.id}>
                  {ui(k.name)}
                </option>
              ))}
            </select>
            <button type="button" name="split" disabled={!conductor} onClick={() => conductor && split(conductor)}>
              {ui("Split off")}
            </button>
          </>
        )}
        {x.piece && (
          <button type="button" name="join" onClick={join}>
            {ui("Join back")}
          </button>
        )}
      </p>
    </fieldset>
  );
}
