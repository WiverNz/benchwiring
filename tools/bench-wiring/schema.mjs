import { descriptions, equipment, levels, inventory, coverage } from "./src/equipment.ts";
import { deviceKeys, wireKeys } from "./src/stepLayout.ts";
import { languagePattern } from "./src/language.ts";
import { units, waves, states, meterFunctions, annunciators, readingUnits } from "./src/outputs.ts";
import { diodeTest } from "./src/controls.ts";
import Ajv from "ajv";
import {
  catalog,
  breadboards,
  boardDefaults,
  isBoard,
  gravitySockets,
  conductorsOf,
  socketKind,
  plugKind,
  cableTails,
  farPlugs,
  movableEnds,
  rated,
} from "./src/catalog.ts";
import { partOf, typesWith, registry } from "./src/components/hardware/registry.ts";
import { pcbUnitsPerMm } from "./src/components/hardware/shared/pcb.ts";
import { endKinds, ends, maxConductors } from "./src/components/hardware/shared/harness.ts";
import { rules } from "./src/ruleset.ts";
import { cores } from "./src/conductor.ts";
import { panels } from "./src/controls.ts";
import {
  polarities,
  modes,
  validate,
  evidenceLevels,
  connectors,
} from "./src/model.ts";
import { canResize, minSizePercent, maxSizePercent, footprint, hosts, scale } from "./src/layout.ts";

const text = { type: "string", minLength: 1 },
  id = { ...text, pattern: "^[A-Za-z0-9_.-]+$" };
const localized = { $ref: "#/definitions/localized" };
const pin = { ...text, pattern: "^[A-Za-z0-9_.-]+:[^:]+$" };
const number = { type: "number" },
  bool = { type: "boolean" },
  power = { enum: ["on", "off"] },
  mode = { enum: modes };
const only = (types) => (types.length === 1 ? { const: types[0] } : { enum: types });
const array = (items) => ({ type: "array", items });
const pair = (items) => ({ ...array(items), minItems: 2, maxItems: 2 });
const object = (properties, required) => ({
  type: "object",
  properties,
  required,
  additionalProperties: false,
});
const value = (spec) =>
  spec.options ? { enum: spec.options } : { ...text, pattern: "\\S" };
const controls = Object.values(panels).flatMap((panel) =>
  Object.keys(panel.controls),
);
const evidence = {
  enum: evidenceLevels,
  description:
    "Planned links are eligible in design checks only. Physical continuity requires verified links. Verified is an explicit author assertion.",
};
export const devices = Object.fromEntries(
  Object.entries(catalog).map(([type, m]) => [
    type,
    {
      ...m,
      type,
      ...equipment[type],
      description: descriptions[type],
      inventory: inventory
        .filter(([, key]) => type === key)
        .map(([id, , , variant]) => ({ id, variant })),
      capabilities: {
        rotation: [0, 90, 180, 270],
        canResize: canResize(type),
        wiring: m.pins.length > 0,
        nativeJson: true,
        currentState: true,
        terminalVerification: !m.pins.length ? "no terminals" :
          equipment[type].level === "partial"
            ? "partial"
            : "documented functions",
        dimensions: "illustrative canvas units",
        guide: true,
        controls: !!m.panel,
        geometry:
          equipment[type].level === "physical" ? "reference" : "schematic",
        breadboardMount: hosts({ type }, { type: "bb830" }) && !!footprint({ type }).length,
        ...(partOf(type).mount?.solderOnly ? { solderBoardMount: true } : {}),
      },
      placement: {
        origin: "unrotated box top left",
        pivot: "center",
        ...(partOf(type).carrier === "pcb" || partOf(type).outline ? { pcbUnitsPerMm } : {}),
        pinCoordinates: "local before scale and rotation",
        ...(isBoard(type)
          ? {
              pitch: 16,
              pitchMm: 2.54,
              ...breadboards[type],
              newDevice: boardDefaults(type),
            }
          : {}),
        ...partOf(type).descriptor?.placement,
        ...(type === "loose" ? { wirePin: "test", electrical: false } : {}),
      },
      scale: scale({ type }),
      ...(type === "loose" ? { connectors, conductive: false } : {}),
      ...(partOf(type).carrier === "pcb" ? { visualCarrier: "pcb", visualCarriers: typesWith("outline"), solderPads: true } : {}),
      ...(partOf(type).solder ? { solderBoard: { ...partOf(type).solder, pitch: 16, pitchMm: 2.54, joints: "Required for every lead and wire end" } } : {}),
      ...(partOf(type).ways ? { ways: partOf(type).ways } : {}),
      ...(partOf(type).i2c ? { i2c: partOf(type).i2c } : {}),
      ...(partOf(type).modbus ? { modbus: partOf(type).modbus } : {}),
      ...(partOf(type).polar ? { polar: polarities } : {}),
      ...(partOf(type).outline ? { outlineMm: partOf(type).outline } : {}),
      ...(partOf(type).needs ? { needs: partOf(type).needs.map(({ id, level, title, source }) => ({ id, level, title: title[0], source })) } : {}),
      ...(partOf(type).carrier === "breadboard"
        ? { visualCarrier: "bb830", visualCarriers: Object.keys(breadboards) }
        : {}),
      ...partOf(type).descriptor?.fields,
      ...(gravitySockets[type] && socketKind(type) === "Gravity" ? { gravitySocket: gravitySockets[type] } : {}),
      ...(gravitySockets[type] ? { keyedSocket: { kind: socketKind(type), contacts: gravitySockets[type] } } : {}),
      ...(partOf(type).cable
        ? {
            mountsOn: Object.keys(gravitySockets).filter((t) => socketKind(t) === plugKind(type)),
            conductors: conductorsOf(type),
            freeEnds: "socket",
          }
        : {}),
      ...(cableTails[type]
        ? { cableEnd: cableTails[type].tail, conductors: cableTails[type].conductors, freeEnds: "bare" }
        : {}),
      ...(farPlugs[type] ? { cableEnd: farPlugs[type].at, cableEndMoves: "drawing only" } : {}),
      ...(partOf(type).cord
        ? { cord: { conductors: partOf(type).cord.conductors.map(({ id, name, color, a, b }) => ({ id, name, color, ...(a && { a }), ...(b && { b }) })), cutEnds: "insulated until stripped" } }
        : {}),
      mountPins: footprint({ type }).map((p) => p.id),
      ...(type === "meter" ? { modes } : {}),
    },
  ]),
);
export const discovery = {
  count: Object.keys(devices).length,
  categories: [...new Set(Object.values(devices).map((x) => x.category))],
  levels,
  coverage,
  types: Object.keys(devices),
};
const mountable = Object.keys(devices).filter(
  (type) => devices[type].mountPins.length,
);
const sized = typesWith("solder").filter((type) => partOf(type).solder.size);
const device = object(
  {
    id,
    type: { enum: [...Object.keys(catalog), "unknown"] },
    name: { type: "string", description: "Optional display name of this instance, shared across languages and steps. Blank uses the usual caption." },
    label: localized,
    description: localized,
    x: {
      ...number,
      description: "Absolute unrotated left edge in canvas units.",
    },
    y: {
      ...number,
      description: "Absolute unrotated top edge in canvas units.",
    },
    rotation: { enum: [0, 90, 180, 270] },
    sizePercent: {
      type: "integer", minimum: minSizePercent, maximum: maxSizePercent,
      description: "Drawing size as a percentage of the catalog scale. Omit for 100%. Physical dimensions stay unchanged.",
    },
    mount: {
      ...id,
      description:
        "Breadboard ID, or for a cable plug the ID of a module with a keyed socket of its kind. Coordinates must align every contact.",
    },
    usbPower: {
      enum: ["unknown", "on", "off"],
      description:
        "Recorded USB source state only. Unknown when absent. Never live.",
    },
    clipPosition: {
      ...pair(number),
      description:
        "Probe clip contact in unrotated probe-local coordinates. Default [152,58].",
    },
    cableEnd: {
      ...pair(number),
      description:
        "End of the fixed cable jacket in unrotated local coordinates, only for parts with cableEnd in the catalog, for example [300,68] on a sen0601. The conductor contacts move along. On a USB host cable it is the computer plug, for example [-90,22], and no contact moves.",
    },
    carrier: {
      ...id,
      description: "Visual breadboard parent only, no electrical contacts.",
    },
    connector: {
      enum: connectors,
      description:
        "Loose ends only. Use unknown at the last visible point when the destination is obscured.",
    },
    evidence,
    leadHoles: {
      ...pair({ anyOf: [{ enum: [...new Set(Object.keys(breadboards).flatMap(t => catalog[t].pins.filter(p => !p.contact).map(p => p.id)))] }, { type: "string", pattern: "^([A-Z]{1,2}|[TB][+-])[0-9]{1,3}$" }, pair(number)] }),
      description:
        "Resistor tips 1 and 2. Distinct breadboard hole IDs on mount, or floating [x,y] canvas positions. Set mount only when at least one tip is inserted.",
    },
    leadVia: {
      ...pair(array(pair(number))),
      description:
        "Resistor bends per terminal, from body to tip, absolute canvas [x,y] coordinates.",
    },
    splitRails: {
      ...bool,
      description:
        "Split each rail after 25. Default true for prt12615, false for other solderless boards.",
    },
    reversedMarkings: {
      type: "boolean",
      description:
        "BB830. Local top to bottom J to A, both rail pairs minus then plus. Columns still increase left to right. Default false.",
    },
    ratio: { enum: [1, 10] },
    ohms: { ...number, minimum: 0 },
    variant: {
      type: "object",
      description: "Chosen variant of a part family, by the keys of its choices, for example {\"size\":\"AAA\"}, {\"tolerance\":1,\"bands\":5} or {\"capacity\":10000,\"energy\":37}. Omit a key while unknown.",
    },
    farads: { ...number, exclusiveMinimum: 0, description: "Capacitance of a chosen capacitor, for example 1e-5 for 10 µF. Omit it while nobody chose the part." },
    outline: { ...pair(number), description: "Width and height of a PCB outline, perfboard or stripboard in mm." },
    holes: { ...pair({ type: "integer", minimum: 1 }), description: "Columns and rows of a perfboard or stripboard. Omit it for the largest grid that fits." },
    joints: {
      ...array(object({ hole: text, evidence }, ["hole"])),
      uniqueItems: true,
      description: "Solder joints of a soldered board. A lead or wire end joins the copper only in a listed hole.",
    },
    cuts: {
      ...array({
        ...object({ hole: text, between: { ...pair(text), uniqueItems: true }, evidence }, []),
        oneOf: [{ required: ["hole"] }, { required: ["between"] }],
      }),
      uniqueItems: true,
      description: "Copper a person removed. between: two neighbouring holes of one straight strip or rail. hole: the pad itself, only on stripboard. In a current state a cut separates only when verified.",
    },
    drills: {
      ...array({ ...array(number), minItems: 3, maxItems: 3 }),
      maxItems: 20,
      description: "Mounting holes of a perfboard or stripboard as [x, y, diameter] in mm from the upper left corner of the component side. Holes they touch are unusable.",
    },
    ways: { type: "integer", minimum: 1, maximum: 40, description: "Number of contacts of a strip or terminal block. The catalog lists default and limits under ways. Contact IDs are 1a, 1b to 40a, 40b." },
    address: { type: "integer", minimum: 1, maximum: 254, description: "Bus address of this unit as a decimal number, for example 65 for I²C 0x41. Only parts with i2c or modbus in the catalog. Omit it while nobody set or read it." },
    baud: { type: "integer", description: "Modbus RTU baud rate of this unit. Omit it while nobody set or read it." },
    polarity: { enum: polarities, description: "Measured or documented polarity of a barrel connector, only for parts with polar in the catalog. Omit it while unknown." },
    headers: { ...bool, description: "Only for boards that are sold with loose headers. True means that somebody soldered the male headers." },
    usbData: { enum: ["data", "charge"], description: "What is known about a USB cable: it carries data or only charges. Omit when nobody checked." },
    socketed: { ...bool, description: "The part sits in soldered female headers on a soldered board." },
    rating: {
      ...object(
        {
          volts: { ...number, exclusiveMinimum: 0 },
          amps: { ...number, exclusiveMinimum: 0 },
          bidirectional: bool,
        },
        [],
      ),
      description:
        "Only protection parts and the 3.3 V regulator. Values read from the chosen part, for a regulator its maximum input voltage and output current. For protection parts: volts is the maximum reverse voltage of a diode, the stand-off voltage of a tvs or the voltage rating of a fuse. bidirectional is for tvs only. Omit what nobody read.",
    },
    mode,
    part: text,
    ports: { ...array({ ...text, pattern: "^[^:]+$" }), uniqueItems: true },
    settings: { type: "object" },
    harness: {
      type: "object",
      additionalProperties: false,
      required: ["a", "b", "colors"],
      properties: {
        a: { enum: [...endKinds], description: "End A, the device itself: ph2, jst-sh or jst-xh is a keyed plug for a module socket of its kind, dupont-f, dupont-m or bare take wires." },
        b: { enum: endKinds.filter((k) => !ends[k].keyed), description: "End B, where each conductor ends: a female or male Dupont contact or a stripped end." },
        colors: { type: "array", minItems: 1, maxItems: maxConductors, items: { type: "string", pattern: "^#[0-9a-fA-F]{6}$" }, description: "Insulation colors from position 1 on. Their number is the number of conductors. Colors identify conductors, never functions." },
        housing: { ...bool, description: "The Dupont ends at B sit side by side in one housing." },
        pitch: { ...number, minimum: 8, maximum: 40, description: "Set by the editor when the plug is seated. Omit it." },
      },
      description: "Only customCable. A cable built from its two ends and its conductors. Contacts are A.1 to A.n at end A and B.1 to B.n where conductor n leaves the cable. Conductor n joins A.n to B.n.",
    },
    piece: { ...id, description: "Only for parts with cord in the catalog. ID of the uncut device of the same type that this piece was cut from. The piece has the contact IDs of the part. Only the piece with end A keeps the electrical facts of the part." },
    span: { type: "array", items: { type: "number", minimum: 0, maximum: 1 }, minItems: 2, maxItems: 2, description: "Part of the cord this device holds, from end A at 0 to end B at 1, for example [0, 0.5] for the side of a cut cable that stays with the part. Order and drawing only, not a length. Omit for the whole cord." },
    conductors: { ...array(text), minItems: 1, uniqueItems: true, description: "Conductors of the cord this device holds after somebody split it, by the IDs under cord.conductors in the catalog. Omit for all." },
    stripped: { type: "array", items: { enum: ["a", "b"] }, minItems: 1, uniqueItems: true, description: "Cut ends that are stripped: a at the start of span, b at its end. A wire on an unstripped cut end joins nothing." },
    length: { ...number, exclusiveMinimum: 0, description: "Planned length of this piece in mm, as an instruction. Never a measurement." },
  },
  ["id", "type", "x", "y"],
);
device.allOf = [
  { if:{required:["reversedMarkings"]}, then:{properties:{type:{const:"bb830"}}} },
  {
    if: { required: ["carrier"] },
    then: { not:{required:["mount"]}, properties: { type: only(typesWith("carrier")) } },
  },
  { if:{required:["farads"]}, then:{properties:{type:only(typesWith("capacitive"))}} },
  { if:{required:["variant"]}, then:{properties:{type:only(typesWith("choices"))}} },
  // Each family accepts only the keys and values it declares.
  ...registry.filter((p) => p.choices).map((p) => ({
    if: { required: ["variant"], properties: { type: { const: p.type } } },
    then: {
      properties: {
        variant: {
          type: "object",
          additionalProperties: false,
          properties: Object.fromEntries(p.choices.map((c) => [c.key, c.number
            ? { type: "number", minimum: c.number.min, maximum: c.number.max, description: c.label + " in " + c.number.unit }
            : { enum: c.values, description: c.label }])),
        },
      },
    },
  })),
  { if:{required:["sizePercent"]}, then:{properties:{type:only([...Object.keys(catalog), "unknown"].filter(canResize))}} },
  { if:{required:["outline"]}, then:{properties:{type:only([...typesWith("outline"), ...sized])}} },
  { if:{required:["holes"]}, then:{properties:{type:only(sized)}} },
  { if:{required:["cuts"]}, then:{properties:{type:only(typesWith("solder"))}} },
  { if:{required:["drills"]}, then:{properties:{type:only(sized)}} },
  { if:{required:["headers"]}, then:{properties:{type:only(typesWith("looseHeaders"))}} },
  { if:{required:["usbData"]}, then:{properties:{type:only(typesWith("usbPower"))}} },
  { if:{required:["ways"]}, then:{properties:{type:only(typesWith("ways"))}} },
  ...typesWith("ways").map((type) => ({ if:{required:["ways"],properties:{type:{const:type}}}, then:{properties:{ways:{minimum:partOf(type).ways.min ?? 1,maximum:partOf(type).ways.max}}} })),
  { if:{required:["address"]}, then:{properties:{type:only([...typesWith("i2c"), ...typesWith("modbus")])}} },
  { if:{required:["baud"]}, then:{properties:{type:only(typesWith("modbus"))}} },
  { if:{required:["polarity"]}, then:{properties:{type:only(typesWith("polar"))}} },
  { if:{required:["harness"]}, then:{properties:{type:only(typesWith("cableFor"))}} },
  ...["piece", "span", "conductors", "stripped", "length"].map((key) => ({ if:{required:[key]}, then:{properties:{type:only(typesWith("cord"))}} })),
  { if:{required:["joints"]}, then:{properties:{type:only(typesWith("solder"))}} },
  {
    if:{required:["usbPower"]}, then:{properties:{type:only(typesWith("usbPower"))}},
  },
  {
    if:{required:["clipPosition"]}, then:{properties:{type:{const:"probe"}}},
  },
  {
    if:{required:["cableEnd"]}, then:{properties:{type:{enum:movableEnds}}},
  },
  {
    if:{required:["rating"]}, then:{properties:{type:{enum:rated}}},
  },
  {
    if: { required: ["evidence"] },
    then: { properties: { type: { enum: mountable } } },
  },
  {
    if: { required: ["connector"] },
    then: { properties: { type: { const: "loose" } } },
  },
  {
    if: { required: ["leadHoles"] },
    then: {
      properties: { type: { const: "resistor" } },
      if: {properties:{leadHoles:{contains:{type:"string"}}}},
      then: {required:["mount"],properties:{leadHoles:{uniqueItems:true}}},
      else: {not:{required:["mount"]}}
    },
  },
  {
    if:{required:["leadVia"]},
    then:{properties:{type:{const:"resistor"}}},
  },
  {
    if: { properties: { type: { const: "unknown" } } },
    then: { required: ["part", "ports"] },
  },
  {
    if: { required: ["mount"] },
    then: { properties: { type: { enum: mountable } } },
  },
  {
    if: { required: ["settings"] },
    then: { properties: { type: { enum: Object.keys(panels) } } },
  },
  ...Object.entries(panels).map(([type, panel]) => ({
    if: { properties: { type: { const: type } } },
    then: {
      properties: {
        settings: object(
          Object.fromEntries(
            Object.entries(panel.controls).map(([k, s]) => [k, value(s)]),
          ),
          [],
        ),
      },
    },
  })),
];
const wire = object(
  {
    id,
    label: localized,
    evidence,
    placementConfirmed: {
      type: "boolean",
      description: "User inspected physical placement of this exact wire. Independent of electrical evidence. Clear when reconnecting either end.",
    },
    from: pin,
    to: pin,
    fromConnector:{enum:["pin","socket"],description:"Male pin or female socket on the from end."},
    toConnector:{enum:["pin","socket"],description:"Male pin or female socket on the to end."},
    color: { ...text, pattern: "^#[0-9a-fA-F]{6}$" },
    kind: { enum: ["lead", "circuit"] },
    side: { enum: ["top", "bottom"], description: "Side of a wire between two holes of one soldered board. Default top. A wire on the bottom lies on the pads and leaves the holes free." },
    gauge: {
      ...object({ awg: { type: "integer", minimum: 8, maximum: 40 }, core: { enum: cores } }, ["awg", "core"]),
      description: "Conductor of the wire, for example 22 AWG solid. Information only, no current rating follows from it.",
    },
    link: { enum: ["insulated", "bare", "bridge"], description: "Default insulated. A bridge is solder between two neighbouring holes and needs no joints." },
    via: {
      ...array(pair(number)),
      description:
        "Absolute canvas bends in path order, excluding endpoints. Each bend affects Fit to View.",
    },
  },
  ["id", "from", "to", "color", "kind", "evidence"],
);
const action = object(
  {
    device: id,
    control: { enum: [...new Set(controls)] },
    instruction: localized,
    value: { ...text, pattern: "\\S" },
    wire: id,
    focus: { enum: ["panel", "detail"] },
    title: localized,
    expected: localized,
    stop: localized,
    leads: { ...array(id), description: "Test leads shown during this action instead of the leads of the step. One pair of meter leads is one action." },
    targets: { ...array(text), description: "IDs of parts, wires or contacts this action is about, for the highlight. No electrical meaning." },
    cut: { ...array(id), minItems: 1, description: "Pieces of a cord that this action cuts off. Before the action the guide draws them as part of the device they were cut from. Drawing only." },
    strip: { ...array(id), minItems: 1, description: "Devices whose stripped cut ends this action strips. Before the action the guide draws them insulated. Drawing only." },
    min: number,
    max: number,
    unit: text,
    id: { type:"string", pattern:"^[a-zA-Z0-9_-]{1,80}$" },
    completableBy: { enum: ["any", "person", "agent"], description: "Who may set the mark of this action. Default: the value of the step. The person may always remove it." },
  },
  ["id","instruction"],
);
action.dependencies = { device: ["control"], control: ["device"], value: ["device"], wire: ["device"], focus: ["device"] };
action.allOf = Object.values(panels).flatMap((p) =>
  Object.entries(p.controls)
    .filter(([, c]) => c.options)
    .map(([key, c]) => ({
      if: { properties: { control: { const: key } } },
      then: { properties: { value: value(c) } },
    })),
);
const common = { note: localized, fromAction: { type: "integer", minimum: 1 } };
const positive = { type: "number", exclusiveMinimum: 0 };
const ch = { type: "integer", minimum: 1, maximum: 4 };
const trace = object(
  {
    channel: ch,
    wave: { enum: waves },
    vDiv: positive,
    zeroDiv: number,
    low: number,
    high: number,
    range: pair(number),
    frequency: positive,
    period: positive,
    duty: { ...positive, exclusiveMaximum: 1 },
    duration: positive,
    start: number,
    points: { ...array(pair(number)), minItems: 2 },
    color: { type: "string", pattern: "^#[0-9a-fA-F]{6}$" },
    label: localized,
  },
  ["channel", "wave", "vDiv"],
);
trace.allOf = [
  {
    if: { properties: { wave: { const: "custom" } } },
    then: { required: ["points"] },
  },
  {
    if: { properties: { wave: { enum: ["pulse", "ramp", "reset"] } } },
    then: { required: ["duration"] },
  },
  {
    if: { properties: { wave: { enum: ["square", "train", "uart"] } } },
    then: {
      oneOf: [{ required: ["period"] }, { required: ["frequency"] }],
      not: { required: ["duty", "duration"] },
    },
  },
  ...["low", "high"].map((key, i) => ({
    if: {
      properties: { wave: { not: { enum: ["custom", i ? "low" : "high"] } } },
    },
    then: { required: [key] },
  })),
];
const scope = object(
  {
    ...common,
    kind: { const: "scope" },
    device: id,
    timeDiv: positive,
    trigger: object(
      {
        source: ch,
        level: number,
        edge: { enum: ["rising", "falling"] },
        position: { ...number, minimum: 0, maximum: 1 },
      },
      ["source", "level", "edge", "position"],
    ),
    channels: { ...array(trace), minItems: 1, maxItems: 4 },
  },
  ["kind", "device", "timeDiv", "channels"],
);
const reading = object(
  {
    ...common,
    kind: { const: "meter" },
    dial: { enum: Object.keys(units) },
    value: number,
    unit: { enum: [...new Set(Object.values(units).flat())] },
    precision: { type: "integer", minimum: 0, maximum: 6 },
    range: pair(number),
    state: { enum: states },
    function: { enum: meterFunctions },
    annunciators: { type: "array", items: { enum: annunciators }, uniqueItems: true },
  },
  ["kind", "dial"],
);
reading.oneOf = [
  { required: ["value", "unit"], not: { required: ["state"] } },
  {
    required: ["state"],
    not: {
      anyOf: ["value", "unit", "precision", "range"].map((k) => ({
        required: [k],
      })),
    },
  },
];
reading.allOf = [
  ...Object.entries(units).map(([dial, allowed]) => ({
    if: {
      properties: { dial: { const: dial }, function: { not: { const: diodeTest } } },
    },
    then: { properties: { unit: { enum: allowed } } },
  })),
  // A diode test shares the continuity position and reads volts.
  {
    if: { required: ["function"], properties: { function: { const: diodeTest } } },
    then: {
      properties: {
        dial: { const: "continuity" },
        unit: { enum: readingUnits({ dial: "continuity", function: diodeTest }) },
        state: { not: { enum: ["continuity", "noTone"] } },
      },
    },
  },
  {
    if: { required: ["function"] },
    then: { properties: { dial: { const: "continuity" } } },
  },
  {
    if: { required: ["annunciators"] },
    then: {
      not: {
        properties: {
          annunciators: { allOf: [{ contains: { const: "MAX" } }, { contains: { const: "MIN" } }] },
        },
      },
    },
  },
];
const overrides = (spec, keys) =>
  array(
    object(
      {
        id,
        ...Object.fromEntries(
          keys.map((k) => [
            k,
            spec.required.includes(k)
              ? spec.properties[k]
              : { anyOf: [spec.properties[k], { type: "null" }] },
          ]),
        ),
      },
      ["id"],
    ),
  );
// Declared late, because the displays are described above this point.
action.properties.preview = { oneOf: [scope, reading], description: "Expected display of this action. Without fromAction." };
const layout = object(
  {
    devices: overrides(device, deviceKeys),
    wires: overrides(wire, wireKeys),
    added: array({ ...wire, not: { required: ["label"] } }),
    removed: { ...array(id), uniqueItems: true },
    absent: { ...array(id), uniqueItems: true, description: "Shared devices absent from this step, including their mounted parts and connections." },
  },
  [],
);
const step = object(
  {
    layout,
    title: localized,
    instruction: localized,
    expected: localized,
    hint: localized,
    id: { type:"string", pattern:"^[a-zA-Z0-9_-]{1,80}$" },
    completableBy: { enum: ["any", "person", "agent"], description: "Who may set the marks of this step and of its actions without a value of their own. any (default, usual). person: only in the editor, for what an agent cannot do or see, such as a physical connection. agent: rare, only for what an instrument shows. The person may always remove a mark. The last action closes the step whoever may mark the step." },
    stop: localized,
    power,
    leads: array(id),
    meter: id,
    mode,
    min: number,
    max: number,
    unit: text,
    command: text,
    preview: { oneOf: [scope, reading] },
    actions: array({ $ref: "#/definitions/action" }),
  },
  ["id","title", "instruction", "expected", "stop", "power", "leads"],
);
step.dependencies = { meter: ["mode"], mode: ["meter"] };
export const schema = {
  $schema: "http://json-schema.org/draft-07/schema#",
  title: "Bench Wiring v2",
  if: { required: ["kind"], properties: { kind: { const: "state" } } },
  then: { required:["scope"], properties: { steps: { maxItems: 0 } } },
  else: { not: { required:["scope"] } },
  description:
    "Native diagram. The server also checks unique IDs, references against the catalog and diagram, meter and probe consistency, active wires and actions. For photographs, POST to /api/diagnostics and inspect the rendered screenshot. Instructions cannot verify physical wiring.",
  definitions: {
    localized: {
      description:
        "New diagrams include en and ru. Optional BCP 47 tags. Resolve selected language, English, then original text or first available translation. Plain strings remain valid for legacy data.",
      oneOf: [
        text,
        {
          type: "object",
          minProperties: 1,
          propertyNames: { pattern: languagePattern },
          additionalProperties: { ...text, pattern: "\\S" },
        },
      ],
    },
    device,
    wire,
    step,
    action,
  },
  ...object(
    {
      version: { const: 2 },
      kind: { enum: ["state","procedure"] },
      scope: { enum: ["whole","partial"] },
      title: localized,
      verification: localized,
      description: localized,
      warnings: array(localized),
      power: {enum:["on","off","unknown"],description:"Unknown means supply status is unconfirmed. Guide steps require on or off."},
      devices: array({ $ref: "#/definitions/device" }),
      wires: array({ $ref: "#/definitions/wire" }),
      steps: array({ $ref: "#/definitions/step" }),
      reviewRequired: bool,
      requiredNets: array(pair(pin)),
      exclusions: {
        ...array(
          object(
            {
              code: { enum: Object.keys(rules) },
              contacts: { ...array(text), minItems: 1 },
              reason: localized,
            },
            ["code", "contacts", "reason"],
          ),
        ),
        description:
          "Electrical findings a person reviewed and accepted. Copy code and contacts from the finding. Errors cannot be excluded. An exclusion expires when the contacts of the finding change. Only add one when the user gave the reason.",
      },
      original: {},
    },
    [
      "version",
      "kind",
      "title",
      "verification",
      "warnings",
      "power",
      "devices",
      "wires",
      "steps",
    ],
  ),
};
const matches = new Ajv({ strictTypes: false, ownProperties: true }).compile(schema);
export function checked(data) {
  try {
    if (!matches(data)) throw Error(matches.errors[0].instancePath + " " + matches.errors[0].message);
    const ids = new Set();
    for (const step of data.steps) {
      for (const item of [step,...step.actions ?? []]) {
        if (ids.has(item.id) || Object.hasOwn(Object.prototype,item.id)) throw Error("Invalid or repeated step/action ID");
        ids.add(item.id);
      }
    }
    for (const device of data.devices) {
      if (device.mount && !device.evidence) throw Error("Missing mounting evidence");
    }
    return validate(data);
  } catch (e) {
    throw Object.assign(e, { status: 422 });
  }
}
