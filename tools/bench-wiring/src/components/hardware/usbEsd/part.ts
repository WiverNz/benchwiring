import { definePcbPart } from "../shared/pcb.ts";
import { overview } from "./overview.ts";

export default definePcbPart({
  type: "usbEsd",
  mpn: ["USBLC6-2SC6"],
  name: "ST USBLC6-2SC6",
  url: "https://www.st.com/resource/en/datasheet/usblc6-2.pdf",
  area: [4, 4.2],
  body: [1.2, 0.65, 1.6, 2.9],
  pads: [
    ["1", 0.7, 1.15, "ESD line 1", "I/O1", { group: "line1" }],
    ["2", 0.7, 2.1, "Return", "GND", { volts: 0, domain: "logic" }],
    ["3", 0.7, 3.05, "ESD line 2", "I/O2", { group: "line2" }],
    ["4", 3.3, 3.05, "ESD line 2", "I/O2", { group: "line2" }],
    ["5", 3.3, 2.1, "ESD reference supply", "VBUS"],
    ["6", 3.3, 1.15, "ESD line 1", "I/O1", { group: "line1" }],
  ],
  ref: "ST datasheet DS4260 rev 7, SOT23-6L package",
  about: {
    manufacturer: "STMicroelectronics",
    model: "USBLC6-2SC6",
    category: "production",
    level: "physical",
    supply: "Reference to VBUS",
    limitations: "Protects two data lines and VBUS against electrostatic discharge. Place it close to the connector. It is no fuse and no overvoltage regulator.",
  },
  caption: "ESD protection for USB lines",
  overview,
  prefix: "U",
  ruled: true,
  artwork: { source: "[ST datasheet](https://www.st.com/resource/en/datasheet/usblc6-2.pdf)", detail: "SOT23-6L with the pin order of the functional diagram" },
  texts: {
    "ESD protection for USB lines": ["Защита линий USB от статики", "ESD-Schutz für USB-Leitungen", "Protección ESD para líneas USB"],
    "ESD line 1": ["Защищаемая линия 1", "Geschützte Leitung 1", "Línea protegida 1"],
    "ESD line 2": ["Защищаемая линия 2", "Geschützte Leitung 2", "Línea protegida 2"],
    "ESD reference supply": ["Опорное питание защиты", "Referenzversorgung des Schutzes", "Alimentación de referencia"],
  },
});
