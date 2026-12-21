import { defineBoard } from "../shared/board.ts";
import { overview } from "./overview.ts";

export default defineBoard({
  type: "prt12615",
  mpn: ["PRT-12615"],
  name: "SparkFun PRT-12615",
  url: "https://www.sparkfun.com/breadboard-full-size-bare.html",
  box: [1040, 342],
  railGap: 8,
  hint: "Hole IDs count 1-63 from the left with A at top left. The two printed scales run in opposite directions.",
  board: {
    dimensionsMm: [165.1, 54.29, 9.68], splitRails: true, columnStep: 16,
    print: "Opposing 0-60 scales every 5, IDs count from the left with A at top left",
    photo: "https://www.sparkfun.com/media/catalog/product/1/2/12615-02.jpg",
  },
  size: { mm: [165.1, 54.29], source: "verified", ref: "SparkFun PRT-12615 page" },
  about: {
    manufacturer: "SparkFun",
    model: "PRT-12615",
    category: "prototyping",
    level: "physical",
    supply: "Passive",
    limitations: "Split rails. Opposing printed scales. Use physical hole IDs.",
  },
  caption: "Split rails",
  overview,
  texts: {
    "Split rails": ["Раздельные шины", "Geteilte Schienen", "Carriles divididos"],
    "Hole IDs count 1-63 from the left with A at top left. The two printed scales run in opposite directions.": ["Если A вверху слева, отверстия нумеруются от 1 до 63 слева направо. Печатные шкалы направлены в разные стороны.", "Mit A oben links zählen die Loch-IDs von links von 1 bis 63. Die gedruckten Skalen laufen in entgegengesetzte Richtungen.", "Con A arriba a la izquierda, los ID van del 1 al 63 desde la izquierda. Las escalas impresas van en sentidos opuestos."],
  },
});
