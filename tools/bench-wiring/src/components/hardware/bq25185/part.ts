import { definePart, ret } from "../shared/contract.ts";
import { overview } from "./overview.ts";

// Headers JP1 and JP7 of the Adafruit board file: six holes each at 2.54 mm, ten
// holes apart. Sixteen units per hole in the grid of the face.
const [left, right] = [21 / 0.696, 181 / 0.696];
const at = (n: number) => (24 + 16 * n) / 0.696;

export default definePart({
  type: "bq25185",
  mpn: ["6091"],
  name: "Adafruit #6091 · bq25185",
  url: "https://learn.adafruit.com/adafruit-bq25185-usb-dc-solar-lithium-ion-polymer-charger/pinouts",
  note: "LOAD is not a regulated 3.3 V output. It is limited to 4.5 V and falls to about 3.0 V with a nearly empty cell. Verify cell compatibility and JST polarity with a meter.",
  grid: [290, 246],
  k: 0.696,
  terminals: [
    ["DCIN", right, at(2), "pad", "5-18 V", { range: [5, 18] }],
    ["BATT", 88, 232, "port", "Cell port", { group: "BATT" }],
    ["LOAD", 176, 232, "port", "3.0-4.5 V · no 3.3 V regulation", { dir: "supply", group: "LOAD" }],
    ["GND", right, at(1), "pad", "Return", { ...ret("charger"), group: "GND" }],
    ["USB", 146, 12, "port", "USB-C · 5 V", { volts: 5 }],
    ["BATT-", 116, 232, "port", "Return", { ...ret("charger"), group: "GND" }],
    ["LOAD-", 204, 232, "port", "Return", { ...ret("charger"), group: "GND" }],
    // Header holes with the nets of the two connectors.
    ["GND2", right, at(3), "pad", "Return", { ...ret("charger"), group: "GND", label: "GND" }],
    ["LOAD2", right, at(4), "pad", "3.0-4.5 V · no 3.3 V regulation", { group: "LOAD", label: "LOAD" }],
    ["GND3", right, at(5), "pad", "Return", { ...ret("charger"), group: "GND", label: "GND" }],
    ["BATT2", right, at(6), "pad", "Cell port", { group: "BATT", label: "BATT" }],
    ["TH", left, at(1), "pad", "Cell temperature sensor"],
    ["VS", left, at(2), "pad", "Charge voltage setting"],
    ["IS", left, at(3), "pad", "Charge current setting"],
    ["S1", left, at(4), "pad", "Charger status · open drain", { dir: "od" }],
    ["S2", left, at(5), "pad", "Charger status · open drain", { dir: "od" }],
    ["CE", left, at(6), "pad", "Charging on when low", { dir: "in" }],
  ],
  size: { mm: [32, 26.3], source: "verified", ref: "Adafruit product page" },
  about: {
    manufacturer: "Adafruit",
    model: "#6091",
    category: "power",
    level: "physical",
    supply: "5 V USB-C or 5-18 V DCIN",
    limitations: "Charger and power path board. One compatible cell. Verify polarity and charge setting. LOAD is not a regulated 3.3 V output. It is limited to 4.5 V and falls to about 3.0 V with a nearly empty cell. Battery not inventoried.",
    ic: "TI BQ25185",
  },
  caption: "Battery charger",
  mount: { pins: (p) => p.contact === "pad", choose: true, manual: true, solderOnly: true },
  overview,
  through: [["DCIN", "LOAD"], ["USB", "LOAD"], ["BATT", "LOAD"]],
  breakout: {
    board: "[Adafruit #6091](https://www.adafruit.com/product/6091)",
    chip: "[TI BQ25185](https://www.ti.com/product/BQ25185), linear charger with power path",
    output: "No. `LOAD` is limited to 4.5 V and can fall to 3.0 V with a nearly empty cell. Add a regulator for a 3.3 V rail",
  },
  artwork: {
    source: "[Adafruit pinout](https://learn.adafruit.com/adafruit-bq25185-usb-dc-solar-lithium-ion-polymer-charger/pinouts), [board file](https://github.com/adafruit/Adafruit-bq25185-Charger-Breakout-PCB)",
    detail: "USB-C, two JST-PH connectors and two header rows. Header positions from the board file",
  },
  texts: {
    "LOAD is not a regulated 3.3 V output. It is limited to 4.5 V and falls to about 3.0 V with a nearly empty cell. Verify cell compatibility and JST polarity with a meter.": ["LOAD - не стабилизированный выход 3,3 В. Напряжение не выше 4,5 В и падает примерно до 3,0 В при почти разряженном аккумуляторе. Проверьте совместимость элемента и полярность JST мультиметром.", "LOAD ist kein geregelter 3,3-V-Ausgang. Er liegt höchstens bei 4,5 V und fällt bei fast leerer Zelle auf etwa 3,0 V. Zellenkompatibilität und JST-Polarität messen.", "LOAD no es una salida regulada de 3,3 V. No supera 4,5 V y baja a unos 3,0 V con la celda casi agotada. Verifica la celda y la polaridad JST con un multímetro."],
    "Cell temperature sensor": ["Датчик температуры элемента", "Temperaturfühler der Zelle", "Sensor de temperatura de la celda"],
    "Charge voltage setting": ["Выбор напряжения заряда", "Wahl der Ladespannung", "Ajuste de la tensión de carga"],
    "Charge current setting": ["Выбор тока заряда", "Wahl des Ladestroms", "Ajuste de la corriente de carga"],
    "Charger status · open drain": ["Состояние заряда · открытый сток", "Ladestatus · Open Drain", "Estado de carga · drenador abierto"],
    "Charging on when low": ["Заряд включён при низком уровне", "Laden bei Low-Pegel", "Carga activa en nivel bajo"],
    "Battery charger": ["Зарядное устройство", "Ladegerät", "Cargador de batería"],
    "Cell port": ["Разъём элемента", "Zellenanschluss", "Conector de celda"],
    "3.0-4.5 V · no 3.3 V regulation": ["3,0-4,5 В · без стабилизации 3,3 В", "3,0-4,5 V · keine 3,3-V-Regelung", "3,0-4,5 V · sin regulación a 3,3 V"],
  },
});
