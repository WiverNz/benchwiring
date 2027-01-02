import { useState } from "react";
import { LiveInput } from "./LiveInput";
import { ui, evidenceText } from "./i18n.ts";
import {
  model,
  connectors,
  evidenceLevels,
  type Device,
  type Diagram,
  type Evidence,
} from "./model.ts";
import { catalog, isBoard, breadboards, plugKindOf, farPlugs, type Pin } from "./catalog.ts";
import { partOf } from "./components/hardware/registry.ts";
import { seatCable, unplug } from "./cable.ts";
import {
  isPlug,
  reservedHoles,
  physicalPins,
  oledSeat, firstBank, stripAngle,
  leadTips,
  setTips,
  contacts,
  position,
  footprint,
  hosts,
  cableEnd,
} from "./layout.ts";

export function EvidenceField({
  state,
  value,
  open,
  change,
}: {
  state: boolean;
  value?: Evidence;
  open?: boolean;
  change: (value?: Evidence) => void;
}) {
  return (
    <label className="physical">
      {ui("Connection evidence")}
      <select
        value={value === "unverified" && (state || open) ? "" : value || ""}
        onChange={(e) => change((e.target.value as Evidence) || undefined)}
      >
        <option value="">
          {state || open ? evidenceText("unverified") : ui("Planned circuit")}
        </option>
        {evidenceLevels
          .filter(
            (v) =>
              !(open && v === "verified") &&
              !(v === "unverified" && (state || open)),
          )
          .map((v) => (
            <option key={v} value={v}>
              {evidenceText(v)}
            </option>
          ))}
      </select>
      {(open || (value ? value !== "verified" : state)) && (
        <small>{ui("Outside continuity checks")}</small>
      )}
    </label>
  );
}
const names = {
  unknown: "Unknown end",
  pin: "Dupont pin",
  socket: "Dupont socket",
  bare: "Exposed metal",
  tip: "Probe tip",
  clip: "Ground clip",
};
export function PhysicalPlacement({
  d,
  x,
  change,
  moveToJ,
}: {
  moveToJ?: () => void;
  d: Diagram;
  x: Device;
  change: (p: Partial<Device>) => void;
}) {
  // Soldered boards have their own control, see SolderSeat.
  const boards = d.devices.filter((b) => isBoard(b.type));
  const [boardId, chooseBoard] = useState("");
  const board =
    boards.find((b) => b.id === (x.mount || boardId || x.carrier)) || boards[0];
  const options = boards.map((b) => (
    <option key={b.id} value={b.id}>
      {b.id} · {model(b).name}
    </option>
  ));
  if (partOf(x.type)?.usbPower)
    return (<>
      <label className="physical">
        {ui("USB power · manual")}
        <select
          aria-label={ui("USB power · manual")}
          value={x.usbPower || "unknown"}
          onChange={(e) =>
            change({ usbPower: e.target.value as Device["usbPower"] })
          }
        >
          <option value="unknown">{ui("Unknown")}</option>
          <option value="on">{ui("ON")}</option>
          <option value="off">{ui("OFF")}</option>
        </select>
        <small>{ui("ILLUSTRATION · NOT LIVE")}</small>
      </label>
      <label className="physical">
        {ui("Cable data lines")}
        <select
          name="usbData"
          value={x.usbData || ""}
          onChange={(e) => change({ usbData: (e.target.value || undefined) as Device["usbData"] })}
        >
          <option value="">{ui("Unknown")}</option>
          <option value="data">{ui("Data and power")}</option>
          <option value="charge">{ui("Charging only")}</option>
        </select>
      </label>
      {Object.hasOwn(farPlugs, x.type) && (
        <div className="physical">
          <small>{ui("Drag the computer plug to lay the cable off the board.")}</small>
          <button type="button" disabled={!x.cableEnd} onClick={() => change({ cableEnd: undefined })}>
            {ui("Reset cable position")}
          </button>
        </div>
      )}
    </>);
  if (x.type === "probe")
    return (
      <div className="physical">
        <small>{ui("Drag the ground clip to reposition it.")}</small>
        <button
          disabled={!x.clipPosition}
          onClick={() => change({ clipPosition: undefined })}
        >
          {ui("Reset clip position")}
        </button>
      </div>
    );
  if (cableEnd(x))
    return (
      <div className="physical">
        <small>{ui("Drag a bare wire end to a terminal. Drag the end of the cable to move all four.")}</small>
        <button type="button" disabled={!x.cableEnd} onClick={() => change({ cableEnd: undefined })}>
          {ui("Reset cable position")}
        </button>
      </div>
    );
  if (x.type === "loose")
    return (
      <label className="physical">
        {ui("Loose end")}
        <select
          value={x.connector || "unknown"}
          onChange={(e) =>
            change({ connector: e.target.value as Device["connector"] })
          }
        >
          {connectors.map((v) => (
            <option key={v} value={v}>
              {ui(names[v])}
            </option>
          ))}
        </select>
      </label>
    );
  if (isPlug(x)) {
    const taken = reservedHoles(d.devices, x.id, d.wires);
    const sockets = d.devices.filter(
      (b) =>
        hosts(x, b) &&
        (b.id === x.mount ||
          ![...contacts(seatCable(x, b), b).values()].some((k) => taken.has(k))),
    );
    return (
      <div className="physical">
        <label>
          {ui(plugKindOf(x) + " socket")}
          <select
            name="socket"
            value={x.mount || ""}
            onChange={(e) => {
              const b = sockets.find((b) => b.id === e.target.value);
              change(
                b
                  ? {
                      ...seatCable(x, b),
                      evidence:
                        d.kind === "current-state" ? "unverified" : undefined,
                    }
                  : unplug(x),
              );
            }}
          >
            <option value="">{ui("Unplugged")}</option>
            {sockets.map((b) => (
              <option key={b.id} value={b.id}>
                {b.id} · {ui(model(b).name)}
              </option>
            ))}
          </select>
        </label>
        {x.mount && (
          <>
            <small>
              {[...contacts(x, d.devices.find((b) => b.id === x.mount)!)]
                .map(([a, b]) => a.split(":")[1] + " → " + b.split(":")[1])
                .join(" · ")}
            </small>
            <EvidenceField
              state={d.kind === "current-state"}
              value={x.evidence}
              change={(evidence) => change({ evidence })}
            />
          </>
        )}
      </div>
    );
  }
  const header = footprint(x);
  if (!header.length || partOf(x.type)?.mount?.solderOnly || (x.mount && !boards.some((b) => b.id === x.mount))) return null;
  const blocked = reservedHoles(d.devices, x.id, d.wires);
  const holes = new Set(board && model(board).pins.filter((p) => !p.contact).map((p) => p.id));
  const free = (id: string, b = board) => !blocked.has(b.id + ":" + id) &&
    (b === board ? holes.has(id) : model(b).pins.some((p) => !p.contact && p.id === id));
  const across = partOf(x.type)?.mount?.across;
  // The part with its first contact in this hole, when every contact fits.
  function headerSeat(selected: Device, hole: Pin) {
    if (across && !across.rows.test(hole.id)) return;
    const rotation =
      across
        ? (stripAngle(selected) + (firstBank(selected, hole) ? 90 : 270)) %
          360
        : x.rotation;
    const [u, v] = position({ ...x, rotation }, header[0]);
    const [a, b] = position(selected, hole);
    const next = {
      mount: selected.id,
      x: x.x + a - u,
      y: x.y + b - v,
      rotation,
      evidence: "unverified" as const,
    };
    const links = contacts({ ...x, ...next }, selected);
    if (
      links.size === header.length &&
      [...links.values()].every((k) => !blocked.has(k) && (!across || across.rows.test(k.split(":")[1])))
    )
      return next;
  }
  function seatHeader(selected: Device, id: string) {
    const hole = model(selected).pins.find((h) => h.id === id);
    if (!hole || !free(id, selected)) return;
    const next = headerSeat(selected, hole);
    if (next) change(next);
  }
  // Follow physical x, including boards whose column IDs run right to left.
  function fits(first: { id: string; y: number }, count: number) {
    if (!isBoard(board.type)) return false;
    const top = firstBank(board, first);
    const [, prefix, number] = /^(.*?)(\d+)$/.exec(first.id)!;
    const direction =
      (top ? 1 : -1) * Math.sign(breadboards[board.type].columnStep);
    for (let i = 0; i < count; i++) {
      const n = Number(number) + i * direction;
      if (!free(prefix + n)) return false;
    }
    return true;
  }
  const oledHoles =
    partOf(x.type)?.carrier === "breadboard" && board
      ? model(board).pins.filter((p) => /^[a-j]/.test(p.id) && fits(p, 4))
      : [];
  const mounted = boards.find((b) => b.id === x.mount);
  const tips = x.type === "resistor" ? leadTips(x, d.devices) : undefined;
  const seated = mounted
    ? [...contacts(x, mounted).values()].map((k) => k.split(":")[1])
    : [];

  return (
    <>
      {partOf(x.type)?.carrier === "breadboard" && (
        <>
          {!x.mount && (
            <label className="physical">
              {ui("Visual placement only")}
              <select
                value={x.carrier || ""}
                onChange={(e) =>
                  change({ carrier: e.target.value || undefined })
                }
              >
                <option value="">{ui("Independent")}</option>
                {options}
              </select>
            </label>
          )}
          {!!boards.length && (
            <div className="physical">
              <select
                name="board"
                aria-label={ui("Breadboards")}
                value={board.id}
                onChange={(e) => {
                  chooseBoard(e.target.value);
                  if (seated[0]) {
                    const dest = boards.find((b) => b.id === e.target.value)!;
                    if (!free(seated[0], dest)) return;
                    const next = oledSeat(x, dest, seated[0]);
                    const holes = contacts(next, dest);
                    if (
                      holes.size === 4 &&
                      [...holes.values()].every((k) => !blocked.has(k))
                    )
                      change(next);
                  }
                }}
              >
                {options}
              </select>
              <label>
                VCC →{" "}
                <LiveInput
                  name="hole"
                  list="oledHoles"
                  required
                  placeholder="i…"
                  allowed={(v) => oledHoles.some((p) => p.id === v)}
                  size={7}
                  value={seated[0] || ""}
                  change={(hole) => change(oledSeat(x, board, hole))}
                />
                <datalist id="oledHoles">
                  {" "}
                  {oledHoles.map((h) => (
                    <option key={h.id}>{h.id}</option>
                  ))}
                </datalist>
              </label>
              {mounted && (
                <>
                  <small>
                    {seated.length === 4 &&
                      catalog.sh1106.pins
                        .map((p, i) => p.label + " → " + seated[i])
                        .join(" · ")}
                  </small>
                  {moveToJ && (
                    <button type="button" onClick={moveToJ}>
                      {ui("Move OLED wires to row J")}
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() =>
                      change({ mount: undefined, evidence: undefined })
                    }
                  >
                    {ui("Detach leads")}
                  </button>
                </>
              )}
            </div>
          )}
          <small>{ui(catalog.sh1106.note!)}</small>
        </>
      )}
      {partOf(x.type)?.mount?.choose && boards.length > 0 && (
        <div className="physical">
          <select
            aria-label={ui("Breadboards")}
            name="board"
            value={board.id}
            onChange={(e) => {
              chooseBoard(e.target.value);
              if (seated[0])
                seatHeader(
                  boards.find((b) => b.id === e.target.value)!,
                  seated[0],
                );
            }}
          >
            {options}
          </select>
          <label>
            {header[0].id} →{" "}
            <select
              name="hole"
              value={seated[0] || ""}
              onChange={(e) => seatHeader(board, e.target.value)}
            >
              <option value="" disabled>
                {ui("Mount on board")}
              </option>
              {model(board)
                .pins.filter((h) => free(h.id))
                .filter((h) => !across || headerSeat(board, h))
                .map((h) => (
                  <option key={h.id}>{h.id}</option>
                ))}
            </select>
          </label>
          {x.mount && (
            <button
              type="button"
              onClick={() => change({ mount: undefined, evidence: undefined })}
            >
              {ui("Detach leads")}
            </button>
          )}
        </div>
      )}
      {x.mount && (
        <EvidenceField
          state={d.kind === "current-state"}
          value={x.evidence}
          change={(evidence) => change({ evidence })}
        />
      )}
      {tips && !!boards.length && (
        <div className="physical">
          <select
            name="board"
            aria-label={ui("Breadboards")}
            value={board.id}
            onChange={(e) => {
              chooseBoard(e.target.value);
              if (
                tips.some(
                  (t) =>
                    typeof t === "string" &&
                    !free(
                      t,
                      boards.find((b) => b.id === e.target.value)!,
                    ),
                )
              )
                return;
              if (x.mount) change(setTips(x, tips, e.target.value));
            }}
          >
            {options}
          </select>
          <datalist id="holes">
            {model(board)
              .pins.filter((p) => free(p.id))
              .map((p) => (
                <option key={p.id} value={p.id} />
              ))}
          </datalist>
          <div className="line">
            {[1, 2].map((n) => (
              <label key={n}>
                {x.id}:{n}{" "}
                <LiveInput
                  list="holes"
                  placeholder={ui("Loose end")}
                  name={String(n)}
                  size={9}
                  allowed={(v) =>
                    !v ||
                    (v !== tips[2 - n] &&
                      free(v) &&
                      model(board).pins.some((p) => p.id === v))
                  }
                  change={(v) => {
                    const next: typeof tips = [...tips];
                    next[n - 1] =
                      v || position(x, physicalPins(x, d.devices)[n - 1]);
                    change(setTips(x, next, board.id));
                  }}
                  value={
                    typeof tips[n - 1] === "string"
                      ? (tips[n - 1] as string)
                      : ""
                  }
                />
              </label>
            ))}
          </div>
          {x.mount && (
            <button
              type="button"
              onClick={() =>
                change(
                  setTips(
                    x,
                    physicalPins(x, d.devices).map((p) =>
                      position(x, p),
                    ) as NonNullable<Device["leadHoles"]>,
                  ),
                )
              }
            >
              {ui("Detach leads")}
            </button>
          )}
        </div>
      )}
    </>
  );
}
