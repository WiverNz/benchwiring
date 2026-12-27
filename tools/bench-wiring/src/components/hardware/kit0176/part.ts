import { definePart, pin, ret } from "../shared/contract.ts";
import { overview } from "./overview.ts";

const wiki = "https://wiki.dfrobot.com/kit0176";
const page = "https://www.dfrobot.com/product-2289.html";
const library = "https://github.com/DFRobot/DFRobot_HX711_I2C";

// Signal board of the kit, 31 x 37 mm. DFRobot publishes no contact positions.
// Here the load cell terminal lies along the upper edge in the order of the
// wiki and the Gravity connector along the lower one.
export default definePart({
  type: "kit0176",
  mpn: ["KIT0176"],
  interfaces: [
    { name: "I²C", pins: ["SDA", "SCL"], note: "An HX711 behind a microcontroller of the board. The firmware reads weights over I²C, not the HX711 clock and data lines.", source: library },
  ],
  modes: [
    { name: "Address", how: "A0=0 A1=0 gives 0x64, A0=1 A1=0 0x65, A0=0 A1=1 0x66, A0=1 A1=1 0x67. A new address works after a power cycle.", source: wiki },
    { name: "Calibration", how: "CAL starts the automatic calibration. Its LED flashes 3 times when it succeeds. RST tares the scale.", source: wiki },
  ],
  open: [
    "Where A0 and A1 are set, switch or solder pads.",
    "Order and colors of the Gravity cable, and the physical order of all contacts.",
    "Sensitivity, excitation and overload of the 1 kg cell of the kit.",
    "Pull-up resistors on SDA and SCL.",
  ],
  examples: [
    {
      title: { en: "KIT0176 on I²C", ru: "KIT0176 на шине I²C" },
      parts: { mcu: { type: "esp" }, scale: { type: "kit0176" } },
      links: [["mcu:J1.2", "scale:VCC"], ["mcu:J1.1", "scale:GND"], ["mcu:J1.4", "scale:SCL"], ["mcu:J1.5", "scale:SDA"]],
      notes: [
        { en: "GPIO2 is SCL and GPIO3 is SDA. Up to 4 boards share one bus with different addresses.", ru: "GPIO2 - SCL, GPIO3 - SDA. До 4 плат с разными адресами работают на одной шине." },
        { en: "The load cell of the kit goes to E+ E- S+ S-: red, black, green, white.", ru: "Тензодатчик набора подключается к E+ E- S+ S-: красный, чёрный, зелёный, белый." },
      ],
    },
  ],
  name: "DFRobot Gravity KIT0176",
  url: wiki,
  note: "Contact positions are not published. Check the printing on your board.",
  box: [196, 234],
  pins: [
    pin("E+", 52, 14, "Red · excitation +", "E+", { contact: "screw", dir: "supply" }),
    pin("E-", 82, 14, "Black · excitation -", "E-", { contact: "screw", ...ret("logic"), group: "GND" }),
    pin("S-", 112, 14, "White · signal -", "S-", { contact: "screw", dir: "in" }),
    pin("S+", 142, 14, "Green · signal +", "S+", { contact: "screw", dir: "in" }),
    pin("VCC", 62, 218, "3.3-5 V supply input", "VCC", { contact: "port", range: [3.3, 5], domain: "logic" }),
    pin("GND", 86, 218, "Return", "GND", { contact: "port", ...ret("logic"), group: "GND" }),
    pin("SCL", 110, 218, "I²C clock", "SCL", { contact: "port", dir: "od", follows: "VCC" }),
    pin("SDA", 134, 218, "I²C data", "SDA", { contact: "port", dir: "od", follows: "VCC" }),
  ],
  size: { mm: [31, 37], source: "verified", ref: "DFRobot wiki: signal board 31 × 37 mm. The assembled kit is 120 × 100 × 30 mm. Contact positions estimated" },
  ports: [
    { name: "Gravity connector", pins: ["VCC", "GND", "SCL", "SDA"] },
    { name: "Load cell terminal", pins: ["E+", "E-", "S-", "S+"] },
  ],
  about: {
    manufacturer: "DFRobot",
    model: "KIT0176",
    ic: "HX711",
    category: "sensor",
    level: "functional",
    supply: "3.3 V or 5 V, below 20 mA",
    limitations: "Kit with a 1 kg load cell, acrylic base and plates, feet and screws. The board reads the HX711 itself and answers on I²C at 0x64-0x67, set with A0 and A1. Range 1-1000 g, deviation below ±0.2 %. CAL calibrates automatically, RST tares. No power-down is documented. Pull-ups, the Gravity cable order and the exact place of each contact are not published.",
  },
  caption: "Scale kit, I²C, 1 kg",
  overview,
  roles: { VCC: "Sensor supply", GND: "Sensor GND", SCL: "I²C SCL", SDA: "I²C SDA", "E+": "Excitation +", "E-": "Excitation −", "S+": "Signal +", "S-": "Signal −" },
  i2c: { addresses: [0x64, 0x65, 0x66, 0x67], source: wiki },
  draws: [{ pin: "VCC", ma: 20, source: wiki }],
  artwork: {
    source: `[DFRobot KIT0176](${page}), [wiki](${wiki}), [library](${library})`,
    detail: "Signal board at its published size with terminal, Gravity connector, CAL and RST buttons and LED. Positions estimated",
  },
  texts: {
    "Contact positions are not published. Check the printing on your board.": ["Положение контактов не опубликовано. Сверьтесь с надписями на плате.", "Die Lage der Kontakte ist nicht veröffentlicht. Die Beschriftung der Platine prüfen.", "La posición de los contactos no está publicada. Comprueba la serigrafía de la placa."],
    "3.3-5 V supply input": ["Вход питания 3,3-5 В", "Versorgungseingang 3,3-5 V", "Entrada de alimentación de 3,3-5 V"],
    "Scale kit, I²C, 1 kg": ["Набор весов, I²C, 1 кг", "Waagen-Set, I²C, 1 kg", "Kit de báscula, I²C, 1 kg"],
  },
});
