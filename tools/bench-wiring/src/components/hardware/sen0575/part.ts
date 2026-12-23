import { definePart, dfrobot, ret } from "../shared/contract.ts";
import { overview } from "./overview.ts";

const wiki = "https://wiki.dfrobot.com/sen0575/";
const library = "https://github.com/DFRobot/DFRobot_RainfallSensor";

export default definePart({
  type: "sen0575",
  mpn: ["SEN0575"],
  interfaces: [
    { name: "I²C", pins: ["SDA", "SCL"], note: "Address 0x1D, fixed. Registers are byte addressed, little-endian.", source: library },
    { name: "UART", pins: ["SDA", "SCL"], note: "Modbus RTU at device address 0xC0. The baud rate is not documented, the maker example uses 9600.", source: library },
  ],
  modes: [
    { name: "I²C or UART", how: "Selected with the switch on the adapter board. The wiki names the I²C position only.", source: "https://wiki.dfrobot.com/sen0575/docs/19988" },
  ],
  open: [
    "Size of the funnel, the bucket housing and the adapter board: not published here, estimated.",
    "Label and UART position of the mode switch.",
    "Cable length between the gauge and the adapter board.",
    "Resolution: the wiki says 0.28 mm, the library writes 0.2794 mm per tip.",
  ],
  examples: [
    {
      title: { en: "Rain gauge on I²C", ru: "Дождемер на шине I²C" },
      parts: { mcu: { type: "esp" }, gauge: { type: "sen0575" } },
      links: [["mcu:J1.2", "gauge:VCC"], ["mcu:J1.1", "gauge:GND"], ["mcu:J3.9", "gauge:SDA"], ["mcu:J3.8", "gauge:SCL"]],
      notes: [
        { en: "Switch the adapter to I²C. GPIO6 is SDA and GPIO7 is SCL, the bus of the SHT45 and VEML7700, whose addresses differ.", ru: "Переключите адаптер в режим I²C. GPIO6 - SDA, GPIO7 - SCL: та же шина, что у SHT45 и VEML7700, адреса не совпадают." },
      ],
    },
  ],
  name: "DFRobot Gravity SEN0575",
  url: dfrobot("sen0575"),
  note: "Tipping-bucket rain gauge with a Gravity adapter. The adapter is not waterproof: keep it in a closed box. Mount the gauge level with free drainage.",
  grid: [640, 420],
  terminals: [
    // Gravity connector in the order of the cable: green, blue, black, red.
    ["SDA", 480, 404, "port", "Green · I²C SDA / UART TX", { dir: "od", follows: "VCC", form: "JST-2.0", label: "D/T" }],
    ["SCL", 504, 404, "port", "Blue · I²C SCL / UART RX", { dir: "od", follows: "VCC", form: "JST-2.0", label: "C/R" }],
    ["GND", 528, 404, "port", "Black · return", { ...ret("logic"), form: "JST-2.0", label: "-" }],
    ["VCC", 552, 404, "port", "Red · 3.3-5.5 V", { range: [3.3, 5.5], form: "JST-2.0", label: "+" }],
  ],
  size: { mm: [100, 66], source: "estimated", ref: "Gauge and adapter seen from above. Dimensions are not taken from a drawing", at: [0, 0, 640, 420] },
  ports: [{ name: "Gravity connector", pins: ["SDA", "SCL", "GND", "VCC"] }],
  about: {
    manufacturer: "DFRobot",
    model: "SEN0575",
    category: "sensor",
    level: "functional",
    supply: "3.3-5.5 V DC, below 3 mA",
    limitations: "Counts bucket tips, it does not see drops: light rain shows only once the bucket fills. I²C at the fixed address 0x1D, one gauge per bus. Cumulative rainfall in 1/10000 mm, tips and working minutes as counters, rainfall of the last 1-24 hours. The bucket size in mm per tip is writable: the library default is 0.2794, never write 0. The adapter board is not waterproof. -40 to 85 °C.",
  },
  caption: "Rain gauge, tipping bucket",
  overview,
  roles: { SDA: "I²C SDA / UART TX", SCL: "I²C SCL / UART RX", VCC: "Sensor supply", GND: "Sensor GND" },
  ruled: true,
  socket: ["SDA", "SCL", "GND", "VCC"],
  i2c: { addresses: [0x1d], source: library },
  artwork: {
    source: `[DFRobot SEN0575](https://www.dfrobot.com/product-2689.html), [wiki](${wiki}), [library](${library})`,
    detail: "Drawn from the maker's description, not traced from a picture: round funnel over the bucket housing, cable to a small adapter with the mode switch and the Gravity connector",
  },
  texts: {
    "Tipping-bucket rain gauge with a Gravity adapter. The adapter is not waterproof: keep it in a closed box. Mount the gauge level with free drainage.": ["Дождемер с опрокидывающимся ковшом и адаптером Gravity. Адаптер не водонепроницаем: держите его в закрытом корпусе. Устанавливайте дождемер горизонтально, со свободным стоком.", "Kippwaagen-Regenmesser mit Gravity-Adapter. Der Adapter ist nicht wasserdicht: in ein geschlossenes Gehäuse setzen. Waagerecht und mit freiem Ablauf montieren.", "Pluviómetro de cubeta basculante con adaptador Gravity. El adaptador no es impermeable: guárdalo en una caja cerrada. Móntalo nivelado y con drenaje libre."],
    "Rain gauge, tipping bucket": ["Дождемер с опрокидывающимся ковшом", "Regenmesser mit Kippwaage", "Pluviómetro de cubeta basculante"],
    "Green · I²C SDA / UART TX": ["Зелёный · I²C SDA / UART TX", "Grün · I²C SDA / UART TX", "Verde · I²C SDA / UART TX"],
    "Blue · I²C SCL / UART RX": ["Синий · I²C SCL / UART RX", "Blau · I²C SCL / UART RX", "Azul · I²C SCL / UART RX"],
    "Red · 3.3-5.5 V": ["Красный · 3,3-5,5 В", "Rot · 3,3-5,5 V", "Rojo · 3,3-5,5 V"],
  },
});
