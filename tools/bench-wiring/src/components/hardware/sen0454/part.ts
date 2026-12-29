import { definePart, ret } from "../shared/contract.ts";
import { overview } from "./overview.ts";

export default definePart({
  type: "sen0454",
  mpn: ["SEN0454"],
  interfaces: [
    { name: "Relay contact", pins: ["COM", "NO", "NC"], source: "https://www.dfrobot.com/product-2316.html" },
  ],
  open: [
    "Three documents give three different color lists for COM, NO and NC. Find them with a meter, dry and wet.",
    "State of the relay without supply. No fail-safe behavior is documented.",
  ],
  name: "DFRobot SEN0454",
  url: "https://www.dfrobot.com/product-2316.html",
  note: "Published relay wire colors disagree. Find COM, NO and NC with a meter, dry and wet, before wiring.",
  grid: [490, 300],
  terminals: [
    ["V+", 480, 60, "lead", "Red · 7-18 V", { domain: "leak", range: [7, 18] }],
    ["GND", 480, 105, "lead", "Black · return", ret("leak")],
    ["COM", 480, 150, "lead", "Blue · unverified", { domain: "relay" }],
    ["NO", 480, 195, "lead", "Green · unverified", { domain: "relay" }],
    ["NC", 480, 240, "lead", "Yellow · unverified", { domain: "relay" }],
  ],
  size: { mm: [47, 47], source: "verified", ref: "DFRobot product page", at: [0, 2, 296, 296] },
  about: {
    manufacturer: "DFRobot",
    model: "SEN0454",
    category: "sensor",
    level: "functional",
    supply: "7-18 V DC, below 30 mA",
    limitations: "Relay with COM, NO and NC, drawn after the DFRobot product page: blue COM, green NO, yellow NC. The Mouser overview of 2023-01-11 swaps green and yellow. The DFRobot sheet of 2021-08-12 at DigiKey has yellow COM, blue NC and white NO. Before GPIO use, verify isolation from both supply leads and check that wet, broken wire and loss of power all open the chosen loop. COM is not joined to GND here. Dry and wet states and fail-safe behavior are not modeled.",
  },
  caption: "Leak sensor",
  overview,
  through: [["COM", "NO"], ["COM", "NC"]],
  artwork: {
    source: "[DFRobot product page](https://www.dfrobot.com/product-2316.html), [Mouser overview with conflicting colors](https://www.mouser.com/pdfDocs/Product-Overview-DFRobot-SEN0454.pdf)",
    detail: "47 mm housing, two sensing pins, five stripped conductors. Relay colors after the product page, other documents differ",
  },
  texts: {
    "Published relay wire colors disagree. Find COM, NO and NC with a meter, dry and wet, before wiring.": ["Опубликованные цвета проводов реле расходятся. До монтажа найдите COM, NO и NC мультиметром, на сухом и мокром датчике.", "Veröffentlichte Relaisfarben widersprechen sich. COM, NO und NC vor dem Verdrahten messen, trocken und nass.", "Los colores publicados del relé no coinciden. Localiza COM, NO y NC con un medidor, en seco y mojado, antes de conectar."],
    "Leak sensor": ["Датчик протечки", "Lecksensor", "Sensor de fugas"],
    "Red · 7-18 V": ["Красный · 7-18 V", "Rot · 7-18 V", "Rojo · 7-18 V"],
    "Blue · unverified": ["Синий · не проверено", "Blau · ungeprüft", "Azul · sin verificar"],
    "Green · unverified": ["Зелёный · не проверено", "Grün · ungeprüft", "Verde · sin verificar"],
    "Yellow · unverified": ["Жёлтый · не проверено", "Gelb · ungeprüft", "Amarillo · sin verificar"],
  },
});
