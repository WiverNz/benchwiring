import { definePart, dfrobot, ret } from "../shared/contract.ts";
import { overview } from "./overview.ts";

export default definePart({
  type: "sen0601",
  mpn: ["SEN0601"],
  name: "DFRobot SEN0601",
  url: dfrobot("sen0601"),
  note: "Loose stripped conductors. Verify each color before wiring.",
  grid: [430, 136],
  terminals: [
    ["VCC", 420, 23, "lead", "Brown · 5-30 V", { domain: "sensor", range: [5, 30] }],
    ["GND", 420, 53, "lead", "Black · return", ret("sensor")],
    ["A", 420, 83, "lead", "Yellow · 485 A", { bus: "A" }],
    ["B", 420, 113, "lead", "Blue · 485 B", { bus: "B" }],
  ],
  size: { mm: [123, 45], source: "compact", ref: "DFRobot dimension drawing V1.0, drawn at 83 percent to leave room for its cable. 2 m cable shortened", at: [-682, -53, 643, 242] },
  about: {
    manufacturer: "DFRobot",
    model: "SEN0601",
    category: "sensor",
    level: "functional",
    supply: "5-30 V DC",
    limitations: "Four stripped conductors at the end of its own 2 m cable. Connect them to screw terminals directly. Modbus RTU, 8N1, address 1 and 9600 baud from the factory. Assign distinct addresses separately. Verify conductor colors.",
  },
  caption: "RS485 soil sensor",
  overview,
  roles: { VCC: "Sensor supply", GND: "Sensor GND", A: "RS485 A", B: "RS485 B" },
  ruled: true,
  bus: { supply: "VCC" },
  modbus: { address: 1, range: [1, 254], baud: 9600, rates: [2400, 4800, 9600], source: "https://wiki.dfrobot.com/sen0601/docs/21001" },
  tail: {
    tail: [300, 68],
    conductors: { VCC: "#8a5630", GND: "#161c27", A: "#f2cf2c", B: "#2b6fd6" },
  },
  artwork: {
    source: "[DFRobot wiki](https://wiki.dfrobot.com/sen0601/), [dimensions](https://dfimg.dfrobot.com/wiki/20509/SEN0601_soil-temperature-humidity-and-ec-sensor_dimension_V1.0.jpg)",
    detail: "Three probes, 123 × 45 mm body, four stripped conductors",
  },
  texts: {
    "Loose stripped conductors. Verify each color before wiring.": ["Отдельные зачищенные жилы. Перед подключением проверьте каждый цвет.", "Einzelne abisolierte Adern. Vor dem Anschluss jede Farbe prüfen.", "Conductores pelados sueltos. Verifica cada color antes de conectar."],
    "RS485 soil sensor": ["Датчик почвы RS485", "RS485-Bodensensor", "Sensor de suelo RS485"],
    "Brown · 5-30 V": ["Коричневый · 5-30 V", "Braun · 5-30 V", "Marrón · 5-30 V"],
    "Yellow · 485 A": ["Жёлтый · 485 A", "Gelb · 485 A", "Amarillo · 485 A"],
    "Blue · 485 B": ["Синий · 485 B", "Blau · 485 B", "Azul · 485 B"],
  },
});
