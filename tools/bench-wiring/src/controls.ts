import type { LocalText } from "./language.ts";
import { collect } from "./components/hardware/registry.ts";
import type { Panel } from "./components/hardware/shared/panel.ts";

// Front panels belong to the instruments. This is the generic access to them.
export type { Control, Panel } from "./components/hardware/shared/panel.ts";
export { dial, dialForMode, meterRanges, modeForDial } from "./components/hardware/meter/panel.ts";
export type Settings = Record<string, string>;
export type Action = {
  device: string;
  control: string;
  instruction: LocalText;
  value?: string;
  wire?: string;
  focus?: "panel" | "detail";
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
