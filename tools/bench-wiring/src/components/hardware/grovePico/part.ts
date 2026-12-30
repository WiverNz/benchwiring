import type { Part } from "../shared/contract.ts";
import { banks, pico, logic } from "../shared/banks.ts";
import { adapter } from "../shared/kitOverview.ts";

const part = banks({
  type: "grovePico",
  name: "Seeed 103100142 Grove Shield for Pi Pico",
  mpn: ["103100142"],
  url: "https://wiki.seeedstudio.com/Grove-Starter-Kit-for-Raspberry-Pi-Pico/",
  caption: "103100142 Grove Shield for Pi Pico",
  about: {
    manufacturer: "Seeed", model: "103100142 Grove Shield for Pi Pico", category: "prototyping", level: "partial",
    supply: "Pico 3V3 or VBUS selected by SW1",
    limitations: "V1.0. Pico1 starts at pin 1, Pico21 at pin 21. J14 shares UART1 pins. A0 and A1 pin 2 are NC and omitted electrically. Analog and SPI ports use 3V3. Check SWD alignment on Pico 2. Wire the host explicitly.",
  },
  overview: adapter("Grove Shield 103100142", "Pi Pico", "Grove, SPI, SWD"),
  banks: [
    ["Pico1", pico[0]], ["Pico21", pico[1]],
    ["UART0", ["GP1","GP0","VCC","GND"]], ["UART1", ["GP5","GP4","VCC","GND"]],
    ["I2C0", ["GP9","GP8","VCC","GND"]], ["I2C1", ["GP7","GP6","VCC","GND"]],
    ["D16", ["GP16","GP17","VCC","GND"]], ["D18", ["GP18","GP19","VCC","GND"]],
    ["D20", ["GP20","GP21","VCC","GND"]],
    ["A0", ["GP26","NC","3V3","GND"]], ["A1", ["GP27","NC","3V3","GND"]],
    ["A2", ["GP28","GP27","3V3","GND"]],
    ["J14 SPI", ["GND","3V3","GP5","GP4","GP3","GP2"]],
    ["SWD", ["SWCLK","GND","SWDIO"]],
  ],
  artwork: { source: "[Pinout](https://wiki.seeedstudio.com/Grove-Starter-Kit-for-Raspberry-Pi-Pico/), [Schematic](https://files.seeedstudio.com/wiki/Grove_Shield_for_Pi_Pico_V1.0/Grove_shield_for_PI_PICOv1.0SCH.pdf)", detail: "Connector order and shared signals from the schematic. Logical layout." },
  facts: { ...logic, AGND: { group: "GND" } },
  choices: [{ key: "sw1", label: "SW1", values: ["3V3","VBUS"], optional: true }],
});
export default { ...part, variant: d => d.variant?.sw1 ? { ...part.model, pins: part.model.pins.map(p =>
  p.group === "VCC" ? { ...p, group: String(d.variant!.sw1) } : p) } : undefined } satisfies Part;
