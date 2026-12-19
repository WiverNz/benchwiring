import { definePcbPart } from "../shared/pcb.ts";
import { overview } from "./overview.ts";

export default definePcbPart({
  type: "usbC",
  name: "USB-C receptacle",
  note: "Placeholder. Contacts are grouped by function and are not a footprint.",
  area: [10.4, 9],
  body: [0.73, 1.5, 8.94, 7.3],
  pads: [
    ["SHIELD", 1, 0.8, "Connector shield"],
    ["GND", 2.4, 0.8, "Return", undefined, { volts: 0, domain: "logic" }],
    ["CC1", 3.8, 0.8, "USB-C CC1"],
    ["D+", 5.2, 0.8, "USB D+"],
    ["D-", 6.6, 0.8, "USB D−"],
    ["CC2", 8, 0.8, "USB-C CC2"],
    ["VBUS", 9.4, 0.8, "USB 5 V input", undefined, { volts: 5, domain: "logic" }],
  ],
  ref: "Typical USB 2.0 receptacle, not a selected part",
  about: {
    manufacturer: "Generic",
    model: "USB-C receptacle for USB 2.0, not selected",
    category: "production",
    level: "partial",
    supply: "USB 5 V",
    limitations: "Grouped contacts instead of the 16-contact footprint. A device needs 5.1 kΩ from CC1 and from CC2 to ground.",
  },
  caption: "Power and USB data for a PCB",
  overview,
  prefix: "J",
  ruled: true,
  texts: {
    "USB-C receptacle": ["Гнездо USB-C", "USB-C-Buchse", "Conector hembra USB-C"],
    "Placeholder. Contacts are grouped by function and are not a footprint.": ["Условная деталь. Контакты сгруппированы по назначению, это не посадочное место.", "Platzhalter. Kontakte sind nach Funktion gruppiert und kein Footprint.", "Marcador. Los contactos están agrupados por función y no son una huella."],
    "Power and USB data for a PCB": ["Питание и данные USB для платы", "Versorgung und USB-Daten für eine Platine", "Alimentación y datos USB para una placa"],
    "Connector shield": ["Корпус разъёма", "Steckerschirm", "Blindaje del conector"],
    "USB 5 V input": ["Вход USB 5 В", "USB-Eingang 5 V", "Entrada USB de 5 V"],
  },
});
