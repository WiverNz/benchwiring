import { definePart, pin } from "../shared/contract.ts";
import { overview } from "./overview.ts";

export default definePart({
  type: "sh1106",
  open: [
    "Maker of the board, contact order, supply range and pull-ups.",
  ],
  examples: [
    {
      title: { en: "SH1106 on I²C", ru: "SH1106 на шине I²C" },
      parts: { mcu: { type: "esp" }, sensor: { type: "sh1106" } },
      links: [
        ["mcu:J1.2", "sensor:VCC"], ["mcu:J1.1", "sensor:GND"], ["mcu:J3.9", "sensor:SDA"], ["mcu:J3.8", "sensor:SCL"],
      ],
      notes: [
        { en: "GPIO6 is SDA and GPIO7 is SCL. Firmware may use other free GPIOs.", ru: "GPIO6 - SDA, GPIO7 - SCL. В прошивке можно выбрать другие свободные GPIO." },
        { en: "Read the labels on the board first. Contact order and supply range of this board are not confirmed.", ru: "Сначала сверьте надписи на плате. Порядок контактов и питание этой платы не подтверждены." },
      ],
    },
  ],
  name: "SH1106 OLED",
  url: "https://www.ktron.in/wp-content/uploads/2024/08/1.3-Inch-I2C-IIC-Blue-1.pdf",
  note: "Unverified PCB. Read labels and check supply and pull-ups.",
  box: [224, 212],
  pins: [
    pin("VCC", 88, 10, "Verify rating"),
    pin("GND", 104, 10, "Return", "GND", { volts: 0 }),
    pin("SCL", 120, 10, "I²C clock", "SCK", { dir: "od" }),
    pin("SDA", 136, 10, "I²C data", "SDA", { dir: "od" }),
  ],
  size: { mm: [35.4, 33.5], source: "estimated", ref: "DisplayModule DM-OLED13-637, same format. Actual PCB maker unconfirmed" },
  about: {
    manufacturer: "Binghe",
    model: "1.3″ SH1106 128×64",
    category: "display",
    level: "partial",
    supply: "Check PCB and pull-ups",
    limitations: "Reported VCC-first variant. Optional four-hole breadboard mount or visual carrier. Verify PCB order and pitch.",
  },
  caption: "OLED · I²C",
  overview,
  i2c: { addresses: [0x3c, 0x3d], source: "https://www.displayfuture.com/Display/datasheet/controller/SH1106.pdf" },
  roles: { VCC: "VCC", GND: "GND", SCL: "I²C SCL", SDA: "I²C SDA" },
  texts: {
    "Unverified PCB. Read labels and check supply and pull-ups.": ["Плата не проверена. Сверьте маркировку, питание и подтягивающие резисторы.", "Platine ungeprüft. Beschriftung, Versorgung und Pull-ups prüfen.", "Placa sin verificar. Revisa las etiquetas, la alimentación y las resistencias de polarización."],
    "Verify rating": ["Проверьте номинал", "Nennwert prüfen", "Verificar valor nominal"],
  },
  // Reference artwork only. The controller does not define a breakout footprint.
  mount: { pins: () => true, manual: true, inline: /^[a-j]/ },
  carrier: "breadboard",
  maleHeader: true,
  smallPins: true,
  unnamed: true,
  descriptor: { fields: { headerOrder: ["VCC", "GND", "SCL", "SDA"], mountRows: "a-j" } },
});
