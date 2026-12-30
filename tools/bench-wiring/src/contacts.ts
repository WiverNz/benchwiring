import { partOf } from "./components/hardware/registry.ts";
import type { Model, Pin } from "./catalog.ts";
import type { Device } from "./model.ts";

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
  return part.variant?.(d) ?? part.model;
}
export const endpoint = (d: Device, p: Pin) => d.id + ":" + p.id;
