import { definePart, dfrobot, ret } from "../shared/contract.ts";
import { overview } from "./overview.ts";

export default definePart({
  type: "dfr0523",
  mpn: ["DFR0523"],
  interfaces: [
    { name: "PPM", pins: ["D"], note: "Servo style pulse input for speed and direction.", source: "https://wiki.dfrobot.com/dfr0523/" },
  ],
  name: "DFRobot DFR0523",
  url: dfrobot("dfr0523"),
  note: "Verify driver labels. Keep pump disconnected until startup safety is proven. Never use breadboard power.",
  grid: [664, 306],
  terminals: [
    ["D", 69, 66, "port", "PPM", { dir: "in" }],
    ["+", 96, 66, "port", "5-6 V", { domain: "pump", range: [5, 6] }],
    ["-", 123, 66, "port", "Pump return", ret("pump")],
    ["M+", 30, 170, "pad", "Motor +", { dir: "out" }],
    ["M-", 162, 170, "pad", "Motor −", { dir: "out" }],
  ],
  size: { mm: [67.5, 40.3], source: "verified", ref: "DFRobot pump drawing. Driver 27.4 × 28.7 mm shown separately", at: [230, 43, 425, 254] },
  about: {
    manufacturer: "DFRobot",
    model: "DFR0523",
    category: "actuator",
    level: "physical",
    supply: "5-6 V DC, 1.8 A continuous, 2.5 A peak",
    limitations: "Pump and PPM driver together. No 12 V or breadboard supply. Verify D thresholds and startup before use. M± are motor outputs.",
  },
  caption: "Peristaltic pump",
  overview,
  through: [["D", "M+"], ["D", "M-"], ["+", "M+"]],
  roles: { D: "Pump control", "+": "Pump supply", "-": "Pump GND" },
  ruled: true,
  driver: { input: "D", supply: "+", ground: "-" },
  ownRange: true,
  check({ volts, used, thin, warn }) {
    if (!used("+")) return;
    if (volts("+").some((v) => v < 5 || v > 6)) warn("pump-supply", "DFR0523 requires 5-6 V at +.", ["+"], true);
    if (thin("+")) warn("pump-path", "Keep pump power off breadboards, jumpers and the controller.", ["+"], true);
  },
  artwork: {
    source: "[DFRobot wiki](https://wiki.dfrobot.com/dfr0523/)",
    detail: "Pump head, motor and a separate rear view of the driver",
  },
  texts: {
    "Verify driver labels. Keep pump disconnected until startup safety is proven. Never use breadboard power.": ["Сверьте маркировку драйвера. Не подключайте насос, пока не подтверждена безопасность запуска. Не питайте его от макетной платы.", "Treiberbeschriftung prüfen. Pumpe erst nach Nachweis eines sicheren Starts anschließen. Nie über das Steckbrett versorgen.", "Comprueba el controlador. Mantén la bomba desconectada hasta verificar un arranque seguro. Nunca la alimentes desde la placa de pruebas."],
    "Peristaltic pump": ["Перистальтический насос", "Schlauchpumpe", "Bomba peristáltica"],
    "Pump return": ["Общий насоса", "Pumpenrückleiter", "Retorno de bomba"],
    "Motor +": ["Двигатель +", "Motor +", "Motor +"],
    "Motor −": ["Двигатель −", "Motor −", "Motor −"],
  },
});
