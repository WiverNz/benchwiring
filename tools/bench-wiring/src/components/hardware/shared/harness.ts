import { pin, type Model, type Pin } from "./contract.ts";

// A cable put together from parts: end A, end B and the conductors between
// them. End A is the device itself. A keyed plug there goes into a module
// socket of its kind. Each conductor starts at `B.n` and continues as an
// ordinary wire to end B, which sets what its far end is: a female or male
// Dupont contact, one housing for all of them, or a stripped end.

export const endKinds = ["ph2", "jst-sh", "jst-xh", "dupont-f", "dupont-m", "bare"] as const;
export type EndKind = (typeof endKinds)[number];
export type Harness = {
  a: EndKind;
  b: EndKind;
  // Insulation colors from position 1 on. Their number is the number of conductors.
  colors: string[];
  // The Dupont ends at B sit side by side in one housing.
  housing?: boolean;
  // Distance of the plug contacts in drawing units, set when the plug is seated.
  pitch?: number;
};
type End = {
  // Short technical name, the same in every language.
  code: string;
  keyed?: boolean;
  wireEnd?: "pin" | "socket";
};
export const ends: Record<EndKind, End> = {
  ph2: { code: "PH2.0", keyed: true },
  "jst-sh": { code: "JST SH", keyed: true },
  "jst-xh": { code: "JST XH", keyed: true },
  "dupont-f": { code: "Dupont F", wireEnd: "socket" },
  "dupont-m": { code: "Dupont M", wireEnd: "pin" },
  bare: { code: "Bare" },
};
export const maxConductors = 12;
// The module socket a keyed plug fits. The names are those the sockets of the
// catalog already use, so one socket takes a fixed cable and a built one.
export function socketOf(h: Harness): string | undefined {
  const n = h.colors.length;
  if (!ends[h.a].keyed) return;
  if (h.a === "ph2" && n === 4) return "Gravity";
  if (h.a === "ph2" && n === 3) return "Gravity 3-pin";
  if (h.a === "jst-sh" && n === 3) return "JST SH 3-pin debug";
  return ends[h.a].code + " " + n + "-pin";
}
export const harnessText = (h: Harness) =>
  ends[h.a].code + " → " + ends[h.b].code + (h.housing ? " 1×" + h.colors.length : " ×" + h.colors.length);
export const validHarness = (h: unknown): h is Harness => {
  const x = h as Harness;
  return (
    !!x && typeof x === "object" && endKinds.includes(x.a) && endKinds.includes(x.b) && !ends[x.b].keyed &&
    Array.isArray(x.colors) && x.colors.length >= 1 && x.colors.length <= maxConductors &&
    x.colors.every((c) => typeof c === "string" && /^#[0-9a-fA-F]{6}$/.test(c)) &&
    (x.housing === undefined || (typeof x.housing === "boolean" && !!ends[x.b].wireEnd && x.colors.length > 1)) &&
    (x.pitch === undefined || (Number.isFinite(x.pitch) && x.pitch >= 8 && x.pitch <= 40 && !!ends[x.a].keyed)) &&
    Object.keys(x).every((k) => ["a", "b", "colors", "housing", "pitch"].includes(k))
  );
};
// Cables somebody owns, as a start. Colors follow the cable, never the function.
export const presets: { name: string; harness: Harness }[] = [
  { name: "DFRobot Gravity 4-pin, 4 female Dupont", harness: { a: "ph2", b: "dupont-f", colors: ["#1c9b5e", "#2450a4", "#161c27", "#d9302c"] } },
  { name: "DFRobot Gravity 3-pin, one 3-way housing", harness: { a: "ph2", b: "dupont-f", colors: ["#1c9b5e", "#d9302c", "#161c27"], housing: true } },
  { name: "JST SH 3-pin debug, 3 female Dupont", harness: { a: "jst-sh", b: "dupont-f", colors: ["#ee7d22", "#161c27", "#f2cf2c"] } },
  { name: "Dupont female to male, 1 conductor", harness: { a: "dupont-f", b: "dupont-m", colors: ["#8b5cf6"] } },
  { name: "Two stripped conductors, red and black", harness: { a: "bare", b: "bare", colors: ["#d9302c", "#161c27"] } },
];
export const defaultHarness: Harness = presets[0].harness;

const made = new WeakMap<Model, Map<string, Model>>();
// Contacts in one row: `A.n` at end A, `B.n` where each conductor leaves.
export function harnessPins(h: Harness): Pin[] {
  const pitch = h.pitch ?? 16;
  const n = h.colors.length;
  const end = ends[h.a];
  const pins: Pin[] = [];
  for (let i = 0; i < n; i++) {
    const y = 8 + i * pitch;
    pins.push(pin("A." + (i + 1), 8, y, "End A · position " + (i + 1), "A." + (i + 1), {
      group: "way" + (i + 1),
      contact: h.a === "bare" ? "lead" : "port",
      ...(end.wireEnd && { wireEnd: end.wireEnd }),
    }));
    pins.push(pin("B." + (i + 1), 64, y, "Conductor " + (i + 1), "B." + (i + 1), {
      group: "way" + (i + 1),
      contact: h.b === "bare" ? "lead" : "port",
      ...(ends[h.b].wireEnd && { wireEnd: ends[h.b].wireEnd }),
    }));
  }
  return pins;
}
// The model of one build, once per base model and build.
export function harnessModel(base: Model, h: Harness = defaultHarness): Model {
  const key = JSON.stringify(h);
  const known = made.get(base) ?? new Map<string, Model>();
  made.set(base, known);
  if (known.has(key)) return known.get(key)!;
  const height = 16 + (h.colors.length - 1) * (h.pitch ?? 16);
  const model: Model = {
    ...base,
    w: 72,
    h: height,
    pins: harnessPins(h),
    ...(base.size && { size: { ...base.size, at: [0, 0, 72, height] } }),
  };
  known.set(key, model);
  return model;
}
