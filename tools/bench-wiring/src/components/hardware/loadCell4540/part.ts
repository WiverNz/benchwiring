import { definePart } from "../shared/contract.ts";
import { loadCell } from "../shared/loadCell.ts";
import { overview } from "./overview.ts";

const page = "https://www.adafruit.com/product/4540";
const cell = loadCell(80);

export default definePart({
  type: "loadCell4540",
  mpn: ["4540"],
  open: [
    "Rated output, excitation voltage, bridge resistance, overload, holes and cable length are not on the product page. The linked datasheet file shows another product.",
    "Wire colors are not stated by Adafruit. Red, black, green and white is the order of its NAU7802 guide and not universal.",
  ],
  examples: [
    {
      title: { en: "1 kg cell on a NAU7802", ru: "Датчик 1 кг на NAU7802" },
      parts: { mcu: { type: "esp" }, adc: { type: "nau7802" }, cell: { type: "loadCell4540" } },
      links: [
        ["mcu:J1.2", "adc:VIN"], ["mcu:J1.1", "adc:GND"], ["mcu:J1.4", "adc:SCL"], ["mcu:J1.5", "adc:SDA"],
        ["adc:E+", "cell:E+"], ["adc:E-", "cell:E-"], ["adc:A+", "cell:S+"], ["adc:A-", "cell:S-"],
      ],
      notes: [
        { en: "GPIO2 is SCL and GPIO3 is SDA. Firmware may use other free GPIOs.", ru: "GPIO2 - SCL, GPIO3 - SDA. В прошивке можно выбрать другие свободные GPIO." },
        { en: "Check the wire colors on your cell before you power it.", ru: "Проверьте цвета проводов на своём датчике до подачи питания." },
      ],
    },
  ],
  name: "Adafruit load cell 1 kg #4540",
  url: page,
  note: "Wire colors are not documented by the maker. Verify each conductor before wiring.",
  grid: cell.grid,
  terminals: cell.terminals,
  size: { mm: [80, 12.7], source: "verified", ref: "Adafruit product page, 80.0 × 12.7 × 12.7 mm. Cable shortened", at: cell.at },
  about: {
    manufacturer: "Adafruit",
    model: "4540",
    category: "sensor",
    level: "functional",
    supply: "Excitation from a bridge ADC. The range is not published",
    limitations: "Passive strain-gauge bridge for 1 kg, no amplifier: it needs a bridge ADC such as a NAU7802. Fix one end through its mounting holes and load the other in the direction of the arrow. Adafruit advises a cell for at least twice the largest load. Electrical data, holes and cable length are not published. 29 g.",
  },
  caption: "Load cell, 1 kg bar",
  overview,
  roles: cell.roles,
  tail: cell.tail,
  artwork: {
    source: `[Adafruit 4540](${page})`,
    detail: "Aluminium bar from above at true size. No holes drawn, their positions are not published. Cable shortened",
  },
  texts: {
    "Load cell, 1 kg bar": ["Тензодатчик, балка 1 кг", "Wägezelle, Biegebalken 1 kg", "Célula de carga, barra de 1 kg"],
  },
});
