import { definePart, dfrobot, from, type Terminal } from "../shared/contract.ts";
import { overview } from "./overview.ts";

const wiki = from(dfrobot("dfr0457"));

// Insulation colors in plug position order, as on the supplied cable: position
// 1 green, 2 red, 3 black. Colors identify conductors only.
const conductors = { green: "#1c9b5e", red: "#d9302c", black: "#161c27" };
// Plug positions 0, 16 and 33 units apart, the PH2.0 socket of the DFR0457 as
// drawn. The far ends sit in one 2.54 mm housing, 16 units apart.
const plug = [8, 24, 41];

export default definePart({
  type: "gravityCable3",
  name: "Gravity 3-pin cable",
  url: dfrobot("dfr0457"),
  open: ["The cable and housing are not listed as a product of their own. Check the colors and the housing on your cable."],
  note: "Functions follow the socket position, not the wire color. Connect with power off.",
  grid: [64, 50],
  terminals: Object.keys(conductors).flatMap((name, i): Terminal[] => [
    [String(i + 1), 8, plug[i], "port", "Plug position " + (i + 1), { group: "way" + (i + 1) }],
    [name, 56, plug[i], "port", "Crimped conductor · " + name, { group: "way" + (i + 1), wireEnd: "socket" }],
  ]),
  size: { mm: [6, 8], source: "compact", ref: "PH2.0 plug drawn at the pitch of the drawn DFR0457 socket" },
  ports: [{ name: "Gravity plug", pins: ["1", "2", "3"], kind: wiki("PH2.0"), contacts: wiki(3) }],
  about: {
    manufacturer: "DFRobot",
    model: "Gravity 3-pin cable, supplied with DFR0457",
    category: "cable",
    level: "physical",
    supply: "Passive",
    limitations: "White PH2.0-3P plug to one 3-way female 2.54 mm housing. Socket position sets the function, on the DFR0457 signal, not connected and GND. The housing fits a 3-pin male header either way round. Conductor length is illustrative.",
  },
  caption: "Plug to one 3-way Dupont housing",
  overview,
  splice: true,
  mount: { pins: (p) => /^\d$/.test(p.id) },
  cable: { conductors, kind: "Gravity 3-pin", action: "Plug in the supplied 3-wire cable", housing: { at: [150, 8], step: [0, 16] } },
  artwork: {
    source: "[DFR0457 wiki](https://wiki.dfrobot.com/dfr0457/), owner photo of 2027-01-02",
    detail: "White 3-pin plug, green, red and black conductors, one black 3-way female housing",
  },
  texts: {
    "Gravity 3-pin cable": ["Кабель Gravity, 3 контакта", "Gravity-Kabel, 3-polig", "Cable Gravity de 3 pines"],
    "Plug to one 3-way Dupont housing": ["Штекер и колодка Dupont на 3 гнезда", "Stecker auf ein 3-fach-Dupont-Gehäuse", "Conector a una carcasa Dupont de 3 vías"],
    "PH2.0 plug drawn at the pitch of the drawn DFR0457 socket": ["Штекер PH2.0 нарисован с шагом нарисованного разъёма DFR0457", "PH2.0-Stecker im Raster der gezeichneten DFR0457-Buchse", "Conector PH2.0 dibujado al paso del conector del DFR0457"],
    "Gravity 3-pin cable, supplied with DFR0457": ["Кабель Gravity на 3 контакта из комплекта DFR0457", "Gravity-Kabel, 3-polig, beim DFR0457 dabei", "Cable Gravity de 3 pines incluido con el DFR0457"],
    "White PH2.0-3P plug to one 3-way female 2.54 mm housing. Socket position sets the function, on the DFR0457 signal, not connected and GND. The housing fits a 3-pin male header either way round. Conductor length is illustrative.": ["Белый штекер PH2.0-3P и одна колодка на 3 гнезда с шагом 2,54 мм. Назначение задаёт место в разъёме, у DFR0457 это сигнал, не подключён и GND. Колодка надевается на гребёнку из 3 штырей любой стороной. Длина проводов условная.", "Weißer PH2.0-3P-Stecker auf ein 3-fach-Buchsengehäuse mit 2,54 mm. Die Position in der Buchse bestimmt die Funktion, am DFR0457 Signal, nicht belegt und GND. Das Gehäuse passt in beiden Richtungen auf eine 3-polige Stiftleiste. Aderlänge nur zur Darstellung.", "Conector blanco PH2.0-3P a una carcasa hembra de 3 vías de 2,54 mm. La posición en el conector define la función, en el DFR0457 señal, sin conexión y GND. La carcasa entra en un cabezal macho de 3 pines en ambos sentidos. La longitud del cable es ilustrativa."],
  },
});
