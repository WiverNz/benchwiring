import { pin, ret, type Part, type Pin } from "./contract.ts";

// Adafruit sensor boards of 25.4 x 17.78 mm with a 5-pin header and two STEMMA
// QT connectors. Positions from the Eagle files of #5665 and #4162, which share
// the outline, holes, header and connectors. Origin upper left, 6.3 units per mm.
// The connector contacts are 1.0 mm apart in reality and drawn 2.54 mm apart, so
// that each can be selected.
const nets: Record<string, [signal: string, attrs: Partial<Pin>]> = {
  VIN: ["3-5 V supply input", { range: [3, 5], domain: "logic", group: "VIN" }],
  "3Vo": ["3.3 V regulator output", { volts: 3.3, group: "3Vo", domain: "logic" }],
  GND: ["Return", { ...ret("logic"), group: "GND" }],
  SCL: ["I²C clock", { dir: "od", follows: "VIN", group: "SCL", domain: "logic" }],
  SDA: ["I²C data", { dir: "od", follows: "VIN", group: "SDA", domain: "logic" }],
};
export const stemmaBox: [number, number] = [160, 112];
export const stemmaPins: Pin[] = [
  ...["VIN", "3Vo", "GND", "SCL", "SDA"].map((id, i) =>
    pin(id, 48 + 16 * i, 96, nets[id][0], id, { contact: "pad", form: "hole", ...nets[id][1] })),
  // The left connector is turned by 180 degrees against the right one.
  ...[["QT1", 10, ["GND", "VIN", "SDA", "SCL"]] as const, ["QT2", 150, ["SCL", "SDA", "VIN", "GND"]] as const].flatMap(([side, x, order]) =>
    order.map((id, i) => pin(side + "." + id, x, 32 + 16 * i, nets[id][0], id, { contact: "port", form: "JST-SH", ...nets[id][1] }))),
];
// The strip of male pins is in the bag and not soldered.
export function looseHeader(part: Part): Part {
  const fitted = { ...part.model, pins: part.model.pins.map((p) => (p.form === "hole" ? { ...p, form: "header" as const } : p)) };
  return { ...part, looseHeaders: true, variant: (d) => (d.headers ? fitted : undefined) };
}
