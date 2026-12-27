import { definePart, from } from "../shared/contract.ts";
import { loadCell } from "../shared/loadCell.ts";
import { overview } from "./overview.ts";

const page = "https://www.sparkfun.com/load-cell-5kg-straight-bar-tal220b.html";
const datasheet = "https://cdn.sparkfun.com/assets/e/5/f/5/6/TAL220B.pdf";
const sheet = from(datasheet);
const cell = loadCell(55);

export default definePart({
  type: "tal220b",
  mpn: ["SEN-14729"],
  similar: [{ manufacturer: "HT Sensor", mpn: "TAL220B", source: datasheet }],
  open: [
    "The datasheet covers 2-50 kg. Check the capacity printed on the bar.",
    "The excitation range of 3-10 V lies above the 2.4-3.0 V that a NAU7802 gives at its lower settings. The datasheet says nothing about operation below 3 V.",
  ],
  examples: [
    {
      title: { en: "TAL220B on a NAU7802", ru: "TAL220B на NAU7802" },
      parts: { mcu: { type: "esp" }, adc: { type: "nau7802" }, cell: { type: "tal220b" } },
      links: [
        ["mcu:J1.2", "adc:VIN"], ["mcu:J1.1", "adc:GND"], ["mcu:J1.4", "adc:SCL"], ["mcu:J1.5", "adc:SDA"],
        ["adc:E+", "cell:E+"], ["adc:E-", "cell:E-"], ["adc:A+", "cell:S+"], ["adc:A-", "cell:S-"],
      ],
      notes: [
        { en: "GPIO2 is SCL and GPIO3 is SDA. Firmware may use other free GPIOs.", ru: "GPIO2 - SCL, GPIO3 - SDA. В прошивке можно выбрать другие свободные GPIO." },
        { en: "Wire colors after the datasheet. Check them on your cell before you power it.", ru: "Цвета проводов по даташиту. Проверьте их на своём датчике до подачи питания." },
      ],
    },
  ],
  name: "SparkFun TAL220B 5 kg SEN-14729",
  url: page,
  note: "Loose stripped conductors. Verify each color before wiring.",
  grid: cell.grid,
  terminals: cell.terminals,
  size: { mm: [55, 12.7], source: "verified", ref: "TAL220B datasheet, 55 × 12.7 × 12.7 mm. 200 mm cable shortened", at: cell.at },
  ports: [{ name: "Load cell", pins: ["E+", "E-", "S+", "S-"], contacts: sheet(4) }],
  about: {
    manufacturer: "SparkFun",
    model: "SEN-14729",
    category: "sensor",
    level: "physical",
    supply: "3-10 V DC excitation",
    limitations: "Passive strain-gauge bridge for 5 kg, no amplifier: it needs a bridge ADC such as a NAU7802 or HX711. 1.0 ± 0.1 mV/V. Input resistance 1000 ± 10 Ω, output 1090 ± 10 Ω. Safe overload 120 % of the capacity, ultimate overload 150 %. Two M5 holes 40 mm apart. Fix one end and load the other. 4 conductors, 200 mm: red excitation +, black excitation -, green signal +, white signal -. Works from -10 to +55 °C.",
  },
  caption: "Load cell, 5 kg bar",
  overview,
  roles: cell.roles,
  tail: cell.tail,
  artwork: {
    source: `[SparkFun SEN-14729](${page}), [TAL220B datasheet](${datasheet})`,
    detail: "Aluminium bar from above at true size, two M5 holes 40 mm apart and the gauge area after the datasheet drawing. Cable shortened",
  },
  texts: {
    "Load cell, 5 kg bar": ["Тензодатчик, балка 5 кг", "Wägezelle, Biegebalken 5 kg", "Célula de carga, barra de 5 kg"],
  },
});
