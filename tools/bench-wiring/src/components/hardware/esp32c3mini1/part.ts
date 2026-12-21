import { antennaClearance, esp32c3Needs, esp32c3Interfaces, esp32c3Pins, modulePad } from "../shared/esp32c3.ts";
import { definePcbPart, mm } from "../shared/pcb.ts";
import { overview } from "./overview.ts";

const datasheet = "https://documentation.espressif.com/esp32-c3-mini-1_datasheet_en.pdf";
// Datasheet v2.3, figures 3-1 and 11-1. Pads are numbered counterclockwise from
// the upper left, 49 is the center pad, 50 to 53 are the corners. Centers of the
// recommended land pattern in mm, from the upper left corner of the module.
const names: Record<number, string> = {
  3: "3V3", 5: "IO2", 6: "IO3", 8: "EN", 12: "IO0", 13: "IO1", 16: "IO10", 18: "IO4", 19: "IO5", 20: "IO6",
  21: "IO7", 22: "IO8", 23: "IO9", 26: "IO18", 27: "IO19", 30: "RXD", 31: "TXD",
};
const open = new Set([4, 7, 9, 10, 15, 17, 24, 25, 28, 29, 32, 33, 34, 35]);
const [cx, cy] = [6.6, 11];
function place(n: number): [number, number] {
  if (n <= 11) return [cx - 5.9, cy - 4 + (n - 1) * 0.8];
  if (n <= 24) return [cx - 4.8 + (n - 12) * 0.8, cy + 4.9];
  if (n <= 35) return [cx + 5.9, cy + 4 - (n - 25) * 0.8];
  if (n <= 48) return [cx + 4.8 - (n - 36) * 0.8, cy - 4.9];
  if (n === 49) return [cx, cy];
  return [cx + (n < 52 ? 5.95 : -5.95), cy + (n === 50 || n === 53 ? -4.95 : 4.95)];
}

export default definePcbPart({
  type: "esp32c3mini1",
  mpn: ["ESP32-C3-MINI-1-N4X"],
  interfaces: esp32c3Interfaces,
  name: "ESP32-C3-MINI-1-N4X",
  url: datasheet,
  note: "Bare SMD module. It needs a custom PCB with supply, reset and programming access.",
  area: [13.2, 16.6],
  body: [0, 0, 13.2, 16.6],
  pads: Array.from({ length: 53 }, (_, i) => {
    const n = i + 1;
    const label = names[n] ?? (open.has(n) ? "NC" : "GND");
    const [signal, attrs] = modulePad(label);
    return [String(n), ...place(n), signal, label, attrs];
  }),
  ref: "Espressif datasheet v2.3, figures 10-1 and 11-1",
  about: {
    manufacturer: "Espressif",
    model: "ESP32-C3-MINI-1-N4X",
    category: "production",
    level: "physical",
    supply: "3.0-3.6 V, source of at least 500 mA",
    limitations: "SMD module, not a development board. 13.2 × 16.6 × 2.4 mm, 53 pads, 4 MB flash, chip revision v1.1, -40 to 85 °C. Espressif marks this ordering code as recommended. GPIO2, GPIO8 and GPIO9 are strapping pins. Antenna needs 15 mm free space.",
  },
  caption: "Wi-Fi / BLE module for a PCB",
  overview,
  prefix: "U",
  mcu: esp32c3Pins,
  signalOnly: true,
  ruled: true,
  antenna: { area: [0, 0, mm(13.2), mm(5.4)], clearance: mm(antennaClearance) },
  needs: esp32c3Needs(datasheet, {
    id: "ordering",
    level: "design",
    source: datasheet,
    title: ["Ordering code for the temperature", "Код заказа под температуру", "Bestellcode für die Temperatur", "Código de pedido según la temperatura"],
    why: [
      "N4X covers -40 to 85 °C. H4X has the same pads and covers up to 105 °C. Both are marked as recommended. N4 and H4 without X are not for new designs.",
      "N4X рассчитан на температуру от -40 до 85 °C. У H4X те же площадки, он выдерживает до 105 °C. Оба помечены как рекомендуемые. N4 и H4 без X не для новых разработок.",
      "N4X reicht von -40 bis 85 °C. H4X hat dieselben Pads und reicht bis 105 °C. Beide sind als empfohlen markiert. N4 und H4 ohne X sind nicht für neue Entwürfe.",
      "N4X cubre de -40 a 85 °C. H4X tiene los mismos pads y llega a 105 °C. Ambos figuran como recomendados. N4 y H4 sin X no son para diseños nuevos.",
    ],
  }),
  descriptor: {
    fields: { production: { orderingCode: "ESP32-C3-MINI-1-N4X", lifecycle: "recommended", chip: "ESP32-C3FH4X", chipRevision: "v1.1", flashMB: 4, ambientC: [-40, 85], sizeMm: [13.2, 16.6, 2.4], checked: "2026-12-19", source: datasheet } },
  },
  artwork: {
    source: "[Datasheet v2.3](https://documentation.espressif.com/esp32-c3-mini-1_datasheet_en.pdf)",
    detail: "Land pattern with 48 edge pads at 0.8 mm, four corner pads and nine center fields. The shield is drawn smaller so that the pads stay visible",
  },
  texts: {
    "Wi-Fi / BLE module for a PCB": ["Модуль Wi-Fi / BLE для платы", "Wi-Fi-/BLE-Modul für eine Platine", "Módulo Wi-Fi / BLE para una placa"],
  },
});
