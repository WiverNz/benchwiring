import { definePart } from "../shared/contract.ts";
import { overview } from "./overview.ts";

const listing = "https://www.reichelt.de/de/de/shop/produkt/kfz_sicherungshalter_minioto_32_v-229115";

export default definePart({
  type: "bladeFuseHolder",
  mpn: ["H7120"],
  open: [
    "Ordered as an inline holder for mini blade fuses, 32 V. A distributor lists an iMaXX holder with other fuse size and voltage, so read size and rating on the delivered part.",
    "Wire size, lead length and current rating are not confirmed.",
  ],
  name: "IMAXX H7120 · inline mini blade fuse holder",
  url: listing,
  note: "Drawn as an intact fuse. Takes mini blade fuses such as the FK1 3 A, not standard ATO blades. Enter the rating printed on the inserted fuse.",
  grid: [380, 76],
  terminals: [
    ["1", 8, 38, "lead", "Terminal 1", { group: "link" }],
    ["2", 372, 38, "lead", "Terminal 2", { group: "link" }],
  ],
  size: { mm: [40, 12], source: "estimated", ref: "Typical inline blade holder. Leads shortened", at: [64, 0, 252, 76] },
  about: {
    manufacturer: "IMAXX",
    model: "H7120",
    category: "passive",
    level: "functional",
    supply: "Passive",
    limitations: "Inline holder for mini blade fuses, to be checked on the part. Littelfuse 0297003.WXT is a MINI fuse. Check holder fit. Enter the rating of the inserted fuse. Wire size and breaking capacity are not checked.",
  },
  caption: "Mini blade fuse in a supply line",
  overview,
  through: [["1", "2"]],
  ruled: true,
  series: true,
  protection: { ends: ["1", "2"], current: true },
  artwork: {
    source: `[Distributor listing of iMaXX holders](${listing})`,
    detail: "Inline holder with a cap and two wire leads. Typical outline, not a drawing of this part",
  },
  texts: {
    "IMAXX H7120 · inline mini blade fuse holder": ["IMAXX H7120 · проводной держатель предохранителя mini blade", "IMAXX H7120 · Leitungshalter für Mini-Flachsicherungen", "IMAXX H7120 · portafusibles en línea para fusibles mini de cuchilla"],
    "Drawn as an intact fuse. Takes mini blade fuses such as the FK1 3 A, not standard ATO blades. Enter the rating printed on the inserted fuse.": ["Показан как исправный. Подходят предохранители mini blade, например FK1 3 А, но не стандартные ATO. Укажите номинал, напечатанный на вставленном предохранителе.", "Als intakte Sicherung gezeichnet. Nimmt Mini-Flachsicherungen wie FK1 3 A, keine Standard-ATO. Den Aufdruck der eingesetzten Sicherung eintragen.", "Dibujado como fusible intacto. Admite fusibles mini de cuchilla como el FK1 3 A, no ATO estándar. Introduce el valor impreso en el fusible colocado."],
    "Typical inline blade holder. Leads shortened": ["Типовой проводной держатель. Выводы укорочены", "Typischer Leitungshalter. Adern gekürzt", "Portafusibles en línea típico. Cables acortados"],
    "Mini blade fuse in a supply line": ["Предохранитель mini blade в линии питания", "Mini-Flachsicherung in der Versorgung", "Fusible mini de cuchilla en la alimentación"],
  },
});
