import { definePart, ret } from "../shared/contract.ts";
import { overview } from "./overview.ts";

export default definePart({
  type: "bq25185",
  name: "Adafruit #6091 · bq25185",
  url: "https://learn.adafruit.com/adafruit-bq25185-usb-dc-solar-lithium-ion-polymer-charger/pinouts",
  note: "LOAD is not a regulated 3.3 V output. It is limited to 4.5 V and falls to about 3.0 V with a nearly empty cell. Verify cell compatibility and JST polarity with a meter.",
  grid: [290, 246],
  k: 0.696,
  terminals: [
    ["DCIN", 270, 82, "pad", "5-18 V", { range: [5, 18] }],
    ["BATT", 88, 232, "port", "Cell port"],
    ["LOAD", 176, 232, "port", "3.0-4.5 V · no 3.3 V regulation", { dir: "supply" }],
    ["GND", 270, 56, "pad", "Return", { ...ret("charger"), group: "GND" }],
    ["USB", 146, 12, "port", "USB-C · 5 V", { volts: 5 }],
    ["BATT-", 116, 232, "port", "Return", { ...ret("charger"), group: "GND" }],
    ["LOAD-", 204, 232, "port", "Return", { ...ret("charger"), group: "GND" }],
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
  overview,
  through: [["DCIN", "LOAD"], ["USB", "LOAD"], ["BATT", "LOAD"]],
  breakout: {
    board: "[Adafruit #6091](https://www.adafruit.com/product/6091)",
    chip: "[TI BQ25185](https://www.ti.com/product/BQ25185), linear charger with power path",
    output: "No. `LOAD` is limited to 4.5 V and can fall to 3.0 V with a nearly empty cell. Add a regulator for a 3.3 V rail",
  },
  artwork: {
    source: "[Adafruit pinout](https://learn.adafruit.com/adafruit-bq25185-usb-dc-solar-lithium-ion-polymer-charger/pinouts)",
    detail: "USB-C, two JST-PH connectors and edge pads. Control pads are drawn only",
  },
  texts: {
    "LOAD is not a regulated 3.3 V output. It is limited to 4.5 V and falls to about 3.0 V with a nearly empty cell. Verify cell compatibility and JST polarity with a meter.": ["LOAD - не стабилизированный выход 3,3 В. Напряжение не выше 4,5 В и падает примерно до 3,0 В при почти разряженном аккумуляторе. Проверьте совместимость элемента и полярность JST мультиметром.", "LOAD ist kein geregelter 3,3-V-Ausgang. Er liegt höchstens bei 4,5 V und fällt bei fast leerer Zelle auf etwa 3,0 V. Zellenkompatibilität und JST-Polarität messen.", "LOAD no es una salida regulada de 3,3 V. No supera 4,5 V y baja a unos 3,0 V con la celda casi agotada. Verifica la celda y la polaridad JST con un multímetro."],
    "Battery charger": ["Зарядное устройство", "Ladegerät", "Cargador de batería"],
    "Cell port": ["Разъём элемента", "Zellenanschluss", "Conector de celda"],
    "3.0-4.5 V · no 3.3 V regulation": ["3,0-4,5 В · без стабилизации 3,3 В", "3,0-4,5 V · keine 3,3-V-Regelung", "3,0-4,5 V · sin regulación a 3,3 V"],
  },
});
