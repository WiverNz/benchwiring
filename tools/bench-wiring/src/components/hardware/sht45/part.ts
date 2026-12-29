import { definePart, from } from "../shared/contract.ts";
import { looseHeader, stemmaBox, stemmaPins } from "../shared/stemma.ts";
import { overview } from "./overview.ts";

const guide = "https://learn.adafruit.com/adafruit-sht40-temperature-humidity-sensor";
const board = "https://github.com/adafruit/Adafruit-SHT40-PCB";
const file = from(board + "/blob/main/Adafruit%20SHT45.brd");

export default looseHeader(definePart({
  type: "sht45",
  mpn: ["5665"],
  examples: [
    {
      title: { en: "SHT45 on I²C", ru: "SHT45 на шине I²C" },
      parts: { mcu: { type: "esp" }, sensor: { type: "sht45", headers: true } },
      links: [
        ["mcu:J1.2", "sensor:VIN"], ["mcu:J1.1", "sensor:GND"], ["mcu:J3.9", "sensor:SDA"], ["mcu:J3.8", "sensor:SCL"],
      ],
      notes: [
        { en: "GPIO6 is SDA and GPIO7 is SCL. Firmware may use other free GPIOs.", ru: "GPIO6 - SDA, GPIO7 - SCL. В прошивке можно выбрать другие свободные GPIO." },
      ],
    },
  ],
  name: "Adafruit SHT45 #5665",
  url: guide + "/pinouts",
  note: "Supply and signals share one level. Use 3.3 V at VIN with a 3.3 V controller.",
  box: stemmaBox,
  pins: stemmaPins.map((p) => ({ ...p })),
  size: { mm: [25.4, 17.78], source: "verified", ref: "Adafruit board file. STEMMA QT contacts drawn 2.54 mm instead of 1.0 mm apart" },
  ports: ["QT1", "QT2"].map((id) => ({ name: "STEMMA QT", pins: ["GND", "VIN", "SDA", "SCL"].map((p) => id + "." + p), kind: file("JST SH"), contacts: file(4), pitchMm: file(1) })),
  about: {
    manufacturer: "Adafruit",
    model: "5665",
    ic: "Sensirion SHT45",
    category: "sensor",
    level: "physical",
    supply: "3-5 V at VIN. The bare SHT45 chip takes 1.08-3.6 V, here it runs from the 3.3 V regulator",
    limitations: "I²C address 0x44, fixed. Avoid INA260 with A1 alone at 0x44. Two of them need separate buses or a multiplexer. 10 kΩ pull-ups go to VIN. Shipped with a loose header. Both STEMMA QT connectors and the header are the same nets.",
  },
  caption: "Air temperature and humidity",
  overview,
  roles: { SCL: "I²C SCL", SDA: "I²C SDA", "3Vo": "3.3 V output" },
  i2c: { addresses: [0x44], source: guide + "/pinouts", pullups: file(10000) },
  mount: { pins: (p) => p.contact === "pad", choose: true },
  artwork: {
    source: `[Adafruit 5665](https://www.adafruit.com/product/5665), [SHT45 schematic](${board}/blob/main/Adafruit%20SHT45.sch), [SHT45 PCB](${board}/blob/main/Adafruit%20SHT45.brd), [datasheet and fab prints](${guide}/downloads)`,
    detail: "Outline, holes, header and connector positions from `Adafruit SHT45.brd`. Sensor on its tongue in the middle. Small parts are illustrative",
  },
  texts: {
    "Supply and signals share one level. Use 3.3 V at VIN with a 3.3 V controller.": ["Питание и сигналы имеют один уровень. С контроллером на 3,3 В подавайте на VIN 3,3 В.", "Versorgung und Signale haben denselben Pegel. Mit einem 3,3-V-Controller 3,3 V an VIN anlegen.", "Alimentación y señales comparten nivel. Con un controlador de 3,3 V usa 3,3 V en VIN."],
    "Air temperature and humidity": ["Температура и влажность воздуха", "Lufttemperatur und Luftfeuchte", "Temperatura y humedad del aire"],
  },
}));
