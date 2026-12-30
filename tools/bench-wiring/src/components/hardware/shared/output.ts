import type { Part, Choice } from "./contract.ts";

// Store an assumed negotiated voltage for a diagram. A requested profile
// alone is not evidence that the source accepted it.
export function outputs(part: Part, settings: [Choice, string[]][]): Part {
  return {
    ...part,
    choices: settings.map(([choice]) => choice),
    variant: (d) => {
      if (!d.variant) return;
      const model = part.variant?.(d) ?? part.model;
      return { ...model, pins: model.pins.map(p => {
        const setting = settings.find(([, ids]) => ids.includes(p.id));
        const value = setting && d.variant?.[setting[0].key];
        if (value === "Off") return { ...p, dir: undefined };
        return typeof value === "number" ? { ...p, volts: value } : p;
      }) };
    },
  };
}

export const pd = (part: Part, ids: string[], values = [5, 9, 12, 15, 20]) =>
  outputs(part, [[{ key: "pdVolts", label: "Negotiated output (V)", values, optional: true,
    absent: "Unknown until negotiated", inLabel: true }, ids]]);
