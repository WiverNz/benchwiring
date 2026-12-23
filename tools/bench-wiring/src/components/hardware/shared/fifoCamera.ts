import { pin, ret, type Pin } from "./contract.ts";
import { spiLine } from "./spiCamera.ts";

// Board of 24.4 x 34.1 mm with one row of eight pins, from the drawing of the
// Arducam Mini 2MP Plus. Copies follow the same outline and order.
export const fifoBox: [number, number] = [154, 215];
export const fifoPins = (range: [number, number]): Pin[] => ([
  ["CS", "SPI CS", spiLine("CS")],
  ["MOSI", "SPI MOSI", spiLine("MOSI")],
  ["MISO", "SPI MISO", spiLine("MISO")],
  ["SCK", "SPI SCK", spiLine("SCK")],
  ["GND", "Return", ret("logic")],
  ["VCC", "Camera supply", { range, domain: "logic" }],
  ["SDA", "I2C SDA, camera settings", { dir: "od", domain: "logic" }],
  ["SCL", "I2C SCL, camera settings", { dir: "od", domain: "logic" }],
] as [string, string, Partial<Pin>][]).map(([id, signal, attrs], i) => pin(id, 21 + 16 * i, 197, signal, id, { contact: "pad", form: "header", ...attrs }));
