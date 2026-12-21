import { antennaClearance, esp32c3Needs, esp32c3Interfaces, esp32c3Pins, modulePad } from "../shared/esp32c3.ts";
import { definePcbPart, mm } from "../shared/pcb.ts";
import { overview } from "./overview.ts";

const datasheet = "https://documentation.espressif.com/esp32-c3-wroom-02_datasheet_en.pdf";
// Datasheet v1.7, figures 3-1 and 11-1. The module starts 0.5 mm inside the
// drawing, because its pads reach over the edge.
const names = ["3V3", "EN", "IO4", "IO5", "IO6", "IO7", "IO8", "IO9", "GND", "IO10", "RXD", "TXD", "IO18", "IO19", "IO3", "IO2", "IO1", "IO0", "GND"];
const edge = 0.5;
const place = (n: number): [number, number] =>
  n <= 9 ? [edge + 0.25, 7.1 + (n - 1) * 1.5] : n <= 18 ? [edge + 17.75, 19.1 - (n - 10) * 1.5] : [edge + 9.96, 13.3];

export default definePcbPart({
  type: "esp32c3wroom02",
  mpn: ["ESP32-C3-WROOM-02-N4"],
  interfaces: esp32c3Interfaces,
  name: "ESP32-C3-WROOM-02-N4",
  url: datasheet,
  note: "Bare SMD module. It needs a custom PCB with supply, reset and programming access.",
  area: [19, 20],
  body: [edge, 0, 18, 20],
  pads: names.map((label, i) => {
    const [signal, attrs] = modulePad(label);
    return [String(i + 1), ...place(i + 1), signal, label, attrs];
  }),
  ref: "Espressif datasheet v1.7, figures 10-1 and 11-1",
  about: {
    manufacturer: "Espressif",
    model: "ESP32-C3-WROOM-02-N4",
    category: "production",
    level: "physical",
    supply: "3.0-3.6 V, source of at least 500 mA",
    limitations: "SMD module, not a development board. 18 × 20 × 3.2 mm, 19 pads, 4 MB flash, chip revision v0.4, -40 to 85 °C. The datasheet lists no variant with chip revision v1.1 and no mark against new designs. GPIO2, GPIO8 and GPIO9 are strapping pins. Antenna needs 15 mm free space.",
  },
  caption: "Wi-Fi / BLE module with edge pads",
  overview,
  prefix: "U",
  mcu: esp32c3Pins,
  signalOnly: true,
  ruled: true,
  antenna: { area: [mm(edge), 0, mm(18), mm(6)], clearance: mm(antennaClearance) },
  needs: esp32c3Needs(datasheet, {
    id: "ordering",
    level: "design",
    source: datasheet,
    title: ["Ordering code and chip revision", "Код заказа и ревизия чипа", "Bestellcode und Chiprevision", "Código de pedido y revisión del chip"],
    why: [
      "N4 covers -40 to 85 °C, H4 up to 105 °C. Both use chip revision v0.4, while the MINI-1-N4X has v1.1. Ask Espressif about its future before choosing it.",
      "N4 рассчитан на температуру от -40 до 85 °C, H4 - до 105 °C. В обоих чип ревизии v0.4, а в MINI-1-N4X - v1.1. Перед выбором уточните планы у Espressif.",
      "N4 reicht von -40 bis 85 °C, H4 bis 105 °C. Beide nutzen Chiprevision v0.4, das MINI-1-N4X dagegen v1.1. Vor der Wahl bei Espressif nach der Zukunft fragen.",
      "N4 cubre de -40 a 85 °C y H4 hasta 105 °C. Ambos usan la revisión v0.4, mientras que el MINI-1-N4X tiene la v1.1. Pregunta a Espressif por su futuro antes de elegirlo.",
    ],
  }),
  descriptor: {
    fields: { production: { orderingCode: "ESP32-C3-WROOM-02-N4", lifecycle: "listed without a status mark", chip: "ESP32-C3", chipRevision: "v0.4", flashMB: 4, ambientC: [-40, 85], sizeMm: [18, 20, 3.2], checked: "2026-12-19", source: datasheet } },
  },
  artwork: {
    source: "[Datasheet v1.7](https://documentation.espressif.com/esp32-c3-wroom-02_datasheet_en.pdf)",
    detail: "18 castellated pads at 1.5 mm and nine center fields. The shield is drawn smaller so that the pads stay visible",
  },
  texts: {
    "Wi-Fi / BLE module with edge pads": ["Модуль Wi-Fi / BLE с краевыми площадками", "Wi-Fi-/BLE-Modul mit Randpads", "Módulo Wi-Fi / BLE con pads en el borde"],
  },
});
