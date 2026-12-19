import { num, ui } from "./i18n.ts";
import { partOf } from "./components/hardware/registry.ts";
import type { Device } from "./model.ts";

const scaled = (n: number, steps: [number, string][]) => {
  const [unit, name] = steps.find(([u]) => n >= u) ?? steps.at(-1)!;
  return num(+(n / unit).toPrecision(6)) + " " + name;
};
// Entered value of a chip resistor or capacitor. A missing one says so.
export function valueText(x: Device) {
  const part = partOf(x.type);
  if (part?.resistive)
    return x.ohms == null ? ui("verify Ω") : scaled(x.ohms, [[1e6, "MΩ"], [1e3, "kΩ"], [1, "Ω"]]);
  if (part?.capacitive)
    return x.farads == null ? ui("value open") : scaled(x.farads, [[1e-6, "µF"], [1e-9, "nF"], [1e-12, "pF"]]);
}
