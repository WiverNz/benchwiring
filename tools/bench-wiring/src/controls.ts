import type { LocalText } from "./language.ts";
// SVG coordinates are in the instrument's local artwork, before canvas scaling.
export type Control = {
  label: string;
  x: number;
  y: number;
  w: number;
  h: number;
  options?: string[];
};
export type Panel = { w: number; h: number; controls: Record<string, Control> };
export type Settings = Record<string, string>;
export type Action = {
  device: string;
  control: string;
  instruction: LocalText;
  value?: string;
  wire?: string;
  focus?: "panel" | "detail";
};
const c = (
  label: string,
  x: number,
  y: number,
  w: number,
  h = w,
  options?: string[],
): Control => ({ label, x, y, w, h, options });
export const colors = ["#ffe135", "#19f2fa", "#ff44c3", "#4593ff"];
const scope: Panel = {
  w: 1124,
  h: 680,
  controls: {
    screen: c("Touchscreen · expected trace", 382, 260, 660, 366, [
      "none",
      "square",
    ]),
    multi1: c("Multipurpose 1 · Intensity", 813, 70, 48),
    multi2: c("Multipurpose 2", 813, 152, 48),
    measure: c("Measure", 880, 60, 54, 33),
    cursor: c("Cursor", 880, 107, 54, 33),
    analyse: c("Analyse", 880, 154, 54, 33),
    single: c("SINGLE", 951, 63, 59, 53),
    auto: c("AUTO", 1008, 82, 66, 42),
    runStop: c("RUN / STOP", 1060, 63, 62, 54, ["stopped", "running", "armed"]),
    default: c("DEFAULT", 953, 114, 64, 30),
    clear: c("CLEAR", 1062, 114, 62, 30),
    lock: c("Touch Lock", 972, 154, 55, 33),
    quick: c("Quick", 1040, 154, 52, 33),
    verticalPosition: c("Vertical POSITION", 884, 218, 49),
    verticalScale: c("Vertical SCALE", 813, 438, 70),
    math: c("Math", 878, 274, 46, 29),
    ref: c("Ref", 878, 314, 46, 29),
    horizontalPosition: c("Horizontal POSITION", 983, 218, 49),
    timebase: c("Horizontal SCALE · time/div", 983, 438, 70),
    menu: c("Horizontal Menu", 980, 278, 54, 33),
    navigate: c("Navigate", 980, 316, 54, 33),
    left: c("Navigate left", 933, 355, 36),
    stop: c("Navigation stop", 979, 355, 36),
    right: c("Navigate right", 1024, 355, 36),
    trigger: c("Trigger · Source", 1073, 215, 52, 32, [
      "CH1",
      "CH2",
      "CH3",
      "CH4",
    ]),
    level: c("Trigger LEVEL", 1075, 295, 54),
    slope: c("Slope · Edge trigger", 1073, 383, 50, 31, [
      "rising",
      "falling",
      "either",
    ]),
    force: c("Force", 1073, 424, 50, 31),
    power: c("Power", 63, 554, 47, 83),
    COMP: c("Compensation signal output", 1084, 538, 21, 34),
    GND: c("Compensation ground", 1084, 578, 21, 34),
  },
};
for (let i = 1; i <= 4; i++) {
  const ch = "CH" + i;
  Object.assign(scope.controls, {
    [ch]: c(ch + " BNC input", 562 + 145 * (i - 1), 558, 57),
    ["channel" + i]: c(ch + " channel key", 810, 235 + (i - 1) * 40, 55, 29, [
      "on",
      "off",
    ]),
    ["ratio" + i]: c(
      ch + " status → Probe → Attenuation",
      150 + (i - 1) * 74,
      423,
      71,
      44,
      ["1X", "10X"],
    ),
    ["scale" + i]: c(ch + " · Vertical SCALE", 813, 438, 70),
  });
}
export const dial = [
  ["off", "OFF", 25],
  ["ac", "V∿", 8],
  ["dc", "V⎓", -8],
  ["temp", "TEMP", -24],
  ["ohms", "Ω", -41],
  ["cap", "⊣⊢", -57],
  ["continuity", "•))) ▷│", -73],
  ["hz", "Hz / Duty", -90],
  ["uA", "µA", -106],
  ["mA", "mA", -122],
  ["10A", "10A", -139],
  ["bottomOff", "OFF", -155],
] as const;
const meter: Panel = {
  w: 500,
  h: 810,
  controls: {
    display: c("LCD · expected reading", 250, 161, 281, 177),
    hold: c("Hold / Light", 140, 340, 44, 68),
    duty: c("Hz / Duty", 179, 306, 65, 41),
    rel: c("Rel / USB", 217, 340, 44, 68),
    max: c("Max / Min", 179, 376, 65, 41),
    range: c("Range", 286, 315, 47),
    select: c("Select", 358, 315, 48),
    dial: c(
      "Function selector",
      290,
      510,
      184,
      184,
      dial.map((v) => v[0]),
    ),
    "10A": c("10A current input", 127, 693, 49),
    mA: c("µA / mA current input", 210, 693, 49),
    COM: c("COM · black lead", 293, 693, 49),
    VΩ: c("VΩHz · red lead", 376, 693, 49),
  },
};
for (const id of ["10A", "mA", "COM", "VΩ"])
  meter.controls[id].options = ["plugged", "empty"];
// PeakTech 4390 manual 09/2021, technical data. Autoranging is active at
// power-up (AUTO on the LCD). RANGE selects manual ranging and steps through
// the ranges of the selector position; holding it about 2 s returns to AUTO.
// Hz/Duty is autoranging only; continuity and diode have a fixed range.
export const meterRanges: Record<string, string[]> = {
  dc: ["600 mV", "6 V", "60 V", "600 V"],
  ac: ["6 V", "60 V", "600 V"],
  ohms: ["600 Ω", "6 kΩ", "60 kΩ", "600 kΩ", "6 MΩ", "60 MΩ"],
  cap: ["40 nF", "400 nF", "4 µF", "40 µF", "400 µF", "1000 µF"],
  uA: ["600 µA", "6000 µA"],
  mA: ["60 mA", "600 mA"],
  "10A": ["6 A", "10 A"],
};
meter.controls.range.options = [
  "auto",
  ...new Set(Object.values(meterRanges).flat()),
];
for (const [id, label, angle] of dial) {
  const r = (angle * Math.PI) / 180;
  meter.controls["dial." + id] = c(
    "Selector · " + label,
    290 + 102 * Math.sin(r),
    510 - 102 * Math.cos(r),
    22,
  );
}
const probe: Panel = {
  w: 192,
  h: 64,
  controls: {
    BNC: c("BNC plug", 4, 24, 16),
    tip: c("Probe tip", 188, 24, 16),
    clip: c("Ground clip", 152, 58, 18),
    ratio: c("Physical attenuation switch", 87, 23, 70, 22, ["1X", "10X"]),
  },
};
export const panels: Record<string, Panel> = { scope, meter, probe };
export const control = (type: string, key: string) =>
  Object.hasOwn(panels, type) && Object.hasOwn(panels[type].controls, key)
    ? panels[type].controls[key]
    : undefined;
export function validSetting(type: string, key: string, v: unknown) {
  const spec = control(type, key);
  return (
    !!spec &&
    typeof v === "string" &&
    v.trim().length > 0 &&
    (!spec.options || spec.options.includes(v))
  );
}

const dialModes: Record<
  string,
  "resistance" | "continuity" | "voltage" | "current" | "frequency"
> = {
  ohms: "resistance",
  hz: "frequency",
  continuity: "continuity",
  dc: "voltage",
  ac: "voltage",
  mA: "current",
  uA: "current",
  "10A": "current",
};
export const modeForDial = (v: string) => dialModes[v] || "off";
