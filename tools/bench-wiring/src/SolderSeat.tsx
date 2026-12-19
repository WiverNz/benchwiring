import { useState } from "react";
import { LiveInput } from "./LiveInput";
import { ui } from "./i18n.ts";
import { contacts, footprint, hosts, leadTips, physicalPins, position, reservedHoles, setTips } from "./layout.ts";
import { model, type Device, type Diagram } from "./model.ts";
import { seatAt, solderBoards } from "./solder.ts";
import { partOf } from "./components/hardware/registry.ts";

// Places a part on a soldered board by hole names. Inserting makes no joint.
export function SolderSeat({ d, x, change }: { d: Diagram; x: Device; change: (p: Partial<Device>) => void }) {
  const boards = solderBoards(d).filter((b) => hosts(x, b));
  const [chosen, choose] = useState("");
  const board = boards.find((b) => b.id === (x.mount || chosen)) || boards[0];
  if (!board || !footprint(x).length || partOf(x.type)?.solder) return null;
  const blocked = reservedHoles(d.devices, x.id, d.wires);
  const free = (hole: string) => !blocked.has(board.id + ":" + hole);
  const mounted = x.mount === board.id;
  const seat = (hole: string) => {
    const next = seatAt(x, board, hole);
    return next && [...contacts(next, board).values()].every((k) => !blocked.has(k)) ? next : undefined;
  };
  const axial = !!partOf(x.type)?.resistive && x.type === "resistor";
  const tips = axial ? leadTips(x, d.devices) : undefined;
  const seated = mounted ? [...contacts(x, board).values()].map((k) => k.split(":")[1]) : [];
  return (
    <div className="physical" data-solder-seat>
      <label>
        {ui("Soldered board")}
        <select name="solderBoard" value={board.id} disabled={mounted} onChange={(e) => choose(e.target.value)}>
          {boards.map((b) => <option key={b.id} value={b.id}>{b.id} · {ui(model(b).name)}</option>)}
        </select>
      </label>
      {tips ? (
        [0, 1].map((i) => (
          <label key={i}>
            {x.id}:{i + 1} →{" "}
            <LiveInput
              name={"solderTip" + (i + 1)}
              size={7}
              value={mounted && typeof tips[i] === "string" ? (tips[i] as string) : ""}
              allowed={(v) => !v || (v !== tips[1 - i] && free(v) && model(board).pins.some((p) => p.id === v))}
              change={(v) => {
                const next: typeof tips = [...tips];
                // A name of another board means nothing here.
                if (!mounted) next.forEach((t, n) => { if (typeof t === "string") next[n] = position(x, physicalPins(x, d.devices)[n]); });
                next[i] = v || position(x, physicalPins(x, d.devices)[i]);
                change(setTips(x, next, board.id));
              }}
            />
          </label>
        ))
      ) : (
        <label>
          {footprint(x)[0].label} →{" "}
          <LiveInput name="solderHole" size={7} placeholder={model(board).pins[0].id} value={seated[0] || ""} allowed={(v) => !!seat(v)} change={(v) => change(seat(v)!)} />
        </label>
      )}
      <small>{ui("Hole for the first contact. Turn the part first. It sits there without a joint.")}</small>
      {mounted && !tips && footprint(x).length > 3 && !partOf(x.type)?.splice && (
        <label>
          <input type="checkbox" name="socketed" checked={!!x.socketed} onChange={(e) => change({ socketed: e.target.checked || undefined })} />
          {ui("In female headers, removable")}
        </label>
      )}
      {mounted && (
        <button type="button" onClick={() => change({ mount: undefined, evidence: undefined, socketed: undefined, ...(tips && { leadHoles: undefined, leadVia: undefined }) })}>
          {ui("Take off the board")}
        </button>
      )}
    </div>
  );
}
