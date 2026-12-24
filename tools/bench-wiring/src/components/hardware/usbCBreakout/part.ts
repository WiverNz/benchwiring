import { definePart, from, pin, ret } from "../shared/contract.ts";
import { overview } from "./overview.ts";

const product = "https://www.adafruit.com/product/4090";
const board = "https://github.com/adafruit/Adafruit-USB-C-Downstream-Breakout";
const file = from(board);

// Pads of JP1 from left to right, seen from above with the port at the top.
// Positions, nets and the 5.1 kΩ resistors from the rev B board file.
const pads: [id: string, signal: string, attrs: Parameters<typeof pin>[5]][] = [
  ["CC2", "Configuration channel 2 · 5.1 kΩ to GND", {}],
  ["SBU1", "Sideband use 1", {}],
  ["D+", "USB data +", {}],
  ["D-", "USB data −", {}],
  ["CC1", "Configuration channel 1 · 5.1 kΩ to GND", {}],
  ["SBU2", "Sideband use 2", {}],
  ["VBUS", "USB VBUS from the host", { group: "VBUS" }],
  ["GND", "Return", { ...ret("logic"), group: "GND" }],
];

export default definePart({
  type: "usbCBreakout",
  mpn: ["4090"],
  open: [
    "The product page does not say whether a header comes with the board.",
  ],
  name: "Adafruit 4090 · USB-C breakout",
  url: product,
  note: "Passes VBUS of the host through without a regulator or fuse. The 5.1 kΩ resistors ask for 5 V only.",
  box: [128, 88],
  pins: [
    pin("USB", 64, 8, "USB-C port · VBUS of the host", "USB", { usb: { form: "USB-C", end: "port" }, group: "VBUS", contact: "port" }),
    ...pads.map(([id, signal, attrs], i) => pin(id, 8 + 16 * i, 72, signal, id, { contact: "pad", form: "hole", ...attrs })),
  ],
  size: { mm: [20.32, 13.97], source: "verified", ref: "Adafruit board file rev B. The product page gives 20.4 × 14.2 mm" },
  ports: [{ name: "Breakout pads", pins: pads.map(([id]) => id), contacts: file(8), pitchMm: file(2.54) }],
  about: {
    manufacturer: "Adafruit",
    model: "4090",
    category: "cable",
    level: "physical",
    supply: "VBUS of the upstream port, 5 V",
    limitations: "Downstream USB-C receptacle with eight pads at 2.54 mm: CC2, SBU1, D+, D-, CC1, SBU2, VBUS, GND. 5.1 kΩ from CC1 and CC2 to GND ask the host for 5 V and up to 1.5 A, whether it gives that depends on the host. No regulator, fuse or Power Delivery. Horizontal variant, other variants have other order numbers.",
  },
  caption: "USB-C socket on a small board",
  overview,
  roles: { USB: "USB-C port", VBUS: "USB 5 V", "D+": "USB D+", "D-": "USB D−" },
  artwork: {
    source: `[Adafruit 4090](${product}), [board file](${board})`,
    detail: "Outline, mounting holes, pad row and silkscreen from `Adafruit USB Type C Downstream Breakout rev B.brd`",
  },
  texts: {
    "Adafruit 4090 · USB-C breakout": ["Adafruit 4090 · плата с USB-C", "Adafruit 4090 · USB-C-Breakout", "Adafruit 4090 · placa USB-C"],
    "Passes VBUS of the host through without a regulator or fuse. The 5.1 kΩ resistors ask for 5 V only.": ["Передаёт VBUS хоста без стабилизатора и предохранителя. Резисторы 5,1 кОм запрашивают только 5 В.", "Leitet VBUS des Hosts ohne Regler oder Sicherung weiter. Die 5,1-kΩ-Widerstände fordern nur 5 V an.", "Pasa el VBUS del host sin regulador ni fusible. Las resistencias de 5,1 kΩ solo piden 5 V."],
    "USB-C port · VBUS of the host": ["Порт USB-C · VBUS хоста", "USB-C-Buchse · VBUS des Hosts", "Puerto USB-C · VBUS del host"],
    "Configuration channel 2 · 5.1 kΩ to GND": ["Канал конфигурации 2 · 5,1 кОм на GND", "Konfigurationskanal 2 · 5,1 kΩ nach GND", "Canal de configuración 2 · 5,1 kΩ a GND"],
    "Configuration channel 1 · 5.1 kΩ to GND": ["Канал конфигурации 1 · 5,1 кОм на GND", "Konfigurationskanal 1 · 5,1 kΩ nach GND", "Canal de configuración 1 · 5,1 kΩ a GND"],
    "Sideband use 1": ["Дополнительная линия SBU1", "Seitenbandleitung 1", "Línea auxiliar 1"],
    "Sideband use 2": ["Дополнительная линия SBU2", "Seitenbandleitung 2", "Línea auxiliar 2"],
    "USB VBUS from the host": ["USB VBUS от хоста", "USB-VBUS vom Host", "USB VBUS del host"],
    "Adafruit board file rev B. The product page gives 20.4 × 14.2 mm": ["Файл платы Adafruit, ревизия B. На странице товара 20,4 × 14,2 мм", "Adafruit-Platinendatei Rev. B. Die Produktseite nennt 20,4 × 14,2 mm", "Archivo de placa Adafruit rev. B. La página del producto da 20,4 × 14,2 mm"],
    "USB-C socket on a small board": ["Гнездо USB-C на маленькой плате", "USB-C-Buchse auf kleiner Platine", "Conector USB-C en una placa pequeña"],
    "Breakout pads": ["Контактные площадки", "Anschlusspads", "Pads de conexión"],
  },
});
