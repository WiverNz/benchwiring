import { unitsPerMm, type Terminal } from "./contract.ts";

// A straight-bar load cell seen from above at true size, 12.7 mm wide, with its
// fixed four-wire cable on the right. The conductors end in stripped leads, like
// the cable of sen0601. Their texts are shared in messages.ts.
export const barTop = 28;
export const barWidth = Math.round(12.7 * unitsPerMm);
export function loadCell(length: number) {
  const bar = Math.round(length * unitsPerMm);
  const x = bar + 170;
  const terminals: Terminal[] = [
    ["E+", x, 23, "lead", "Red · excitation +"],
    ["E-", x, 53, "lead", "Black · excitation -"],
    ["S+", x, 83, "lead", "Green · signal +"],
    ["S-", x, 113, "lead", "White · signal -"],
  ];
  return {
    grid: [x + 10, 136] as [number, number],
    terminals,
    at: [0, barTop, bar, barWidth] as [number, number, number, number],
    tail: { tail: [bar + 60, 68] as [number, number], conductors: { "E+": "#d8342c", "E-": "#161c27", "S+": "#2f9b4a", "S-": "#f1f3f5" } },
    roles: { "E+": "Excitation +", "E-": "Excitation −", "S+": "Signal +", "S-": "Signal −" },
  };
}
