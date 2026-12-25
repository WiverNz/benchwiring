import type { Mode } from "../../../model.ts";
import { control, type Panel } from "../shared/panel.ts";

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
export const panel: Panel = {
  w: 500,
  h: 810,
  controls: {
    display: control("LCD · expected reading", 250, 161, 281, 177),
    hold: control("Hold / Light", 140, 340, 44, 68),
    duty: control("Hz / Duty", 179, 306, 65, 41),
    rel: control("Rel / USB", 217, 340, 44, 68),
    max: control("Max / Min", 179, 376, 65, 41),
    range: control("Range", 286, 315, 47),
    select: control("Select", 358, 315, 48),
    dial: control(
      "Function selector",
      290,
      510,
      184,
      184,
      dial.map((v) => v[0]),
    ),
    "10A": control("10A current input", 127, 693, 49),
    mA: control("µA / mA current input", 210, 693, 49),
    COM: control("COM · black lead", 293, 693, 49),
    VΩ: control("VΩHz · red lead", 376, 693, 49),
  },
};
for (const id of ["10A", "mA", "COM", "VΩ"])
  panel.controls[id].options = ["plugged", "empty"];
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
panel.controls.range.options = [
  "auto",
  ...new Set(Object.values(meterRanges).flat()),
];
for (const [id, label, angle] of dial) {
  const r = (angle * Math.PI) / 180;
  panel.controls["dial." + id] = control(
    "Selector · " + label,
    290 + 102 * Math.sin(r),
    510 - 102 * Math.cos(r),
    22,
  );
}

// Shared •))) ▷│ position: SELECT chooses continuity or the diode test
// (manual 09/2021, pp. 60, 71-72). Continuity is the default. A diode test
// reads volts.
export const meterFunctions = ["continuity", "diode"] as const;
export const diodeTest = meterFunctions[1];
export const functionUnits: Record<string, string[]> = { [diodeTest]: ["V"] };
// LCD annunciators set by keys, not by the selector (manual p. 58, p. 61):
// USB (hold REL/USB 2 s), H (Hold), Δ (REL), MAX or MIN.
export const annunciators = ["USB", "HOLD", "REL", "MAX", "MIN"] as const;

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
// Selector position that stands for a mode without a recorded setting.
export const dialForMode: Record<Mode, string> = {
  off: "off",
  resistance: "ohms",
  continuity: "continuity",
  voltage: "dc",
  current: "",
  frequency: "hz",
};
