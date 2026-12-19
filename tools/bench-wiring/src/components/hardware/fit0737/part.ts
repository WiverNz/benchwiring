import { definePart, ret } from "../shared/contract.ts";
import { overview } from "./overview.ts";

export default definePart({
  type: "fit0737",
  name: "DFRobot FIT0737",
  url: "https://www.dfrobot.com/product-2189.html",
  grid: [390, 128],
  k: 1.34,
  terminals: [
    ["A", 378, 78, "screw", "485 A", { label: "A+", bus: "A" }],
    ["B", 378, 50, "screw", "485 B", { label: "B-", bus: "B" }],
    ["USB", 8, 64, "port", "Host"],
    ["GND", 378, 22, "screw", "RS485 ground · isolation unverified", ret("pc")],
    ["5V", 378, 106, "screw", "5 V from USB host", { volts: 5, domain: "pc", source: true }],
  ],
  size: { mm: [83, 26], source: "verified", ref: "DFRobot product page" },
  about: {
    manufacturer: "DFRobot",
    model: "FIT0737",
    category: "communication",
    level: "physical",
    supply: "USB host",
    limitations: "USB stick with a pluggable 4-way screw block. Check A/B on unit. 5V comes from the host. No assumed isolation.",
  },
  caption: "USB → RS485",
  overview,
  through: [["A", "USB"], ["B", "USB"], ["5V", "USB"]],
  roles: { A: "RS485 A", B: "RS485 B", GND: "RS485 GND", "5V": "5 V output", USB: "USB" },
  ruled: true,
  artwork: {
    source: "[DFRobot product page](https://www.dfrobot.com/product-2189.html)",
    detail: "USB-A stick, TX/RX LEDs, pluggable block in the order GND, B-, A+, 5V",
  },
  texts: {
    "RS485 ground · isolation unverified": ["Общий RS485 · развязка не проверена", "RS485-Masse · Trennung ungeprüft", "Masa RS485 · aislamiento sin verificar"],
    "5 V from USB host": ["5 V от USB-хоста", "5 V vom USB-Host", "5 V del host USB"],
  },
});
