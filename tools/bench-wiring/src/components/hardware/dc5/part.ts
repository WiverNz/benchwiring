import { definePart, ret } from "../shared/contract.ts";
import { overview } from "./overview.ts";

export default definePart({
  type: "dc5",
  name: "5 V DC source",
  note: "Unverified plug. Measure voltage and polarity before use.",
  grid: [516, 252],
  terminals: [
    ["+", 504, 96, "lead", "5 V nominal", { volts: 5, domain: "supply", source: true }],
    ["-", 504, 156, "lead", "Return", ret("supply")],
  ],
  size: { mm: [60, 40], source: "estimated", ref: "Generic supply, no specific part", at: [0, 0, 378, 252] },
  about: {
    manufacturer: "Generic",
    model: "5 V source",
    category: "power",
    level: "partial",
    supply: "5 V nominal",
    limitations: "Planning aid only. No matching standalone adapter claimed.",
  },
  caption: "5 V DC",
  overview,
  ruled: true,
  feed: true,
  texts: {
    "5 V DC source": ["Источник 5 V DC", "5 V DC-Quelle", "Fuente de 5 V DC"],
    "5 V source": ["Источник 5 V", "5 V Quelle", "Fuente de 5 V"],
  },
});
