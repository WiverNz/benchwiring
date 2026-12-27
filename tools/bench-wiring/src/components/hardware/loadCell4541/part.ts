import { definePart, from } from "../shared/contract.ts";
import { loadCell } from "../shared/loadCell.ts";
import { overview } from "./overview.ts";

const page = "https://www.adafruit.com/product/4541";
const diagram = "https://cdn-shop.adafruit.com/product-files/4541/C14641+C14642+C14643+datasheet.png";
const cell = loadCell(75);

export default definePart({
  type: "loadCell4541",
  mpn: ["4541"],
  open: [
    "Excitation voltage, input resistance and overload are not published.",
    "Wire colors are not stated by Adafruit. Red, black, green and white is the order of its NAU7802 guide and not universal.",
    "The diagram covers cells of 1-10 kg. Check the capacity printed on the bar.",
  ],
  examples: [
    {
      title: { en: "5 kg cell on a NAU7802", ru: "Датчик 5 кг на NAU7802" },
      parts: { mcu: { type: "esp" }, adc: { type: "nau7802" }, cell: { type: "loadCell4541" } },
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
  name: "Adafruit load cell 5 kg #4541",
  url: page,
  note: "Wire colors are not documented by the maker. Verify each conductor before wiring.",
  grid: cell.grid,
  terminals: cell.terminals,
  size: { mm: [75, 12.7], source: "verified", ref: "Adafruit diagram, 75 × 12.7 × 12.7 mm. 200 mm cable shortened", at: cell.at },
  ports: [{ name: "Load cell", pins: ["E+", "E-", "S+", "S-"], contacts: from(diagram)(4) }],
  about: {
    manufacturer: "Adafruit",
    model: "4541",
    category: "sensor",
    level: "functional",
    supply: "Excitation from a bridge ADC. The range is not published",
    limitations: "Passive strain-gauge bridge for 5 kg, no amplifier: it needs a bridge ADC such as a NAU7802. 1.0 ± 0.1 mV/V, output resistance 1000 ± 10 Ω after the diagram of the 1-10 kg series. Four M4 holes: two pairs 10 mm apart, 44 mm between the inner holes. Fix one end and load the other in the direction of the arrow. Adafruit advises a cell for at least twice the largest load. Cable 200 mm.",
  },
  caption: "Load cell, 5 kg bar",
  overview,
  roles: cell.roles,
  tail: cell.tail,
  artwork: {
    source: `[Adafruit 4541](${page}), [diagram](${diagram})`,
    detail: "Aluminium bar from above at true size with four M4 holes after the diagram. Cable shortened",
  },
  texts: {
    "Wire colors are not documented by the maker. Verify each conductor before wiring.": ["Производитель не указывает цвета проводов. Перед подключением проверьте каждую жилу.", "Der Hersteller nennt keine Aderfarben. Vor dem Anschluss jede Ader prüfen.", "El fabricante no indica los colores. Verifica cada conductor antes de conectar."],
  },
});
