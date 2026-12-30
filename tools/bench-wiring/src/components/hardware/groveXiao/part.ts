import { banks, xiao, logic } from "../shared/banks.ts";
import { adapter } from "../shared/kitOverview.ts";

const part = banks({
  type: "groveXiao",
  name: "Seeed 103020312 Grove Base for XIAO",
  mpn: ["103020312"],
  url: "https://wiki.seeedstudio.com/Grove-Shield-for-Seeeduino-XIAO-embedded-battery-management-chip/",
  caption: "103020312 Grove Base for XIAO",
  about: {
    manufacturer: "Seeed", model: "103020312 Grove Base for XIAO", category: "prototyping", level: "partial",
    supply: "3.3 V Grove, USB 5 V, single 3.7 V Li-ion cell",
    limitations: "V1.2 schematic. Verify PMIC revision and battery polarity. Map D labels on the chosen XIAO before wiring. J9 battery switch and charger not simulated. Socket rows in header order.",
  },
  overview: adapter("Grove Base 103020312", "XIAO", "Grove, UART, I²C"),
  banks: [
    ["XIAO.L", xiao[0]], ["XIAO.R", xiao[1]],
    ["J1", ["D0","D1","3V3","GND"]], ["J2", ["D1","D2","3V3","GND"]],
    ["J3", ["D2","D3","3V3","GND"]], ["J4", ["D5","D4","3V3","GND"]],
    ["J5", ["D5","D4","3V3","GND"]], ["J6", ["D7","D6","3V3","GND"]],
    ["J7", ["D8","D9","3V3","GND"]], ["J8", ["D9","D10","3V3","GND"]],
    ["J9", ["BAT+","GND"]],
  ],
  artwork: { source: "[Pinout](https://wiki.seeedstudio.com/Grove-Shield-for-Seeeduino-XIAO-embedded-battery-management-chip/), [Schematic](https://files.seeedstudio.com/wiki/Grove-Shield-for-Seeeduino-XIAO/res/Grove_Shield_for_Seeeduino_XIAO_v1.0_SCH.pdf)", detail: "Connector order and shared signals from the schematic. Logical layout." },
  facts: { ...logic, "BAT+": { range: [3,4.2] } },
});
export default part;
