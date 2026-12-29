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
  ["ORDER-01", "sen0641", "1"],
  ["ORDER-02", "sht45", "1"],
  ["ORDER-03", "veml7700", "1"],
  ["ORDER-04", "ina260", "2"],
  ["ORDER-05", "dfr0457", "2"],
  ["ORDER-06", "sen0454", "1"],
  ["ORDER-07", "sen0368", "2"],
  ["PROTO-03", null, "1", "STECKBOARD 3K5V", "Three terminal sections and five distribution sections. Rail breaks unverified."],
  ["CASE-03", null, "1 roll", "TESA 55224 WS", "Self-adhesive hook-and-loop mounting tape."],
  ["POWER-07", "dcJackScrew", "1", "Delock 65421"],
  ["TEST-05", null, "1", "BENNING SDT 1 020053 (STD 1)", "Socket and RCD tester, outside low-voltage diagrams."],
  ["TOOL-01", null, "1", "WERA 05030104001", "Slotted screwdriver, no electrical interface."],
  ["CASE-04", null, "1 pack of 10", "Delock 19519", "Reusable cable ties."],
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
  // Second Rhizo Edge order of 2026-12-24. Not delivered and not inspected yet.
  ["ORDER-24", null, "1 ordered", "Weller WE1010", "Soldering station, no electrical interface."],
  ["ORDER-25", null, "1 set ordered", "Weller ET T0054104699", "Soldering tips, no electrical interface."],
  ["ORDER-26", null, "1 ordered", "Joy-IT DEBO USB-PD 4", "USB-PD trigger. No maker document names this model, so no contacts are drawn. Identify it on delivery."],
  ["ORDER-27", null, "1 ordered", "Joy-IT DEBO USB-PD 3", "USB-PD trigger with USB-C input. No maker document names this model, so no contacts are drawn. Identify it on delivery."],
  ["ORDER-28", "breadPower", "2 ordered", "Ordered as Joy-IT DEBO BREAD POWER"],
  ["ORDER-29", null, "1 ordered", "Joy-IT DEBO DCDC DOWN 6", "Step-down converter. No maker document names this model, so no contacts are drawn. Identify it on delivery."],
  ["ORDER-30", "sbcBuck04", "1 ordered", "Ordered as Joy-IT SBC-BUCK4"],
  ["ORDER-31", "dcPanelJack25", "2 ordered"],
  ["ORDER-32", "terminal350", "4 ordered", "DG381 3,5-2, check the current rating"],
  ["ORDER-33", "leverSplice2", "15 ordered"],
  ["ORDER-34", "leverSplice5", "2 ordered"],
  ["ORDER-35", null, "10 m ordered", "Stranded wire 4 × 0.50 mm², black, green, red, blue", "Wire, not a device. Choose it as the conductor of a wire."],
  ["ORDER-36", "usbCToC", "1 ordered", "Delock 83043, 5 A, 0.5 m"],
  ["ORDER-37", "bladeFuseHolder", "2 ordered"],
  ["ORDER-38", null, "5 ordered", "FK1 mini blade fuse 3 A", "Fuse for the H7120 holder. Enter its rating on the holder."],
  ["ORDER-39", null, "1 set ordered", "Delock 86278", "Heat-shrink assortment, no electrical interface."],
  ["ORDER-40", null, "1 ordered", "ZD-153", "Fume extractor, no electrical interface."],
  ["ORDER-41", "dcJackCable25", "2 ordered"],
  ["ORDER-42", "husb238Switch", "2 ordered", "Exact variant to confirm"],
  ["ORDER-43", "husb238", "1 ordered"],
  ["ORDER-44", "usbCBreakout", "2 ordered"],
  ["ORDER-45", "leverSplice", "10 ordered"],
  ["ORDER-46", "terminal350", "4 ordered", "Phoenix Contact 5442248, check the current rating"],
  ["ORDER-47", null, "4 ordered", "Adafruit 4210", "STEMMA QT cable with a JST SH plug at each end. Wires have no JST SH end yet, so it is not drawn."],
  ["ORDER-48", null, "5 ordered", "Littelfuse 0297003.WXT", "Standard ATO blade fuse, 3 A. It does not fit the H7120 holder, and the catalog has no ATO holder."],
  ["ORDER-49", "tps63070", "1 ordered", "Second unit beside POWER-02"],
  ["ORDER-50", null, "1 ordered", "Chip Quik CQ4LF", "Flux pen, no electrical interface."],
  ["ORDER-51", null, "1 ordered", "Chip Quik SMDSWLF.020", "Lead-free solder wire 0.5 mm, no electrical interface."],
  ["ORDER-52", null, "1 ordered", "Adafruit 3718", "PCB holder, no electrical interface."],
  ["ORDER-53", null, "1 ordered", "DigiKey DKS-SLDCLN", "Tip cleaner, no electrical interface."],
  ["ORDER-54", null, "1 ordered", "Adafruit 3536", "Silicone work mat, no electrical interface."],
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
