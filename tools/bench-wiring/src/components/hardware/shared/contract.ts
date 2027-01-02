import type { ContactForm } from "./forms.ts";
import type { Harness } from "./harness.ts";
import type { Help } from "./help.ts";
import type { Panel } from "./panel.ts";
import type { BatterySpecs, Chemistry } from "./battery.ts";

// The contract between a hardware part and the rest of the application.
// Parts state facts and traits. Generic code asks for a trait, never for a type.

export type Pin = {
  id: string;
  label: string;
  x: number;
  y: number;
  signal: string;
  // Controller pin number, independent of the display text.
  gpio?: number;
  group?: string;
  volts?: number;
  domain?: string;
  source?: boolean;
  // The module already feeds this rail through its own series diode.
  diode?: boolean;
  // Who drives the contact. `io` depends on firmware, `od` only pulls low,
  // `supply` is a converter output whose voltage depends on a setting.
  dir?: "in" | "out" | "io" | "od" | "supply";
  // Documented limits of a supply input in volts.
  range?: [number, number];
  // Supply contact of the same part that sets the high level of this signal,
  // through an output stage or a pull-up on the board.
  follows?: string;
  // Line of an RS485 pair.
  bus?: "A" | "B";
  // How a conductor or cable physically attaches. Drawing metadata only.
  // `smd` is a solder pad. It takes no plug, no Dupont end and no breadboard.
  contact?: "screw" | "lead" | "pad" | "port" | "smd";
  // Connector crimped to the far end of the conductor that starts here. A
  // property of the cable, so it wins over what a wire says or leaves out.
  wireEnd?: "pin" | "socket";
  // Mechanical form. Decides which wire end fits, see shared/forms.ts. Without
  // it nothing is known and nothing is reported.
  form?: ContactForm;
  // USB connector. A plug fits only a port of the same form.
  usb?: { form: "Micro-B" | "USB-C" | "USB-A"; end: "plug" | "port" };
  // Two-pole DC connector. A plug in a jack of the same kind joins both poles.
  connector?: {
    kind: string;
    gender: "plug" | "jack";
    center: string;
    sleeve: string;
  };
  // Connector with many lines: a flat FPC cable or a board-to-board pair. A plug
  // in a socket of the same kind joins the lines of the same name.
  ribbon?: Ribbon;
  // Job of a signal line that cannot share its GPIO with another job, such as
  // "SPI MOSI" or "Camera D2". Lines of a bus have the same name on every part.
  line?: string;
  // Open end of a conductor where a person cut the cord of the part. Insulated
  // until `stripped`, and then it takes a wire only. Set by src/cord.ts.
  cutEnd?: { side: "a" | "b"; stripped: boolean; conductor: string };
};
// Older definitions encode the number in the signal prefix.
export const gpioOf = (p?: Pin) =>
  p?.gpio === undefined ? p?.signal.match(/^GPIO\d+/)?.[0] : "GPIO" + p.gpio;

export type Choice = {
  key: string;
  label: string;
  // Offered values, the first offered first. Absent for an entered number.
  values?: (string | number)[];
  // Shown instead of the value, in the same order.
  labels?: string[];
  // An entered number instead of a list: its limits and unit. The unit is
  // printed as it is and never translated.
  number?: { min: number; max: number; step?: number; unit: string };
  // Starts unknown in the variant step instead of at the first value, for a
  // fact that somebody must read on the unit.
  optional?: boolean;
  // What an absent value means, shown in the inspector.
  absent?: string;
  // The chosen label follows the value of the device, as in 10 kΩ ±5 %.
  inLabel?: boolean;
};
// Whether a value is allowed for a choice.
export const fits = (c: Choice, v: unknown) =>
  c.number
    ? typeof v === "number" && Number.isFinite(v) && v >= c.number.min && v <= c.number.max
    : !!c.values?.includes(v as string | number);
// The text of a chosen value, before translation.
export const choiceText = (c: Choice, v: string | number) =>
  c.number ? String(v) + " " + c.number.unit : (c.labels?.[c.values!.indexOf(v)] ?? String(v));
export type Variant = Record<string, string | number>;
export type Ribbon = {
  kind: string;
  gender: "plug" | "socket";
  // From contact 1. Each line leads to a contact group of the same part, or
  // nowhere when the maker leaves it open.
  lines: [line: string, group?: string][];
  // Voltages that a socket puts on its lines.
  volts?: Record<string, number>;
  // Pull-ups from SDA and SCL to a supply beside the socket, in ohms.
  pullups?: number;
};
// Breadboard pitch anchors every physical size: 16 units are 2.54 mm.
export const unitsPerMm = 16 / 2.54;
export type Size = {
  // Real width and height of the part itself, without its flexible cable.
  mm: [number, number];
  // verified: maker's drawing or specification. estimated: photo or typical part.
  // compact: deliberately shortened or enlarged, see the reason in ref.
  // pcb: part of a custom board, drawn at the shared PCB scale. See shared/pcb.ts.
  source: "verified" | "estimated" | "compact" | "pcb";
  ref: string;
  // Where that part is drawn, in local coordinates. May reach outside the box.
  at: [x: number, y: number, w: number, h: number];
};
// A documented value and where it was read. Undocumented values stay absent.
export type Fact<T> = { value: T; source: string };
export type Port = {
  name: string;
  // Contacts of this connector. Empty for a purely mechanical one.
  pins: string[];
  kind?: Fact<string>;
  gender?: Fact<"plug" | "jack" | "pin" | "socket">;
  contacts?: Fact<number>;
  pitchMm?: Fact<number>;
  polarity?: Fact<"center-positive" | "band-cathode">;
  maxVolts?: Fact<number>;
  maxAmps?: Fact<number>;
  wireMm2?: Fact<[number, number]>;
  stripMm?: Fact<number>;
  thread?: Fact<string>;
  threadMm?: Fact<number>;
  cableMm?: Fact<[number, number]>;
  holeMm?: Fact<number>;
};
// What the catalog, the canvas and the API see of a part.
export type Model = {
  name: string;
  w: number;
  h: number;
  pins: Pin[];
  size?: Size;
  ports?: Port[];
  // Transform from the face's own drawing grid to local coordinates.
  art?: { k: number; x: number; y: number };
  panel?: Panel;
  note?: string;
  url?: string;
  // Only a piece of the part: how to draw it from the whole face. Set by src/cord.ts.
  piece?: PieceDrawing;
};
// A piece of a cut cord is drawn as the face of the whole part, moved by
// `offset`, inside `keep`, plus a jacket and a fan of conductors per cut end.
export type PieceDrawing = {
  offset: [number, number];
  keep: [number, number, number, number][];
  jackets: [number, number][][];
  conductors: { from: [number, number]; to: [number, number]; color: string; stripped: boolean; pin?: string }[];
};
// A flexible cable of a part that a person can cut, split or shorten. End A is
// the part itself, end B the far end. Each conductor names the contact where it
// ends at either end, when it ends in one. Every other contact stays with end A
// unless `far` names it. Coordinates are local, as the contacts.
export type Cord = {
  conductors: { id: string; name: string; color: string; a?: string; b?: string }[];
  far?: string[];
  // What belongs to an end in the drawing and where the cable leaves it, in the
  // direction `dir`, away from that end. An end without a box has no body.
  a?: CordEnd;
  b?: CordEnd;
};
// A cable of a part: the colors of its conductors by the contact where each
// starts, the socket kind its plug fits, Gravity when absent, and the label of
// the button that plugs it in.
export type CableTrait = {
  conductors: Record<string, string>;
  kind?: string;
  action: string;
  // `housing` puts the far ends side by side in one female housing, at a local
  // point of the plug and one pitch apart, so they go onto a header together.
  housing?: { at: [number, number]; step: [number, number] };
  // Only where the loose far ends are laid out when the cable is placed.
  fan?: { at: [number, number]; step: [number, number] };
  // What the far ends are. A female Dupont socket when absent.
  far?: "socket" | "pin" | "bare";
  // End A is no plug. The device then is only the start of its conductors.
  free?: boolean;
};
export type PlugBody = { mm: [w: number, reach: number]; source: string };
export type CordEnd = { box: [x: number, y: number, w: number, h: number]; exit: [number, number]; dir: [number, number] };
export type About = {
  manufacturer: string;
  model: string;
  category: string;
  // See `levels` in equipment.ts.
  level: "physical" | "functional" | "partial" | "mechanical";
  supply: string;
  limitations: string;
  // Main chip of a breakout board, when the board is also known by it. Other
  // boards can carry the same chip, so it never replaces the product number.
  ic?: string;
};
// A text in English, Russian, German and Spanish.
export type FourLanguages = [en: string, ru: string, de: string, es: string];
// Explains the whole part to somebody who has never used one. Facts come from
// the maker. Values that differ between versions stay out.
export type Overview = {
  // What it is for, in one or two short sentences. Shown in the compact panel.
  summary: FourLanguages;
  works: FourLanguages;
  uses: FourLanguages;
  // Operating limits and what can go wrong.
  care: FourLanguages;
  // Document to read on, when the part has no link of its own.
  source?: string;
};
export type Mount = {
  // Contacts that go into a board or socket, all at once.
  pins: (p: Pin) => boolean;
  // Offered as a list of holes in the inspector.
  choose?: boolean;
  // Thin leads or upright pins leave the holes beside them free.
  upright?: boolean;
  // Leads too thick or too close for a solderless board.
  solderOnly?: boolean;
  // Never by dragging over a board. The user has to ask for it.
  manual?: boolean;
  // A board in one line with the part, and only holes in these rows.
  inline?: RegExp;
  // Snaps across the center gap into these rows from a larger distance.
  across?: { rows: RegExp; reach: number };
};
// What a production module needs around it. The check only looks at the drawing.
export type Need = {
  id: string;
  // required: the maker demands it or its typical circuit always shows it.
  // optional: useful, the module works without it.
  // design: depends on the product, so a person has to decide.
  level: "required" | "optional" | "design";
  title: FourLanguages;
  why: FourLanguages;
  source: string;
  // The development board already carries this.
  devkit?: boolean;
  // Absent when a drawing cannot answer it.
  check?: (c: NeedContext) => NeedResult;
};
// drawn: present in the drawing. value: present, but a value is missing or too
// low. open: not drawn. decide: a person has to answer.
export type NeedStatus = "drawn" | "value" | "open" | "decide";
export type NeedResult = NeedStatus | { status: NeedStatus; contacts: string[] };
export type Neighbor = { key: string; pin: Pin; part: Part; device: Values & { id: string } };
export type Values = { ohms?: number; farads?: number; rating?: { volts?: number; amps?: number } };
export type NeedContext = {
  // Contacts of other parts on the net of a pad, by its label.
  net: (label: string) => Neighbor[];
  // The same, also through one series resistor.
  reach: (label: string) => Neighbor[];
  // Resistors or capacitors between the nets of two pads.
  between: (a: string, b: string, kind: "resistive" | "capacitive") => (Values & { id: string })[];
  // Placement of the antenna on the board outline.
  antenna: () => NeedResult;
};
// One device in a rule, with helpers bound to the current drawing.
export type CheckContext = {
  key: (pin: string) => string;
  // Contacts on the same net, and the voltages known there.
  at: (key: string) => Pin[];
  volts: (pin: string) => number[];
  used: (pin: string) => boolean;
  // A part that carries only signals, or a board, reaches this contact.
  thin: (pin: string) => boolean;
  warn: (code: string, text: string, pins: string[], whole?: boolean) => void;
};
export type ReviewContext = {
  device: Values;
  volts: (pin: string) => number[];
  key: (pin: string) => string;
  // Contacts of other parts on the net of this one. `gpio` is set on a controller pin.
  others: (pin: string) => { key: string; pin: Pin; gpio?: string }[];
  report: (code: string, text: string, pins: string[]) => void;
};
// Facts of a solderless board. See shared/board.ts.
export type Board = {
  // Published L × W × H.
  dimensionsMm: number[];
  splitRails: boolean;
  columnStep: number;
  // Orientation of the usual a-j footprint within the unrotated case.
  stripRotation?: 270;
  holeSummary?: string;
  print: string;
  photo: string;
};
// Facts of a board that parts are soldered to. A hole joins nothing until a
// solder joint is recorded for it. See solder.ts.
export type SolderBoard = {
  // breadboard: rows a-j with copper strips. grid: every pad alone. strips: one
  // copper strip per row.
  layout: "breadboard" | "grid" | "strips";
  holeMm: number;
  // Pad or strip width.
  padMm: number;
  // Copper on one side only. Nothing can be soldered on the component side.
  copper?: "bottom";
  // What the maker printed. Other names are ours.
  print?: { letters?: boolean; numbers?: boolean; names?: boolean };
  // Mounting holes from the upper left corner, in local units.
  drills: [x: number, y: number, diameter: number][];
  // Entered size in mm, for boards that are sold in any size.
  size?: { initial: [number, number]; min: number; max: number; holes: number };
};
// What somebody measured or read on a barrel connector. Absent means unknown.
export type Polarity = "center-positive" | "center-negative";
export type Texts = Record<string, [ru: string, de: string, es: string]>;

// What a part can talk, beyond what its contacts already say.
export type Interface = { name: string; pins?: string[]; note?: string; source?: string };
// A suggested circuit around a part. `parts` holds devices by ID without a
// position, `links` pairs of contacts. The API turns it into a diagram.
export type Example = {
  title: { en: string; ru: string };
  parts: Record<string, { type: string } & Record<string, unknown>>;
  links: [from: string, to: string][];
  notes: { en: string; ru: string }[];
};

export type Part = {
  type: string;
  // Order numbers of the maker. Absent for generic parts.
  mpn?: string[];
  // Real products a generic part follows. Not a claim that the user owns one.
  similar?: { manufacturer: string; mpn: string; source: string }[];
  interfaces?: Interface[];
  // Ways to operate the part that the maker describes.
  modes?: { name: string; how: string; source: string }[];
  // What no document answers or where documents disagree.
  open?: string[];
  examples?: Example[];
  model: Model;
  about: About;
  // Short English line on the library card.
  caption: string;
  overview: Overview;
  // Start of the ID of a new device. The type by default.
  prefix?: string;
  // Library group, when it differs from the category.
  section?: string;
  // Extra line among the properties.
  hint?: string;
  // Translations of strings that only this part uses.
  texts?: Texts;
  help?: Help;
  // Reference row of a board that is also known by its chip. Markdown.
  breakout?: { board: string; chip: string; output: string };
  // Manufacturer images behind the drawing, for the generated reference.
  artwork?: { source: string; detail: string };
  // Additional API fields of this type.
  descriptor?: { placement?: Record<string, unknown>; fields?: Record<string, unknown> };

  // Drawn smaller than its box. Only the controller uses it.
  scale?: number;
  // Settings of a newly placed device.
  pose?: { rotation?: number; reversedMarkings?: boolean; drills?: [number, number, number][] };
  // Another model for some settings, with the same contact IDs.
  variant?: (d: { reversedMarkings?: boolean; outline?: [number, number]; holes?: [number, number]; ways?: number; headers?: boolean; polarity?: Polarity; variant?: Variant; harness?: Harness }) => Model | undefined;
  // Variant fields of a family that the library lists once, asked for in a
  // second step after placing and stored in the device's `variant` by key.
  // The first value is the one offered first. A `Chooser.tsx` in the part's
  // folder may add fields of its own, such as a resistor value.
  choices?: Choice[];
  board?: Board;
  solder?: SolderBoard;
  mount?: Mount;
  // Lies on such a board without any contact to it. Pads of a PCB part are
  // joined by drawn connections only.
  carrier?: "breadboard" | "pcb";
  // A board outline in mm that a device can change. Carries PCB parts.
  outline?: { initial: [number, number]; min: number; max: number };
  // Contacts of a keyed cable socket, by position.
  socket?: string[];
  // Kind of that socket. Only a plug of the same kind fits. Gravity when absent.
  socketKind?: string;
  // A strip sold in several lengths. A device can enter its number of contacts.
  ways?: { initial: number; min?: number; max: number };
  // Barrel connector without a documented polarity. A device can record it.
  polar?: boolean;
  // A plug for such a socket, with the colors of its crimped conductors.
  // `kind` is the socket it fits, Gravity when absent. `action` labels the
  // button that plugs it into a free socket.
  cable?: CableTrait;
  // The same for a cable whose ends and conductors a device chooses, see
  // shared/harness.ts. Wins over `cable`.
  cableFor?: (d: { harness?: Harness }) => CableTrait;
  // A fixed cable. Its jacket ends at `tail`, where each contact is the start
  // of a conductor that belongs to the part. A circuit wire on such a contact
  // is that conductor, not an extension.
  tail?: { tail: [number, number]; conductors: Record<string, string> };
  // A fixed cable whose far end is a plug with no contact of its own, such as
  // the computer end of a USB cable. `at` is the local point where the cable
  // meets that plug, and `size.at` must be that plug. A device can move it with
  // `cableEnd`. Only the drawing moves, never a contact.
  farPlug?: { at: [number, number] };
  // A cable that a person may cut into pieces. See `Cord` and src/cord.ts.
  cord?: Cord;
  // What the part covers at a point in its own coordinates. `plugged` names the
  // USB ports with a cable, `bodies` the plug body of such a cable, where its
  // type gives one. Without it the board assumes its own envelope.
  shade?: (x: number, y: number, plugged: string[], bodies?: Record<string, PlugBody>) => "antenna" | "pcb" | "margin" | "usb" | undefined;
  // The molded body of the plug that goes into a board: width and length in mm
  // from the edge of the board, strain relief included. The board keeps the
  // holes under it covered.
  plugBody?: PlugBody;

  smallPins?: boolean;
  // Length of bare pin that stays visible in front of a female housing.
  bareEnd?: number;
  // Shows no name on the canvas.
  unnamed?: boolean;
  // Bare male header. A Dupont pin cannot go onto it.
  maleHeader?: boolean;

  // How a signal or supply continues through the part. Not an electrical joint.
  through?: [string, string][];
  // Short function names. Terminals with similar printing get distinct ones.
  roles?: Record<string, string>;
  // Joins its contacts and does nothing else.
  splice?: boolean;
  // Carries a connection without being one part of the circuit.
  plumbing?: boolean;
  // Looks at a circuit.
  instrument?: boolean;
  endpointOnly?: boolean;
  // Outside supply. Comes off first and goes on last.
  feed?: boolean;
  // Cable from a USB host with a manual, recorded power state.
  usbPower?: boolean;
  // Comes without soldered headers. `headers` of the device records that
  // somebody soldered them.
  looseHeaders?: boolean;
  // Joined, but shown in line in the schematic.
  series?: boolean;
  // Any two of these are alike, so a comparison never pairs them by type.
  interchangeable?: boolean;
  // Must not carry a load current.
  signalOnly?: boolean;

  // Runs the program. GPIO names are those of its signals.
  mcu?: {
    // Contacts of the USB ports. Only a finished board has them.
    usb?: string[];
    // Other supply contacts, one per rail. Feeding one while USB is attached warns.
    supplies?: string[];
    // GPIOs whose low level at reset keeps the program from starting.
    boot?: string[];
    // GPIOs that must be high for the download mode only. The program starts
    // with either level.
    download?: string[];
    // Battery contacts.
    battery?: string[];
    // Direction of supply contacts where the maker states it: input only,
    // output only, or alive only while USB is attached.
    inputOnly?: string[];
    outputOnly?: string[];
    usbOnly?: string[];
    // GPIOs that belong to the native USB port until firmware changes them.
    usbData?: string[];
    // Buttons on the board with an entry in `help`.
    buttons?: string[];
    // GPIOs on a header that already serve a part of the board, such as an LED.
    onboard?: string[];
  };
  // Two contacts with an entered value between them.
  resistive?: boolean;
  capacitive?: boolean;
  // Does nothing until somebody uses it, such as a button or a test pad.
  idle?: boolean;
  // Antenna or keep-out area and the free space asked for around it, in local
  // units.
  antenna?: { area: [x: number, y: number, w: number, h: number]; clearance: number };
  needs?: Need[];
  // Limits read from the chosen part, entered per device. Implied by `protection`.
  ratings?: boolean;

  // Has rules beyond the general net checks.
  ruled?: boolean;
  // Output stage with a control input that may float. `reference` is the return
  // of the control input when it is another contact than the load ground.
  driver?: { input: string; supply: string; ground: string; reference?: string; checkPath?: boolean };
  // RS485 device with its own supply, or a transceiver with an isolated side.
  bus?: { supply?: string; isolated?: boolean };
  // I²C target on contacts SDA and SCL. The first address is the one from the
  // factory, the others are selectable on the board.
  // `pullups` is the resistance from each line to the supply on the board. Absent
  // means unknown.
  i2c?: { addresses: number[]; source: string; pullups?: Fact<number> };
  // Highest documented current in mA that the part takes at a supply contact,
  // and the highest that it can give there.
  draws?: { pin: string; ma: number; source: string }[];
  gives?: { pin: string; ma: number; source: string }[];
  // A rechargeable battery between these contacts. `specs` reads the variant of
  // a device, with a profile and typical values of the chemistry.
  rechargeable?: { plus: string; minus: string; specs: (variant?: Variant) => BatterySpecs };
  // Charges a rechargeable battery on these contacts: the chemistries and the
  // number of cells it is made for, its charge current and, when documented,
  // its charge end voltage. Without `volts` the chemistry gives a typical one.
  charger?: { plus: string; minus: string; chemistries: Chemistry[]; cells: number; amps: Fact<number>; volts?: Fact<number> };
  // A converter from the battery at `input` to a fixed voltage at `output`.
  // Its output current on battery follows from efficiency and the current
  // the battery can give at its cut-off voltage.
  boost?: { input: string; output: string; volts: number; amps: Fact<number>; efficiency: Fact<number> };
  // Modbus RTU device on its RS485 pair with the settings from the factory.
  modbus?: { address: number; range: [number, number]; baud: number; rates: number[]; source: string };
  // Diode, TVS or fuse. The first contact is the positive side.
  protection?: { ends: [string, string]; band?: boolean; blocks?: boolean; current?: boolean; bidirectional?: boolean };
  // `check` already covers the supply range with its own text.
  ownRange?: boolean;
  check?: (c: CheckContext) => void;
  review?: (c: ReviewContext) => void;

  // Width of the detail view of the front panel.
  lens?: number;
};

export type Terminal = [
  id: string,
  x: number,
  y: number,
  contact: NonNullable<Pin["contact"]>,
  signal: string,
  attrs?: Partial<Pin>,
];
export const pin = (
  id: string,
  x: number,
  y: number,
  signal: string,
  label = id,
  attrs: Partial<Pin> = {},
): Pin => ({ id, x, y, signal, label, ...attrs });

const photoOrder =
  "Contact order follows manufacturer images. Verify labels and polarity on your unit.";
type Geometry =
  // Contacts on the drawn connectors, in the grid of the face. `k` scales both.
  | { grid: [number, number]; terminals: Terminal[]; k?: number }
  // Contacts in local coordinates.
  | { box: [number, number]; pins: Pin[] };
export type PartInput = Omit<Part, "model"> &
  Geometry & {
    name: string;
    url?: string;
    note?: string;
    art?: Model["art"];
    // Without `at` the part fills its box.
    size: Omit<Size, "at"> & { at?: Size["at"] };
    ports?: Port[];
    panel?: Panel;
  };
export function definePart(input: PartInput): Part {
  const { name, url, note, art, size, ports, panel, ...rest } = input;
  let w: number, h: number, pins: Pin[], k: number | undefined;
  if ("grid" in rest) {
    const { grid, terminals, k: factor = 1, ...traits } = rest;
    const r = (n: number) => Math.round(n * factor);
    [w, h] = [r(grid[0]), r(grid[1])];
    k = factor;
    pins = terminals.map(([id, x, y, contact, signal, attrs]) => pin(id, r(x), r(y), signal, id, { contact, ...attrs }));
    return { ...traits, model: finish(note ?? photoOrder) };
  }
  const { box, pins: own, ...traits } = rest;
  [w, h] = box;
  // Sockets of an instrument sit where its front panel shows them.
  pins = own.map((p) => {
    const t = panel?.controls[p.id];
    return t ? { ...p, x: (t.x * w) / panel.w, y: (t.y * h) / panel.h } : p;
  });
  return { ...traits, model: finish(note) };

  function finish(text?: string): Model {
    const drawn = art ?? (k && k !== 1 ? { k, x: 0, y: 0 } : undefined);
    return {
      name, w, h, pins,
      ...(url && { url }),
      ...(text && { note: text }),
      ...(drawn && { art: drawn }),
      size: { ...size, at: size.at ?? [0, 0, w, h] },
      ...(ports && { ports }),
      ...(panel && { panel }),
    };
  }
}

// Small helpers for part files.
export const ret = (domain: string) => ({ volts: 0, domain });
// The plug is one attachment point for both conductors. The + and - contacts
// expose its center and sleeve for probes or an individually wired lead.
export const barrel = (kind: string, gender: "plug" | "jack", center = "+", sleeve = "-") => ({
  connector: { kind, gender, center, sleeve },
});
export const dfrobot = (id: string) => "https://wiki.dfrobot.com/" + id + "/";
// Connector values with the document they were read in.
export const from = (source: string) => <T,>(value: T): Fact<T> => ({ value, source });
