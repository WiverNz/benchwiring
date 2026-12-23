import { definePart, from, pin, unitsPerMm, type Pin } from "../shared/contract.ts";
import { dvpSocket } from "../shared/dvp.ts";
import { spiLine } from "../shared/spiCamera.ts";
import { overview } from "./overview.ts";

// Nets from the schematic of the Sense expansion board V1.2.
const wiki = "https://wiki.seeedstudio.com/xiao_esp32s3_getting_started/";
const camera = "https://wiki.seeedstudio.com/xiao_esp32s3_camera_usage/";
const seeed = from(wiki);
const nets = ["IO7", "IO8", "IO9", "IO10", "IO11", "IO12", "IO13", "IO14", "IO15", "IO16", "IO17", "IO18", "IO21", "IO48", "IO47", "IO38", "IO39", "IO40", "IO41", "IO42"];
const port = (id: string, x: number, y: number, signal: string, label: string, attrs: Partial<Pin>) => pin(id, x, y, signal, label, { contact: "port", ...attrs });

export default definePart({
  type: "xiaoSenseCamera",
  interfaces: [
    { name: "DVP", pins: ["CAM"], note: "Camera socket. Settings run over GPIO39 and GPIO40, apart from the header.", source: camera },
    { name: "SPI", pins: ["SD.SCK", "SD.MISO", "SD.MOSI", "SD.CS"], note: "microSD card on GPIO7, GPIO8 and GPIO9 with CS on GPIO21.", source: wiki },
    { name: "PDM", pins: ["D11", "D12"], note: "Microphone clock on GPIO42, data on GPIO41.", source: wiki },
  ],
  modes: [
    { name: "Microphone in use", how: "Leave jumpers JP1 and JP2 closed. The pads D11 and D12 carry its signals.", source: wiki },
    { name: "Pads D11 and D12 free", how: "Cut JP1 and JP2. The microphone is then off.", source: wiki },
  ],
  open: [
    "Core voltage of the camera on the delivered unit: earlier boards have 1.3 V, boards after 2026-08-10 have 1.5 V.",
    "Camera in the package. It changed from OV2640 over OV3660 to OV5640.",
    "Positions of the parts on the board. They are drawn after pictures.",
  ],
  name: "XIAO ESP32-S3 Sense camera board",
  url: camera,
  note: "Sits on the back of a XIAO ESP32-S3 and is drawn beside it. It does not fit the XIAO ESP32-S3 Plus or the ESP32-C6.",
  box: [96, 112],
  pins: [
    port("CAM", 48, 24, "Camera socket, 24 contacts", "CAM", { form: "FPC", ...dvpSocket({
      AGND: "GND", DGND: "GND", SDA: "IO40", SCL: "IO39", VSYNC: "IO38", HREF: "IO47", PCLK: "IO13", XCLK: "IO10", AVDD: "2V8", DOVDD: "2V8", DVDD: "CORE",
      D2: "IO15", D3: "IO17", D4: "IO18", D5: "IO16", D6: "IO14", D7: "IO12", D8: "IO11", D9: "IO48",
    }, { volts: { AVDD: 2.8, DOVDD: 2.8, DVDD: 1.5 }, pullups: 4700 }) }),
    port("B2B", 48, 100, "Plug for the XIAO ESP32-S3, 30 contacts", "B2B", { form: "B2B", ribbon: {
      kind: "XIAO ESP32-S3 Sense, 30 contacts", gender: "plug", lines: [["GND", "GND"], ["3V3", "3V3"], ["VIN", "VIN"], ...nets.map((n): [string, string] => [n, n])],
    } }),
    port("SD.CS", 24, 60, "SPI CS of the card", "CS", { group: "IO21", ...spiLine("CS") }),
    port("SD.SCK", 40, 60, "SPI SCK of the card", "SCK", { group: "IO7", ...spiLine("SCK") }),
    port("SD.MISO", 56, 60, "SPI MISO of the card", "DO", { group: "IO8", ...spiLine("MISO") }),
    port("SD.MOSI", 72, 60, "SPI MOSI of the card", "DI", { group: "IO9", ...spiLine("MOSI") }),
    pin("D11", 8, 88, "Pad D11 · microphone clock", "D11", { contact: "pad", form: "pad", group: "IO42", dir: "in", line: "Microphone clock" }),
    pin("D12", 88, 88, "Pad D12 · microphone data", "D12", { contact: "pad", form: "pad", group: "IO41", dir: "out", line: "Microphone data" }),
  ],
  size: { mm: [15.3, 17.8], source: "verified", ref: "Seeed drawing of the expansion board V1.2", at: [0, 0, 15.3 * unitsPerMm, 17.8 * unitsPerMm] },
  ports: [
    { name: "Camera socket", pins: ["CAM"], kind: seeed("FPC") },
    { name: "Card slot", pins: ["SD.CS", "SD.SCK", "SD.MISO", "SD.MOSI"], kind: seeed("microSD") },
  ],
  about: {
    manufacturer: "Seeed Studio",
    model: "XIAO ESP32-S3 Sense expansion board",
    category: "camera",
    level: "physical",
    supply: "3.3 V from the XIAO, makes 2.8 V and the core voltage for the camera",
    limitations: "Part of the XIAO ESP32-S3 Sense, order number 113991115. Takes OV2640, OV3660 and OV5640 modules with a 24-contact cable. The card shares SPI with D8, D9 and D10 and has pull-ups there. GPIO21 also drives the LED of the XIAO. Raises deep-sleep current to milliamperes. Together 15 mm high, so plan the space above a breadboard.",
  },
  caption: "Camera, card slot and microphone",
  prefix: "exp",
  overview,
  ruled: true,
  smallPins: true,
  artwork: {
    source: `[Seeed wiki](${wiki}), [camera guide](${camera}), [schematic](https://files.seeedstudio.com/wiki/SeeedStudio-XIAO-ESP32S3/res/XIAO_ESP32S3_Exp_Board_v1.2_SCH_PDF_260810.pdf)`,
    detail: "Outline from the drawing, nets from the schematic. Camera socket, card slot, microphone and the plug on the underside are placed after pictures",
  },
  texts: {
    "Camera, card slot and microphone": ["Камера, слот карты и микрофон", "Kamera, Kartenslot und Mikrofon", "Cámara, ranura de tarjeta y micrófono"],
    "Sits on the back of a XIAO ESP32-S3 and is drawn beside it. It does not fit the XIAO ESP32-S3 Plus or the ESP32-C6.": ["Садится на обратную сторону XIAO ESP32-S3, здесь нарисована рядом. Не подходит к XIAO ESP32-S3 Plus и ESP32-C6.", "Sitzt auf der Rückseite eines XIAO ESP32-S3 und ist daneben gezeichnet. Passt nicht zum XIAO ESP32-S3 Plus oder ESP32-C6.", "Se monta en la parte trasera de un XIAO ESP32-S3 y se dibuja al lado. No sirve para el XIAO ESP32-S3 Plus ni el ESP32-C6."],
    "Plug for the XIAO ESP32-S3, 30 contacts": ["Вилка для XIAO ESP32-S3, 30 контактов", "Stecker für den XIAO ESP32-S3, 30 Kontakte", "Conector para el XIAO ESP32-S3, 30 contactos"],
    "SPI CS of the card": ["SPI CS карты", "SPI CS der Karte", "SPI CS de la tarjeta"],
    "SPI SCK of the card": ["SPI SCK карты", "SPI SCK der Karte", "SPI SCK de la tarjeta"],
    "SPI MISO of the card": ["SPI MISO карты", "SPI MISO der Karte", "SPI MISO de la tarjeta"],
    "SPI MOSI of the card": ["SPI MOSI карты", "SPI MOSI der Karte", "SPI MOSI de la tarjeta"],
    "Pad D11 · microphone clock": ["Площадка D11 · такт микрофона", "Pad D11 · Mikrofontakt", "Pad D11 · reloj del micrófono"],
    "Pad D12 · microphone data": ["Площадка D12 · данные микрофона", "Pad D12 · Mikrofondaten", "Pad D12 · datos del micrófono"],
    "Card slot": ["Слот карты", "Kartenslot", "Ranura de tarjeta"],
  },
});
