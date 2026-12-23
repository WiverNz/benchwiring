import { definePart, dfrobot, from, ret } from "../shared/contract.ts";
import { overview } from "./overview.ts";

const dfrWiki = from("https://wiki.dfrobot.com/dfr0845/");
const dfrCable = from("https://www.dfrobot.com/product-2392.html");

export default definePart({
  type: "dfr0845",
  mpn: ["DFR0845"],
  examples: [
    {
      title: { en: "Isolated soil sensor on UART", ru: "Изолированный датчик почвы через UART" },
      parts: { mcu: { type: "esp" }, iso: { type: "dfr0845" }, soil: { type: "sen0601" } },
      links: [
        ["mcu:J1.2", "iso:+"], ["mcu:J1.1", "iso:-"], ["mcu:J3.2", "iso:T"], ["mcu:J3.3", "iso:R"],
        ["iso:12V", "soil:VCC"], ["iso:GND", "soil:GND"], ["iso:A", "soil:A"], ["iso:B", "soil:B"],
      ],
      notes: [
        { en: "Do not join the isolated GND to the controller GND.", ru: "Не соединяйте изолированный GND с GND контроллера." },
      ],
    },
  ],
  name: "DFRobot DFR0845",
  url: dfrobot("dfr0845"),
  grid: [320, 256],
  art: { k: 0.925, x: 12, y: 19.2 },
  terminals: [
    ["T", 126, 242, "port", "UART T · from controller TX", { domain: "logic", dir: "in", line: "UART TX" }],
    ["R", 150, 242, "port", "UART R · to controller RX", { domain: "logic", dir: "out", line: "UART RX" }],
    ["-", 174, 242, "port", "Logic GND", ret("logic")],
    ["+", 198, 242, "port", "3.3-5 V", { domain: "logic", range: [3.3, 5] }],
    ["12V", 243, 32, "screw", "12 V out · 2 W", { volts: 12, domain: "isolated", source: true, diode: true, group: "12V_1", label: "12V OUT" }],
    ["GND", 210, 32, "screw", "RS485 GND", { ...ret("isolated"), group: "PGND", label: "ISO GND" }],
    ["A", 177, 32, "screw", "485 A", { domain: "isolated", bus: "A" }],
    ["B", 143, 32, "screw", "485 B", { domain: "isolated", bus: "B" }],
    ["IN+", 110, 32, "screw", "12 V IN", { volts: 12, domain: "external", group: "12V_1", label: "12V IN" }],
    ["IN-", 77, 32, "screw", "Input return", { ...ret("external"), group: "PGND", label: "12V IN GND" }],
  ],
  size: { mm: [47, 37], source: "verified", ref: "DFRobot dimension drawing V1.0. Gravity socket pitch enlarged", at: [12, 19, 296, 237] },
  ports: [{ name: "Gravity socket", pins: ["T", "R", "-", "+"], kind: dfrWiki("PH2.0"), contacts: dfrCable(4) }],
  about: {
    manufacturer: "DFRobot",
    model: "DFR0845",
    category: "communication",
    level: "physical",
    supply: "3.3-5 V logic, use 3.3 V with ESP",
    limitations: "T takes controller TX, R feeds controller RX. Both 12 V screw pairs share one isolated rail. Output up to 2 W, or external 12 V. Keep the isolated return separate. 120 Ω switch state is not modeled. No hot plug.",
  },
  caption: "Isolated RS485",
  overview,
  through: [["T", "A"], ["T", "B"], ["R", "A"], ["R", "B"], ["+", "12V"]],
  roles: {
    T: "UART TX", R: "UART RX", "-": "GND", "+": "Logic supply",
    "12V": "12 V output", GND: "Isolated GND", A: "RS485 A", B: "RS485 B",
    "IN+": "12 V external input", "IN-": "12 V input GND",
  },
  ruled: true,
  // Socket contacts in position order 1-4, matched to the plug by position.
  socket: ["T", "R", "-", "+"],
  bus: { isolated: true },
  check({ key, at, volts, warn }) {
    if (
      volts("+").some((v) => v > 3.3) &&
      // Both UART lines have pull-ups to the module supply.
      ["T", "R"].some((t) => at(key(t)).some((p) => p.signal.startsWith("GPIO")))
    )
      warn("logic-supply", "Use 3.3 V at DFR0845 + with 3.3 V UART pins.", ["+"], true);
  },
  review({ key, others, report }) {
    for (const [pin, wrong] of [["T", "GPIO20"], ["R", "GPIO21"]]) {
      const io = others(pin).find((e) => e.gpio);
      if (!io) continue;
      const ends = `${io.key} (${io.gpio}) ↔ ${key(pin)} · `;
      if (io.gpio === wrong)
        report("uart-swapped", ends + "UART T and R look swapped. T takes the controller TX.", [pin]);
      else if (!["GPIO20", "GPIO21"].includes(io.gpio!))
        report("uart-direction", ends + (pin === "T" ? "Firmware must use this GPIO as UART TX." : "Firmware must use this GPIO as UART RX."), [pin]);
    }
    const id = key("").slice(0, -1);
    if (["A", "B"].some((l) => others(l).length))
      report("termination-unknown", id + " · The 120 Ω switch position is not stored. Check it on the board.", ["A", "B"]);
    const feed = others("12V").find((e) => e.pin.source && !e.pin.diode);
    if (feed) report("dual-feed", feed.key + " → " + id + " · External 12 V feeds the same rail as the internal supply.", ["12V"]);
  },
  artwork: {
    source: "[Dimension drawing](https://dfimg.dfrobot.com/wiki/17659/DFR0845_gravity-activate-isolated-rs485-to-uart-module_dimension_V1.0.pdf), [schematic](https://dfimg.dfrobot.com/wiki/17659/DFR0845_gravity-activate-isolated-rs485-to-uart-module_schematics_V1.0.pdf), [wiki](https://wiki.dfrobot.com/dfr0845/)",
    detail: "47 × 37 mm board, six screws, Gravity UART socket, 120 Ω switch. Socket pitch is enlarged for selection. The switch position is not represented",
  },
  texts: {
    "Isolated RS485": ["Изолированный RS485", "Galvanisch getrenntes RS485", "RS485 aislado"],
    "UART T · from controller TX": ["UART T · от TX контроллера", "UART T · vom TX des Controllers", "UART T · desde TX del controlador"],
    "UART R · to controller RX": ["UART R · к RX контроллера", "UART R · zum RX des Controllers", "UART R · hacia RX del controlador"],
    "12 V out · 2 W": ["Выход 12 V · 2 W", "12 V Ausgang · 2 W", "Salida 12 V · 2 W"],
    "Input return": ["Общий входа", "Eingangsrückleiter", "Retorno de entrada"],
  },
});
