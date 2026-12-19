import { definePart, pin } from "../shared/contract.ts";
import { overview } from "./overview.ts";

export default definePart({
  type: "sh1106",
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
