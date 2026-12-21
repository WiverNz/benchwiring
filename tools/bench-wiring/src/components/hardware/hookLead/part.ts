import { definePart, from } from "../shared/contract.ts";
import { overview } from "./overview.ts";

const pomona = from("https://nz.element14.com/pomona/3782-36-0/test-lead-blk-914-4mm-60v-5a/dp/3704257");

export default definePart({
  type: "hookLead",
  similar: [{ manufacturer: "Pomona", mpn: "3782-36-0", source: "https://nz.element14.com/pomona/3782-36-0/test-lead-blk-914-4mm-60v-5a/dp/3704257" }],
  name: "Banana to hook test lead",
  url: "https://nz.element14.com/pomona/3782-36-0/test-lead-blk-914-4mm-60v-5a/dp/3704257",
  note: "Check the voltage rating printed on the lead. Attach and remove it with power off.",
  grid: [640, 64],
  terminals: [
    ["banana", 8, 32, "port", "Banana plug", { group: "link" }],
    ["hook", 632, 32, "lead", "Spring hook", { group: "link" }],
  ],
  size: { mm: [40, 9], source: "estimated", ref: "Typical banana plug with sleeve. Hook typical, cable shortened", at: [0, 4, 252, 57] },
  ports: [{ name: "Banana plug", pins: ["banana"], gender: pomona("plug"), maxAmps: pomona(5) }],
  about: {
    manufacturer: "Generic / Pomona 3782 style",
    model: "Banana to hook test lead",
    category: "cable",
    level: "functional",
    supply: "Passive",
    limitations: "For a meter socket and a component lead. Sources disagree on the voltage rating, so check the lead.",
  },
  caption: "Banana plug to hook",
  overview,
  splice: true,
  artwork: {
    source: "[Pomona 3782 listing](https://nz.element14.com/pomona/3782-36-0/test-lead-blk-914-4mm-60v-5a/dp/3704257)",
    detail: "Stackable banana plug and spring hook. Drawn from text, no measured outline",
  },
  texts: {
    "Banana to hook test lead": ["Провод «банан» - крючок", "Messleitung Banane auf Haken", "Cable de prueba banana a gancho"],
    "Check the voltage rating printed on the lead. Attach and remove it with power off.": ["Проверьте напряжение, указанное на проводе. Подключайте и снимайте без питания.", "Spannungsangabe auf der Leitung prüfen. Nur spannungsfrei an- und abklemmen.", "Comprueba la tensión impresa en el cable. Conéctalo y retíralo sin alimentación."],
    "Banana plug to hook": ["«Банан» - крючок", "Bananenstecker auf Haken", "Banana a gancho"],
    "Banana plug": ["Штекер «банан»", "Bananenstecker", "Conector banana"],
    "Spring hook": ["Пружинный крючок", "Federhaken", "Gancho con muelle"],
  },
});
