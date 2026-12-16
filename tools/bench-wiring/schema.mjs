import Ajv from "ajv";
import { catalog } from "./src/catalog.ts";
import { panels } from "./src/controls.ts";
import { modes, validate } from "./src/model.ts";
import { footprint, scale } from "./src/layout.ts";

const text = { type: "string", minLength: 1 },
  id = { ...text, pattern: "^[A-Za-z0-9_.-]+$" };
const pin = { ...text, pattern: "^[A-Za-z0-9_.-]+:[^:]+$" };
const number = { type: "number" },
  bool = { type: "boolean" },
  power = { enum: ["on", "off"] },
  mode = { enum: modes };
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
export const devices = Object.fromEntries(
  Object.entries(catalog).map(([type, m]) => [
    type,
    {
      ...m,
      scale: scale({ type }),
      mountPins: footprint({ type }).map((p) => p.id),
      ...(type === "meter" ? { modes } : {}),
    },
  ]),
);
const mountable = Object.keys(devices).filter(
  (type) => devices[type].mountPins.length,
);
const device = object(
  {
    id,
    type: { enum: [...Object.keys(catalog), "unknown"] },
    x: number,
    y: number,
    rotation: { enum: [0, 90, 180, 270] },
    mount: id,
    splitRails: bool,
    ratio: { enum: [1, 10] },
    ohms: { ...number, minimum: 0 },
    mode,
    part: text,
    ports: { ...array({ ...text, pattern: "^[^:]+$" }), uniqueItems: true },
    settings: { type: "object" },
  },
  ["id", "type", "x", "y"],
);
device.allOf = [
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
    from: pin,
    to: pin,
    color: { ...text, pattern: "^#[0-9a-fA-F]{6}$" },
    kind: { enum: ["lead", "circuit"] },
    via: array(pair(number)),
  },
  ["id", "from", "to", "color", "kind"],
);
const action = object(
  {
    device: id,
    control: { enum: [...new Set(controls)] },
    instruction: text,
    value: { ...text, pattern: "\\S" },
    wire: id,
    focus: { enum: ["panel", "detail"] },
  },
  ["device", "control", "instruction"],
);
action.allOf = Object.values(panels).flatMap((p) =>
  Object.entries(p.controls)
    .filter(([, c]) => c.options)
    .map(([key, c]) => ({
      if: { properties: { control: { const: key } } },
      then: { properties: { value: value(c) } },
    })),
);
const step = object(
  {
    title: text,
    instruction: text,
    expected: text,
    stop: text,
    power,
    leads: array(id),
    meter: id,
    mode,
    min: number,
    max: number,
    unit: text,
    command: text,
    actions: array({ $ref: "#/definitions/action" }),
  },
  ["title", "instruction", "expected", "stop", "power", "leads"],
);
step.dependencies = { meter: ["mode"], mode: ["meter"] };
export const schema = {
  $schema: "http://json-schema.org/draft-07/schema#",
  title: "Bench Wiring v1",
  description:
    "Native diagram. The server also checks unique IDs, references against the catalog and diagram, meter and probe consistency, active wires and actions. Instructions cannot verify physical wiring.",
  definitions: { device, wire, step, action },
  ...object(
    {
      version: { const: 1 },
      title: text,
      verification: text,
      warnings: array(text),
      power,
      devices: array({ $ref: "#/definitions/device" }),
      wires: array({ $ref: "#/definitions/wire" }),
      steps: array({ $ref: "#/definitions/step" }),
      reviewRequired: bool,
      requiredNets: array(pair(pin)),
      original: {},
    },
    [
      "version",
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
const matches = new Ajv({ strictTypes: false, ownProperties: true }).compile(
  schema,
);
export function checked(data) {
  if (!matches(data)) {
    const issue = matches.errors[0];
    throw Object.assign(
      Error((issue.instancePath || "/") + " " + issue.message),
      { status: 422, issue },
    );
  }
  try {
    return validate(data);
  } catch (e) {
    throw Object.assign(e, { status: 422 });
  }
}
