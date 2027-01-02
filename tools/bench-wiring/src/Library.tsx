import { documents } from "./components/hardware/shared/documents.ts";
import { forms } from "./components/hardware/shared/forms.ts";
import { LiveInput } from "./LiveInput";
import { useState } from "react";
import { RotateCcw, X } from "lucide-react";
import { catalog, isBoard, isHoled, breadboards, boardDefaults } from "./catalog.ts";
import { partOf } from "./components/hardware/registry.ts";
import { equipment, inventory, descriptions } from "./equipment.ts";
import { ui, technical } from "./i18n";
import { Face } from "./Faces";
import { Instrument } from "./Instruments";
import { model, type Device } from "./model";
import { canResize, extent, minSizePercent, maxSizePercent } from "./layout.ts";

const orders = (type: string) => inventory.filter(([, t, quantity]) => t === type && quantity.includes("ordered"));

function References({ type }: { type: string }) {
  const part = partOf(type);
  if (!part) return null;
  const links = documents(part).filter(link => link.url !== part.model.url);
  return links.length ? <details>
    <summary>{ui("Documentation ↗")} · {links.length}</summary>
    {links.map(({ title, url }) => <div key={url}>
      <a href={url} target="_blank" rel="noreferrer">{title}</a>
    </div>)}
  </details> : null;
}

function Availability({ type }: { type: string }) {
  return orders(type).map(([id, , quantity, item]) => (
    <small key={id}>
      {ui("Ordered - not received")} · {quantity.replace(/ ordered$/, "")}{item && " · " + item}
    </small>
  ));
}

const sections: Record<string, string> = {
  controller: "Microcontrollers",
  prototyping: "Breadboards",
  solder: "Soldered prototyping boards",
  sensor: "Sensors",
  camera: "Cameras",
  display: "Displays",
  actuator: "Pumps and actuators",
  communication: "Communication modules",
  power: "Power supplies",
  lighting: "Lighting and mounting",
  production: "Custom PCB and production parts",
  measurement: "Oscilloscopes and multimeters",
  probe: "Measurement probes",
  resistor: "Resistors and passives",
  cable: "Cables and connectors",
  other: "Other equipment",
};
function category(type: string) {
  const { section, about } = partOf(type)!;
  const key = section ?? (about.category === "passive" ? "resistor" : about.category);
  return sections[key] ? key : "other";
}

// The product number of the board and, kept apart from it, the chip it carries.
export function boardAndChip(type: string) {
  const { manufacturer, model, ic } = equipment[type] ?? {};
  return ic && ui("Breakout board") + ": " + manufacturer + " " + model + " · " + ui("IC on the board") + ": " + ic;
}
export function Thumbnail({ type }: { type: string }) {
  const m = catalog[type],
    d = { type, id: type, x: 0, y: 0, ...boardDefaults(type) },
    e = extent(d),
    dot = Math.max(e.w / 40, 3);
  return (
    <svg
      className="thumb"
      fill="#eef5ff"
      viewBox={
        m.panel
          ? [0, 0, m.panel.w, m.panel.h].join(" ")
          : [e.x, e.y, e.w, e.h].join(" ")
      }
    >
      {m.panel ? (
        <Instrument d={d} s={{}} />
      ) : (
        <>
          <g
            transform={
              d.rotation ? `rotate(180 ${m.w / 2} ${m.h / 2})` : undefined
            }
          >
            <Face d={d} contacts={m.pins} />
            {m.pins.map((p) => (
              <circle
                key={p.id}
                cx={p.x}
                cy={p.y}
                r={isHoled(type) ? 4 : p.contact ? dot : 3}
                fill={p.contact ? "none" : "#152938"}
                stroke="#fdc867"
              />
            ))}
          </g>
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
      ...(partOf(type)?.mpn ?? []),
      ...orders(type).map(([, , , item]) => item),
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
                    {boardAndChip(type) || ui(e.manufacturer) + " · " + ui(e.model)}
                    <br />
                    <Availability type={type} />
                    <em>{ui(e.level)}</em> · {pins.length} {ui("contacts")}
                    <small title={isHoled(type) ? undefined : pins.join(" · ")}>
                      {isBoard(type) ? breadboards[type].holeSummary ?? "a1-j63 · T± / B±" : isHoled(type) ? pins[0] + " … " + pins.at(-1) : pins.join(" · ")}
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
  resize,
  mounts,
}: {
  device: Device;
  move: (props: Partial<Device>) => void;
  resize: (percent: number) => void;
  mounts: Map<string, string>;
}) {
  const pins = model(device).pins;
  const percent = device.sizePercent ?? 100;
  return (
    <>
      <div className="position">
        {(["x", "y"] as const).map((k) => (
          <label key={k}>
            {k.toUpperCase()}
            <LiveInput
              name={k}
              type="number"
              step="any"
              required
              value={device[k]}
              change={(value) => move({ [k]: Number(value) })}
            />
          </label>
        ))}
        <select
          name="rotation"
          aria-label={ui("Rotate")}
          value={device.rotation || 0}
          onChange={(e) => move({ rotation: Number(e.target.value) })}
        >
          {[0, 90, 180, 270].map((n) => (
            <option key={n} value={n}>
              {n}°
            </option>
          ))}
        </select>
      </div>
      {canResize(device.type) && (
        <div className="drawingSize">
          <label htmlFor="sizePercent">{ui("Size on diagram")}</label>
          <div className="line">
            <input
              type="range"
              aria-label={ui("Size on diagram")}
              min={minSizePercent}
              max={maxSizePercent}
              value={percent}
              onChange={e => resize(Number(e.target.value))}
            />
            <LiveInput
              id="sizePercent"
              name="sizePercent"
              type="number"
              required
              min={minSizePercent}
              max={maxSizePercent}
              value={percent}
              change={value => resize(Number(value))}
            />
            %
            <button
              title={ui("Restore original size")}
              aria-label={ui("Restore original size")}
              disabled={percent === 100}
              onClick={() => resize(100)}
            >
              <RotateCcw />
            </button>
          </div>
        </div>
      )}
      {boardAndChip(device.type) && <div data-ic={equipment[device.type].ic}><small>{boardAndChip(device.type)}</small></div>}
      {model(device).size && (
        <small data-size={model(device).size!.source} title={model(device).size!.ref}>
          {model(device).size!.mm.join(" × ")} mm ·{" "}
          {ui(
            {
              verified: "Size from the maker",
              estimated: "Estimated size",
              compact: "Not drawn to scale",
              pcb: "PCB part, enlarged to one common scale",
            }[model(device).size!.source],
          )}
        </small>
      )}
      <Availability type={device.type} />
      <References type={device.type} />
      {partOf(device.type)?.hint && <small>{ui(partOf(device.type)!.hint!)}</small>}
      <details>
        <summary>
          {ui("Pins and connectors")} · {pins.length}
        </summary>
        <div className="pinList">
          {pins.map((p) => (
            <div key={p.id}>
              <b>{p.id}</b> {p.label !== p.id ? p.label : ""} ·{" "}
              {technical(p.signal)} {p.form && "· " + ui(forms[p.form].name)} {mounts.get(device.id + ":" + p.id)}
            </div>
          ))}
        </div>
      </details>
    </>
  );
}
