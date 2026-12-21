import { definePart, from } from "../shared/contract.ts";
import { overview } from "./overview.ts";

const littelfuse = from("https://uk.rs-online.com/web/p/fuse-holders/8783882");

export default definePart({
  type: "fuse",
  similar: [{ manufacturer: "Littelfuse", mpn: "01500274Z", source: "https://www.littelfuse.com/products/fuses-overcurrent-protection/fuse-holders-fuse-blocks-accessories/fuse-holders/in-line-fuse-holders/150/150274" }],
  name: "Inline fuse holder 5 × 20 mm",
  url: "https://uk.rs-online.com/web/p/fuse-holders/8783882",
  note: "Drawn as an intact fuse. Place it close to the supply and check the rating printed on the fuse.",
  grid: [380, 76],
  terminals: [
    ["1", 8, 38, "lead", "Terminal 1", { group: "link" }],
    ["2", 372, 38, "lead", "Terminal 2", { group: "link" }],
  ],
  size: { mm: [40, 12], source: "estimated", ref: "Typical inline holder. Cable shortened", at: [64, 0, 252, 76] },
  ports: [{ name: "Fuse holder", pins: ["1", "2"], kind: littelfuse("5 × 20 mm"), maxVolts: littelfuse(250), maxAmps: littelfuse(10) }],
  about: {
    manufacturer: "Generic",
    model: "Inline holder for 5 × 20 mm fuses",
    category: "passive",
    level: "functional",
    supply: "Passive",
    limitations: "Enter the rating printed on the fuse. Wire size and breaking capacity are not checked.",
  },
  caption: "Fuse in a supply line",
  overview,
  through: [["1", "2"]],
  ruled: true,
  series: true,
  protection: { ends: ["1", "2"], current: true },
  artwork: {
    source: "[Littelfuse 150 series listing](https://uk.rs-online.com/web/p/fuse-holders/8783882)",
    detail: "Inline holder with wire leads. Typical outline",
  },
  texts: {
    "Inline fuse holder 5 × 20 mm": ["Проводной держатель предохранителя 5 × 20 мм", "Leitungs-Sicherungshalter 5 × 20 mm", "Portafusible en línea 5 × 20 mm"],
    "Drawn as an intact fuse. Place it close to the supply and check the rating printed on the fuse.": ["Показан как исправный. Ставьте рядом с источником и проверьте номинал на предохранителе.", "Als intakte Sicherung gezeichnet. Nahe an der Quelle einsetzen und den Aufdruck prüfen.", "Dibujado como fusible intacto. Colócalo cerca de la fuente y comprueba el valor impreso."],
    "Fuse in a supply line": ["Предохранитель в линии питания", "Sicherung in der Versorgung", "Fusible en la línea de alimentación"],
    "Fuse holder": ["Держатель предохранителя", "Sicherungshalter", "Portafusible"],
  },
});
