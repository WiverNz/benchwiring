import { definePart, dfrobot, from, ret, type Terminal } from "../shared/contract.ts";
import { overview } from "./overview.ts";

const wiki = from(dfrobot("sen0368"));

export default definePart({
  type: "sen0368",
  mpn: ["SEN0368"],
  interfaces: [
    { name: "Digital output", pins: ["IO2"], note: "Two levels, liquid or no liquid.", source: "https://wiki.dfrobot.com/sen0368/docs/19133" },
  ],
  modes: [
    { name: "Normal output", how: "IO1 high selects IO2 high for liquid and low for air in the maker example. The position of the jumper is not stored.", source: "https://wiki.dfrobot.com/sen0368/docs/19134" },
    { name: "Inverted output", how: "IO1 low selects IO2 low for liquid and high for air in the maker example. The position of the jumper is not stored.", source: "https://wiki.dfrobot.com/sen0368/docs/19134" },
  ],
  open: [
    "Voltage at IO2 for each position of the supply switch and the pull jumpers. Treat it as up to VIN.",
    "Size of the adapter board.",
  ],
  examples: [
    {
      title: { en: "Level sensor with a voltage divider", ru: "Датчик уровня с делителем напряжения" },
      parts: { mcu: { type: "esp" }, psu: { type: "dc12" }, jack: { type: "dcJackScrew" }, level: { type: "sen0368" }, cable: { type: "gravityCable", mount: "level" }, R1: { type: "resistor", ohms: 30000 }, R2: { type: "resistor", ohms: 10000 } },
      links: [
        ["psu:plug", "jack:jack"], ["jack:+", "cable:red"], ["jack:-", "cable:black"], ["cable:green", "R1:1"],
        ["R1:2", "R2:1"], ["R2:2", "jack:-"], ["R1:2", "mcu:J3.11"], ["jack:-", "mcu:J3.12"],
      ],
      notes: [
        { en: "Standalone example only. Check pin allocation and both levels first. 30 kΩ and 10 kΩ bring 12 V down to 3 V. Measure the level at IO2 first.", ru: "Отдельный пример. Проверьте назначение вывода и оба уровня. 30 кОм и 10 кОм понижают 12 В до 3 В. Сначала измерьте уровень на IO2." },
      ],
    },
  ],
  name: "DFRobot SEN0368",
  url: dfrobot("sen0368"),
  note: "Runs on 5-12 V. Measure IO2 before it goes to a 3.3 V controller, use a divider or level shifter if it is higher.",
  grid: [590, 340],
  terminals: [
    // Gravity connector in the order of the supplied cable: green, blue, black, red.
    ["IO2", 432, 326, "port", "Green · level signal", { dir: "out", follows: "VIN", form: "JST-2.0" }],
    ["IO1", 456, 326, "port", "Blue · output mode", { dir: "in", form: "JST-2.0" }],
    ["GND", 480, 326, "port", "Black · return", { ...ret("logic"), form: "JST-2.0" }],
    ["VIN", 504, 326, "port", "Red · 5-12 V", { range: [5, 12], form: "JST-2.0" }],
    // Lever terminals that hold the cable of the sensor.
    ...(["S-IO2", "S-IO1", "S-GND", "S-VCC"] as const).map((id, i): Terminal =>
      [id, 408 + i * 40, 112, "screw", ["Yellow · sensor IO2", "Black · sensor IO1", "Blue · sensor GND", "Brown · sensor supply"][i], { label: ["IO2", "IO1", "GND", "VOUT"][i] }]),
  ],
  size: { mm: [42, 34.5], source: "verified", ref: "DFRobot dimension drawing of the sensing head. The size of the adapter board is not published and estimated here", at: [0, 0, 264.6, 217.3] },
  ports: [
    { name: "Gravity connector", pins: ["IO2", "IO1", "GND", "VIN"], contacts: wiki(4) },
    { name: "Sensor terminals", pins: ["S-IO2", "S-IO1", "S-GND", "S-VCC"], contacts: wiki(4) },
  ],
  about: {
    manufacturer: "DFRobot",
    model: "SEN0368",
    category: "sensor",
    level: "functional",
    supply: "5-12 V DC",
    limitations: "One switching point, ±1.5 mm, for non-metallic walls of containers from 11 mm diameter. IO2 is the level signal, IO1 selects normal or inverted output. A slide switch marked 3V3, VOUT and VIN sets the sensor supply, two jumpers pull IO1 and IO2 up or down. The drawing does not store their positions. The level at IO2 for each position is not documented, measure it. Allow 500 ms for response. Increase sensitivity counterclockwise. Sensor head IP65, the adapter board is not protected.",
  },
  caption: "Liquid level through the tank wall",
  overview,
  through: [["VIN", "S-VCC"], ["GND", "S-GND"], ["IO1", "S-IO1"], ["IO2", "S-IO2"]],
  roles: { VIN: "Sensor supply", GND: "Sensor GND", IO1: "Output mode", IO2: "Level signal" },
  ruled: true,
  socket: ["IO2", "IO1", "GND", "VIN"],
  artwork: {
    source: "[DFRobot wiki](https://wiki.dfrobot.com/sen0368/), [pinout](https://wiki.dfrobot.com/sen0368/docs/19133), [wiring, sensitivity and polarity example](https://wiki.dfrobot.com/sen0368/docs/19134)",
    detail: "White head on its adhesive plate with sensitivity knob and light, cable, lever terminals, supply switch, two jumpers and Gravity connector. The adapter is turned so that the connector points down",
  },
  texts: {
    "Runs on 5-12 V. Measure IO2 before it goes to a 3.3 V controller, use a divider or level shifter if it is higher.": ["Питание 5-12 В. Измерьте IO2 до подключения к контроллеру на 3,3 В. Если уровень выше, поставьте делитель или преобразователь уровня.", "Läuft mit 5-12 V. IO2 messen, bevor er an einen 3,3-V-Controller geht. Bei höherem Pegel Teiler oder Pegelwandler verwenden.", "Funciona con 5-12 V. Mide IO2 antes de llevarlo a un controlador de 3,3 V. Si es mayor, usa un divisor o un adaptador de nivel."],
    "Liquid level through the tank wall": ["Уровень жидкости через стенку бака", "Füllstand durch die Tankwand", "Nivel de líquido a través de la pared"],
    "Green · level signal": ["Зелёный · сигнал уровня", "Grün · Füllstandssignal", "Verde · señal de nivel"],
    "Blue · output mode": ["Синий · режим выхода", "Blau · Ausgangsmodus", "Azul · modo de salida"],
    "Red · 5-12 V": ["Красный · 5-12 V", "Rot · 5-12 V", "Rojo · 5-12 V"],
    "Yellow · sensor IO2": ["Жёлтый · IO2 датчика", "Gelb · IO2 des Sensors", "Amarillo · IO2 del sensor"],
    "Black · sensor IO1": ["Чёрный · IO1 датчика", "Schwarz · IO1 des Sensors", "Negro · IO1 del sensor"],
    "Blue · sensor GND": ["Синий · GND датчика", "Blau · GND des Sensors", "Azul · GND del sensor"],
    "Brown · sensor supply": ["Коричневый · питание датчика", "Braun · Sensorversorgung", "Marrón · alimentación del sensor"],
    "Gravity connector": ["Разъём Gravity", "Gravity-Anschluss", "Conector Gravity"],
    "Sensor terminals": ["Клеммы датчика", "Sensorklemmen", "Bornes del sensor"],
  },
});
