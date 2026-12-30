import { banks } from "../shared/banks.ts";
import { overview } from "./overview.ts";

const part = banks({
  type: "max17048",
  name: "Adafruit MAX17048 #5580 fuel gauge",
  mpn: ["5580"],
  url: "https://learn.adafruit.com/adafruit-max17048-lipoly-liion-fuel-gauge-and-battery-monitor/pinouts",
  caption: "MAX17048 #5580 fuel gauge",
  about: {
    manufacturer: "Adafruit", model: "MAX17048 #5580 fuel gauge", category: "sensor", level: "functional",
    supply: "VIN 3-5 V logic, one 3.7 V nominal Li-ion or LiPo cell",
    limitations: "0x36. Battery powers the gauge. Both battery JST ports and BAT share the cell. Verify polarity before plugging in. Not a charger or protection circuit. INT pulls up to VIN. QStart is a reset input.",
  },
  overview,
  banks: [
    ["", ["VIN","BAT","GND","SCL","SDA","INT","QStart"], "pad"],
    ["QT1", ["GND","VIN","SDA","SCL"], "port", "JST-SH"], ["QT2", ["GND","VIN","SDA","SCL"], "port", "JST-SH"],
    ["BAT1", ["BAT","GND"], "port", "JST-2.0"], ["BAT2", ["BAT","GND"], "port", "JST-2.0"],
  ],
  artwork: { source: "[Pinout](https://learn.adafruit.com/adafruit-max17048-lipoly-liion-fuel-gauge-and-battery-monitor/pinouts), [Schematic](https://learn.adafruit.com/adafruit-max17048-lipoly-liion-fuel-gauge-and-battery-monitor/downloads)", detail: "Connector order and shared signals from the schematic. Logical layout." },
  i2c: { addresses: [0x36], source: "https://learn.adafruit.com/adafruit-max17048-lipoly-liion-fuel-gauge-and-battery-monitor/pinouts", pullups: { value: 10000, source: "https://learn.adafruit.com/adafruit-max17048-lipoly-liion-fuel-gauge-and-battery-monitor/pinouts" } },
  facts: { VIN: { range: [3,5] }, BAT: { range: [3,4.2] }, SDA: { dir: "od", follows: "VIN" },
    SCL: { dir: "od", follows: "VIN" }, INT: { dir: "od", follows: "VIN" }, QStart: { dir: "in" } },
});
export default part;
