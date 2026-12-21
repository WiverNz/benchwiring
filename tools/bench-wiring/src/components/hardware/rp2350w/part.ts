import { from } from "../shared/contract.ts";
import { defineDevBoard, devBoardHelp, type HeaderPin } from "../shared/devBoard.ts";
import { entry } from "../shared/help.ts";
import { overview } from "./overview.ts";

// Raspberry Pi Pico 2 W datasheet: figure 2 for the pinout, figure 3 for the
// dimensions, section 2.1 for the supply and control pins, section 2.2.1 for
// the antenna. The headered board has a keyed JST SH debug connector where the
// bare one has three holes. Its order follows the debug connector
// specification and the pads of the bare board, its place an official photo.
const datasheet = "https://datasheets.raspberrypi.com/picow/pico-2-w-datasheet.pdf";
const sheet = from(datasheet);
const functions: Record<number, string> = { 0: "UART0 TX", 1: "UART0 RX", 4: "I2C0 SDA", 5: "I2C0 SCL", 16: "SPI0 RX", 17: "SPI0 CSn", 18: "SPI0 SCK", 19: "SPI0 TX", 26: "ADC0", 27: "ADC1", 28: "ADC2" };
const gpio = (pin: number, n: number): HeaderPin => [String(pin), "GP" + n, n];
const ground = (pin: number): HeaderPin => [String(pin), "GND", "GND"];
const four = (pin: number, n: number) => [0, 1, 2, 3].map((i) => gpio(pin + i, n + i));

export default defineDevBoard({
  type: "rp2350w",
  name: "Raspberry Pi Pico 2 W with headers",
  url: datasheet,
  mm: [21, 51],
  ref: "Datasheet, figure 3. Without the USB port, which stands 1.3 mm out",
  rows: [
    { x: 10, y: 9, pins: [gpio(1, 0), gpio(2, 1), ground(3), ...four(4, 2), ground(8), ...four(9, 6), ground(13), ...four(14, 10), ground(18), gpio(19, 14), gpio(20, 15)] },
    { x: 122, y: 9, pins: [
      ["40", "VBUS", ["5 V rail", { volts: 5, group: "5V", domain: "logic" }]],
      ["39", "VSYS", ["1.8-5.5 V supply input", { range: [1.8, 5.5], domain: "logic" }]],
      ground(38),
      ["37", "3V3_EN", ["3.3 V regulator on, low switches it off", { dir: "in" }]],
      ["36", "3V3(OUT)", "3V3"],
      ["35", "ADC_VREF", ["ADC reference · filtered 3.3 V"]],
      gpio(34, 28),
      ["33", "AGND", ["Analog GND of the ADC", { volts: 0, domain: "logic" }]],
      gpio(32, 27), gpio(31, 26),
      ["30", "RUN", "RST"],
      gpio(29, 22), ground(28), gpio(27, 21), gpio(26, 20), gpio(25, 19), gpio(24, 18), ground(23), gpio(22, 17), gpio(21, 16),
    ] },
  ],
  headers: "soldered",
  extra: [
    ["SWCLK", "SWCLK", ["Debug clock", { domain: "logic" }], 68, 193, "JST-SH"],
    ["SWGND", "GND", "GND", 84, 193, "JST-SH"],
    ["SWDIO", "SWDIO", ["Debug data", { domain: "logic" }], 100, 193, "JST-SH"],
  ],
  usb: [{ id: "USB", x: 66, signal: "Micro-B · 5 V USB input" }],
  usbForm: "Micro-B",
  usbEdge: "top",
  functions,
  seats: /^[b-i]/,
  // 14 x 9 mm at the edge, where the datasheet allows no metal.
  antenna: { area: [22, 264, 88, 57], clearance: 0 },
  mcu: { supplies: ["40", "39", "36"], battery: ["39"], usbOnly: ["40"], buttons: ["BOOTSEL"] },
  ports: [
    { name: "Pins 1-20", pins: ["1", "20"], contacts: sheet(20), pitchMm: sheet(2.54) },
    { name: "Pins 21-40", pins: ["40", "21"], contacts: sheet(20), pitchMm: sheet(2.54) },
  ],
  about: {
    manufacturer: "Raspberry Pi",
    model: "Pico 2 W with headers",
    category: "controller",
    level: "physical",
    supply: "3.3 V logic. USB or 1.8-5.5 V at VSYS.",
    limitations: "Not the PicoScope of type pico. Use one supply, or add a diode as in the datasheet. Load 3V3(OUT) with less than 300 mA. Keep metal and copper away from the 14 x 9 mm antenna area opposite to USB. The debug connector is JST SH with 1.0 mm pitch, drawn wider. It takes no Dupont wire and does not supply the board. Its pin order on this version is not printed by the maker, only derived.",
  },
  caption: "Wi-Fi / Bluetooth controller, 40 pins",
  prefix: "mcu",
  overview,
  help: devBoardHelp(datasheet, {
    BOOTSEL: entry(0,
      "Hold it while connecting USB. The board then appears as a drive and takes a UF2 program file.",
      "Удерживайте при подключении USB. Плата появится как диск и примет файл программы UF2.",
      "Beim Anstecken von USB gedrückt halten. Die Platine erscheint dann als Laufwerk und nimmt eine UF2-Datei an.",
      "Mantenlo pulsado al conectar el USB. La placa aparece como unidad y acepta un archivo UF2."),
    "39": entry(0,
      "Main supply input for 1.8 to 5.5 V. USB feeds it through a diode. A second source needs its own diode, as the datasheet shows.",
      "Основной вход питания от 1,8 до 5,5 В. USB питает его через диод. Второму источнику нужен свой диод, как показано в документации.",
      "Haupteingang für 1,8 bis 5,5 V. USB speist ihn über eine Diode. Eine zweite Quelle braucht eine eigene Diode, siehe Datenblatt.",
      "Entrada principal de 1,8 a 5,5 V. El USB la alimenta a través de un diodo. Una segunda fuente necesita su propio diodo, como indica la hoja de datos."),
    "37": entry(0,
      "Enables the on-board 3.3 V regulator. Pulling it low switches off the controller and the 3V3 pin.",
      "Включает стабилизатор 3,3 В на плате. Низкий уровень отключает контроллер и вывод 3V3.",
      "Schaltet den 3,3-V-Regler der Platine ein. Low schaltet Controller und 3V3-Pin ab.",
      "Activa el regulador de 3,3 V de la placa. Un nivel bajo apaga el controlador y el pin 3V3."),
    "35": entry(0,
      "Reference and supply of the analog converter, filtered from 3.3 V. An external reference can be connected for better accuracy.",
      "Опорное напряжение и питание АЦП, отфильтровано от 3,3 В. Для большей точности можно подключить внешний источник.",
      "Referenz und Versorgung des ADC, gefiltert aus 3,3 V. Für mehr Genauigkeit ist eine externe Referenz möglich.",
      "Referencia y alimentación del ADC, filtrada de 3,3 V. Se puede conectar una referencia externa para mayor precisión."),
    "33": entry(0,
      "Ground reference for GPIO26 to GPIO28 as analog inputs. Without precise measurements it can be joined to GND.",
      "Опорная земля для аналоговых входов от GPIO26 до GPIO28. Если точность не важна, её можно соединить с GND.",
      "Massebezug für GPIO26 bis GPIO28 als Analogeingänge. Ohne genaue Messungen darf er mit GND verbunden werden.",
      "Masa de referencia para GPIO26 a GPIO28 como entradas analógicas. Si la precisión no importa, puede unirse a GND."),
    ...Object.fromEntries(["SWCLK", "SWDIO"].map((id) => [id, entry(0,
      "Line of the 3-pin JST SH debug connector for a debug probe. The connector does not supply the board.",
      "Линия трёхконтактного разъёма JST SH для отладчика. Питания на плату разъём не подаёт.",
      "Leitung des 3-poligen JST-SH-Anschlusses für eine Debug Probe. Der Anschluss versorgt die Platine nicht.",
      "Línea del conector JST SH de 3 contactos para una sonda de depuración. El conector no alimenta la placa.")])),
  }),
  artwork: {
    source: `[Pico 2 W datasheet](${datasheet}), [variants with headers](https://github.com/raspberrypi/documentation/blob/master/documentation/asciidoc/microcontrollers/pico-series/about_pico.adoc)`,
    detail: "Outline, 17.78 mm between the rows and pin order from figures 2 and 3. Debug connector by the [specification](https://pip.raspberrypi.com/documents/RP-008189-DS), its place measured in an official photo. Component outlines are illustrative",
  },
  texts: {
    "Raspberry Pi Pico 2 W with headers": ["Raspberry Pi Pico 2 W с выводами", "Raspberry Pi Pico 2 W mit Stiftleisten", "Raspberry Pi Pico 2 W con pines"],
    "Wi-Fi / Bluetooth controller, 40 pins": ["Контроллер Wi-Fi / Bluetooth, 40 выводов", "Wi-Fi / Bluetooth-Controller, 40 Pins", "Controlador Wi-Fi / Bluetooth, 40 pines"],
    "1.8-5.5 V supply input": ["Вход питания 1,8-5,5 В", "Versorgungseingang 1,8-5,5 V", "Entrada de alimentación de 1,8-5,5 V"],
    "3.3 V regulator on, low switches it off": ["Стабилизатор 3,3 В включён, низкий уровень отключает", "3,3-V-Regler ein, Low schaltet ihn ab", "Regulador de 3,3 V activo, nivel bajo lo apaga"],
    "ADC reference · filtered 3.3 V": ["Опорное напряжение АЦП · фильтр 3,3 В", "ADC-Referenz · gefilterte 3,3 V", "Referencia del ADC · 3,3 V filtrados"],
    "Analog GND of the ADC": ["Аналоговая земля АЦП", "Analoge Masse des ADC", "Masa analógica del ADC"],
    "Debug clock": ["Тактовая линия отладки", "Debug-Takt", "Reloj de depuración"],
    "Debug data": ["Линия данных отладки", "Debug-Daten", "Datos de depuración"],
    "Pins 1-20": ["Выводы 1-20", "Pins 1-20", "Pines 1-20"],
    "Pins 21-40": ["Выводы 21-40", "Pins 21-40", "Pines 21-40"],
  },
});
