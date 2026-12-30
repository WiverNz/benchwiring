import { outputs } from "../shared/output.ts";
import { definePart, ret } from "../shared/contract.ts";
import { overview } from "./overview.ts";

const part = definePart({
  type: "tps63070",
  mpn: ["COM-15208"],
  modes: [
    { name: "3.3 V output", how: "Set by the switch on the board. Measure VOUT before connecting a load.", source: "https://learn.sparkfun.com/tutorials/buck-boost-hookup-guide/all" },
    { name: "5 V output", how: "Set by the switch on the board. Measure VOUT before connecting a load.", source: "https://learn.sparkfun.com/tutorials/buck-boost-hookup-guide/all" },
    { name: "Custom output, 2.5-9 V", how: "Set by the switch on the board. Measure VOUT before connecting a load.", source: "https://learn.sparkfun.com/tutorials/buck-boost-hookup-guide/all" },
  ],
  name: "SparkFun COM-15208 · TPS63070",
  url: "https://learn.sparkfun.com/tutorials/buck-boost-hookup-guide/all",
  note: "Regulated 3.3 V, 5 V or custom output, set by the switch. Check the switch and measure VOUT before connecting a load.",
  grid: [300, 300],
  k: 0.667,
  terminals: [
    ["IN", 26, 132, "pad", "3-16 V", { label: "VIN", range: [3, 16], group: "VIN" }],
    ["OUT", 274, 136, "pad", "3.3 V, 5 V or custom · by switch", { label: "VOUT", dir: "supply", group: "VOUT" }],
    ["GND", 26, 166, "pad", "Return", { ...ret("converter"), group: "GND" }],
    ["EN", 102, 16, "pad", "Enable · VIN pull-up", { dir: "in" }],
    ["PG", 198, 16, "pad", "Power good · open drain", { dir: "od" }],
    ["GND2", 274, 170, "pad", "Return", { ...ret("converter"), group: "GND", label: "GND" }],
    // The other holes of header J3. Seven holes at 2.54 mm in the board file.
    ["IN2", 78, 16, "pad", "3-16 V", { label: "VIN", group: "VIN" }],
    ["GND3", 126, 16, "pad", "Return", { ...ret("converter"), group: "GND", label: "GND" }],
    ["PS", 150, 16, "pad", "Power save mode · VIN pull-up", { dir: "in" }],
    ["GND4", 174, 16, "pad", "Return", { ...ret("converter"), group: "GND", label: "GND" }],
    ["OUT2", 222, 16, "pad", "3.3 V, 5 V or custom · by switch", { label: "VOUT", group: "VOUT" }],
  ],
  size: { mm: [31.75, 31.75], source: "verified", ref: "SparkFun board file" },
  about: {
    manufacturer: "SparkFun",
    model: "COM-15208",
    category: "power",
    level: "physical",
    supply: "3-16 V input",
    limitations: "Buck-boost converter board. Regulates VOUT to 3.3 V, 5 V or a custom 2.5-9 V, set by the switch. Check it before connecting a load. EN pulled toward VIN. PG open drain.",
    ic: "TI TPS63070",
  },
  caption: "Buck-boost converter",
  // The seven-hole header fits a 2.54 mm board. The 3.5 mm terminals do not.
  mount: { pins: (p) => p.y < 20, choose: true, manual: true, solderOnly: true },
  overview,
  through: [["IN", "OUT"]],
  breakout: {
    board: "[SparkFun COM-15208](https://www.sparkfun.com/sparkfun-buck-boost-converter.html)",
    chip: "[TI TPS63070](https://www.ti.com/product/TPS63070), buck-boost converter",
    output: "Yes. `OUT` is regulated to 3.3 V, 5 V or a custom value by the [switch](https://learn.sparkfun.com/tutorials/buck-boost-hookup-guide/all), from a 3 to 16 V input",
  },
  artwork: {
    source: "[SparkFun hookup guide](https://learn.sparkfun.com/tutorials/buck-boost-hookup-guide/all), [board file](https://github.com/sparkfun/Buck-Boost)",
    detail: "Power pads, seven-hole header and voltage switch. Header positions from the board file",
  },
  texts: {
    "Regulated 3.3 V, 5 V or custom output, set by the switch. Check the switch and measure VOUT before connecting a load.": ["Стабилизированный выход 3,3 В, 5 В или своё значение, выбирается переключателем. Перед подключением нагрузки проверьте переключатель и измерьте VOUT.", "Geregelter Ausgang mit 3,3 V, 5 V oder eigenem Wert, per Schalter gewählt. Vor Anschluss einer Last Schalter prüfen und VOUT messen.", "Salida regulada de 3,3 V, 5 V o personalizada, elegida con el interruptor. Revisa el interruptor y mide VOUT antes de conectar una carga."],
    "Buck-boost converter": ["Повышающе-понижающий преобразователь", "Aufwärts-Abwärtswandler", "Convertidor elevador-reductor"],
    "3.3 V, 5 V or custom · by switch": ["3,3 В, 5 В или своё значение · переключателем", "3,3 V, 5 V oder eigener Wert · per Schalter", "3,3 V, 5 V o personalizado · con el interruptor"],
    "Enable · VIN pull-up": ["Разрешение · подтяжка к VIN", "Freigabe · Pull-up an VIN", "Habilitar · pull-up a VIN"],
    "Power save mode · VIN pull-up": ["Режим экономии · подтяжка к VIN", "Stromsparmodus · Pull-up an VIN", "Modo de ahorro · pull-up a VIN"],
    "Power good · open drain": ["Питание в норме · открытый сток", "Power Good · Open Drain", "Alimentación correcta · drenador abierto"],
  },
});

export default outputs(part, [[{
  key: "vout", label: "VOUT", optional: true, number: { min: 2.5, max: 9, step: 0.01, unit: "V" },
}, ["OUT", "OUT2"]]]);
