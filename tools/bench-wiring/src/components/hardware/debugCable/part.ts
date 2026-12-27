import { definePart, from, type Terminal } from "../shared/contract.ts";
import { overview } from "./overview.ts";

const docs = "https://www.raspberrypi.com/documentation/microcontrollers/debug-probe.html";
const product = "https://www.raspberrypi.com/products/debug-probe/";
const spec = "https://datasheets.raspberrypi.com/debug/debug-connector-specification.pdf";
const sheet = from(spec);

// Insulation colors in plug position order, after the Debug Probe documentation:
// pin 1 SC or RX, pin 2 GND, pin 3 SD or TX.
const conductors = { orange: "#ee7d22", black: "#161c27", yellow: "#f2cf2c" };

export default definePart({
  type: "debugCable",
  similar: [{ manufacturer: "Raspberry Pi", mpn: "Debug Probe, 3-pin JST to 0.1-inch header (female)", source: product }],
  open: [
    "The conductor colors come from a summary of the Debug Probe documentation. Check them on your cable.",
    "Cable length is not stated. The male version of this cable is not drawn.",
  ],
  name: "Raspberry Pi debug cable, JST SH to 3 female",
  url: docs,
  note: "Functions follow the plug position: 1 SWCLK, 2 GND, 3 SWDIO. Connect with power off.",
  grid: [64, 60],
  terminals: Object.keys(conductors).flatMap((name, i): Terminal[] => [
    [String(i + 1), 16 + i * 16, 12, "port", "Plug position " + (i + 1), { group: "way" + (i + 1) }],
    [name, 16 + i * 16, 50, "port", "Crimped conductor · " + name, { group: "way" + (i + 1), wireEnd: "socket" }],
  ]),
  size: { mm: [5.8, 4], source: "compact", ref: "JST SH 3-pin plug enlarged so that its contacts line up with the drawn socket, 2.54 instead of 1.0 mm apart" },
  ports: [{ name: "Debug plug", pins: ["1", "2", "3"], kind: sheet("JST SH, 1.0 mm"), contacts: sheet(3), pitchMm: sheet(1) }],
  about: {
    manufacturer: "Raspberry Pi",
    model: "3-pin JST to 0.1-inch header (female), supplied with the Debug Probe",
    category: "cable",
    level: "physical",
    supply: "Passive",
    limitations: "Keyed 3-pin JST SH plug to three female Dupont ends, straight through. Position 1 is SC (SWCLK) or UART RX of the target, 2 GND, 3 SD (SWDIO) or UART TX. The plug fits the debug socket of a Pico 2 WH one way round. Conductor length is illustrative.",
  },
  caption: "Debug plug to three Dupont sockets",
  overview,
  splice: true,
  mount: { pins: (p) => /^\d$/.test(p.id) },
  cable: { conductors, kind: "JST SH 3-pin debug", action: "Plug in the debug cable" },
  artwork: {
    source: `[Debug Probe documentation](${docs}), [debug connector specification](${spec})`,
    detail: "White 3-pin plug, orange, black and yellow conductors, three female Dupont housings",
  },
  texts: {
    "Raspberry Pi debug cable, JST SH to 3 female": ["Кабель отладки Raspberry Pi, JST SH на 3 гнезда", "Raspberry-Pi-Debugkabel, JST SH auf 3 Buchsen", "Cable de depuración Raspberry Pi, JST SH a 3 hembras"],
    "Functions follow the plug position: 1 SWCLK, 2 GND, 3 SWDIO. Connect with power off.": ["Назначение задаёт позиция в штекере: 1 SWCLK, 2 GND, 3 SWDIO. Подключайте без питания.", "Die Funktion folgt der Steckposition: 1 SWCLK, 2 GND, 3 SWDIO. Nur spannungsfrei stecken.", "La función depende de la posición: 1 SWCLK, 2 GND, 3 SWDIO. Conecta sin alimentación."],
    "Debug plug to three Dupont sockets": ["Штекер отладки и три гнезда Dupont", "Debugstecker auf drei Dupont-Buchsen", "Conector de depuración a tres hembras Dupont"],
    "Crimped conductor · orange": ["Обжатая жила · оранжевая", "Gecrimpte Ader · orange", "Conductor engarzado · naranja"],
    "Crimped conductor · yellow": ["Обжатая жила · жёлтая", "Gecrimpte Ader · gelb", "Conductor engarzado · amarillo"],
    "Debug plug": ["Штекер отладки", "Debugstecker", "Conector de depuración"],
  },
});
