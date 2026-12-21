import { ret } from "../shared/contract.ts";
import { definePermaProto } from "../shared/solderBoard.ts";
import { overview } from "./overview.ts";

// Nets and positions follow the board file, in mm from the middle of the field.
const row = ["SDA", "SCL", "TXD", "RXD", "IO4", "IO17", "IO18", "IO27", "IO22", "IO23", "IO24", "IO25", "MOSI", "MISO", "SCLK", "CE0", "CE1", "IO5", "IO6", "IO12", "IO13", "IO16", "IO19", "IO20", "IO21"];
const signals = row.map((id, i) => ({ id, label: id.replace("IO", "#").replace("SCLK", "CLK"), x: -32.385 + i * 2.54, y: 24.384, signal: "Signal of the Pi", group: id }));
// Contacts 1 to 40 of the Pi. Odd numbers are the row nearer to the field.
const nets = [
  "3V3", "5V", "SDA", "5V", "SCL", "GND", "IO4", "TXD", "GND", "RXD", "IO17", "IO18", "IO27", "GND", "IO22", "IO23", "3V3", "IO24", "MOSI", "GND",
  "MISO", "IO25", "SCLK", "CE0", "GND", "CE1", "ID_SD", "ID_SC", "IO5", "GND", "IO6", "IO12", "IO13", "GND", "IO19", "IO16", "IO26", "IO20", "GND", "IO21",
];
const supply: Record<string, { volts: number; domain?: string }> = { "3V3": { volts: 3.3 }, "5V": { volts: 5 }, GND: ret("logic") };
const header = nets.map((net, i) => ({
  id: "P" + (i + 1), label: String(i + 1), x: -26.301 + Math.floor(i / 2) * 2.54, y: i % 2 ? 30.91 : 28.37, signal: net, group: net, ...supply[net],
}));
export default definePermaProto({
  type: "permaProtoHat",
  mpn: ["2310"],
  name: "Adafruit Perma-Proto HAT",
  url: "https://www.adafruit.com/product/2310",
  columns: 23,
  widthMm: 65,
  heightMm: 56.5,
  drills: [[-29, 24.75, 2.8], [29, 24.75, 2.8], [-29, -24.75, 2.8], [29, -24.75, 2.8]],
  shift: [14, 34],
  rails: [
    { id: "T+", y: -120, group: "3V3" },
    { id: "T-", y: -104, group: "GND" },
    { id: "B+", y: 104, from: 3, to: 15, group: "5V" },
    { id: "B-", y: 120, from: 3, to: 15, group: "GND" },
  ],
  // A slot in the board takes the place of one strip.
  without: ["a-e16"],
  extra: [...signals, ...header],
  print: { names: true },
  repo: "https://github.com/adafruit/Adafruit-Perma-Proto-HAT-PCB",
  about: {
    manufacturer: "Adafruit",
    model: "2310",
    category: "prototyping",
    level: "physical",
    supply: "Passive",
    limitations: "Rows, columns and header contacts are named here and not printed. Pads of the optional EEPROM are not drawn. Signals take 3.3 V only.",
  },
  caption: "Prototyping board for a Raspberry Pi",
  prefix: "PB",
  overview,
  texts: {
    "Adafruit Perma-Proto HAT": ["Adafruit Perma-Proto HAT", "Adafruit Perma-Proto HAT", "Adafruit Perma-Proto HAT"],
    "Signal of the Pi": ["Сигнал Pi", "Signal des Pi", "Señal de la Pi"],
    "Prototyping board for a Raspberry Pi": ["Макетная плата для Raspberry Pi", "Experimentierplatine für Raspberry Pi", "Placa de prototipos para Raspberry Pi"],
  },
});
