import { definePart, from } from "../shared/contract.ts";
import { looseHeader, stemmaBox, stemmaPins } from "../shared/stemma.ts";
import { overview } from "./overview.ts";

const guide = "https://learn.adafruit.com/adafruit-veml7700";
const board = "https://github.com/adafruit/Adafruit-VEML7700-PCB";
const file = from(board);

export default looseHeader(definePart({
  type: "veml7700",
  mpn: ["4162"],
  open: [
    "Boards made before April 2022 have no STEMMA QT connectors.",
  ],
  examples: [
    {
      title: { en: "VEML7700 on I²C", ru: "VEML7700 на шине I²C" },
      parts: { mcu: { type: "esp" }, sensor: { type: "veml7700", headers: true } },
      links: [
        ["mcu:J1.2", "sensor:VIN"], ["mcu:J1.1", "sensor:GND"], ["mcu:J3.9", "sensor:SDA"], ["mcu:J3.8", "sensor:SCL"],
      ],
      notes: [
        { en: "GPIO6 is SDA and GPIO7 is SCL. Firmware may use other free GPIOs.", ru: "GPIO6 - SDA, GPIO7 - SCL. В прошивке можно выбрать другие свободные GPIO." },
      ],
    },
  ],
  name: "Adafruit VEML7700 #4162",
  url: guide + "/pinouts",
  note: "Measures lux, not plant light in PPFD. Use 3.3 V at VIN with a 3.3 V controller.",
  box: stemmaBox,
  pins: stemmaPins.map((p) => ({ ...p })),
  size: { mm: [25.4, 17.78], source: "verified", ref: "Adafruit board file, STEMMA QT version. STEMMA QT contacts drawn 2.54 mm instead of 1.0 mm apart" },
  ports: ["QT1", "QT2"].map((id) => ({ name: "STEMMA QT", pins: ["GND", "VIN", "SDA", "SCL"].map((p) => id + "." + p), kind: file("JST SH"), contacts: file(4), pitchMm: file(1) })),
  about: {
    manufacturer: "Adafruit",
    model: "4162",
    ic: "Vishay VEML7700",
    category: "sensor",
    level: "physical",
    supply: "3-5 V at VIN",
    limitations: "I²C address 0x10, fixed. Two of them need separate buses or a multiplexer. Adjust gain and integration time for the light level. Up to about 120 klux. Lux follows the human eye and does not replace a PPFD sensor. 4.7 kΩ pull-ups go to VIN. Drawn as sold since April 2022. Older units are smaller and have no STEMMA QT connectors. #5378 is the right-angle version.",
  },
  caption: "Ambient light in lux",
  overview,
  roles: { SCL: "I²C SCL", SDA: "I²C SDA", "3Vo": "3.3 V output" },
  i2c: { addresses: [0x10], source: guide + "/pinouts", pullups: file(4700) },
  mount: { pins: (p) => p.contact === "pad", choose: true },
  artwork: {
    source: `[Adafruit 4162](https://www.adafruit.com/product/4162), [QT and original schematics](${guide}/downloads), [board file](${board})`,
    detail: "Outline, holes, header and connector positions from `Adafruit VEML7700 STEMMA QT.brd`, clear sensor with its window at the upper edge. Small parts are illustrative",
  },
  texts: {
    "Measures lux, not plant light in PPFD. Use 3.3 V at VIN with a 3.3 V controller.": ["Измеряет люксы, а не свет для растений в PPFD. С контроллером на 3,3 В подавайте на VIN 3,3 В.", "Misst Lux, nicht Pflanzenlicht in PPFD. Mit einem 3,3-V-Controller 3,3 V an VIN anlegen.", "Mide lux, no luz para plantas en PPFD. Con un controlador de 3,3 V usa 3,3 V en VIN."],
    "Ambient light in lux": ["Освещённость в люксах", "Umgebungslicht in Lux", "Luz ambiental en lux"],
  },
}));
