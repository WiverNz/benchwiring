import { definePart, type Part } from "../shared/contract.ts";
import { headerPins, strip } from "../shared/strip.ts";
import { overview } from "./overview.ts";

const part: Part = definePart({
  type: "penglin",
  name: "Penglin Long Pins · 40 × 2.54 mm",
  grid: [640, 73],
  terminals: headerPins(40),
  ways: { initial: 40, max: 40 },
  variant: d => strip(part, d.ways, "Penglin Long Pins · 2.54 mm"),
  size: { mm: [101.6, 11.5], source: "estimated", ref: "2.54 mm pitch. Pin length illustrative." },
  about: {
    manufacturer: "Penglin", model: "Long Pins", category: "cable", level: "functional",
    supply: "Passive", limitations: "Set 1-40 ways. Verify insertion depth and socket fit. No current rating assumed.",
  },
  open: ["No maker drawing, contact rating or exact pin lengths supplied."],
  caption: "Single-row breakaway male header",
  overview,
  splice: true,
  mount: { pins: p => p.id.endsWith("a"), choose: true, upright: true },
});
export default part;
