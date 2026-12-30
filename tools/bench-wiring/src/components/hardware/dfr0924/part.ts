import { banks, pico, logic } from "../shared/banks.ts";
import { adapter } from "../shared/kitOverview.ts";

const part = banks({
  type: "dfr0924",
  name: "DFRobot DFR0924 Pico terminal block",
  mpn: ["DFR0924"],
  url: "https://wiki.dfrobot.com/dfr0924/",
  caption: "DFR0924 Pico terminal block",
  about: {
    manufacturer: "DFRobot", model: "DFR0924 Pico terminal block", category: "prototyping", level: "partial",
    supply: "J1 7-24 V DC, 5 V regulator on VSYS",
    limitations: "J3-J6 follow V1.0.0 numbering. The 5 V outputs share VSYS, not VBUS. Do not feed VSYS from another source. Indicator loads, switching and regulator startup are not simulated.",
  },
  overview: adapter("DFR0924", "Pi Pico", "GPIO, ADC, GDI"),
  banks: [
    ["P3", pico[0]], ["P1", [...pico[1]].reverse()],
    ["J1", ["VIN","GND"], "screw"],
    ["J3", "5V GND GP0 GP1 GP2 GP3 GP4 GP5 GP6 GP7".split(" "), "screw"],
    ["J4", "5V GND GP8 GP9 GP10 GP11 GP12 GP13 GP14 GP15".split(" "), "screw"],
    ["J5", "3V3 GND GP16 GP17 GP18 GP19 GP20 GP21 GP22 RUN".split(" "), "screw"],
    ["J6", "3V3 GND GP26 GP27 GP28 AGND VREF EN VSYS VBUS".split(" "), "screw"],
    ["P2", "GP20 GP19 GP18 GP16 GP8 GP9 GP15 GP14 GP2 GP5 GP17 GP13 GP4 GP7 GP6 GND GP12 3V3".split(" ")],
  ],
  artwork: { source: "[Pinout](https://wiki.dfrobot.com/dfr0924/), [Schematic](https://dfimg.dfrobot.com/wiki/18642/DFR0924_rpi-pico-terminal_schematics_1.0.pdf)", detail: "Connector order and shared signals from the schematic. Logical layout." },
  facts: { ...logic, VIN: { range: [7,24] }, "5V": { group: "VSYS", volts: 5, dir: "supply" } },
});
export default part;
