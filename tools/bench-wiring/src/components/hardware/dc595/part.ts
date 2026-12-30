import { barrel, definePart, from, ret } from "../shared/contract.ts";
import { overview } from "./overview.ts";

const globtek = from("https://cdn.eicom.ru/media/PDF/8145345.pdf");

export default definePart({
  type: "dc595",
  mpn: ["TR9CB3000LCP-N(R6B)"],
  name: "GlobTek TR9CB3000LCP-N(R6B)",
  url: "https://www.digikey.ro/ro/products/detail/globtek-inc/TR9CB3000LCP-N-R6B/8598020",
  note: "Unverified plug. Measure voltage and polarity before use.",
  grid: [984, 316],
  terminals: [
    ["+", 938, 226, "port", "5.95 V nominal", { volts: 5.95, domain: "supply", source: true }],
    ["-", 822, 226, "port", "Return", ret("supply")],
    ["plug", 970, 90, "port", "5.5 × 2.5 mm barrel plug", barrel("5.5x2.5", "plug")],
  ],
  size: { mm: [80.6, 50], source: "verified", ref: "GlobTek specification", at: [20, 0, 508, 315] },
  ports: [{ name: "Barrel plug", pins: ["plug"], kind: globtek("5.5x2.5"), gender: globtek("plug"), polarity: globtek("center-positive"), maxVolts: globtek(5.95), maxAmps: globtek(3) }],
  about: {
    manufacturer: "GlobTek",
    model: "TR9CB3000LCP-N(R6B)",
    category: "power",
    level: "partial",
    supply: "5.95 V DC, 18 W output",
    limitations: "DC side only. 5.5 × 2.5 mm plug, does not match dcJackScrew. Verify polarity, voltage and rated wiring.",
  },
  caption: "5.95 V DC",
  overview,
  ruled: true,
  feed: true,
  artwork: {
    source: "[GlobTek specification](https://www.globtek.com/_0/TR9CB3000LCP-N%28R6B%29/o)",
    detail: "Desktop brick, C14 inlet, ferrite, 5.5 × 2.5 × 11 mm center-positive plug. Drawn from text, no photo",
  },
  texts: {
    "5.5 × 2.5 mm barrel plug": ["Штекер 5,5 × 2,5 мм", "Hohlstecker 5,5 × 2,5 mm", "Conector cilíndrico 5,5 × 2,5 mm"],
  },
});
