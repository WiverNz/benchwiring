import { ui } from "./i18n.ts";
import {
  connectors,
  evidenceLevels,
  type Device,
  type Diagram,
  type Evidence,
} from "./model.ts";
import { catalog } from "./catalog.ts";
import { footprint } from "./layout.ts";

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
          {ui(state || open ? "unverified" : "Planned circuit")}
        </option>
        {evidenceLevels
          .filter(
            (v) =>
              !(open && v === "verified") &&
              !(v === "unverified" && (state || open)),
          )
          .map((v) => (
            <option key={v} value={v}>
              {ui(v)}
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
}: {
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
  if (x.type === "sh1106")
    return (
      <label className="physical">
        {ui("Visual placement only")}
        <select
          value={x.carrier || ""}
          onChange={(e) => change({ carrier: e.target.value || undefined })}
        >
          <option value="">{ui("Independent")}</option>
          {options}
        </select>
        <small>{ui(catalog.sh1106.note!)}</small>
      </label>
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
  return (
    <>
      {x.mount && (
        <EvidenceField
          state={d.kind === "current-state"}
          value={x.evidence}
          change={(evidence) => change({ evidence })}
        />
      )}
      {x.type === "resistor" && !!boards.length && (
        <form
          className="physical"
          key={[x.id, x.mount, x.leadHoles].join()}
          onSubmit={(e) => {
            e.preventDefault();
            const form = new FormData(e.currentTarget);
            change({
              mount: String(form.get("board")),
              leadHoles: [String(form.get("1")), String(form.get("2"))],
              evidence: "inferred",
            });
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
                  required
                  name={String(n)}
                  size={5}
                  defaultValue={x.leadHoles?.[n - 1]}
                />
              </label>
            ))}
          </div>
          <button>{ui("Set lead holes")}</button>
          {x.leadHoles && (
            <button
              type="button"
              onClick={() =>
                change({
                  mount: undefined,
                  leadHoles: undefined,
                  evidence: undefined,
                })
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
