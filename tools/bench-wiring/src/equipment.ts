import { registry } from "./components/hardware/registry.ts";

// Device-level support is independent of evidence for an individual wire.
export const levels = {
  physical:
    "Documented contact geometry or front-panel layout. Dimensions are illustrative.",
  functional: "Documented terminal functions with schematic positions.",
  partial:
    "Only the listed functions are represented. Verify variant, plug or markings.",
  mechanical: "No electrical contact. Drawn for space and cable routing only.",
  unsupported: "No native device type. Do not invent endpoints.",
};
// Maker, limits and captions are part of each hardware module.
export const equipment = Object.fromEntries(registry.map((p) => [p.type, p.about]));
export const descriptions: Record<string, string> = Object.fromEntries(registry.map((p) => [p.type, p.caption]));

// One row per consolidated inventory entry, with shared models for cable variants.
type Entry = [
  id: string,
  type: string | null,
  quantity: string,
  variant?: string,
  reason?: string,
];
export const inventory: Entry[] = [
  ["MCU-01", "esp", "2"],
  ["PROTO-01", "bb830", "1"],
  ["SENSOR-01", "sen0601", "3"],
  ["COMM-01", "dfr0845", "1"],
  ["COMM-02", "fit0737", "1"],
  ["MON-01", "ina260", "1"],
  ["POWER-01", "bq25185", "1"],
  ["POWER-02", "tps63070", "1"],
  ["ACT-01", "dfr0523", "1"],
  ["POWER-03", "dc595", "1"],
  ["POWER-04", "dc12", "1"],
  ["POWER-05", "solar", "1"],
  ["LEVEL-01", "float", "1"],
  ["ACT-02", "dfr0457", "1"],
  ["LEAK-01", "sen0454", "1"],
  [
    "CASE-01",
    "cableGland",
    "3",
    "Adam Tech CG-P-M16",
  ],
  [
    "CASE-02",
    null,
    "1",
    "Amphenol LTW VENT-PS1NBK-N8002",
    "Enclosure vent, no electrical interface.",
  ],
  ["UI-01", "sh1106", "3"],
  ["AUDIO-01", "xvf3800", "1"],
  ["TEST-04", "scope", "1"],
  ["TEST-01", "pico", "1"],
  ["TEST-02", "meter", "1"],
  ["TEST-03", "probe", "1 kit", "AUTOUTLET P6100 / minigrabber"],
  ["PROTO-02", "resistor", "1 kit of 500"],
  ["WIRE-01", "jumper", "20", "SparkFun 12794 M/F"],
  ["WIRE-02", "jumper", "20", "SparkFun 12795 M/M"],
  ["WIRE-03", "jumper", "20", "SparkFun 12796 F/F"],
  ["WIRE-04", "jumper", "160", "Dupont F/F set"],
  ["USB-01", "usb3", "2"],
  ["USB-02", "usb", "1", "CNC Tech 102-1092-BL-00100"],
  ["USB-03", "usb", "2", "CNC Tech 102-1492-BL-F0100"],
  ["USB-04", "usb", "1", "Delock 83901"],
  ["USB-05", "usbExtension", "1", "Delock 83881"],
  ["USB-06", "usbExtension", "1", "Delock 83883"],
  [
    "MAINS-01",
    null,
    "1",
    "Schurter 6004.0225",
    "IEC C13 mains cord outside low-voltage scope.",
  ],
  ["SOLDER-01", null, "1", "ELL STA 2,5", "Desoldering braid, rework only."],
  ["SOLDER-02", null, "1", "ELP METALL", "Desoldering pump, rework only."],
  // Order for the Rhizo Edge prototype. Delivery and revisions are not confirmed.
  ["ORDER-01", "sen0641", "1 ordered"],
  ["ORDER-02", "sht45", "1 ordered"],
  ["ORDER-03", "veml7700", "1 ordered"],
  ["ORDER-04", "ina260", "2 ordered"],
  ["ORDER-05", "dfr0457", "2 ordered"],
  ["ORDER-06", "sen0454", "1 ordered"],
  ["ORDER-07", "sen0368", "2 ordered"],
  ["ORDER-08", "prt12615", "2 ordered"],
  ["ORDER-09", "permaProtoFull", "2 ordered"],
  ["ORDER-10", "socketStrip", "4 packs ordered", "Adafruit 5583, two 20-pin strips per pack"],
  ["ORDER-11", "pinHeader", "10 ordered", "Sullins PRPC040SAAN-RC, 40 pins"],
  ["ORDER-12", "terminal254", "6 ordered", "Würth 691210910002, 2-way"],
  ["ORDER-13", "terminal254", "4 ordered", "Würth 691210910003, 3-way"],
  ["ORDER-14", "terminal254", "6 ordered", "Würth 691210910004, 4-way"],
  ["ORDER-15", null, "1 set ordered", "Adafruit 1311", "Wire set, not a device. Choose it as the conductor of a wire."],
  ["ORDER-16", "rp2350w", "2 ordered"],
  ["ORDER-17", "esp32c6firebeetle", "1 ordered"],
  ["ORDER-18", "esp32c6devkitlipo", "1 ordered"],
  ["ORDER-19", "esp32c6xiao", "1 ordered"],
  ["PLAN-01", "cop20fs", "2 ordered"],
  ["PLAN-02", "com20", "2 ordered", "Ordered as COM20R1"],
];
// Chosen for Rhizo Edge, but neither bought nor ordered. Everything without a
// row above and outside this list is in the catalog only.
export const planned = ["sen0575", "esp32s3xiao", "xiaoSenseCamera"];
export const ownerships = {
  owned: "At least one unit is in the inventory.",
  ordered: "Ordered for Rhizo Edge. Delivery is not confirmed.",
  planned: "Chosen for Rhizo Edge, not ordered.",
  "catalog-only": "Drawn and documented here. No order and no decision to buy it is recorded.",
};
export function ownershipOf(type: string): keyof typeof ownerships {
  const rows = inventory.filter(([, t]) => t === type);
  if (rows.some(([, , n]) => !/ordered|planned/.test(n))) return "owned";
  return rows.length ? "ordered" : planned.includes(type) ? "planned" : "catalog-only";
}
// What the Rhizo Edge repository records, read on 2026-12-22. A drawing here
// never proves either of them.
export const firmware = {
  source: "Rhizo Edge repository, docs/hardware/inventory.md and firmware/esp32-node",
  types: [
    "esp", "esp32c6firebeetle", "esp32c6xiao", "esp32c6devkitlipo", "rp2350w", "dfr0845", "sen0601", "sen0641", "sen0575", "sht45", "veml7700",
    "ina260", "dfr0523", "dfr0457", "cop20fs", "sen0454", "sen0368", "float", "sh1106",
  ],
};
export const provenHardware = {
  source: "Rhizo Edge repository, docs/issues/M10/013-m10-verification.md, 2026-12-20",
  types: ["esp", "dfr0845", "sen0601"],
};
export const coverage = {
  inventoryRows: inventory.length,
  representedRows: inventory.filter(([, type]) => type).length,
  unsupported: inventory
    .filter(([, type]) => !type)
    .map(([id, , , model, reason]) => ({ id, model, reason })),
};
