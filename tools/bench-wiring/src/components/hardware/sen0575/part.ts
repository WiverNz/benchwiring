import { definePart, dfrobot, from, ret } from "../shared/contract.ts";
import { overview } from "./overview.ts";

const wiki = "https://wiki.dfrobot.com/sen0575/";
const library = "https://github.com/DFRobot/DFRobot_RainfallSensor";
const files = "https://dfimg.dfrobot.com/wiki/19307/SEN0575_rainfall-sensor_";
const schematic = files + "schematics_1.0.pdf";
const drawing = files + "dimension_1.0.pdf";

export default definePart({
  type: "sen0575",
  mpn: ["SEN0575"],
  interfaces: [
    { name: "I²C", pins: ["SDA", "SCL"], note: "Address 0x1D, fixed. Registers are byte addressed, little-endian.", source: library },
    { name: "UART", pins: ["SDA", "SCL"], note: "Modbus RTU at device address 0xC0. The baud rate is not documented, the maker example uses 9600.", source: library },
  ],
  modes: [
    { name: "I²C or UART", how: "Selected with the slide switch on the adapter board, printed I2C on the side of the Gravity connector and UART on the side of the gauge cable. Switch it without power.", source: drawing },
  ],
  open: [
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
    {
      title: { en: "Rain gauge on UART", ru: "Дождемер на UART" },
      parts: { mcu: { type: "esp" }, gauge: { type: "sen0575" } },
      links: [["mcu:J1.2", "gauge:VCC"], ["mcu:J1.1", "gauge:GND"], ["mcu:J3.9", "gauge:SDA"], ["mcu:J3.8", "gauge:SCL"]],
      notes: [
        { en: "Switch the adapter to UART. D/T sends to GPIO6 as RX, C/R receives from GPIO7 as TX. The gauge then needs a UART of its own.", ru: "Переключите адаптер в режим UART. D/T передаёт на GPIO6 (RX), C/R принимает с GPIO7 (TX). Дождемеру тогда нужен отдельный UART." },
      ],
    },
    {
      title: { en: "Weather sensors on one I²C bus", ru: "Датчики погоды на одной шине I²C" },
      parts: { mcu: { type: "esp32s3xiao", headers: true }, gauge: { type: "sen0575" }, air: { type: "sht45", headers: true }, light: { type: "veml7700", headers: true } },
      links: [
        ["mcu:12", "gauge:VCC"], ["mcu:13", "gauge:GND"], ["mcu:5", "gauge:SDA"], ["mcu:6", "gauge:SCL"],
        ["mcu:12", "air:VIN"], ["mcu:13", "air:GND"], ["mcu:5", "air:SDA"], ["mcu:6", "air:SCL"],
        ["mcu:12", "light:VIN"], ["mcu:13", "light:GND"], ["mcu:5", "light:SDA"], ["mcu:6", "light:SCL"],
      ],
      notes: [
        { en: "Addresses 0x1D, 0x44 and 0x10 differ. All pull-ups together make about 2.4 kΩ, which a 3.3 V bus takes.", ru: "Адреса 0x1D, 0x44 и 0x10 разные. Все подтяжки вместе дают около 2,4 кОм, для шины 3,3 В это допустимо." },
        { en: "Only the gauge goes outside. Keep its adapter and the other boards in a dry box.", ru: "На улице стоит только дождемер. Его адаптер и остальные платы держите в сухом корпусе." },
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
  // The gauge lies above the box, so the published contact positions stay.
  size: { mm: [118, 59], source: "verified", ref: "DFRobot wiki: gauge 118 × 59 × 80 mm, seen from above. Adapter 37 × 32 mm after its drawing", at: [0, -390, 743, 372] },
  ports: [{ name: "Gravity connector", pins: ["SDA", "SCL", "GND", "VCC"], kind: from(drawing)("PH2.0"), contacts: from(schematic)(4) }],
  about: {
    manufacturer: "DFRobot",
    model: "SEN0575",
    category: "sensor",
    level: "functional",
    supply: "3.3-5.5 V DC, below 3 mA",
    limitations: "Counts bucket tips, it does not see drops: light rain shows only once the bucket fills. I²C at the fixed address 0x1D, one gauge per bus. Cumulative rainfall in 1/10000 mm, tips and working minutes as counters, rainfall of the last 1-24 hours. The bucket size in mm per tip is writable: the library default is 0.2794, never write 0. The adapter has 10 kΩ pull-ups to its supply, so give it 3.3 V beside a 3.3 V controller. It is not waterproof. -40 to 85 °C.",
  },
  caption: "Rain gauge, tipping bucket",
  overview,
  roles: { SDA: "I²C SDA / UART TX", SCL: "I²C SCL / UART RX", VCC: "Sensor supply", GND: "Sensor GND" },
  ruled: true,
  socket: ["SDA", "SCL", "GND", "VCC"],
  // R3 and R4 of the adapter schematic V1.0, each 10 kΩ to VCC.
  i2c: { addresses: [0x1d], source: library, pullups: { value: 10000, source: schematic } },
  draws: [{ pin: "VCC", ma: 3, source: wiki }],
  artwork: {
    source: `[DFRobot SEN0575](https://www.dfrobot.com/product-2689.html), [wiki](${wiki}), [adapter drawing](${drawing}), [adapter schematic](${schematic}), [library](${library})`,
    detail: "Rectangular collector over the tipping bucket at the published size. Adapter with cable socket, mode switch, four holes and Gravity connector after its drawing, turned so that the connector points down",
  },
  texts: {
    "Tipping-bucket rain gauge with a Gravity adapter. The adapter is not waterproof: keep it in a closed box. Mount the gauge level with free drainage.": ["Дождемер с опрокидывающимся ковшом и адаптером Gravity. Адаптер не водонепроницаем: держите его в закрытом корпусе. Устанавливайте дождемер горизонтально, со свободным стоком.", "Kippwaagen-Regenmesser mit Gravity-Adapter. Der Adapter ist nicht wasserdicht: in ein geschlossenes Gehäuse setzen. Waagerecht und mit freiem Ablauf montieren.", "Pluviómetro de cubeta basculante con adaptador Gravity. El adaptador no es impermeable: guárdalo en una caja cerrada. Móntalo nivelado y con drenaje libre."],
    "Rain gauge, tipping bucket": ["Дождемер с опрокидывающимся ковшом", "Regenmesser mit Kippwaage", "Pluviómetro de cubeta basculante"],
    "Green · I²C SDA / UART TX": ["Зелёный · I²C SDA / UART TX", "Grün · I²C SDA / UART TX", "Verde · I²C SDA / UART TX"],
    "Blue · I²C SCL / UART RX": ["Синий · I²C SCL / UART RX", "Blau · I²C SCL / UART RX", "Azul · I²C SCL / UART RX"],
    "Red · 3.3-5.5 V": ["Красный · 3,3-5,5 В", "Rot · 3,3-5,5 V", "Rojo · 3,3-5,5 V"],
  },
});
