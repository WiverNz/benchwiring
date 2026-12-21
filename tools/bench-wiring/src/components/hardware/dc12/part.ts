import { barrel, definePart, from, ret } from "../shared/contract.ts";
import { overview } from "./overview.ts";

const seeed = from("https://files.seeedstudio.com/Bazaar/product_pdf/110061506.pdf");
const seeedPlug = from("https://www.digikey.com.mx/en/products/detail/seeed-technology-co-ltd/110061506/21526008");

export default definePart({
  type: "dc12",
  mpn: ["110061506"],
  name: "Seeed 110061506",
  url: "https://www.seeedstudio.com/Power-Adapter-12V-2A-EU-p-5732.html",
  note: "Unverified plug. Measure voltage and polarity before use.",
  grid: [852, 262],
  terminals: [
    ["+", 806, 206, "port", "12 V nominal", { volts: 12, domain: "supply", source: true }],
    ["-", 690, 206, "port", "Return", ret("supply")],
    ["plug", 838, 70, "port", "5.5 × 2.1 mm barrel plug", barrel("5.5x2.1", "plug")],
  ],
  size: { mm: [69.3, 41.45], source: "verified", ref: "Seeed product page", at: [118, 0, 437, 261] },
  ports: [{ name: "Barrel plug", pins: ["plug"], kind: seeedPlug("5.5x2.1"), gender: seeedPlug("plug"), maxVolts: seeed(12), maxAmps: seeed(2) }],
  about: {
    manufacturer: "Seeed Studio",
    model: "110061506",
    category: "power",
    level: "partial",
    supply: "12 V DC, 2 A output",
    limitations: "DC side only. 5.5 × 2.1 mm plug, fits dcJackScrew. Verify polarity. Never feed ESP or DFR0523.",
  },
  caption: "12 V DC",
  overview,
  ruled: true,
  feed: true,
  artwork: {
    source: "[Seeed product page](https://www.seeedstudio.com/Power-Adapter-12V-2A-EU-p-5732.html), [datasheet](https://files.seeedstudio.com/Bazaar/product_pdf/110061506.pdf)",
    detail: "White EU wall adapter, 1.5 m cable, 5.5 × 2.1 × 10 mm plug",
  },
  texts: {
    "5.5 × 2.1 mm barrel plug": ["Штекер 5,5 × 2,1 мм", "Hohlstecker 5,5 × 2,1 mm", "Conector cilíndrico 5,5 × 2,1 mm"],
  },
});
