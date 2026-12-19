import { definePcbPart } from "../shared/pcb.ts";
import { overview } from "./overview.ts";

export default definePcbPart({
  type: "pcbTerminal",
  name: "4-way PCB terminal",
  note: "Placeholder. Choose a connector for your wires, current and housing.",
  area: [21.3, 11.4],
  body: [0.5, 0.7, 20.3, 10],
  // P1 to P4 are soldered to the board, 1 to 4 take the wires.
  pads: [
    ["P1", 3.00, 2, "Board side", undefined, { group: "way1", contact: "pad" }],
    ["1", 3.00, 9.6, "Wire side", undefined, { group: "way1", contact: "screw" }],
    ["P2", 8.08, 2, "Board side", undefined, { group: "way2", contact: "pad" }],
    ["2", 8.08, 9.6, "Wire side", undefined, { group: "way2", contact: "screw" }],
    ["P3", 13.16, 2, "Board side", undefined, { group: "way3", contact: "pad" }],
    ["3", 13.16, 9.6, "Wire side", undefined, { group: "way3", contact: "screw" }],
    ["P4", 18.24, 2, "Board side", undefined, { group: "way4", contact: "pad" }],
    ["4", 18.24, 9.6, "Wire side", undefined, { group: "way4", contact: "screw" }],
  ],
  ref: "Typical 5.08 mm screw terminal, not a selected part",
  about: {
    manufacturer: "Generic",
    model: "4-way PCB screw terminal, not selected",
    category: "production",
    level: "functional",
    supply: "Passive, rating of the actual part",
    limitations: "Each way joins its board side and its wire side. Current, wire size and sealing depend on the chosen part.",
  },
  caption: "Wires to a circuit board",
  overview,
  prefix: "J",
  splice: true,
  smallPins: false,
  texts: {
    "4-way PCB terminal": ["Клемма на плату, 4 контакта", "4-polige Leiterplattenklemme", "Borne para placa de 4 vías"],
    "Placeholder. Choose a connector for your wires, current and housing.": ["Условная деталь. Подберите разъём под свои провода, ток и корпус.", "Platzhalter. Stecker passend zu Leitungen, Strom und Gehäuse wählen.", "Marcador. Elige un conector para tus cables, corriente y caja."],
    "Wires to a circuit board": ["Провода к печатной плате", "Drähte an eine Platine", "Cables a una placa"],
    "Board side": ["Сторона платы", "Platinenseite", "Lado de la placa"],
    "Wire side": ["Сторона провода", "Leitungsseite", "Lado del cable"],
  },
});
