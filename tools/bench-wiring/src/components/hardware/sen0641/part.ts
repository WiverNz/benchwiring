import { definePart, dfrobot, from, ret } from "../shared/contract.ts";
import { overview } from "./overview.ts";

const manual = "https://wiki.dfrobot.com/sen0641/docs/20337";
const drawing = from("https://wiki.dfrobot.com/sen0641/docs/20338");

export default definePart({
  type: "sen0641",
  mpn: ["SEN0641"],
  open: [
    "Color of the VCC conductor: the table says brown, one maker picture shows orange.",
  ],
  examples: [
    {
      title: { en: "PAR and soil sensor on one RS485 bus", ru: "Датчики PAR и почвы на одной шине RS485" },
      parts: { iso: { type: "dfr0845" }, par: { type: "sen0641", address: 10, baud: 9600 }, soil: { type: "sen0601", address: 1, baud: 9600 } },
      links: [
        ["iso:12V", "par:VCC"], ["iso:GND", "par:GND"], ["iso:A", "par:A"], ["iso:B", "par:B"],
        ["iso:12V", "soil:VCC"], ["iso:GND", "soil:GND"], ["iso:A", "soil:A"], ["iso:B", "soil:B"],
      ],
      notes: [
        { en: "Configure only the isolated PAR sensor for 9600 8N1 and a free address (10 here). Leave the working soil sensor unchanged.", ru: "Отдельно настройте только датчик PAR на 9600 8N1 и свободный адрес (здесь 10). Настройки датчика почвы не меняйте." },
      ],
    },
  ],
  name: "DFRobot SEN0641",
  url: dfrobot("sen0641"),
  note: "Loose stripped conductors. A maker picture shows orange instead of brown for VCC. Check the label on the housing.",
  grid: [890, 504],
  terminals: [
    ["VCC", 880, 207, "lead", "Brown · 5-30 V", { domain: "sensor", range: [5, 30] }],
    ["GND", 880, 237, "lead", "Black · return", ret("sensor")],
    ["A", 880, 267, "lead", "Yellow · 485 A", { bus: "A" }],
    ["B", 880, 297, "lead", "Blue · 485 B", { bus: "B" }],
  ],
  size: { mm: [80, 80], source: "verified", ref: "DFRobot dimension drawing V1.0, seen from above. 74 mm high with the cap. Both cables shortened", at: [0, 0, 504, 504] },
  ports: [{ name: "Mounting holes", pins: [], holeMm: drawing(4.2) }],
  about: {
    manufacturer: "DFRobot",
    model: "SEN0641",
    category: "sensor",
    level: "functional",
    supply: "5-30 V DC, below 10 mA",
    limitations: "PPFD from 0 to 2500 µmol/(m²·s) between 400 and 700 nm. Modbus RTU, 8N1. PPFD in register 0x0000, address in 0x07D0, baud code 0, 1 or 2 in 0x07D1. Factory setting is address 1 at 4800 baud, a SEN0601 starts at 9600. A 20 cm cable with a round 4-pin connector is followed by a 70 cm adapter cable with stripped ends. Take off the white cap to measure.",
  },
  caption: "RS485 plant light sensor",
  overview,
  roles: { VCC: "Sensor supply", GND: "Sensor GND", A: "RS485 A", B: "RS485 B" },
  ruled: true,
  bus: { supply: "VCC" },
  modbus: { address: 1, range: [1, 254], baud: 4800, rates: [2400, 4800, 9600], source: manual },
  tail: {
    tail: [760, 252],
    conductors: { VCC: "#8a5630", GND: "#161c27", A: "#f2cf2c", B: "#2b6fd6" },
  },
  artwork: {
    source: `[DFRobot wiki](https://wiki.dfrobot.com/sen0641/), [DFRobot reference](https://wiki.dfrobot.com/sen0641/docs/20336), [registers](${manual}), [dimensions and wiring](https://wiki.dfrobot.com/sen0641/docs/20338)`,
    detail: "80 mm base with three outer and two 4.2 mm holes, bubble level, thumb screws, 46 mm body, cable gland, round connector between both cables",
  },
  texts: {
    "Loose stripped conductors. A maker picture shows orange instead of brown for VCC. Check the label on the housing.": ["Отдельные зачищенные жилы. На рисунке производителя VCC оранжевый, а не коричневый. Сверьтесь с этикеткой на корпусе.", "Einzelne abisolierte Adern. Ein Bild des Herstellers zeigt VCC in Orange statt Braun. Aufdruck am Gehäuse prüfen.", "Conductores pelados sueltos. Una imagen del fabricante muestra VCC en naranja y no en marrón. Mira la etiqueta de la carcasa."],
    "RS485 plant light sensor": ["Датчик света для растений RS485", "RS485-Pflanzenlichtsensor", "Sensor de luz para plantas RS485"],
    "Mounting holes": ["Крепёжные отверстия", "Befestigungslöcher", "Orificios de montaje"],
  },
});
