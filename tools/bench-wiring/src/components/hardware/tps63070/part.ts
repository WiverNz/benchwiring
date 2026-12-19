import { definePart, ret } from "../shared/contract.ts";
import { overview } from "./overview.ts";

export default definePart({
  type: "tps63070",
  name: "SparkFun COM-15208 · TPS63070",
  url: "https://learn.sparkfun.com/tutorials/buck-boost-hookup-guide/all",
  note: "Regulated 3.3 V, 5 V or custom output, set by the switch. Check the switch and measure VOUT before connecting a load.",
  grid: [300, 300],
  k: 0.667,
  terminals: [
    ["IN", 26, 132, "pad", "3–16 V", { label: "VIN", range: [3, 16] }],
    ["OUT", 274, 136, "pad", "3.3 V, 5 V or custom · by switch", { label: "VOUT", dir: "supply" }],
    ["GND", 26, 166, "pad", "Return", { ...ret("converter"), group: "GND" }],
    ["EN", 102, 16, "pad", "Enable · VIN pull-up", { dir: "in" }],
    ["PG", 198, 16, "pad", "Power good · open drain", { dir: "od" }],
    ["GND2", 274, 170, "pad", "Return", { ...ret("converter"), group: "GND", label: "GND" }],
  ],
  size: { mm: [31.75, 31.75], source: "verified", ref: "SparkFun board file" },
  about: {
    manufacturer: "SparkFun",
    model: "COM-15208",
    category: "power",
    level: "physical",
    supply: "3–16 V input",
    limitations: "Buck-boost converter board. Regulates VOUT to 3.3 V, 5 V or a custom 2.5–9 V, set by the switch. Check it before connecting a load. EN pulled toward VIN. PG open drain.",
    ic: "TI TPS63070",
  },
  caption: "Buck-boost converter",
  overview,
  through: [["IN", "OUT"]],
  breakout: {
    board: "[SparkFun COM-15208](https://www.sparkfun.com/sparkfun-buck-boost-converter.html)",
    chip: "[TI TPS63070](https://www.ti.com/product/TPS63070), buck-boost converter",
    output: "Yes. `OUT` is regulated to 3.3 V, 5 V or a custom value by the [switch](https://learn.sparkfun.com/tutorials/buck-boost-hookup-guide/all), from a 3 to 16 V input",
  },
  artwork: {
    source: "[SparkFun hookup guide](https://learn.sparkfun.com/tutorials/buck-boost-hookup-guide/all)",
    detail: "Power pads, seven-hole header and voltage switch. PS and repeated header pads are drawn only",
  },
  texts: {
    "Regulated 3.3 V, 5 V or custom output, set by the switch. Check the switch and measure VOUT before connecting a load.": ["Стабилизированный выход 3,3 В, 5 В или своё значение, выбирается переключателем. Перед подключением нагрузки проверьте переключатель и измерьте VOUT.", "Geregelter Ausgang mit 3,3 V, 5 V oder eigenem Wert, per Schalter gewählt. Vor Anschluss einer Last Schalter prüfen und VOUT messen.", "Salida regulada de 3,3 V, 5 V o personalizada, elegida con el interruptor. Revisa el interruptor y mide VOUT antes de conectar una carga."],
    "Buck-boost converter": ["Повышающе-понижающий преобразователь", "Aufwärts-Abwärtswandler", "Convertidor elevador-reductor"],
    "3.3 V, 5 V or custom · by switch": ["3,3 В, 5 В или своё значение · переключателем", "3,3 V, 5 V oder eigener Wert · per Schalter", "3,3 V, 5 V o personalizado · con el interruptor"],
    "Enable · VIN pull-up": ["Разрешение · подтяжка к VIN", "Freigabe · Pull-up an VIN", "Habilitar · pull-up a VIN"],
    "Power good · open drain": ["Питание в норме · открытый сток", "Power Good · Open Drain", "Alimentación correcta · drenador abierto"],
  },
});
