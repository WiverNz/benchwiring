import { datasheet, definePico2W } from "../shared/pico2w.ts";
import { entry } from "../shared/help.ts";
import { overview } from "./overview.ts";

// SC1633. The middle debug hole is 7.376 mm from the right edge and 19.8 mm from
// the lower one, figure 3.
export default definePico2W({
  type: "rp2350wBare",
  mpn: ["SC1633"],
  name: "Raspberry Pi Pico 2 W (SC1633)",
  model: "Pico 2 W without headers, SC1633",
  headers: "loose",
  limitations: "Shipped without headers. They must be soldered before it fits a breadboard or a female header. The edge contacts also allow soldering it flat onto a custom PCB, which is not drawn. The three debug contacts are holes with 2.54 mm pitch and stay empty when only the two long headers are soldered.",
  debug: {
    x: 86, y: 197, form: "hole",
    help: entry(0,
      "One of three debug holes for a debug probe. Solder a header or a wire into it first. The holes do not supply the board.",
      "Одно из трёх отверстий для отладчика. Сначала впаяйте в него штырь или провод. Питания на плату через них не подают.",
      "Eines von drei Debug-Löchern für eine Debug Probe. Zuerst einen Stift oder Draht einlöten. Die Löcher versorgen die Platine nicht.",
      "Uno de los tres orificios de depuración para una sonda. Suelda antes un pin o un cable. Los orificios no alimentan la placa."),
  },
  overview,
  artwork: {
    source: `[Pico 2 W datasheet](${datasheet})`,
    detail: "Outline, 17.78 mm between the rows, pin order and debug holes from figures 2 to 4. Chip, button, crystal, shield and small parts placed after a photo of a Pico 2 WH from above, square ground pads",
  },
  texts: {
    "Raspberry Pi Pico 2 W (SC1633)": ["Raspberry Pi Pico 2 W (SC1633)", "Raspberry Pi Pico 2 W (SC1633)", "Raspberry Pi Pico 2 W (SC1633)"],
  },
});
