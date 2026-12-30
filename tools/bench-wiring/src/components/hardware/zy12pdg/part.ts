import { banks } from "../shared/banks.ts";
import { pd } from "../shared/output.ts";
import { trigger } from "../shared/kitOverview.ts";

const part = banks({
  type: "zy12pdg",
  name: "Joy-IT DEBO USB-PD 4 COM-ZY12PDG",
  mpn: ["COM-ZY12PDG","DEBO USB-PD 4"],
  url: "https://joy-it.net/en/products/COM-ZY12PDG",
  caption: "DEBO USB-PD 4 COM-ZY12PDG",
  about: {
    manufacturer: "Joy-IT", model: "DEBO USB-PD 4 COM-ZY12PDG", category: "power", level: "functional",
    supply: "USB PD up to 20 V, 5 A, 100 W",
    limitations: "Five solder pads in the manual order. VBUS and GND are the negotiated supply pair. No separate regulated output. TRIG logic level unconfirmed. Keep CC lines off GPIO.",
  },
  overview: trigger("COM-ZY12PDG"),
  banks: [
    ["", ["TRIG","CC2","CC1","GND","VBUS"], "pad"],
  ],
  facts: { VBUS: { dir: "supply" } },
  artwork: { source: "[Joy-IT manual](https://joy-it.net/files/files/Produkte/COM-ZY12PDG/COM-ZY12PDG_Manual_2021-05-12.pdf)", detail: "TRIG first on component side." },
});
export default pd(part, ["VBUS"]);
