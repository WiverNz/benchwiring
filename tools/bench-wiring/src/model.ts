import { gpioOf } from "./components/hardware/shared/contract.ts";
import { connectionPairs } from "./connections.ts";
export { ribbonLines } from "./connections.ts";
import { model, endpoint } from "./contacts.ts";
export { model, endpoint };
import { pieces, validCuts, validDrills, type Cut } from "./copper.ts";
import { checkSolder, held, inHole, isSolderBoard, sizeLimit, soldered, type Joint } from "./solder.ts";
import { actionStep, targetExists } from "./guide.ts";
import { forStep, stepLayout, checkLayout, type Layout } from "./stepLayout.ts";
import { type LocalText, isText, resolveText } from "./language.ts";
import { checkOutput, type Output } from "./outputs.ts";
import { rules, type Exclusion, type Finding } from "./ruleset.ts";
import {
  control,
  modeForDial,
  validSetting,
  type Action,
  type Settings,
} from "./controls.ts";
import { canResize, minSizePercent, maxSizePercent, carries, isPlug, contacts, footprint, hosts, espObstructions, clearanceReason } from "./layout.ts";
import {
  catalog,
  cableTails,
  rated,
  splices,
  type Pin,
  isBoard,
  isHoled,
  contactGroup,
} from "./catalog.ts";
import { partOf } from "./components/hardware/registry.ts";
import { cordOverlaps, cordProblem, hasBody } from "./cord.ts";
import { housingEnds } from "./housing.ts";
import { forms } from "./components/hardware/shared/forms.ts";
import { fits, type Polarity, type Variant } from "./components/hardware/shared/contract.ts";
import { validHarness, type Harness } from "./components/hardware/shared/harness.ts";
import { validGauge, type Gauge } from "./conductor.ts";
export const modes = [
  "off",
  "resistance",
  "continuity",
  "voltage",
  "current",
  "frequency",
] as const;
export type Mode = (typeof modes)[number];
export const polarities: Polarity[] = ["center-positive", "center-negative"];
export const evidenceLevels = [
  "planned",
  "unverified",
  "inferred",
  "observed",
  "verified",
] as const;
export const connectors = [
  "unknown",
  "socket",
  "pin",
  "bare",
  "tip",
  "clip",
] as const;
export type Evidence = (typeof evidenceLevels)[number];
export type Device = {
  evidence?: Evidence;
  carrier?: string;
  usbPower?: "on" | "off" | "unknown";
  clipPosition?: number[];
  cableEnd?: number[];
  connector?: (typeof connectors)[number];
  leadHoles?: [string | number[], string | number[]];
  leadVia?: [number[][], number[][]];
  name?: string;
  label?: LocalText;
  description?: LocalText;
  settings?: Settings;
  id: string;
  type: string;
  x: number;
  y: number;
  rotation?: number;
  sizePercent?: number;
  mount?: string;
  splitRails?: boolean;
  reversedMarkings?: boolean;
  ratio?: 1 | 10;
  ohms?: number;
  // Chosen variant of a part family, by the keys its `choices` declare, such
  // as a battery size or resistor tolerance. Absent keys stay unknown.
  variant?: Variant;
  // Capacitance in farads. Absent means nobody chose it yet.
  farads?: number;
  // Width and height of a PCB outline or perfboard in mm.
  outline?: [number, number];
  // Columns and rows of a perfboard. Without it the largest grid that fits.
  holes?: [number, number];
  // Solder joints of a soldered board.
  joints?: Joint[];
  // Copper strips a person cut, at a hole or between two neighbours.
  cuts?: Cut[];
  // Mounting holes added to a board: x and y from its upper left corner and the
  // diameter, in mm.
  drills?: [number, number, number][];
  // Number of contacts of a header or socket strip.
  ways?: number;
  // Bus settings somebody chose or read. Absent means the factory setting is
  // likely but nobody checked it.
  address?: number;
  baud?: number;
  // Measured polarity of a barrel connector whose maker does not state it.
  polarity?: Polarity;
  // The part sits in soldered female headers and can be taken out.
  socketed?: boolean;
  // Male headers are soldered to a board that comes without them.
  headers?: boolean;
  // What the person knows about a USB cable. Absent means nobody checked.
  usbData?: "data" | "charge";
  // Printed on the part. Absent means nobody read it yet.
  rating?: { volts?: number; amps?: number; bidirectional?: boolean };
  mode?: Mode;
  part?: string;
  ports?: string[];
  // Ends and conductors of a cable built from parts. See shared/harness.ts.
  harness?: Harness;
  // A piece of the cord of another device of the same type, cut from it. See src/cord.ts.
  piece?: string;
  // Part of the cord this device holds, from end A at 0 to end B at 1. Order
  // and drawing only, not a length. The whole cord when absent.
  span?: [number, number];
  // Conductors of the cord this device holds, when somebody split it. All when absent.
  conductors?: string[];
  // Cut ends that are stripped: "a" at the start of the span, "b" at its end.
  stripped?: ("a" | "b")[];
  // Planned length of this piece in mm. An instruction, not a measurement.
  length?: number;
};
export type Wire = {
  placementConfirmed?: boolean;
  fromConnector?: "pin" | "socket";
  toConnector?: "pin" | "socket";
  evidence?: Evidence;
  id: string;
  label?: LocalText;
  from: string;
  to: string;
  color: string;
  kind: "circuit" | "lead";
  // Between two holes of one soldered board. Insulated on top by default.
  side?: "top" | "bottom";
  link?: "insulated" | "bare" | "bridge";
  // Conductor in the insulation. No current rating follows from it.
  gauge?: Gauge;
  via?: number[][];
};
export type Step = {
  id?: string;
  completed?: boolean;
  // Who may set or remove the marks of this step and, unless they say otherwise, of its actions.
  completableBy?: "any" | "person" | "agent";
  layout?: Layout;
  preview?: Output;
  hint?: LocalText;
  actions?: Action[];
  command?: string;
  title: LocalText;
  power: "on" | "off";
  instruction: LocalText;
  expected: LocalText;
  stop: LocalText;
  leads: string[];
  meter?: string;
  mode?: Mode;
  min?: number;
  max?: number;
  unit?: string;
};
export const kinds = ["current-state", "walkthrough", "temporary"] as const;
export type Diagram = {
  kind?: (typeof kinds)[number] | "state" | "procedure";
  scope?: "whole" | "partial";
  analysisContext?: "design" | "physical";
  derivedFrom?: string;
  createdAt?: string;
  updatedAt?: string;
  version: 1 | 2;
  title: LocalText;
  verification: LocalText;
  description?: LocalText;
  warnings: LocalText[];
  devices: Device[];
  wires: Wire[];
  steps: Step[];
  power: "off" | "on" | "unknown";
  reviewRequired?: boolean;
  requiredNets?: string[][];
  // Findings somebody reviewed and accepted, see electrical.ts.
  exclusions?: Exclusion[];
  original?: unknown;
};
function check(value: unknown, message: string): asserts value {
  if (!value) throw Error(message);
}
// Only keys and values the part declares.
function validVariant(x: Device) {
  const choices = partOf(x.type)?.choices;
  return (
    !!choices &&
    !!x.variant &&
    typeof x.variant === "object" &&
    !Array.isArray(x.variant) &&
    Object.entries(x.variant).every(([k, v]) => { const c = choices.find((c) => c.key === k); return !!c && fits(c, v); })
  );
}
function validOutline(x: Device) {
  const limit = sizeLimit(x.type);
  return (
    !!limit &&
    Array.isArray(x.outline) &&
    x.outline.length === 2 &&
    x.outline.every((n) => Number.isFinite(n) && n >= limit.min && n <= limit.max)
  );
}
function validHoles(x: Device) {
  const size = partOf(x.type)?.solder?.size;
  const count = (n: unknown) => Number.isInteger(n) && (n as number) > 0;
  if (!size || !Array.isArray(x.holes) || x.holes.length !== 2 || !x.holes.every(count)) return false;
  const mm = x.outline ?? size.initial;
  return x.holes.every((n, i) => n <= Math.floor(mm[i] / 2.54 + 1e-9));
}
// A part without contacts in range would draw thousands of holes.
const tooMany = (x: Device) => {
  const size = partOf(x.type)?.solder?.size;
  return !!size && !!x.outline && !x.holes && Math.floor(x.outline[0] / 2.54) * Math.floor(x.outline[1] / 2.54) > size.holes;
};
function validJoints(x: Device) {
  if (!isSolderBoard(x.type) || !Array.isArray(x.joints)) return false;
  const holes = new Set(model(x).pins.map((p) => p.id));
  return (
    new Set(x.joints.map((j) => j?.hole)).size === x.joints.length &&
    x.joints.every((j) => holes.has(j?.hole) && (j.evidence === undefined || evidenceLevels.includes(j.evidence)))
  );
}
const validWays = (x: Device) => {
  const limit = partOf(x.type)?.ways;
  return !!limit && Number.isInteger(x.ways) && x.ways! >= (limit.min ?? 1) && x.ways! <= limit.max;
};
const validAddress = (x: Device) => {
  const { i2c, modbus } = partOf(x.type) ?? {};
  return Number.isInteger(x.address) && (!!i2c?.addresses.includes(x.address!) || (!!modbus && x.address! >= modbus.range[0] && x.address! <= modbus.range[1]));
};
const string = (v: unknown) => typeof v === "string" && v.length > 0;
const id = (v: string) => string(v) && /^[\w.-]+$/.test(v);
const power = (v: string) => v === "off" || v === "on";
// Carry the conservative default over when a snapshot becomes a procedure.
export function asProcedure(d: Diagram): Diagram {
  if (d.kind !== "current-state") return d;
  return {
    ...d,
    devices: d.devices.map((x) =>
      x.mount && !x.evidence ? { ...x, evidence: "unverified" } : x,
    ),
    wires: d.wires.map((w) =>
      w.evidence ? w : { ...w, evidence: "unverified" },
    ),
  };
}
// Existing procedures describe proposed circuit topology. A bench inventory
// without evidence cannot establish electrical continuity.
export function conducts(d: Diagram, connection: { evidence?: Evidence }) {
  return (
    connection.evidence === "verified" ||
    (d.analysisContext !== "physical" && d.kind !== "current-state" &&
      (!connection.evidence || connection.evidence === "planned"))
  );
}
// A meter lead is a handheld tip. It touches exposed metal (a header pin top,
// a jumper end, a clip) instead of being inserted, so it neither occupies a
// hole nor needs a free one.
export function handheld(d: Diagram, w: Wire) {
  return (
    w.kind === "lead" &&
    d.devices.some(
      (x) =>
        x.type === "meter" &&
        [w.from, w.to].some((k) => k.startsWith(x.id + ":")),
    )
  );
}
export function looseEnd(d: Diagram, w: Wire) {
  return d.devices.some(
    (x) => x.type === "loose" && [w.from, w.to].includes(x.id + ":test"),
  );
}
// Dupont end at each side of a wire. An end that is crimped to a cable wins over
// the file. Undefined means nobody said it, which is not the same as fitting.
export function plugEnds(devices: Device[], w: Pick<Wire, "from" | "to" | "kind" | "fromConnector" | "toConnector">) {
  const crimp = (key: string) => {
    if (w.kind !== "circuit") return;
    const x = devices.find((x) => key.startsWith(x.id + ":"));
    return x && model(x).pins.find((p) => endpoint(x, p) === key)?.wireEnd;
  };
  const [a, b] = [crimp(w.from), crimp(w.to)];
  return { from: b ?? w.fromConnector, to: a ?? w.toConnector };
}
export function rewire(w: Wire, side: string, key: string) {
  return {
    ...w,
    [side]: key,
    placementConfirmed: undefined,
    evidence: w.evidence ? ("inferred" as const) : ("unverified" as const),
  };
}
// Hole names differ between boards, so a lead is checked against its own.
const hasHole = (d: Diagram, x: Device, hole: string) => {
  const board = d.devices.find((b) => b.id === x.mount);
  return !!board && model(board).pins.some((p) => p.id === hole && !(isBoard(board.type) && p.contact));
};
const point = (p: unknown) =>
  Array.isArray(p) && p.length === 2 && p.every(Number.isFinite);
export function validate(d: Diagram) {
  check(
    (d?.version === 2 ? d.kind === "state" || d.kind === "procedure" :
      d?.version === 1 && (d.kind === undefined || kinds.some(k => k === d.kind))) &&
      (d.derivedFrom === undefined || string(d.derivedFrom)) &&
      [d.createdAt, d.updatedAt].every(
        (v) =>
          v === undefined || (string(v) && Number.isFinite(Date.parse(v))),
      ) &&
      isText(d.title) &&
      (d.description === undefined || isText(d.description)) &&
      isText(d.verification) &&
      (power(d.power) || d.power === "unknown") &&
      Array.isArray(d.warnings) &&
      d.warnings.every(isText),
    "Invalid version or metadata",
  );
  check(
    Array.isArray(d.devices) &&
      Array.isArray(d.wires) &&
      Array.isArray(d.steps),
    "Missing devices, wires or steps",
  );
  // Contacts may be gone by now. Such an exclusion has expired and stays readable.
  check(
    d.exclusions === undefined ||
      (Array.isArray(d.exclusions) &&
        d.exclusions.every(
          (x) =>
            Object.hasOwn(rules, x?.code) &&
            Array.isArray(x.contacts) &&
            x.contacts.length > 0 &&
            x.contacts.every(string) &&
            isText(x.reason),
        )),
    "Invalid exclusion",
  );
  check(
    (d.kind !== "current-state" && d.kind !== "state") || !d.steps.length,
    "Current state requires an empty steps array",
  );
  const ids = new Set(),
    pins = new Set(),
    leads = new Set(),
    wires = new Set();
  for (const x of d.devices) {
    check(
      id(x.id) &&
        (x.name === undefined || typeof x.name === "string") &&
        (x.label === undefined || isText(x.label)) &&
        (x.description === undefined || isText(x.description)) &&
        !ids.has(x.id) &&
        id(x.type) &&
        Number.isFinite(x.x) &&
        Number.isFinite(x.y),
      "Invalid or duplicate device " + x.id,
    );
    ids.add(x.id);
    if (x.type === "unknown")
      check(
        string(x.part) &&
          Array.isArray(x.ports) &&
          x.ports.every((t) => string(t) && !t.includes(":")) &&
          new Set(x.ports).size === x.ports.length,
        "Invalid placeholder",
      );
    else check(Object.hasOwn(catalog, x.type), "Unknown device " + x.type);
    check(
      (x.rotation === undefined || [0, 90, 180, 270].includes(x.rotation)) &&
        (x.sizePercent === undefined ||
          (canResize(x.type) && Number.isInteger(x.sizePercent) && x.sizePercent >= minSizePercent && x.sizePercent <= maxSizePercent)) &&
        (x.evidence === undefined ||
          (footprint(x).length && evidenceLevels.includes(x.evidence))) &&
        (x.usbPower === undefined ||
          (partOf(x.type)?.usbPower &&
            (x.usbPower === "unknown" || power(x.usbPower)))) &&
        (x.clipPosition === undefined ||
          (x.type === "probe" && point(x.clipPosition))) &&
        (x.cableEnd === undefined ||
          (Object.hasOwn(cableTails, x.type) && point(x.cableEnd))) &&
        (x.carrier === undefined ||
          (!x.mount && d.devices.some((b) => b.id === x.carrier && carries(x, b)))) &&
        (x.connector === undefined ||
          (x.type === "loose" && connectors.includes(x.connector))) &&
        (x.leadHoles === undefined ||
          (x.type === "resistor" &&
            Array.isArray(x.leadHoles) &&
            x.leadHoles.length === 2 &&
            (typeof x.leadHoles[0] !== "string" ||
              x.leadHoles[0] !== x.leadHoles[1]) &&
            x.leadHoles.some((h) => typeof h === "string") === !!x.mount &&
            x.leadHoles.every(
              (h) => point(h) || (typeof h === "string" && hasHole(d, x, h)),
            ))) &&
        (x.leadVia === undefined ||
          (x.type === "resistor" &&
            Array.isArray(x.leadVia) &&
            x.leadVia.length === 2 &&
            x.leadVia.every(
              (route) => Array.isArray(route) && route.every(point),
            ))) &&
        (x.reversedMarkings === undefined ||
          (x.type === "bb830" && typeof x.reversedMarkings === "boolean")) &&
        (x.splitRails === undefined || typeof x.splitRails === "boolean") &&
        (x.mount === undefined ||
          (footprint(x).length &&
            d.devices.some((b) => hosts(x, b) && b.id === x.mount))) &&
        (x.ratio === undefined || [1, 10].includes(x.ratio)) &&
        (x.mode === undefined || modes.includes(x.mode)) &&
        (x.farads === undefined ||
          (!!partOf(x.type)?.capacitive && Number.isFinite(x.farads) && x.farads > 0)) &&
        (x.outline === undefined || (validOutline(x) && !tooMany(x))) &&
        (x.holes === undefined || (validHoles(x) && x.holes[0] * x.holes[1] <= partOf(x.type)!.solder!.size!.holes)) &&
        (x.ways === undefined || validWays(x)) &&
        (x.address === undefined || validAddress(x)) &&
        (x.baud === undefined || !!partOf(x.type)?.modbus?.rates.includes(x.baud)) &&
        (x.polarity === undefined || (!!partOf(x.type)?.polar && polarities.includes(x.polarity))) &&
        (x.drills === undefined || validDrills(x)) &&
        (x.joints === undefined || validJoints(x)) &&
        (x.cuts === undefined || (isSolderBoard(x.type) && validCuts(x) && x.cuts.every((c) => c.evidence === undefined || evidenceLevels.includes(c.evidence)))) &&
        (x.socketed === undefined || (typeof x.socketed === "boolean" && footprint(x).length > 1)) &&
        (x.headers === undefined || (typeof x.headers === "boolean" && !!partOf(x.type)?.looseHeaders)) &&
        (x.usbData === undefined || (!!partOf(x.type)?.usbPower && ["data", "charge"].includes(x.usbData))) &&
        (x.ohms === undefined || (Number.isFinite(x.ohms) && x.ohms >= 0)) &&
        (x.variant === undefined || validVariant(x)) &&
        (x.rating === undefined ||
          (rated.includes(x.type) &&
            !!x.rating &&
            [x.rating.volts, x.rating.amps].every((v) => v === undefined || (Number.isFinite(v) && v > 0)) &&
            (x.rating.bidirectional === undefined ||
              (!!partOf(x.type)?.protection?.bidirectional && typeof x.rating.bidirectional === "boolean")))),
      "Invalid device settings",
    );
    check(x.harness === undefined || (!!partOf(x.type)?.cableFor && validHarness(x.harness)), "Invalid cable ends or conductors on " + x.id);
    const cut = cordProblem(x, d.devices);
    check(!cut, cut!);
    if (x.settings !== undefined)
      check(
        model(x).panel &&
          x.settings &&
          typeof x.settings === "object" &&
          !Array.isArray(x.settings) &&
          Object.entries(x.settings).every(([key, v]) =>
            validSetting(x.type, key, v),
          ),
        "Invalid panel settings on " + x.id,
      );
    if (x.settings?.dial && x.mode)
      check(
        modeForDial(x.settings.dial) === x.mode ||
          (x.settings.dial === "hz" && x.mode === "off"),
        "Dial disagrees with meter mode",
      );
    if (x.type === "probe" && x.ratio && x.settings?.ratio)
      check(x.settings.ratio === x.ratio + "X", "Conflicting probe ratios");
    model(x).pins.forEach((p) => pins.add(endpoint(x, p)));
  }
  check(
    d.requiredNets === undefined ||
      (Array.isArray(d.requiredNets) &&
        d.requiredNets.every(
          (pair) =>
            Array.isArray(pair) &&
            pair.length === 2 &&
            pair.every((k) => pins.has(k)),
        )),
    "Invalid required net",
  );
  for (const w of d.wires) {
    check(
      id(w.id) &&
        (w.label === undefined || isText(w.label)) &&
        [w.fromConnector, w.toConnector].every(
          (v) => v === undefined || v === "pin" || v === "socket",
        ) &&
        (w.placementConfirmed === undefined ||
          typeof w.placementConfirmed === "boolean") &&
        (w.evidence === undefined || evidenceLevels.includes(w.evidence)) &&
        !(w.evidence === "verified" && looseEnd(d, w)) &&
        !wires.has(w.id) &&
        pins.has(w.from) &&
        pins.has(w.to) &&
        w.from !== w.to,
      "Invalid wire or endpoint " + w.id,
    );
    check(
      (w.kind === "lead" || w.kind === "circuit") &&
        string(w.color) &&
        /^#[\da-f]{6}$/i.test(w.color),
      "Invalid wire style",
    );
    check(
      (w.side === undefined && w.link === undefined) ||
        ([undefined, "top", "bottom"].includes(w.side) &&
          [undefined, "insulated", "bare", "bridge"].includes(w.link) &&
          w.kind === "circuit" &&
          w.from.split(":")[0] === w.to.split(":")[0] &&
          isSolderBoard(d.devices.find((x) => x.id === w.from.split(":")[0])?.type)),
      "Side and kind of a link need two holes of one soldered board",
    );
    check(w.gauge === undefined || validGauge(w.gauge), "Invalid conductor of a wire");
    check(
      w.via === undefined ||
        (Array.isArray(w.via) &&
          w.via.every(
            (pt) =>
              Array.isArray(pt) && pt.length === 2 && pt.every(Number.isFinite),
          )),
      "Invalid route",
    );
    wires.add(w.id);
    if (w.kind === "lead") leads.add(w.id);
  }
  for (const s of d.steps) {
    if (s.layout !== undefined) {
      checkLayout(d, s.layout);
      const { layout, ...plain } = s;
      if (layout.absent?.length) {
        // Check dormant geometry too. Selected leads resume when a device returns.
        validate({ ...stepLayout(d, s), steps: [plain] });
        const view = forStep(d, s);
        const leads = plain.leads.filter(id => view.wires.some(w => w.id === id));
        validate({ ...view, steps: [{ ...plain, leads }] });
        continue;
      }
      const resolved = forStep(d, s);
      validate({ ...resolved, steps: [plain] });
      continue;
    }
    if (s.actions !== undefined) {
      check(Array.isArray(s.actions), "Expected actions array");
      for (const a of s.actions) {
        const name = resolveText(s.title);
        check(a && isText(a.instruction) && (a.device === undefined) === (a.control === undefined), "Invalid instrument action in " + name);
        check(a.completed === undefined || typeof a.completed === "boolean", "Invalid action mark in " + name);
        check(a.completableBy === undefined || ["any", "person", "agent"].includes(a.completableBy), "Invalid completableBy in " + name);
        check(
          [a.title, a.expected, a.stop].every((t) => t === undefined || isText(t)) &&
            [a.min, a.max].every((n) => n === undefined || Number.isFinite(n)) &&
            (a.unit === undefined || string(a.unit)) &&
            (a.leads === undefined || (Array.isArray(a.leads) && a.leads.every((l) => leads.has(l)))) &&
            (a.targets === undefined || (Array.isArray(a.targets) && a.targets.every((t) => string(t) && targetExists(d, t)))) &&
            (a.preview === undefined || a.preview?.fromAction === undefined),
          "Invalid result, lead or target of an action in " + name,
        );
        check(
          (a.cut === undefined || (Array.isArray(a.cut) && a.cut.length > 0 && a.cut.every((id) => d.devices.some((x) => x.id === id && x.piece)))) &&
            (a.strip === undefined || (Array.isArray(a.strip) && a.strip.length > 0 && a.strip.every((id) => d.devices.some((x) => x.id === id && x.stripped?.length)))),
          "An action cuts off a piece and strips a stripped end in " + name,
        );
        if (a.preview) checkOutput(d, actionStep(s, s.actions.indexOf(a)));
        if (a.device === undefined || a.control === undefined) {
          check([a.value, a.wire, a.focus].every((v) => v === undefined), "Invalid instrument action in " + name);
          continue;
        }
        const x = d.devices.find((x) => x.id === a.device);
        check(
          x &&
            string(a.control) &&
            control(x.type, a.control) &&
            (a.value === undefined ||
              validSetting(x.type, a.control, a.value)) &&
            (a.focus === undefined || ["panel", "detail"].includes(a.focus)) &&
            (a.wire === undefined ||
              d.wires.some(
                (w) =>
                  w.id === a.wire &&
                  (w.kind === "circuit" || (a.leads ?? s.leads)?.includes(w.id)) &&
                  [w.from, w.to].some((k) => k.startsWith(x.id + ":")),
              )),
          "Invalid instrument action in " + resolveText(s.title),
        );
        if (
          x.type === "meter" &&
          (a.control.startsWith("dial.") || (a.control === "dial" && a.value))
        ) {
          const dial = a.control === "dial" ? a.value! : a.control.slice(5);
          check(
            s.meter === x.id &&
              (s.mode === modeForDial(dial) ||
                (dial === "hz" && s.mode === "off" && !s.preview)),
            "Match selector action to step meter and mode",
          );
        }
      }
    }
    check(
      (s.command === undefined || string(s.command)) &&
        [s.title, s.instruction, s.expected, s.stop].every(isText) &&
        (s.completed === undefined || typeof s.completed === "boolean") &&
        (s.completableBy === undefined || ["any", "person", "agent"].includes(s.completableBy)) &&
        (s.hint === undefined || isText(s.hint)) &&
        power(s.power) &&
        Array.isArray(s.leads) &&
        s.leads.every((l) => leads.has(l)),
      "Invalid step or lead reference",
    );
    check(
      (s.meter === undefined && s.mode === undefined) ||
        (d.devices.some((x) => x.type === "meter" && x.id === s.meter) &&
          modes.includes(s.mode!)),
      "Invalid meter or mode",
    );
    check(
      [s.min, s.max].every((n) => n === undefined || Number.isFinite(n)) &&
        (s.unit === undefined || string(s.unit)),
      "Invalid range",
    );
    checkOutput(d, s);
  }
  return d;
}
export function empty(title: LocalText): Diagram {
  return {
    version: 1,
    title,
    verification: { en: "Proposed", ru: "Предлагаемая схема" },
    power: "off",
    devices: [],
    steps: [],
    wires: [],
    warnings: [],
  };
}
export function importFile(raw: any) {
  if (raw?.devices || !Array.isArray(raw?.parts)) return validate(raw);
  const d = empty({ en: "Wokwi import", ru: "Импорт из Wokwi" });
  const virtual = new Map<string, Device>();
  d.original = raw;
  check(Array.isArray(raw.connections), "Missing Wokwi connections");
  for (const a of raw.parts) {
    const type =
      a.type === "board-esp32-c3-devkitm-1"
        ? "esp"
        : a.type === "wokwi-resistor"
          ? "resistor"
          : "unknown";
    const x: Device = {
      id: a.id,
      x: Number(a.left ?? 0),
      y: Number(a.top ?? 0),
      type,
    };
    if (type === "unknown") Object.assign(x, { part: a.type, ports: [] });
    if (type === "resistor" && a.attrs?.value != null)
      x.ohms = Number(a.attrs.value);
    d.devices.push(x);
  }
  function map(ref: string) {
    check(string(ref) && ref.includes(":"), "Invalid Wokwi endpoint");
    const [key, ...rest] = ref.split(":");
    const port = rest.join(".");
    let x = d.devices.find((x) => x.id === key) ?? virtual.get(key);
    if (!x && key.startsWith("$")) {
      x = {
        id: "virtual" + d.devices.length,
        type: "unknown",
        part: key,
        x: 0,
        y: -140,
        ports: [],
      };
      d.devices.push(x);
      virtual.set(key, x);
    }
    check(x && port, "Unknown Wokwi reference " + ref);
    if (x.type === "resistor" && ["1", "2"].includes(port)) return ref;
    if (x.type === "esp") {
      const label = /^\d+$/.test(port) ? "IO" + port : port;
      const pin = catalog.esp.pins.find(
        (p) =>
          p.label === label ||
          (/^\d+$/.test(port) && gpioOf(p) === "GPIO" + port),
      );
      if (pin) {
        if (["GND", "3V3", "5V"].includes(label))
          d.warnings.push({
            en:
              ref +
              " mapped to equivalent " +
              pin.id +
              " rail contact. Verify location.",
            ru:
              ref +
              " сопоставлен с равноценным контактом шины " +
              pin.id +
              ". Проверьте расположение.",
          });
        return endpoint(x, pin);
      }
    }
    if (x.type !== "unknown") {
      const original = x;
      x = d.devices.find((t) => t.part === "Unmapped " + key);
      if (!x) {
        x = {
          id: "unmapped" + d.devices.length,
          part: "Unmapped " + key,
          label: { en: "Unmapped " + key, ru: "Без привязки " + key },
          type: "unknown",
          x: original.x + 270,
          y: original.y,
          ports: [],
        };
        d.devices.push(x);
      }
    }
    if (!x.ports!.includes(port)) x.ports!.push(port);
    return x.id + ":" + port;
  }
  for (const [a, b, c] of raw.connections) {
    const colors: Record<string, string> = {
      red: "#e73746",
      black: "#17181a",
      green: "#22bf78",
      yellow: "#ffd139",
      blue: "#248bff",
      orange: "#ff8833",
      white: "#ffffff",
      purple: "#aa72ff",
    };
    d.wires.push({
      id: "w" + d.wires.length,
      from: map(a),
      to: map(b),
      kind: "circuit",
      color: /^#[0-9a-f]{6}$/i.test(c)
        ? c
        : Object.hasOwn(colors, c)
          ? colors[c]
          : "#98afc4",
    });
  }
  return validate(d);
}
// A procedure is finished only when every step carries its saved mark.
export const finished = (d: Pick<Diagram, "steps">) =>
  d.steps.length > 0 && d.steps.every((s) => s.completed);
export const visible = (d: Diagram, s?: Step) =>
  d.wires.filter((w) => w.kind === "circuit" || !s || s.leads.includes(w.id));
// Parts that only carry a connection or only look at one.
export const plumbing = (type?: string) =>
  isHoled(type) || splices.includes(type!) || !!partOf(type)?.plumbing;
export const instrument = (type?: string) => !!partOf(type)?.instrument;
// Places a message on the drawing. `whole` takes every part on the nets of the
// given contacts instead of these contacts alone.
export function locate(
  d: Diagram,
  { net, pins }: { net: (k: string) => string; pins: Map<string, Pin> },
  wires: Wire[],
  code: string,
  message: LocalText,
  keys: string[],
  whole: boolean,
): Finding {
  const rule = rules[code];
  const nets = new Set(keys.map(net));
  const type = new Map(d.devices.map((x) => [x.id, x.type]));
  const on = (k: string) => (whole ? nets.has(net(k)) : keys.includes(k));
  // Holes, splices and instruments show where a net runs, not what it joins.
  const minor = (k: string) => {
    const t = type.get(k.split(":")[0]);
    return plumbing(t) || instrument(t);
  };
  const contacts = new Set(keys.filter((k) => pins.has(k) && !(whole && isHoled(type.get(k.split(":")[0])))));
  if (whole) for (const k of pins.keys()) if (on(k) && !minor(k)) contacts.add(k);
  const near = wires.filter((w) => on(w.from) || on(w.to));
  const used = near.map((w) => w.id);
  const links: { evidence?: Evidence }[] = [...near];
  for (const x of d.devices)
    if (x.mount && model(x).pins.some((p) => on(endpoint(x, p)))) links.push(x);
  for (const b of d.devices) for (const j of b.joints || []) if (on(b.id + ":" + j.hole)) links.push(j);
  for (const b of d.devices) for (const c of b.cuts || []) if ((c.between ?? [c.hole!]).some((h) => on(b.id + ":" + h))) links.push(c);
  const proven = links.length > 0 && links.every((x) => x.evidence === "verified");
  return {
    code,
    severity: rule.severity,
    certainty: rule.limit ?? (proven ? "certain" : "drawn"),
    message,
    contacts: [...contacts],
    wires: used,
    ...(rule.source && { source: rule.source }),
  };
}
export function analyze(base: Diagram, s?: Step) {
  const d = s?.layout ? forStep(base, s) : base;
  const roots = new Map<string, string>(),
    pins = new Map<string, Pin>();
  function net(a: string): string {
    let b = roots.get(a);
    while (b && b !== a) {
      a = b;
      b = roots.get(a);
    }
    return a;
  }
  function join(a: string, b: string) {
    roots.set(net(a), net(b));
  }
  const pairs = new Map<Wire, [string, string][]>();
  function connect(w: Wire) {
    for (const [a, b] of pairs.get(w)!) join(a, b);
  }
  const warnings = new Set(d.warnings);
  // Contacts are resolved at the end, when every join is known.
  const raised: [code: string, text: LocalText, keys: string[], whole: boolean][] =
    d.warnings.map((w) => ["author-warning", w, [], false]);
  function warn(code: string, text: string, keys: string[] = [], whole = false) {
    warnings.add(text);
    if (!raised.some(([c, t, k]) => c === code && t === text && k.join() === keys.join()))
      raised.push([code, text, keys, whole]);
  }
  for (const x of d.devices) {
    const m = model(x);
    if (m.note) warn("part-note", x.id + " · " + m.note);
    const cut = pieces(x, (c) => conducts(d, c));
    for (const p of m.pins) {
      const key = endpoint(x, p);
      const group = cut.has(p.id) ? cut.get(p.id) : contactGroup(x, p);
      pins.set(
        key,
        partOf(x.type)?.usbPower && x.usbPower === "off"
          ? { ...p, source: false, volts: undefined }
          : group === p.group
            ? p
            : { ...p, group },
      );
      if (group) join(key, x.id + "#" + group);
    }
  }
  for (const x of d.devices) {
    const h = housingEnds(d.devices, visible(d, s), x);
    if (h && !h.ok) warn("housing-split", x.id + " · These sockets sit in one housing. Put them on neighbouring pins in one row.", h.keys);
  }
  for (const [a, b] of cordOverlaps(d.devices))
    warn("cord-overlap", a + " ↔ " + b + " · Both pieces hold the same part of the cable.", [a, b].flatMap((id) => model(d.devices.find((x) => x.id === id)!).pins.map((p) => id + ":" + p.id)));
  const mounts = new Map<string, string>();
  const occupied = new Set<string>();
  const blocked = espObstructions(d.devices, visible(d,s));
  function checkHole(key: string) {
    const b = d.devices.find(
      (x) => isHoled(x.type) && key.startsWith(x.id + ":"),
    );
    if (!b) return false;
    const reason = blocked.get(key);
    if (reason) warn("blocked-hole", key + " · " + clearanceReason[reason], [key]);
    return true;
  }
  for (const x of d.devices) {
    if (!x.mount) continue;
    const board = d.devices.find((b) => b.id === x.mount);
    const links = board && contacts(x, board);
    if (!links?.size) {
      warn(
        "mount-misaligned",
        x.id + " disconnected. Align all leads to holes.",
        model(x).pins.map((p) => endpoint(x, p)),
      );
      continue;
    }
    for (const [pin, hole] of links) {
      if (occupied.has(hole)) warn("hole-conflict", hole + " occupied twice.", [hole, pin]);
      if (x.type !== "esp") checkHole(hole);
      occupied.add(hole);
      mounts.set(pin, hole);
      // On a soldered board the joint decides, not the seat.
      if (isSolderBoard(board!.type) ? held(d.devices, hole, (j) => conducts(d, j)) : conducts(d, x)) join(pin, hole);
    }
  }
  if (d.devices.some((x) => isBoard(x.type)))
    for (const x of d.devices) {
      if (
        !x.mount &&
        !partOf(x.type)?.mount?.manual &&
        !isPlug(x) &&
        footprint(x).length &&
        d.requiredNets?.some((pair) =>
          pair.some((k) => k.startsWith(x.id + ":")),
        )
      )
        warn(
          "not-on-board",
          x.id + " disconnected from breadboard.",
          model(x).pins.map((p) => endpoint(x, p)),
        );
    }
  for (const x of d.devices) if (x.type === "scope") join(x.id + ":GND", "#PE");
  const wires = visible(d, s).filter((w) => {
    let compatible = true;
    const fitted = plugEnds(d.devices, w);
    for (const side of ["from", "to"] as const) {
      const k = w[side],
        plug = fitted[side];
      const type = d.devices.find((x) => x.id === k.split(":")[0])?.type;
      // A cut end conducts only once it is stripped.
      if (pins.get(k)?.cutEnd && !pins.get(k)!.cutEnd!.stripped) {
        warn("cut-end-insulated", k + " · This cut end is still insulated. Strip it before connecting it.", [k]);
        compatible = false;
        continue;
      }
      const form = pins.get(k)?.form && forms[pins.get(k)!.form!];
      if (plug && form && !(form.dupont && plug === "socket")) {
        warn("connector-gender", k + " · " + form.misfit, [w.from, w.to]);
        compatible = false;
        continue;
      }
      const smd = !!plug && pins.get(k)?.contact === "smd";
      const hole = !!plug && isSolderBoard(type);
      if (
        smd ||
        hole ||
        (isBoard(type) && plug === "socket") ||
        (partOf(type)?.maleHeader && plug === "pin")
      ) {
        warn(
          "connector-gender",
          k +
            " · " +
            (smd
              ? "A solder pad takes no Dupont end. Solder the part on a PCB."
              : hole
              ? "A soldered board takes a bare wire end. Use a header for a Dupont plug."
              : plug === "pin"
              ? "A bare OLED header needs a female socket."
              : "A breadboard hole needs a male pin."),
          [w.from, w.to],
        );
        compatible = false;
      }
    }
    // A barrel plug carries two conductors, so it only joins a matching jack.
    const ends = [pins.get(w.from)?.connector, pins.get(w.to)?.connector];
    const links = connectionPairs(w, pins.get(w.from), pins.get(w.to));
    pairs.set(w, links);
    if (ends.some(Boolean) && !links.length) {
      warn(
        "barrel-mismatch",
        w.from +
          " ↔ " +
          w.to +
          " · " +
          (ends.every(Boolean)
            ? "Barrel connectors do not match."
            : ends.some((c) => c?.center === "+")
              ? "A barrel plug needs a matching jack. Use + and - for single conductors."
              : "A barrel plug needs a matching jack. Use center and sleeve for single conductors."),
        [w.from, w.to],
      );
      compatible = false;
    }
    // A ribbon carries many conductors, so it only joins its own socket.
    const flat = [pins.get(w.from)?.ribbon, pins.get(w.to)?.ribbon];
    if (flat.some(Boolean) && !links.length) {
      warn(
        "ribbon-mismatch",
        w.from + " ↔ " + w.to + " · " +
          (flat.every(Boolean) ? "Ribbon and socket do not match." : "This connector takes only its own ribbon or board, not a single wire."),
        [w.from, w.to],
      );
      compatible = false;
    }
    return compatible && conducts(d, w) && !looseEnd(d, w) && soldered(d.devices, w, (j) => conducts(d, j));
  });
  const usbOn = d.devices.some((x) => partOf(x.type)?.usbPower && x.usbPower === "on");
  if (usbOn && (s?.power ?? d.power) === "off")
    warn(
      "usb-power-state",
      "USB marked ON while the diagram requires power OFF.",
      d.devices.filter((x) => partOf(x.type)?.usbPower && x.usbPower === "on").map((x) => endpoint(x, model(x).pins.find((p) => p.source)!)),
    );
  const usedHoles = new Set(occupied);
  // Physical occupancy also applies when continuity is unknown.
  for (const w of visible(d, s)) {
    if (handheld(d, w) || !inHole(w)) continue;
    for (const k of [w.from, w.to]) {
      if (mounts.has(k))
        warn("inserted-pin", k + " is inserted. Use an exposed breadboard contact.", [k]);
      if (usedHoles.has(k)) warn("hole-conflict", k + " occupied twice.", [k]);
      if (checkHole(k)) usedHoles.add(k);
    }
  }
  for (const w of wires) {
    if (w.kind === "circuit") connect(w);
  }
  for (const [a, b] of d.requiredNets || [])
    if (net(a) !== net(b)) warn("required-net-open", "Disconnected · " + a + " ↔ " + b, [a, b]);
  checkSolder(d, visible(d, s), net, warn, (c) => conducts(d, c));
  for (const w of wires) connect(w);
  // Check each clip against its own board contact before combining scope shells.
  for (const x of d.devices.filter((a) => a.type === "probe")) {
    const clip = x.id + ":clip";
    if (
      wires.some((w) => w.from === clip || w.to === clip) &&
      ![...pins].some(
        ([k, p]) =>
          net(k) === net(clip) &&
          p.volts === 0 &&
          (p.domain === "logic" || (p.id === "GND" && p.domain === "earth")),
      )
    )
      warn("clip-open", x.id + " clip has no logic or compensation GND path.", [clip]);
  }
  for (const x of d.devices.filter((a) => a.type === "probe")) {
    if (
      d.devices.some(
        (a) =>
          a.type === "scope" &&
          model(a).pins.some(
            (p) =>
              /^CH[1-4]$/.test(p.id) &&
              net(endpoint(a, p)) === net(x.id + ":BNC"),
          ),
      )
    )
      join(x.id + ":clip", "#PE");
  }
  // A PicoScope shares its BNC returns with its own PC reference.
  for (const scope of d.devices.filter((a) => a.type === "pico")) {
    for (const probe of d.devices.filter((a) => a.type === "probe")) {
      if (
        ["A", "B"].some(
          (ch) => net(scope.id + ":" + ch) === net(probe.id + ":BNC"),
        )
      )
        join(probe.id + ":clip", scope.id + ":GND");
    }
  }
  const groups = new Map<string, Pin[]>();
  const firstKey = new Map<string, string>();
  const members = new Map<string, string[]>();
  for (const [k, p] of pins) {
    const n = net(k);
    if (!groups.has(n)) {
      groups.set(n, []);
      firstKey.set(n, k);
      members.set(n, []);
    }
    groups.get(n)!.push(p);
    members.get(n)!.push(k);
  }
  // Whether these contacts reach a supply through the drawing: along nets and
  // through every part on them except boards, splices and instruments, which
  // only carry or look at a net. A USB cable marked off supplies nothing. With
  // power on and no outside supply drawn to anything in this step, the supply
  // is unknown, so everything counts as reached. A module rail is no such
  // supply: it is live only when its own input is.
  const off = (x?: Device) => !!x && !!partOf(x.type)?.usbPower && x.usbPower === "off";
  const feeds = (x: Device) => !!partOf(x.type)?.feed && hasBody(x);
  const supplies = (x: Device) => !off(x) && (feeds(x) || model(x).pins.some((q) => q.source));
  // Drawn in this step, whatever its evidence: the supply is known to exist.
  const wired = (x: Device) => visible(d, s).some((w) => [w.from, w.to].some((k) => k.startsWith(x.id + ":")));
  const reachesSupply = (start: string[]) => {
    if (!d.devices.some((x) => !off(x) && feeds(x) && wired(x))) return true;
    const seen = new Set<string>(), parts = new Set<string>(), todo = start.map(net);
    while (todo.length) {
      const n = todo.pop()!;
      if (seen.has(n)) continue;
      seen.add(n);
      for (const key of members.get(n) ?? []) {
        const id = key.split(":")[0];
        const x = d.devices.find((y) => y.id === id);
        if (!x || off(x)) continue;
        if (pins.get(key)?.source || feeds(x)) return true;
        if (parts.has(id) || plumbing(x.type) || instrument(x.type)) continue;
        parts.add(id);
        if (supplies(x)) return true;
        for (const q of model(x).pins) todo.push(net(id + ":" + q.id));
      }
    }
    return false;
  };
  const at = (k: string) => groups.get(net(k)) || [];
  for (const x of d.devices.filter((a) => a.type === "scope")) {
    if (net(x.id + ":COMP") === net("#PE"))
      warn("compensation-short", "Compensation output shorted to earth.", [x.id + ":COMP"], true);
  }
  for (const [n, ps] of groups) {
    const here = [firstKey.get(n)!];
    const v = ps.flatMap((p) => (p.volts === undefined ? [] : [p.volts]));
    const domains = ps.map((p) => p.domain);
    if (new Set(v).size > 1)
      warn(
        "rail-short",
        "Short between supply rails or ground (" +
          [...new Set(v)].join(" / ") +
          " V).",
        here,
        true,
      );
    if (ps.some(gpioOf) && v.some((n) => n > 3.3))
      warn(
        "gpio-overvoltage",
        "Overvoltage on a 3.3 V GPIO. Disconnect " + Math.max(...v) + " V.",
        here,
        true,
      );
    if (
      domains.includes("isolated") &&
      (domains.includes("logic") ||
        domains.includes("earth") ||
        domains.includes("pc"))
    )
      warn("isolation-bypass", "Connection bypasses RS485 isolation.", here, true);
    // A diode-fed module rail may share a net with one external supply.
    if (
      [true, false].some(
        (diode) => ps.filter((p) => p.source && !!p.diode === diode).length > 1,
      )
    )
      warn("multiple-sources", "Multiple power sources on one net.", here, true);
  }
  for (const x of d.devices) {
    const k = (p: string) => x.id + ":" + p;
    const used = (p: string) =>
      wires.some((w) => [w.from, w.to].includes(k(p)));
    const { usb = [], supplies = [] } = partOf(x.type)?.mcu ?? {};
    const fed = (pin: string) => at(k(pin)).some((p) => p.source);
    // Several USB ports count as one supply. Their board joins them through diodes.
    if (Number(usb.some(fed)) + supplies.filter(fed).length > 1)
      warn("esp-inputs", "Use only one controller power input.", [...usb, ...supplies].map(k), true);
    const voltsAt = (pin: string) =>
      at(k(pin)).flatMap((p) => (p.volts === undefined ? [] : [p.volts]));
    if (hasBody(x)) partOf(x.type)?.check?.({
      key: k,
      at,
      volts: voltsAt,
      used,
      thin: (pin) =>
        d.devices.some(
          (b) =>
            (isBoard(b.type) || partOf(b.type)?.signalOnly) &&
            model(b).pins.some((p) => net(endpoint(b, p)) === net(k(pin))),
        ),
      warn: (code, text, list, whole) => warn(code, text, list.map(k), whole),
    });
    const wide = usb.filter((pin) => at(k(pin)).some((p) => p.id === "MicroB3"));
    if (wide.length) warn("usb-plug", "Wide USB 3.0 Micro-B does not fit this board.", wide.map(k), true);
    // Each cable by its own wire, since a net may join several contacts.
    for (const w of visible(d, s))
      for (const [port, plug] of [[w.from, w.to], [w.to, w.from]]) {
        const [own, other] = [pins.get(port)?.usb, pins.get(plug)?.usb];
        if (port.startsWith(x.id + ":") && !wide.some((pin) => k(pin) === port) && own?.end === "port" && other?.end === "plug" && own.form !== other.form)
          warn("usb-plug", own.form === "USB-C" ? "This port takes a USB-C plug." : "This port takes a Micro-B plug.", [port, plug]);
      }
    if (x.type === "probe" && used("clip")) {
      const ps = at(k("clip"));
      if (
        !ps.some(
          (p) =>
            p.volts === 0 &&
            (p.domain === "logic" || (p.id === "GND" && p.domain === "earth")),
        ) ||
        ps.some(
          (p) =>
            (p.volts !== 0 && p.domain === "logic") ||
            p.volts ||
            p.domain === "isolated",
        )
      )
        warn(
          "clip-ground",
          "Check " +
            x.id +
            " ground clip. Use verified earth-compatible GND only.",
          [k("clip")],
          true,
        );
    }
    if (x.type === "meter") {
      const mode =
        s?.meter === x.id
          ? s.mode
          : (x.mode ??
            (x.settings?.dial ? modeForDial(x.settings.dial) : "off"));
      // A lead sits in its socket whatever its evidence, so the socket check
      // reads the drawn leads. Only the short below needs conducting links.
      const plugged = (p: string) => visible(d, s).some((w) => [w.from, w.to].includes(k(p)));
      const current = plugged("10A") || plugged("mA");
      if (
        (usbOn || (s?.power ?? d.power) !== "off") &&
        ["resistance", "continuity"].includes(mode || "")
      ) {
        // Power elsewhere matters only when the probed circuit reaches it.
        if (reachesSupply([k("COM"), k("VΩ")]))
          warn("meter-powered", "Disconnect power before Ω or continuity tests.", [k("COM"), k("VΩ")]);
        else
          warn("meter-power-elsewhere", "Power is on elsewhere. Make sure nothing under the probes connects to it before Ω or continuity tests.", [k("COM"), k("VΩ")]);
      }
      if (current || mode === "current") {
        if (
          !current ||
          mode !== "current" ||
          plugged("VΩ") ||
          !plugged("COM") ||
          (plugged("10A") && plugged("mA"))
        )
          warn("meter-sockets", "Incorrect current mode or meter sockets.", ["COM", "VΩ", "mA", "10A"].map(k));
        // A current input between two different voltages is a short. The same
        // voltage on both sides is the meter in series in one rail, such as a
        // 5 V supply feeding the 5 V input of a board only through the meter.
        for (const pin of ["10A", "mA"]) {
          const [here, com] = [voltsAt(pin), voltsAt("COM")];
          if (used(pin) && used("COM") && here.some((v) => com.some((c) => c !== v)))
            warn("meter-short", "Current input across rails can short the supply.", [k(pin), k("COM")], true);
        }
        warn(
          "meter-current",
          "Verify rated current input and series connection before power.",
          [k("10A"), k("mA")],
        );
      }
    }
  }
  const seen = visible(d, s);
  const findings = raised.map(([code, text, keys, whole]) =>
    locate(d, { net, pins }, seen, code, text, keys, whole),
  );
  return { net, pins, mounts, warnings: [...warnings], findings };
}
