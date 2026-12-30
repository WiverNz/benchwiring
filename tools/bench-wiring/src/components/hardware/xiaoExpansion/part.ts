import { banks, xiao, logic } from "../shared/banks.ts";
import { adapter } from "../shared/kitOverview.ts";

const part = banks({
  type: "xiaoExpansion",
  name: "Seeed 103030356 XIAO Expansion Board",
  mpn: ["103030356"],
  url: "https://wiki.seeedstudio.com/Seeeduino-XIAO-Expansion-Board/",
  caption: "103030356 XIAO Expansion Board",
  about: {
    manufacturer: "Seeed", model: "103030356 XIAO Expansion Board", category: "prototyping", level: "partial",
    supply: "3.3 V Grove, USB 5 V, single LiPo",
    limitations: "V1.0. Headers in schematic order. OLED and RTC share D4/D5. Button D1, buzzer D3, SD D2 and D8-D10. Confirm host support and battery orientation. Onboard peripherals and charge management are not simulated.",
  },
  overview: adapter("XIAO Expansion 103030356", "XIAO", "Grove, UART, I²C, SWD"),
  banks: [
    ["XIAO.L", xiao[0]], ["XIAO.R", xiao[1]],
    ["J2", ["BAT+","GND"]], ["J10", xiao[0]], ["J11", xiao[1]],
    ["J1", ["D5","D4","3V3","GND"]], ["J4", ["D5","D4","3V3","GND"]],
    ["J5", ["D0","NC","3V3","GND"]], ["J6", ["D7","D6","3V3","GND"]],
    ["J7", ["SWCLK","SWDIO","3V3","GND","GND","BOOST","D6","D7"]],
  ],
  artwork: { source: "[Pinout](https://wiki.seeedstudio.com/Seeeduino-XIAO-Expansion-Board/), [Schematic](https://files.seeedstudio.com/wiki/Seeeduino-XIAO-Expansion-Board/document/Seeeduino%20XIAO%20Expansion%20board_v1.0_SCH_200824.pdf)", detail: "Connector order and shared signals from the schematic. Logical layout." },
  facts: { ...logic, "BAT+": { range: [3,4.2] }, BOOST: { volts: 5, dir: "supply" } },
  open: ["Check the LiPo connector polarity and SWD pad support for the exact XIAO revision."],
});
export default part;
