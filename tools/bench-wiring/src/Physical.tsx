import { ui, evidenceText } from "./i18n.ts";
import {
  connectors,
  evidenceLevels,
  type Device,
  type Diagram,
  type Evidence,
} from "./model.ts";
import { catalog } from "./catalog.ts";
import {
  physicalPins,
  oledSeat,
  leadTips,
  setTips,
  contacts,
  position,
  footprint,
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
  const boards = d.devices.filter((b) => b.type === "bb830");
  const options = boards.map((b) => (
    <option key={b.id} value={b.id}>
      {b.id} · BB830
    </option>
  ));
  if (x.type === "usb")
    return (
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
    );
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
  if (!footprint(x).length) return null;
  const mounted = boards.find((b) => b.id === x.mount);
  const tips = x.type === "resistor" ? leadTips(x, d.devices) : undefined;
  const seated = mounted
    ? [...contacts(x, mounted).values()].map((k) => k.split(":")[1])
    : [];

  return (
    <>
      {x.type === "sh1106" && (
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
            <form
              className="physical"
              key={[x.id, x.mount, ...seated].join()}
              onSubmit={(e) => {
                e.preventDefault();
                const form = new FormData(e.currentTarget);
                const board = boards.find((b) => b.id === form.get("board"))!;
                change(oledSeat(x, board, String(form.get("hole"))));
              }}
            >
              <select
                name="board"
                aria-label="BB830"
                defaultValue={x.mount || x.carrier}
              >
                {options}
              </select>
              <label>
                VCC →{" "}
                <input
                  name="hole"
                  list="oledHoles"
                  required
                  placeholder="i…"
                  pattern="(?:[a-e](?:[1-9]|[1-5][0-9]|60)|[f-j](?:[4-9]|[1-5][0-9]|6[0-3]))"
                  size={7}
                  defaultValue={seated[0] || ""}
                />
                <datalist id="oledHoles">
                  {" "}
                  {catalog.bb830.pins
                    .filter((h) =>
                      /^[a-e]/.test(h.id)
                        ? Number(h.id.slice(1)) <= 60
                        : /^[f-j]/.test(h.id) && Number(h.id.slice(1)) >= 4,
                    )
                    .map((h) => (
                      <option key={h.id}>{h.id}</option>
                    ))}
                </datalist>
              </label>
              <button>{ui("Mount on board")}</button>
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
            </form>
          )}
          <small>{ui(catalog.sh1106.note!)}</small>
        </>
      )}
      {(x.type === "esp" || x.type === "post") && boards.length > 0 && (
        <form
          key={[x.id, x.mount, x.rotation, ...seated].join()}
          className="physical"
          onSubmit={(e) => {
            e.preventDefault();
            const data = new FormData(e.currentTarget);
            const board = boards.find((b) => b.id === data.get("board"))!;
            const hole = catalog.bb830.pins.find(
              (h) => h.id === data.get("hole"),
            )!;
            const rotation =
              x.type === "esp"
                ? ((board.rotation || 0) + (hole.id[0] === "b" ? 90 : 270)) %
                  360
                : x.rotation;
            const [u, v] = position({ ...x, rotation }, footprint(x)[0]);
            const [a, b] = position(board, hole);
            change({
              mount: board.id,
              x: x.x + a - u,
              y: x.y + b - v,
              rotation,
              evidence: "unverified",
            });
          }}
        >
          <select aria-label="BB830" name="board" defaultValue={x.mount}>
            {options}
          </select>
          <label>
            {footprint(x)[0].id} →{" "}
            <select
              name="hole"
              defaultValue={seated[0] || (x.type === "esp" ? "b25" : "a1")}
            >
              {catalog.bb830.pins
                .filter(
                  (h) =>
                    x.type !== "esp" ||
                    (h.id[0] === "b" && Number(h.id.slice(1)) >= 15) ||
                    (h.id[0] === "i" && Number(h.id.slice(1)) <= 49),
                )
                .map((h) => (
                  <option key={h.id}>{h.id}</option>
                ))}
            </select>
          </label>
          <button>{ui("Mount on board")}</button>
          {x.mount && (
            <button
              type="button"
              onClick={() => change({ mount: undefined, evidence: undefined })}
            >
              {ui("Detach leads")}
            </button>
          )}
        </form>
      )}
      {x.mount && (
        <EvidenceField
          state={d.kind === "current-state"}
          value={x.evidence}
          change={(evidence) => change({ evidence })}
        />
      )}
      {tips && !!boards.length && (
        <form
          className="physical"
          key={[x.id, x.mount, ...tips].join()}
          onSubmit={(e) => {
            e.preventDefault();
            const form = new FormData(e.currentTarget);
            const pins = physicalPins(x, d.devices);
            const tip = (i: number) =>
              String(form.get(String(i + 1))).trim() || position(x, pins[i]);
            change(setTips(x, [tip(0), tip(1)], String(form.get("board"))));
          }}
        >
          <select name="board" aria-label="BB830" defaultValue={x.mount}>
            {options}
          </select>
          <datalist id="holes">
            {catalog.bb830.pins.map((p) => (
              <option key={p.id} value={p.id} />
            ))}
          </datalist>
          <div className="line">
            {[1, 2].map((n) => (
              <label key={n}>
                {x.id}:{n}{" "}
                <input
                  list="holes"
                  placeholder={ui("Loose end")}
                  name={String(n)}
                  size={9}
                  defaultValue={
                    typeof tips[n - 1] === "string"
                      ? (tips[n - 1] as string)
                      : ""
                  }
                />
              </label>
            ))}
          </div>
          <button>{ui("Set lead holes")}</button>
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
        </form>
      )}
    </>
  );
}
