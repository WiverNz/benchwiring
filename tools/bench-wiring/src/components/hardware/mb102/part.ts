import { defineBoard } from "../shared/board.ts";
import { overview } from "./overview.ts";

export default defineBoard({
  type: "mb102",
  name: "Generic MB-102",
  url: "https://images.100y.com.tw/pdf_file/26-MB-102.pdf",
  box: [1040, 346],
  board: {
    dimensionsMm: [165, 55, 10], splitRails: false, columnStep: -16,
    print: "Representative portrait print, lowercase a–j, 1 and multiples of 5 to 60",
    photo: "https://images.100y.com.tw/pdf_file/26-MB-102.pdf",
  },
  size: { mm: [165, 55], source: "estimated", ref: "Representative MB-102 drawing" },
  about: {
    manufacturer: "Generic",
    model: "MB-102",
    category: "prototyping",
    level: "physical",
    supply: "Passive",
    limitations: "Representative continuous rails. Check the actual print and rail breaks.",
  },
  caption: "Representative variant",
  overview,
  texts: {
    "Representative variant": ["Типовой вариант", "Beispielvariante", "Variante de referencia"],
  },
});
