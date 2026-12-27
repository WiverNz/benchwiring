import { definePart, from, pin, ret } from "../shared/contract.ts";
import { overview } from "./overview.ts";

const wiki = "https://wiki.dfrobot.com/kit0176";
const page = "https://www.dfrobot.com/product-2289.html";
const library = "https://github.com/DFRobot/DFRobot_HX711_I2C";
// DFRobot swapped the two files: "dimension" holds the schematic V1.0 and
// "schematics" the board drawing V1.0.
const schematic = "https://dfimg.dfrobot.com/wiki/21077/KIT0176_weight-sensing-kit_dimension_v1.pdf";
const drawing = "https://dfimg.dfrobot.com/wiki/21077/KIT0176_weight-sensing-kit_schematics_v1.pdf";

// Signal board of the kit, 37 x 31 mm, after the board drawing V1.0. Terminal
// S+ S- E- E+ along the upper edge, Gravity connector SDA SCL GND VCC at the
// lower edge, drawn 24 units instead of 2.0 mm apart so that each can be chosen.
export default definePart({
  type: "kit0176",
  mpn: ["KIT0176"],
  interfaces: [
    { name: "I²C", pins: ["SDA", "SCL"], note: "An HX711 behind a microcontroller of the board. The firmware reads weights over I²C, not the HX711 clock and data lines.", source: library },
  ],
  modes: [
    { name: "Address", how: "DIP switch J1 with A1 and A0. A0=0 A1=0 gives 0x64, A0=1 A1=0 0x65, A0=0 A1=1 0x66, A0=1 A1=1 0x67. A new address works after a power cycle.", source: wiki },
    { name: "Calibration", how: "CAL starts the automatic calibration. Its LED flashes 3 times when it succeeds. RST tares the scale.", source: wiki },
  ],
  open: [
    "Excitation at E+: R6 and R10 of 10 kΩ set the HX711 regulator, which gives about 2.5 V by the HX711 formula. Not stated by DFRobot and not measured.",
    "Colors of the Gravity cable.",
    "Sensitivity, excitation and overload of the 1 kg cell of the kit.",
  ],
  examples: [
    {
      title: { en: "KIT0176 on I²C", ru: "KIT0176 на шине I²C" },
      parts: { mcu: { type: "esp" }, scale: { type: "kit0176" } },
      links: [["mcu:J1.2", "scale:VCC"], ["mcu:J1.1", "scale:GND"], ["mcu:J1.4", "scale:SCL"], ["mcu:J1.5", "scale:SDA"]],
      notes: [
        { en: "GPIO2 is SCL and GPIO3 is SDA. Up to 4 boards share one bus with different addresses.", ru: "GPIO2 - SCL, GPIO3 - SDA. До 4 плат с разными адресами работают на одной шине." },
        { en: "Give VCC 3.3 V: the Gravity side pulls SDA and SCL up to VCC.", ru: "Подайте на VCC 3,3 В: на стороне Gravity SDA и SCL подтянуты к VCC." },
        { en: "The load cell of the kit goes to E+ E- S+ S-: red, black, green, white.", ru: "Тензодатчик набора подключается к E+ E- S+ S-: красный, чёрный, зелёный, белый." },
      ],
    },
  ],
  name: "DFRobot Gravity KIT0176",
  url: wiki,
  note: "Contacts after the DFRobot board drawing. Check the printing on your board.",
  box: [233, 195],
  pins: [
    pin("S+", 84, 14, "Green · signal +", "S+", { contact: "screw", dir: "in" }),
    pin("S-", 106, 14, "White · signal -", "S-", { contact: "screw", dir: "in" }),
    pin("E-", 128, 14, "Black · excitation -", "E-", { contact: "screw", ...ret("logic"), group: "GND" }),
    pin("E+", 150, 14, "Red · excitation +", "E+", { contact: "screw", dir: "supply" }),
    pin("SDA", 80, 181, "I²C data", "SDA", { contact: "port", dir: "od", follows: "VCC" }),
    pin("SCL", 104, 181, "I²C clock", "SCL", { contact: "port", dir: "od", follows: "VCC" }),
    pin("GND", 128, 181, "Return", "GND", { contact: "port", ...ret("logic"), group: "GND" }),
    pin("VCC", 152, 181, "3.3-5 V supply input", "VCC", { contact: "port", range: [3.3, 5], domain: "logic" }),
  ],
  size: { mm: [37, 31], source: "verified", ref: "DFRobot board drawing V1.0, 37 × 31 mm. Gravity contacts drawn wider apart. The assembled kit is 120 × 100 × 30 mm" },
  ports: [
    { name: "Gravity connector", pins: ["SDA", "SCL", "GND", "VCC"], contacts: from(drawing)(4) },
    { name: "Load cell terminal", pins: ["S+", "S-", "E-", "E+"], contacts: from(drawing)(4) },
  ],
  about: {
    manufacturer: "DFRobot",
    model: "KIT0176",
    ic: "HX711",
    category: "sensor",
    level: "physical",
    supply: "3.3 V or 5 V, below 20 mA. A 3 V regulator feeds the board",
    limitations: "Kit with a 1 kg load cell, acrylic base and plates, feet and screws. The board reads the HX711 itself and answers on I²C at 0x64-0x67, set with DIP switch J1. Range 1-1000 g, deviation below ±0.2 %. CAL calibrates automatically, RST tares. SDA and SCL have 10 kΩ pull-ups to VCC, then 2N7002 level shifters to the 3 V side: at 5 V on VCC the bus is pulled to 5 V. No power-down is documented. Two mounting holes 30 mm apart.",
  },
  caption: "Scale kit, I²C, 1 kg",
  overview,
  roles: { VCC: "Sensor supply", GND: "Sensor GND", SCL: "I²C SCL", SDA: "I²C SDA", "E+": "Excitation +", "E-": "Excitation −", "S+": "Signal +", "S-": "Signal −" },
  // R8 and R9 of the schematic V1.0.
  i2c: { addresses: [0x64, 0x65, 0x66, 0x67], source: wiki, pullups: { value: 10000, source: schematic } },
  draws: [{ pin: "VCC", ma: 20, source: wiki }],
  artwork: {
    source: `[DFRobot KIT0176](${page}), [wiki](${wiki}), [board drawing](${drawing}), [schematic](${schematic}), [library](${library})`,
    detail: "Signal board after the board drawing V1.0: terminal, Gravity connector, DIP switch, RST and CAL, both mounting holes and the HX711. Small parts are illustrative",
  },
  texts: {
    "Contacts after the DFRobot board drawing. Check the printing on your board.": ["Контакты по чертежу платы DFRobot. Сверьтесь с надписями на своей плате.", "Kontakte nach der Platinenzeichnung von DFRobot. Die Beschriftung der Platine prüfen.", "Contactos según el plano de DFRobot. Comprueba la serigrafía de tu placa."],
    "3.3-5 V supply input": ["Вход питания 3,3-5 В", "Versorgungseingang 3,3-5 V", "Entrada de alimentación de 3,3-5 V"],
    "Scale kit, I²C, 1 kg": ["Набор весов, I²C, 1 кг", "Waagen-Set, I²C, 1 kg", "Kit de báscula, I²C, 1 kg"],
  },
});
