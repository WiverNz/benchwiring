// Conductor inside the insulation of a wire. It says what is on the bench and
// has no electrical effect. A safe current also depends on length, bundling and
// temperature, so none is derived from the gauge.
export type Gauge = { awg: number; core: "solid" | "stranded" };
export const cores = ["solid", "stranded"] as const;
export const validGauge = (g: Gauge) =>
  !!g && Number.isInteger(g.awg) && g.awg >= 8 && g.awg <= 40 && cores.includes(g.core) && Object.keys(g).length === 2;

// Wire that is sold as a set, with the insulation colors of the product photo.
export const wirePresets: { name: string; gauge: Gauge; url: string; colors: string[] }[] = [
  {
    name: "Adafruit 1311 · 22 AWG",
    gauge: { awg: 22, core: "solid" },
    url: "https://www.adafruit.com/product/1311",
    colors: ["#17181a", "#d73b3b", "#f2cf2c", "#2fa65a", "#2b6fd6", "#f3f6f8"],
  },
];
