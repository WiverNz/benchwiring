import { cores, validGauge, wirePresets } from "./conductor.ts";
import { partOf } from "./components/hardware/registry.ts";
import type { Polarity } from "./components/hardware/shared/contract.ts";
import { ui } from "./i18n.ts";
import { LiveInput } from "./LiveInput";
import type { Device, Wire } from "./model.ts";
import { hex } from "./values.ts";

// Settings of one unit that its maker leaves open: bus address, bus speed and
// barrel polarity. Empty means nobody checked, never the factory value.
export function BusFields({ x, change }: { x: Device; change: (props: Partial<Device>) => void }) {
  const { i2c, modbus, polar } = partOf(x.type) ?? {};
  const factory = (v: string | number) => ui("Not checked, factory {0}", String(v));
  return (
    <>
      {i2c && (
        <label>
          {ui("I²C address")}
          {i2c.addresses.length === 1 ? (
            <strong data-address>{hex(i2c.addresses[0])}</strong>
          ) : (
            <select name="address" value={x.address ?? ""} onChange={(e) => change({ address: e.target.value ? Number(e.target.value) : undefined })}>
              <option value="">{factory(hex(i2c.addresses[0]))}</option>
              {i2c.addresses.map((n) => <option key={n} value={n}>{hex(n)}</option>)}
            </select>
          )}
        </label>
      )}
      {modbus && (
        <div className="rating" data-modbus>
          <label>
            {ui("Modbus address")}
            <LiveInput
              type="number"
              name="address"
              min={modbus.range[0]}
              max={modbus.range[1]}
              step="1"
              placeholder={factory(modbus.address)}
              value={x.address ?? ""}
              change={(v) => change({ address: v === "" ? undefined : Number(v) })}
            />
          </label>
          <label>
            {ui("Baud rate")}
            <select name="baud" value={x.baud ?? ""} onChange={(e) => change({ baud: e.target.value ? Number(e.target.value) : undefined })}>
              <option value="">{factory(modbus.baud)}</option>
              {modbus.rates.map((n) => <option key={n} value={n}>{n}</option>)}
            </select>
          </label>
        </div>
      )}
      {polar && (
        <label>
          {ui("Barrel polarity")}
          <select name="polarity" value={x.polarity ?? ""} onChange={(e) => change({ polarity: (e.target.value || undefined) as Polarity | undefined })}>
            <option value="">{ui("Not measured")}</option>
            {(["center-positive", "center-negative"] as const).map((v) => <option key={v} value={v}>{ui(v)}</option>)}
          </select>
        </label>
      )}
    </>
  );
}

// What the wire is made of. The preset offers the colors of the set.
export function GaugeField({ wire, change }: { wire: Wire; change: (props: Partial<Wire>) => void }) {
  if (wire.link === "bridge") return null;
  const g = wire.gauge;
  const same = wirePresets.find((p) => p.gauge.awg === g?.awg && p.gauge.core === g?.core);
  return (
    <div className="rating" data-gauge>
      <label>
        {ui("Conductor")}
        <select name="core" value={g?.core ?? ""} onChange={(e) => change({ gauge: e.target.value ? { awg: g?.awg ?? 22, core: e.target.value as "solid" } : undefined })}>
          <option value="">{ui("Not recorded")}</option>
          {cores.map((c) => <option key={c} value={c}>{ui(c === "solid" ? "Solid core" : "Stranded")}</option>)}
        </select>
      </label>
      {g && (
        <label>
          AWG
          <LiveInput type="number" name="awg" min="8" max="40" step="1" required value={g.awg} allowed={(v) => validGauge({ ...g, awg: Number(v) })} change={(v) => change({ gauge: { ...g, awg: Number(v) } })} />
        </label>
      )}
      {same ? (
        <span className="wireColors" title={same.name}>
          {same.colors.map((c) => (
            <button key={c} type="button" aria-label={ui("Wire color") + " " + c} aria-pressed={wire.color === c} style={{ background: c }} onClick={() => change({ color: c })} />
          ))}
        </span>
      ) : (
        wirePresets.map((p) => (
          <button key={p.name} type="button" onClick={() => change({ gauge: p.gauge })}>{p.name}</button>
        ))
      )}
    </div>
  );
}
