import { definePart, from, type Terminal } from "../shared/contract.ts";
import { overview } from "./overview.ts";

const dfrWiki = from("https://wiki.dfrobot.com/dfr0845/");
const dfrCable = from("https://www.dfrobot.com/product-2392.html");

// Insulation colors in plug position order. Colors identify conductors only.
const conductors = { green: "#1c9b5e", blue: "#2450a4", black: "#161c27", red: "#d9302c" };

export default definePart({
  type: "gravityCable",
  similar: [{ manufacturer: "DFRobot", mpn: "FIT0513", source: "https://www.dfrobot.com/product-1581.html" }],
  name: "Gravity 4-pin cable",
  url: "https://www.dfrobot.com/product-2392.html",
  note: "Functions follow the socket position, not the wire color. Connect with power off.",
  grid: [104, 60],
  terminals: Object.keys(conductors).flatMap((name, i): Terminal[] => [
    [String(i + 1), 16 + i * 24, 12, "port", "Plug position " + (i + 1), { group: "way" + (i + 1) }],
    [name, 16 + i * 24, 50, "port", "Crimped conductor · " + name, { group: "way" + (i + 1), wireEnd: "socket" }],
  ]),
  size: { mm: [9.9, 6], source: "compact", ref: "PH2.0 plug enlarged about 1.6 times so its contacts can be selected" },
  ports: [{ name: "Gravity plug", pins: ["1", "2", "3", "4"], kind: dfrWiki("PH2.0"), contacts: dfrCable(4) }],
  about: {
    manufacturer: "DFRobot",
    model: "Gravity-4pin UART cable, supplied with DFR0845",
    category: "cable",
    level: "physical",
    supply: "Passive",
    limitations: "White PH2.0 plug to four female Dupont ends. Socket position sets the function. Conductor length is illustrative.",
  },
  caption: "Plug to four Dupont sockets",
  overview,
  splice: true,
  mount: { pins: (p) => /^\d$/.test(p.id) },
  cable: { conductors, action: "Plug in the supplied 4-wire cable" },
  artwork: {
    source: "[Product packing list](https://www.dfrobot.com/product-2392.html), [connection diagram](https://dfimg.dfrobot.com/enshop/image/data/DFR0845/Connection-Diagram_0x0.png.webp), owner photo of 2026-12-18",
    detail: "White 4-pin plug, green, blue, black and red conductors, four female Dupont housings",
  },
  texts: {
    "Gravity 4-pin cable": ["Кабель Gravity, 4 контакта", "Gravity-Kabel, 4-polig", "Cable Gravity de 4 pines"],
    "Functions follow the socket position, not the wire color. Connect with power off.": ["Функция зависит от позиции в разъёме, а не от цвета провода. Подключайте без питания.", "Die Funktion folgt der Steckposition, nicht der Aderfarbe. Nur spannungsfrei stecken.", "La función depende de la posición en el conector, no del color. Conecta sin alimentación."],
    "Plug to four Dupont sockets": ["Штекер и четыре гнезда Dupont", "Stecker auf vier Dupont-Buchsen", "Conector a cuatro hembras Dupont"],
    "Plug position 1": ["Позиция 1 в штекере", "Steckerposition 1", "Posición 1 del conector"],
    "Crimped conductor · green": ["Обжатая жила · зелёная", "Gecrimpte Ader · grün", "Conductor engarzado · verde"],
    "Plug position 2": ["Позиция 2 в штекере", "Steckerposition 2", "Posición 2 del conector"],
    "Crimped conductor · blue": ["Обжатая жила · синяя", "Gecrimpte Ader · blau", "Conductor engarzado · azul"],
    "Plug position 3": ["Позиция 3 в штекере", "Steckerposition 3", "Posición 3 del conector"],
    "Crimped conductor · black": ["Обжатая жила · чёрная", "Gecrimpte Ader · schwarz", "Conductor engarzado · negro"],
    "Plug position 4": ["Позиция 4 в штекере", "Steckerposition 4", "Posición 4 del conector"],
    "Crimped conductor · red": ["Обжатая жила · красная", "Gecrimpte Ader · rot", "Conductor engarzado · rojo"],
    "Gravity plug": ["Штекер Gravity", "Gravity-Stecker", "Conector Gravity"],
  },
});
