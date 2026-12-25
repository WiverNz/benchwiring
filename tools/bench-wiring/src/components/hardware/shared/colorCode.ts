// Colour code of axial resistors after IEC 60062. Four bands give two
// significant digits, five bands three; then the multiplier and the
// tolerance. Values in ohms, tolerance in percent.

export const colorNames = ["black", "brown", "red", "orange", "yellow", "green", "blue", "violet", "grey", "white", "gold", "silver"] as const;
export type ColorName = (typeof colorNames)[number];
export const colorHex: Record<ColorName, string> = {
  black: "#14151b", brown: "#74311a", red: "#d13438", orange: "#fd8428", yellow: "#f4d03f",
  green: "#2f9e44", blue: "#2463c9", violet: "#8445b8", grey: "#8a8f96", white: "#f5f5f2",
  gold: "#c99e39", silver: "#b8bec4",
};
// No band means 20 %.
export const toleranceColor: Record<number, ColorName | undefined> = {
  20: undefined, 10: "silver", 5: "gold", 2: "red", 1: "brown", 0.5: "green", 0.25: "blue", 0.1: "violet", 0.05: "grey",
};
export const tolerances = [20, 10, 5, 2, 1, 0.5, 0.25, 0.1, 0.05];

// Significant figures of the E series (IEC 60063). E48 is every second E96 value.
const e12 = [10, 12, 15, 18, 22, 27, 33, 39, 47, 56, 68, 82];
const e24 = [10, 11, 12, 13, 15, 16, 18, 20, 22, 24, 27, 30, 33, 36, 39, 43, 47, 51, 56, 62, 68, 75, 82, 91];
const e96 = [
  100, 102, 105, 107, 110, 113, 115, 118, 121, 124, 127, 130, 133, 137, 140, 143, 147, 150, 154, 158, 162, 165, 169, 174,
  178, 182, 187, 191, 196, 200, 205, 210, 215, 221, 226, 232, 237, 243, 249, 255, 261, 267, 274, 280, 287, 294, 301, 309,
  316, 324, 332, 340, 348, 357, 365, 374, 383, 392, 402, 412, 422, 432, 442, 453, 464, 475, 487, 499, 511, 523, 536, 549,
  562, 576, 590, 604, 619, 634, 649, 665, 681, 698, 715, 732, 750, 768, 787, 806, 825, 845, 866, 887, 909, 931, 953, 976,
];
export const series: Record<string, { figures: number[]; tolerance: number; bands: 4 | 5 }> = {
  E12: { figures: e12, tolerance: 10, bands: 4 },
  E24: { figures: e24, tolerance: 5, bands: 4 },
  E48: { figures: e96.filter((_, i) => i % 2 === 0), tolerance: 2, bands: 5 },
  E96: { figures: e96, tolerance: 1, bands: 5 },
};
// Decades a picker offers, as multipliers of the first significant figure.
export const decades = [0.1, 1, 10, 100, 1e3, 1e4, 1e5, 1e6];

const exact = (a: number, b: number) => Math.abs(a - b) <= Math.abs(b) * 1e-9;
// Digits and power of ten for `count` significant figures, or nothing.
function figures(ohms: number, count: number) {
  if (!(ohms > 0) || !Number.isFinite(ohms)) return;
  const power = Math.floor(Math.log10(ohms) + 1e-9) - (count - 1);
  const digits = Math.round(ohms / 10 ** power);
  if (power < -2 || power > 9 || digits >= 10 ** count || !exact(digits * 10 ** power, ohms)) return;
  return { digits: String(digits).padStart(count, "0").split("").map(Number), power };
}
// Band count of a resistor: the one recorded, else four when two figures do.
export const bandCount = (ohms?: number, bands?: number) => (bands === 5 || (bands !== 4 && ohms && !figures(ohms, 2) && figures(ohms, 3)) ? 5 : 4);
// The bands from the left, or an empty list for a value the code cannot show.
// Without a recorded tolerance a four-band resistor shows gold, as before.
export function colorBands(ohms?: number, bands?: number, tolerance?: number): ColorName[] {
  if (ohms === undefined) return [];
  const count = bandCount(ohms, bands);
  const f = figures(ohms, count - 2);
  if (!f) return [];
  const tol = tolerance ?? (count === 5 ? 1 : 5);
  if (!(tol in toleranceColor)) return [];
  const multiplier: ColorName = f.power < 0 ? (f.power === -1 ? "gold" : "silver") : colorNames[f.power];
  const last = toleranceColor[tol];
  return [...f.digits.map((n) => colorNames[n]), multiplier, ...(last ? [last] : [])];
}
// A value the series holds, such as 4.7 kΩ in E12.
export const inSeries = (ohms: number, name: string) =>
  series[name].figures.some((n) => decades.some((m) => exact((n * m) / (series[name].figures[0] >= 100 ? 100 : 10), ohms)));
