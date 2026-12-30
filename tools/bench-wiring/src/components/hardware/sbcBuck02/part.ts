import { banks } from "../shared/banks.ts";
import { overview } from "./overview.ts";

const part = banks({
  type: "sbcBuck02",
  name: "Joy-IT SBC-Buck02 DEBO DCDC DOWN 6",
  mpn: ["SBC-BUCK02","DEBO DCDC DOWN 6"],
  url: "https://joy-it.net/files/files/Produkte/SBC-BUCK02/SBC-Buck02_Manual_2023-09-15.pdf",
  caption: "SBC-Buck02 DEBO DCDC DOWN 6",
  about: {
    manufacturer: "Joy-IT", model: "SBC-Buck02 DEBO DCDC DOWN 6", category: "power", level: "functional",
    supply: "9-35 V DC in, 5 V DC out, max 5 A / 25 W",
    limitations: "Screw terminals from top to bottom in the manual. Common return. Check temperature and wire ratings. Output shown at nominal voltage, not a startup simulation.",
  },
  overview,
  banks: [
    ["", ["VIN","GND","OUT"], "screw"],
  ],
  facts: { VIN: { range: [9,35] }, OUT: { volts: 5, source: true, dir: "supply" } },
  through: [["VIN", "OUT"]],
  gives: [{ pin: "OUT", ma: 5000, source: "https://joy-it.net/files/files/Produkte/SBC-BUCK02/SBC-Buck02_Manual_2023-09-15.pdf" }],
});
export default part;
