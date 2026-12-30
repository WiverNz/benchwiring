import { banks, pico, logic } from "../shared/banks.ts";
import type { Bank } from "../shared/banks.ts";
import { adapter } from "../shared/kitOverview.ts";

const part = banks({
  type: "dfr0848",
  name: "DFRobot DFR0848 Gravity Pico",
  mpn: ["DFR0848"],
  url: "https://wiki.dfrobot.com/dfr0848/",
  caption: "DFR0848 Gravity Pico",
  about: {
    manufacturer: "DFRobot", model: "DFR0848 Gravity Pico", category: "prototyping", level: "partial",
    supply: "PH2.0 VIN 3.3-5.5 V via diode to VSYS. Ports 3.3 V",
    limitations: "Schematic V3.0.0. P4-P7 pass through the Pico pins. P1-P3 digital and P8-P10 analog share power and return by column. SPI rows follow MISO, SCK, SS, MOSI, GND, VCC. GDI follows the V3 schematic where the wiki differs. P11 pin 1 has no net shown and is omitted. No automatic stacking or diode simulation.",
  },
  overview: adapter("Gravity DFR0848", "Pi Pico", "Gravity, I²C, SPI, GDI"),
  banks: [
    ["P4", pico[0]], ["P5", pico[0]], ["P6", [...pico[1]].reverse()], ["P7", [...pico[1]].reverse()],
    ["P1", [2,3,12,13,14,15,16,17,18,19,20,21,22].map(n => "GP"+n)],
    ["P2", Array(13).fill("3V3")], ["P3", Array(13).fill("GND")],
    ["P8", ["GP26","GP27","GP28"]], ["P9", Array(3).fill("3V3")], ["P10", Array(3).fill("GND")],
    ["P14", ["GP1","GP0","GND","3V3"]], ["P24", ["GP9","GP8","GND","3V3"]],
    ["P12", ["GP16","GP18","GP17","GP19","GND","3V3"]],
    ["P13", ["GP12","GP14","GP13","GP15","GND","3V3"]],
    ...[["P19","GP5"],["P20","GP4"],["P21","3V3"],["P23","GND"],
        ["P15","GP27"],["P16","GP26"],["P22","3V3"],["P17","GND"]].map(([port, net]): Bank => [port, Array(4).fill(net)]),
    ["P18", ["VIN","GND"]],
    ["P11", "NC GP22 GP21 GP20 GP4 GP5 GP11 GP10 GP7 GP17 GP6 GP3 GP16 GP19 GP18 GND GP2 3V3".split(" ")],
  ],
  artwork: { source: "[Pinout](https://wiki.dfrobot.com/dfr0848/), [Schematic](https://dfimg.dfrobot.com/wiki/17553/DFR0848_rpi-pico-expansion_schematics_1.0.pdf)", detail: "Connector order and shared signals from the schematic. Logical layout." },
  facts: { ...logic, VIN: { range: [3.3,5.5] } },
});
export default part;
