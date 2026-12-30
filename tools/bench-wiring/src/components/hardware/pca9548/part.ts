import { banks } from "../shared/banks.ts";
import type { Bank } from "../shared/banks.ts";
import type { Part } from "../shared/contract.ts";
import { overview } from "./overview.ts";

const part = banks({
  type: "pca9548",
  name: "Adafruit PCA9548 #5626 I²C multiplexer",
  mpn: ["5626"],
  url: "https://learn.adafruit.com/adafruit-pca9548-8-channel-stemma-qt-qwiic-i2c-multiplexer/pinouts",
  caption: "PCA9548 #5626 I²C multiplexer",
  about: {
    manufacturer: "Adafruit", model: "PCA9548 #5626 I²C multiplexer", category: "sensor", level: "functional",
    supply: "3-5 V, Vlogic selects VIN or 3.3 V (500 mA total)",
    limitations: "0x70-0x77 via A0-A2. RST active low. VIN is marked V+. Upstream has 10 kΩ pull-ups. Each downstream channel requires its own pull-ups. Static snapshot of one selected channel or all off. Signal routing only. No level translator simulation, firmware switching or multi-channel masks.",
  },
  overview,
  banks: [
    ["", ["VIN","GND","SDA","SCL","RST"], "pad"], ["IN", ["GND","VIN","SDA","SCL"], "port", "JST-SH"],
    ...Array.from({ length: 8 }, (_, n): Bank => ["QT"+n, ["GND","VQ","SD"+n,"SC"+n], "port", "JST-SH"]),
  ],
  artwork: { source: "[Pinout](https://learn.adafruit.com/adafruit-pca9548-8-channel-stemma-qt-qwiic-i2c-multiplexer/pinouts), [Schematic](https://learn.adafruit.com/adafruit-pca9548-8-channel-stemma-qt-qwiic-i2c-multiplexer/downloads)", detail: "Connector order and shared signals from the schematic. Logical layout." },
  i2c: { addresses: [112,113,114,115,116,117,118,119], source: "https://learn.adafruit.com/adafruit-pca9548-8-channel-stemma-qt-qwiic-i2c-multiplexer/pinouts", pullups: { value: 10000, source: "https://learn.adafruit.com/adafruit-pca9548-8-channel-stemma-qt-qwiic-i2c-multiplexer/pinouts" } },
  facts: { VIN: { range: [3,5] }, SDA: { dir: "od", follows: "VIN" }, SCL: { dir: "od", follows: "VIN" }, RST: { dir: "in" } },
  choices: [
    { key: "channel", label: "Channel", values: ["off",0,1,2,3,4,5,6,7], inLabel: true },
    { key: "vlogic", label: "Vlogic", values: ["VIN","3V3"], optional: true },
  ],
});
export default { ...part, variant: d => {
  const { channel, vlogic } = d.variant ?? {};
  return { ...part.model, pins: part.model.pins.map(p => {
    if (p.group === "VQ" && vlogic) return vlogic === "VIN" ? { ...p, group: "VIN" } : { ...p, volts: 3.3 };
    if (typeof channel === "number" && p.group === "SD"+channel) return { ...p, group: "SDA" };
    if (typeof channel === "number" && p.group === "SC"+channel) return { ...p, group: "SCL" };
    return p;
  }) };
} } satisfies Part;
