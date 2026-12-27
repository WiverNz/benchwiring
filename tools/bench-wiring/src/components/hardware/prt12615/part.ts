import { defineBoard } from "../shared/board.ts";
import { overview } from "./overview.ts";

export default defineBoard({
  type: "prt12615",
  mpn: ["PRT-12615"],
  name: "SparkFun PRT-12615",
  url: "https://www.sparkfun.com/breadboard-full-size-bare.html",
  box: [1040, 342],
  railGap: 8,
  // Placed as the owner's board lies: printed 1 at the left, row a at the bottom.
  pose: { rotation: 180 },
  open: [
    "Whether the rails of the owner's board are split in the middle. SparkFun states split rails, but the printed lines of that board run unbroken.",
  ],
  hint: "Hole IDs count 1-63 from the left with row a at the top. The printed numbers count from the right: printed row n is hole ID 64-n.",
  board: {
    dimensionsMm: [165.1, 54.29, 9.68], splitRails: true, columnStep: 16,
    print: "a-j at both ends, 1 and every 5 to 60 on both sides, counted from the right with a at the top. IDs count from the left",
    // The owner's board, photographed 2026-12-27, differs from this photo of SparkFun,
    // which shows opposing 0-60 scales, upper-case letters and broken rail lines.
    photo: "https://www.sparkfun.com/media/catalog/product/1/2/12615-02.jpg",
  },
  size: { mm: [165.1, 54.29], source: "verified", ref: "SparkFun PRT-12615 page" },
  about: {
    manufacturer: "SparkFun",
    model: "PRT-12615",
    category: "prototyping",
    level: "physical",
    supply: "Passive",
    limitations: "Split rails after SparkFun. The rail lines of the owner's board run unbroken, so check with a continuity test whether its rails are split. Printed numbers count from the right. Use physical hole IDs.",
  },
  caption: "Split rails",
  overview,
  texts: {
    "Split rails": ["Раздельные шины", "Geteilte Schienen", "Carriles divididos"],
    "Hole IDs count 1-63 from the left with row a at the top. The printed numbers count from the right: printed row n is hole ID 64-n.": ["Если ряд a сверху, отверстия нумеруются от 1 до 63 слева направо. Напечатанные номера идут справа: напечатанный ряд n - это отверстие 64-n.", "Mit Reihe a oben zählen die Loch-IDs von links von 1 bis 63. Die gedruckten Zahlen zählen von rechts: gedruckte Reihe n ist Loch-ID 64-n.", "Con la fila a arriba, los ID van del 1 al 63 desde la izquierda. Los números impresos cuentan desde la derecha: la fila impresa n es el ID 64-n."],
  },
});
