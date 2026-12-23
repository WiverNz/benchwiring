import type { Example, FourLanguages, Pin } from "./contract.ts";

// Cameras with their own picture buffer on a plain SPI bus. MISO is open while
// the camera is not selected, so it may share the bus with other parts.
export const spiLine = (name: "SCK" | "MOSI" | "MISO" | "CS"): Partial<Pin> => ({ dir: name === "MISO" ? "io" : "in", line: "SPI " + name, domain: "logic" });

// Free GPIOs of the controller boards for such a camera. Boot, USB and console
// pins stay out. On the ESP32-C3 the pump control GPIO5 stays free as well.
type Wiring = { type: string; settings?: Record<string, unknown>; name: string; pins: Record<"3V3" | "GND" | "SCK" | "MISO" | "MOSI" | "CS" | "SDA" | "SCL", string>; note: { en: string; ru: string } };
const boards: Wiring[] = [
  {
    type: "esp", name: "ESP32-C3-DevKitM-1",
    pins: { "3V3": "J1.2", GND: "J1.1", SCK: "J3.11", MISO: "J1.5", MOSI: "J1.11", CS: "J1.10", SDA: "J3.9", SCL: "J3.8" },
    note: { en: "SCK GPIO4, MISO GPIO3, MOSI GPIO10, CS GPIO1. These pins do not affect start or USB, and GPIO5 stays free for the pump.", ru: "SCK GPIO4, MISO GPIO3, MOSI GPIO10, CS GPIO1. Эти выводы не влияют на запуск и USB, а GPIO5 остаётся для насоса." },
  },
  {
    type: "esp32c6firebeetle", settings: { headers: true }, name: "FireBeetle 2 ESP32-C6",
    pins: { "3V3": "P2.2", GND: "P2.4", SCK: "P2.6", MISO: "P2.8", MOSI: "P2.7", CS: "P2.12", SDA: "P2.10", SCL: "P2.9" },
    note: { en: "The printed SPI contacts SCK, MO and MI with CS on GPIO18.", ru: "Подписанные контакты SPI: SCK, MO и MI, а CS на GPIO18." },
  },
  {
    type: "esp32s3firebeetle", settings: { headers: true }, name: "FireBeetle 2 ESP32-S3",
    pins: { "3V3": "P4.17", GND: "P4.15", SCK: "P4.13", MISO: "P4.11", MOSI: "P4.12", CS: "P4.6", SDA: "P4.9", SCL: "P4.10" },
    note: { en: "The printed SPI contacts SCK, MO and MI with CS on GPIO18. The camera socket of the board can stay in use.", ru: "Подписанные контакты SPI: SCK, MO и MI, а CS на GPIO18. Разъём камеры на плате при этом можно использовать." },
  },
  {
    type: "rp2350w", name: "Raspberry Pi Pico 2 W",
    pins: { "3V3": "36", GND: "38", SCK: "24", MISO: "26", MOSI: "25", CS: "27", SDA: "6", SCL: "7" },
    note: { en: "SPI0: SCK GP18, TX GP19, RX GP20, CS GP21. I²C0 on GP4 and GP5.", ru: "SPI0: SCK GP18, TX GP19, RX GP20, CS GP21. I²C0 на GP4 и GP5." },
  },
];
// The same camera on every board that has enough free pins.
export function spiCameraExamples(type: string, name: string, supply: string, sccb: boolean, notes: Example["notes"], only = boards.map((b) => b.type)): Example[] {
  return boards.filter((b) => only.includes(b.type)).map((b) => ({
    title: { en: `${name} on the ${b.name}`, ru: `${name} на ${b.name}` },
    parts: { mcu: { type: b.type, ...b.settings }, cam: { type } },
    links: ([["3V3", supply], ["GND", "GND"], ["SCK", "SCK"], ["MISO", "MISO"], ["MOSI", "MOSI"], ["CS", "CS"], ...(sccb ? [["SDA", "SDA"], ["SCL", "SCL"]] : [])] as [keyof Wiring["pins"], string][])
      .map(([a, b2]): [string, string] => ["mcu:" + b.pins[a], "cam:" + b2]),
    notes: [b.note, ...notes],
  }));
}
export const spiCameraUses: FourLanguages = [
  "Single pictures of plants from a small controller that has no camera interface and little memory.",
  "Отдельные снимки растений с маленького контроллера без интерфейса камеры и с небольшой памятью.",
  "Einzelne Pflanzenbilder mit einem kleinen Controller ohne Kameraschnittstelle und mit wenig Speicher.",
  "Fotos sueltas de plantas con un controlador pequeño sin interfaz de cámara y con poca memoria.",
];
