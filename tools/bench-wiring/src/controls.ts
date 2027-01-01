import type { Output } from "./outputs.ts";
import type { LocalText } from "./language.ts";
import { collect } from "./components/hardware/registry.ts";
import type { Panel } from "./components/hardware/shared/panel.ts";

// Front panels belong to the instruments. This is the generic access to them.
export type { Control, Panel } from "./components/hardware/shared/panel.ts";
export { dial, dialForMode, meterRanges, modeForDial, meterFunctions, diodeTest, functionUnits, annunciators } from "./components/hardware/meter/panel.ts";
export type Settings = Record<string, string>;
export type Action = {
  id?: string;
  // Both or neither. Without them the action is work by hand, such as wiring
  // or probing, and not an instrument setting.
  device?: string;
  control?: string;
  instruction: LocalText;
  value?: string;
  wire?: string;
  focus?: "panel" | "detail";
  title?: LocalText;
  // IDs of parts, wires or contacts this action is about. Drawing only.
  targets?: string[];
  // Pieces of a cord this action cuts off, and devices whose cut ends it
  // strips. Before the action the guide draws them uncut or insulated.
  cut?: string[];
  strip?: string[];
  // Replace the value of the step while this action is shown.
  expected?: LocalText;
  stop?: LocalText;
  leads?: string[];
  preview?: Output;
  min?: number;
  max?: number;
  unit?: string;
  // Progress note. The last action marks its step too. Never verification.
  completed?: boolean;
  // Who may mark this action. Without it the value of the step.
  completableBy?: "any" | "person" | "agent";
};
export const colors = ["#ffe135", "#19f2fa", "#ff44c3", "#4593ff"];
export const panels: Record<string, Panel> = Object.fromEntries(
  Object.entries(collect("model")).flatMap(([type, m]) => (m.panel ? [[type, m.panel]] : [])),
);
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
