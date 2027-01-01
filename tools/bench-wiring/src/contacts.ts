import { partOf } from "./components/hardware/registry.ts";
import type { Model, Pin } from "./catalog.ts";
import type { Device } from "./model.ts";
import { cutModel } from "./cord.ts";

// Devices are replaced, never changed, so a piece is computed once per object.
const pieces = new WeakMap<Device, { whole: Model; model: Model }>();
export function model(d: Device): Model {
  if (d.type === "unknown")
    return {
      name: d.part || "Unknown",
      w: 248,
      h: 70 + 26 * d.ports!.length,
      note: "Unmapped Wokwi terminals. Verify before wiring.",
      pins: d.ports!.map((id, i) => ({
        id,
        label: id,
        signal: "Unverified",
        x: 12,
        y: 56 + i * 26,
      })),
    };
  const part = partOf(d.type)!;
  const whole = part.variant?.(d) ?? part.model;
  // A cut cord leaves a piece with its own contacts.
  if (!part.cord || !(d.span || d.conductors)) return whole;
  const known = pieces.get(d);
  if (known?.whole === whole) return known.model;
  const m = cutModel(whole, part.cord, d);
  pieces.set(d, { whole, model: m });
  return m;
}
export const endpoint = (d: Device, p: Pin) => d.id + ":" + p.id;
