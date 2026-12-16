import { useState } from "react";
import { X } from "lucide-react";
import { catalog } from "./catalog";
import { equipment, descriptions } from "./equipment";
import { ui, technical } from "./i18n";
import { Face } from "./Faces";
import { Instrument } from "./Instruments";
import { model, type Device } from "./model";

const sections: Record<string, string> = {
  controller: "Microcontrollers",
  prototyping: "Breadboards",
  sensor: "Sensors",
  display: "Displays",
  actuator: "Pumps and actuators",
  communication: "Communication modules",
  power: "Power supplies",
  measurement: "Oscilloscopes and multimeters",
  probe: "Measurement probes",
  resistor: "Resistors and passives",
  cable: "Cables and connectors",
  other: "Other equipment",
};
function category(type: string) {
  if (type === "probe" || type === "resistor") return type;
  if (type === "post") return "cable";
  const key = equipment[type].category;
  return sections[key] ? key : "other";
}

export function Thumbnail({ type }: { type: string }) {
  const m = catalog[type],
    d = { type, id: type, x: 0, y: 0 };
  return (
    <svg
      className="thumb"
      fill="#eef5ff"
      viewBox={
        m.panel
          ? [0, 0, m.panel.w, m.panel.h].join(" ")
          : [0, 0, m.w, m.h].join(" ")
      }
    >
      {m.panel ? (
        <Instrument d={d} s={{}} />
      ) : (
        <>
          <Face d={d} contacts={m.pins} />
          {m.pins.map((p) => (
            <circle
              key={p.id}
              cx={p.x}
              cy={p.y}
              r={type === "bb830" ? 4 : 3}
              fill="#152938"
              stroke="#fdc867"
            />
          ))}
        </>
      )}
    </svg>
  );
}

export function Library({
  choose,
  close,
}: {
  choose: (type: string) => void;
  close: () => void;
}) {
  const [query, search] = useState("");
  const items = Object.keys(catalog).filter((type) => {
    const m = catalog[type],
      e = equipment[type],
      group = sections[category(type)];
    const terms = [
      descriptions[type],
      ui(descriptions[type] || ""),
      type,
      m.name,
      ui(m.name),
      group,
      ui(group),
      ...Object.values(e),
      m.note,
      ui(m.note || ""),
      ...m.pins.map((p) => p.id),
    ]
      .join(" ")
      .toLowerCase();
    return query
      .toLowerCase()
      .trim()
      .split(/\s+/)
      .every((word) => terms.includes(word));
  });
  return (
    <div className="library">
      <div className="find">
        <div className="line">
          <strong>
            {ui("Add component")} · {items.length}
          </strong>
          <button title={ui("Close")} onClick={close}>
            <X />
          </button>
        </div>
        <input
          type="search"
          autoFocus
          placeholder={ui("Search components")}
          value={query}
          onChange={(e) => search(e.target.value)}
        />
        <small>{ui("Drag onto the canvas or click to place")}</small>
      </div>
      {!items.length && <p>{ui("No matches")}</p>}
      {Object.entries(sections).map(([key, title]) => {
        const types = items.filter((type) => category(type) === key);
        return types.length ? (
          <div key={key}>
            <h4>{ui(title)}</h4>
            {types.map((type) => {
              const m = catalog[type],
                e = equipment[type];
              const pins = m.pins.map((p) => p.id);
              return (
                <button
                  key={type}
                  data-part={type}
                  draggable
                  onDragStart={(event) => {
                    event.dataTransfer.setData(
                      "application/x-bench-part",
                      type,
                    );
                    event.dataTransfer.effectAllowed = "copy";
                  }}
                  onClick={() => choose(type)}
                >
                  <Thumbnail type={type} />
                  <span>
                    <b>{ui(m.name)}</b>
                    <br />
                    {ui(e.manufacturer)} · {ui(e.model)}
                    <br />
                    <em>{ui(e.level)}</em> · {pins.length} {ui("contacts")}
                    <small
                      title={type === "bb830" ? undefined : pins.join(" · ")}
                    >
                      {type === "bb830" ? "a1–j63 · T± / B±" : pins.join(" · ")}
                    </small>
                  </span>
                  <span className="summary">
                    {ui(descriptions[type] || title)}
                  </span>
                </button>
              );
            })}
          </div>
        ) : null;
      })}
    </div>
  );
}
export function PartProperties({
  device,
  move,
  mounts,
}: {
  device: Device;
  move: (props: Partial<Device>) => void;
  mounts: Map<string, string>;
}) {
  const pins = model(device).pins;
  return (
    <>
      <form
        className="position"
        key={[device.id, device.x, device.y, device.rotation].join()}
        onSubmit={(e) => {
          e.preventDefault();
          const form = new FormData(e.currentTarget);
          move({
            x: Number(form.get("x")),
            y: Number(form.get("y")),
            rotation: Number(form.get("rotation")),
          });
        }}
      >
        {(["x", "y"] as const).map((k) => (
          <label key={k}>
            {k.toUpperCase()}
            <input
              name={k}
              type="number"
              step="any"
              required
              defaultValue={device[k]}
            />
          </label>
        ))}
        <select
          name="rotation"
          aria-label={ui("Rotate")}
          defaultValue={device.rotation || 0}
        >
          {[0, 90, 180, 270].map((n) => (
            <option key={n} value={n}>
              {n}°
            </option>
          ))}
        </select>
        <button>{ui("Apply")}</button>
      </form>
      <details>
        <summary>
          {ui("Pins and connectors")} · {pins.length}
        </summary>
        <div className="pinList">
          {pins.map((p) => (
            <div key={p.id}>
              <b>{p.id}</b> {p.label !== p.id ? p.label : ""} ·{" "}
              {technical(p.signal)} {mounts.get(device.id + ":" + p.id)}
            </div>
          ))}
        </div>
      </details>
    </>
  );
}
