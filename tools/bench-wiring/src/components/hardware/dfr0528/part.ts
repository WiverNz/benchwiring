import { definePart, from, pin, ret, type Pin } from "../shared/contract.ts";
import { overview } from "./overview.ts";

const wiki = "https://wiki.dfrobot.com/dfr0528";
const registers = "https://wiki.dfrobot.com/dfr0528/docs/19883";
const code = "https://wiki.dfrobot.com/dfr0528/docs/19884";
const product = "https://www.dfrobot.com/product-1932.html";
const drawing = "https://dfimg.dfrobot.com/wiki/19345/DFR0528_ups-hat-for-pi-zero_dimension_V1.0.jpg";
const data = from(wiki);

// Seen from above, the 40-pin header along the top edge as in the dimension
// drawing: even contacts on the outer row, pin 2 on the left. 6.3 units per mm.
// Board 65 × 30 mm, holes 58 × 23 mm apart. The header columns and rows follow
// the Raspberry Pi Zero layout, which the HAT has to match; the drawing gives
// no header coordinates.
const mm = (n: number) => Math.round(n * 6.3);
// The wiki names no contact of the 40-pin socket. These follow the Raspberry Pi
// header, which a HAT that powers the Pi and talks I²C has to use. Unconfirmed.
const nets = [
  "3V3", "5V", "SDA", "5V", "SCL", "GND", "IO4", "TXD", "GND", "RXD", "IO17", "IO18", "IO27", "GND", "IO22", "IO23", "3V3", "IO24", "MOSI", "GND",
  "MISO", "IO25", "SCLK", "CE0", "GND", "CE1", "ID_SD", "ID_SC", "IO5", "GND", "IO6", "IO12", "IO13", "GND", "IO19", "IO16", "IO26", "IO20", "GND", "IO21",
];
const attrs = (net: string): [string, Partial<Pin>] => {
  if (net === "5V") return ["5 V output to the Raspberry Pi header · pin inferred", { volts: 5, domain: "logic", group: "5V" }];
  if (net === "GND") return ["Return", { ...ret("logic"), group: "GND" }];
  if (net === "SDA") return ["I²C data of the board controller at 0x10 · pin inferred", { dir: "od", group: "SDA" }];
  if (net === "SCL") return ["I²C clock of the board controller at 0x10 · pin inferred", { dir: "od", group: "SCL" }];
  if (net === "3V3") return ["3.3 V of the Raspberry Pi, passed through · not made by this board", { group: "3V3" }];
  return ["Raspberry Pi signal, passed through", {}];
};
// Pin 3 and pin 5 keep the IDs SDA and SCL, which the I²C checks read. Pin 2
// is the 5 V source; pin 4 joins it through the group, so it is one source.
const ids: Record<number, string> = { 3: "SDA", 5: "SCL" };
const header = nets.map((net, i) => {
  const [signal, extra] = attrs(net);
  return pin(ids[i + 1] ?? "P" + (i + 1), mm(8.37) + 16 * Math.floor(i / 2), i % 2 ? 14 : 30, signal, String(i + 1), {
    contact: "pad", form: "header", ...extra, ...(i === 1 && { source: true }),
  });
});

export default definePart({
  type: "dfr0528",
  mpn: ["DFR0528"],
  open: [
    "The wiki gives no table of the 40-pin socket. 5 V on pins 2 and 4, GND, SDA on pin 3 and SCL on pin 5 follow the Raspberry Pi header and are not confirmed by DFRobot. Measure before wiring anything but a Raspberry Pi.",
    "The polarity of the PH2.0 battery socket is not documented. The solder contacts next to it are printed - and +. Battery plugs are sold with both pin orders: measure before plugging in.",
    "Charge voltage, standby current and how long the output holds when the input fails are not stated. The wiki states over 90 % conversion efficiency without a load point.",
    "Whether the MAX17043 fuel gauge itself also answers on the bus is not stated. The documented protocol is that of the board controller at 0x10.",
    "Over-charge, over-discharge and over-heating protection are listed as features without thresholds. The firmware cuts the 5 V output below 10 % (V1.0) or 5 % (V1.1 and later) of the battery.",
  ],
  interfaces: [
    { name: "I²C", pins: ["SDA", "SCL"], note: "Board controller at 0x10 with its own registers: 0x00 address, 0x01 PID 0xDF, 0x02 version, 0x03-0x04 battery voltage in 1.25 mV steps, 0x05-0x06 state of charge in 1/256 %. Not the native MAX17043 protocol.", source: registers },
  ],
  modes: [
    { name: "Function key", how: "Short press shows the charge on the five LEDs for 3 s. Long press over 2 s switches the 5 V output on or off (firmware V1.1 and later; V1.0 shows the charge for 10 s).", source: registers },
    { name: "Low battery", how: "Firmware V1.1 and later cut the 5 V output below 5 % and need a manual restart at 7 %; V1.2 restarts on its own at 7 % with a charger connected.", source: registers },
  ],
  examples: [
    {
      title: { en: "DFR0528 with a LaskaKit 5000 mAh cell feeding an ESP32-C3 board", ru: "DFR0528 с элементом LaskaKit 5000 мА·ч питает плату ESP32-C3" },
      parts: { ups: { type: "dfr0528" }, cell: { type: "rechargeableBattery", variant: { profile: "LA123067", polarity: "checked" } }, mcu: { type: "esp" } },
      links: [
        ["cell:+", "ups:BAT+"], ["cell:-", "ups:BAT-"], ["ups:P2", "mcu:J1.13"], ["ups:P6", "mcu:J1.15"],
      ],
      notes: [
        { en: "Measure the plug polarity of the cell against the - and + print on the board before plugging it in. Header pins 2 and 6 are inferred from the Raspberry Pi layout.", ru: "Перед подключением измерьте полярность штекера аккумулятора и сравните с маркировкой - и + на плате. Контакты 2 и 6 разъёма определены по раскладке Raspberry Pi." },
        { en: "Feed the board only through 5V here. Leave its USB socket empty.", ru: "Питайте плату только через 5V. USB-разъём платы оставьте свободным." },
        { en: "The cell takes the profile of LaskaKit LA123067 (6060100, 5000 mAh): 2 A charge and discharge through the JST-PH plug, 3.0 V cut-off. On the cell the 5 V output gives about 1.08 A, not 2 A. Polarity is marked checked only as an example: measure it on your cell.", ru: "Элемент использует профиль LaskaKit LA123067 (6060100, 5000 мА·ч): заряд и разряд до 2 А через штекер JST-PH, отсечка 3,0 В. От элемента выход 5 В даёт около 1,08 А, а не 2 А. Полярность отмечена как проверенная только для примера: измерьте её на своём элементе." },
      ],
    },
  ],
  name: "DFRobot DFR0528 · UPS HAT for Raspberry Pi Zero",
  url: wiki,
  note: "Measure the battery plug polarity against the - and + print before plugging in. The 40-pin assignment is inferred from the Raspberry Pi header, not documented.",
  box: [mm(65), mm(30)],
  pins: [
    ...header,
    pin("USB", mm(44), mm(30) - 8, "Micro-USB · 4.5-5.5 V charging input", "USB", { range: [4.5, 5.5], contact: "port", usb: { form: "Micro-B", end: "port" } }),
    pin("BAT+", 8, mm(19), "PH2.0 battery socket + · polarity not documented", "+", { contact: "port", form: "JST-2.0", group: "BAT+" }),
    pin("BAT-", 8, mm(19) + 18, "PH2.0 battery socket - · polarity not documented", "-", { ...ret("battery"), contact: "port", form: "JST-2.0", group: "BAT-" }),
    pin("PAD-", mm(9.5), mm(26), "Battery solder contact -", "-", { ...ret("battery"), contact: "pad", form: "pad", group: "BAT-" }),
    pin("PAD+", mm(12.5), mm(26), "Battery solder contact +", "+", { contact: "pad", form: "pad", group: "BAT+" }),
  ],
  size: { mm: [65, 30], source: "verified", ref: "DFRobot dimension drawing V1.0, holes 58 × 23 mm. Header columns after the Raspberry Pi Zero" },
  ports: [
    { name: "Battery socket", pins: ["BAT+", "BAT-"], kind: data("PH2.0-2P"), contacts: data(2), pitchMm: data(2) },
    { name: "Raspberry Pi 40-pin socket", pins: header.map((p) => p.id), contacts: data(40), pitchMm: { value: 2.54, source: "https://pinout.xyz/" } },
  ],
  about: {
    manufacturer: "DFRobot",
    model: "DFR0528",
    category: "power",
    level: "partial",
    supply: "4.5-5.5 V over Micro-USB, or one 3.7 V lithium cell",
    limitations: "UPS HAT for the Raspberry Pi Zero, also for Pi 2, 3 and A+. Charges one 3.7 V lithium cell at up to 1.6 A and gives 5 V at up to 2 A. Battery on a PH2.0-2P socket or solder contacts, no cell included. The board controller answers on I²C at 0x10 with its own registers; a MAX17043 measures the cell. Five charge LEDs, a charge LED and a function key. The power stage gets warm. The 40-pin assignment and the socket polarity are not documented.",
  },
  caption: "UPS with one lithium cell",
  overview,
  roles: { P2: "5 V output", P4: "5 V output", SDA: "I²C SDA", SCL: "I²C SCL", USB: "Charging input", "BAT+": "Battery +", "BAT-": "Battery -" },
  feed: true,
  i2c: { addresses: [0x10], source: registers },
  gives: [{ pin: "P2", ma: 2000, source: wiki }],
  // "3.7 Lithium Battery" and a 1.6 A maximum charge current. No charge end
  // voltage is documented, so the rules take the typical one of the chemistry.
  charger: { plus: "BAT+", minus: "BAT-", chemistries: ["lipo", "li-ion"], cells: 1, amps: data(1.6) },
  // 5 V at up to 2 A, "over 90%" efficiency. On battery the output also
  // depends on the current the cell may give at its cut-off.
  boost: { input: "BAT+", output: "P2", volts: 5, amps: data(2), efficiency: data(0.9) },
  artwork: {
    source: `[DFR0528 wiki](${wiki}), [product page](${product}), [dimension drawing](${drawing}), [example code](${code})`,
    detail: "Outline, holes, header row, charge LEDs, Micro-USB and the - + solder contacts after the dimension drawing. The PH2.0 socket at the left edge after the product photo. Positions of small parts are illustrative",
  },
  texts: {
    "DFRobot DFR0528 · UPS HAT for Raspberry Pi Zero": ["DFRobot DFR0528 · ИБП-плата для Raspberry Pi Zero", "DFRobot DFR0528 · USV-HAT für Raspberry Pi Zero", "DFRobot DFR0528 · HAT SAI para Raspberry Pi Zero"],
    "Measure the battery plug polarity against the - and + print before plugging in. The 40-pin assignment is inferred from the Raspberry Pi header, not documented.": [
      "Перед подключением измерьте полярность штекера аккумулятора и сравните с маркировкой - и +. Назначение 40-контактного разъёма выведено из раскладки Raspberry Pi и не документировано.",
      "Vor dem Einstecken die Polarität des Akkusteckers gegen den Aufdruck - und + messen. Die Belegung der 40-poligen Leiste ist aus dem Raspberry-Pi-Stecker abgeleitet, nicht dokumentiert.",
      "Antes de enchufar, mide la polaridad del conector de la batería frente a la serigrafía - y +. La asignación del conector de 40 pines se deduce del Raspberry Pi y no está documentada.",
    ],
    "5 V output to the Raspberry Pi header · pin inferred": ["Выход 5 В на разъём Raspberry Pi · контакт выведен", "5-V-Ausgang zur Raspberry-Pi-Leiste · Pin abgeleitet", "Salida de 5 V al conector del Raspberry Pi · pin deducido"],
    "I²C data of the board controller at 0x10 · pin inferred": ["Данные I²C контроллера платы по адресу 0x10 · контакт выведен", "I²C-Daten des Platinencontrollers an 0x10 · Pin abgeleitet", "Datos I²C del controlador de la placa en 0x10 · pin deducido"],
    "I²C clock of the board controller at 0x10 · pin inferred": ["Тактовый сигнал I²C контроллера платы по адресу 0x10 · контакт выведен", "I²C-Takt des Platinencontrollers an 0x10 · Pin abgeleitet", "Reloj I²C del controlador de la placa en 0x10 · pin deducido"],
    "3.3 V of the Raspberry Pi, passed through · not made by this board": ["3,3 В от Raspberry Pi, проходит насквозь · плата их не вырабатывает", "3,3 V des Raspberry Pi, durchgeführt · nicht von dieser Platine erzeugt", "3,3 V del Raspberry Pi, pasante · no los genera esta placa"],
    "Raspberry Pi signal, passed through": ["Сигнал Raspberry Pi, проходит насквозь", "Signal des Raspberry Pi, durchgeführt", "Señal del Raspberry Pi, pasante"],
    "Micro-USB · 4.5-5.5 V charging input": ["Micro-USB · вход зарядки 4,5-5,5 В", "Micro-USB · Ladeeingang 4,5-5,5 V", "Micro-USB · entrada de carga de 4,5-5,5 V"],
    "PH2.0 battery socket + · polarity not documented": ["Гнездо аккумулятора PH2.0 + · полярность не документирована", "Akkubuchse PH2.0 + · Polarität nicht dokumentiert", "Conector de batería PH2.0 + · polaridad no documentada"],
    "PH2.0 battery socket - · polarity not documented": ["Гнездо аккумулятора PH2.0 - · полярность не документирована", "Akkubuchse PH2.0 - · Polarität nicht dokumentiert", "Conector de batería PH2.0 - · polaridad no documentada"],
    "Battery solder contact -": ["Контакт для пайки аккумулятора -", "Lötkontakt Akku -", "Contacto de soldadura de batería -"],
    "Battery solder contact +": ["Контакт для пайки аккумулятора +", "Lötkontakt Akku +", "Contacto de soldadura de batería +"],
    "DFRobot dimension drawing V1.0, holes 58 × 23 mm. Header columns after the Raspberry Pi Zero": ["Чертёж DFRobot V1.0, отверстия 58 × 23 мм. Колонки разъёма по Raspberry Pi Zero", "DFRobot-Maßzeichnung V1.0, Löcher 58 × 23 mm. Leistenspalten nach dem Raspberry Pi Zero", "Plano de DFRobot V1.0, agujeros a 58 × 23 mm. Columnas del conector según el Raspberry Pi Zero"],
    "4.5-5.5 V over Micro-USB, or one 3.7 V lithium cell": ["4,5-5,5 В через Micro-USB или один литиевый элемент 3,7 В", "4,5-5,5 V über Micro-USB oder eine 3,7-V-Lithiumzelle", "4,5-5,5 V por Micro-USB o una celda de litio de 3,7 V"],
    "UPS HAT for the Raspberry Pi Zero, also for Pi 2, 3 and A+. Charges one 3.7 V lithium cell at up to 1.6 A and gives 5 V at up to 2 A. Battery on a PH2.0-2P socket or solder contacts, no cell included. The board controller answers on I²C at 0x10 with its own registers; a MAX17043 measures the cell. Five charge LEDs, a charge LED and a function key. The power stage gets warm. The 40-pin assignment and the socket polarity are not documented.": [
      "ИБП-плата для Raspberry Pi Zero, подходит и для Pi 2, 3 и A+. Заряжает один литиевый элемент 3,7 В током до 1,6 А и выдаёт 5 В до 2 А. Аккумулятор подключается к гнезду PH2.0-2P или к контактам для пайки, в комплект не входит. Контроллер платы отвечает по I²C на адресе 0x10 со своими регистрами; элемент измеряет MAX17043. Пять светодиодов заряда, светодиод зарядки и функциональная кнопка. Силовая часть нагревается. Назначение 40-контактного разъёма и полярность гнезда не документированы.",
      "USV-HAT für den Raspberry Pi Zero, auch für Pi 2, 3 und A+. Lädt eine 3,7-V-Lithiumzelle mit bis zu 1,6 A und liefert 5 V mit bis zu 2 A. Akku an einer PH2.0-2P-Buchse oder an Lötkontakten, keine Zelle enthalten. Der Platinencontroller antwortet per I²C an 0x10 mit eigenen Registern; ein MAX17043 misst die Zelle. Fünf Ladestands-LEDs, eine Lade-LED und eine Funktionstaste. Die Leistungsstufe wird warm. Belegung der 40-poligen Leiste und Polarität der Buchse sind nicht dokumentiert.",
      "HAT SAI para el Raspberry Pi Zero, también para Pi 2, 3 y A+. Carga una celda de litio de 3,7 V con hasta 1,6 A y da 5 V con hasta 2 A. Batería en un conector PH2.0-2P o en contactos de soldadura, sin celda incluida. El controlador de la placa responde por I²C en 0x10 con registros propios; un MAX17043 mide la celda. Cinco LED de carga, un LED de carga en curso y una tecla de función. La etapa de potencia se calienta. La asignación del conector de 40 pines y la polaridad del conector no están documentadas.",
    ],
    "UPS with one lithium cell": ["ИБП с одним литиевым элементом", "USV mit einer Lithiumzelle", "SAI con una celda de litio"],
  },
});
