import { banks } from "../shared/banks.ts";
import { pd } from "../shared/output.ts";
import { trigger } from "../shared/kitOverview.ts";

const part = banks({
  type: "zy12pdn",
  name: "Joy-IT DEBO USB-PD 3 COM-ZY12PDN",
  mpn: ["COM-ZY12PDN","DEBO USB-PD 3"],
  url: "https://joy-it.net/en/products/COM-ZY12PDN",
  caption: "DEBO USB-PD 3 COM-ZY12PDN",
  about: {
    manufacturer: "Joy-IT", model: "DEBO USB-PD 3 COM-ZY12PDN", category: "power", level: "functional",
    supply: "USB-C PD up to 20 V, 5 A, 100 W",
    limitations: "Button selects a requested profile. Use marked output pads. Do not feed PD voltages to ordinary USB loads. USB-A footprint data pads omitted.",
  },
  overview: trigger("COM-ZY12PDN"),
  banks: [
    ["", ["USB","OUT+","GND"]],
  ],
  through: [["USB", "OUT+"]],
  facts: { USB: { usb: { form: "USB-C", end: "port" } }, "OUT+": { contact: "pad", dir: "supply" }, GND: { contact: "pad" } },
});
export default pd(part, ["OUT+"]);
