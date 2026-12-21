import { barrel, definePart, from, ret } from "../shared/contract.ts";
import { overview } from "./overview.ts";

const ada5366 = from("https://www.adafruit.com/product/5366");

export default definePart({
  type: "solar",
  mpn: ["P126", "5366"],
  name: "Voltaic P126",
  url: "https://www.adafruit.com/product/5366",
  note: "Verify plug and open-circuit voltage. No direct GPIO connection.",
  grid: [924, 857],
  terminals: [
    ["+", 882, 246, "port", "Unregulated"],
    ["-", 782, 246, "port", "Return", ret("solar")],
    ["plug", 906, 110, "port", "3.5 × 1.1 mm barrel plug", barrel("3.5x1.1", "plug")],
  ],
  size: { mm: [112, 136], source: "verified", ref: "Adafruit product page", at: [0, 0, 705, 857] },
  ports: [{ name: "Barrel plug", pins: ["plug"], kind: ada5366("3.5x1.1"), gender: ada5366("plug") }],
  about: {
    manufacturer: "Voltaic / Adafruit",
    model: "P126 #5366",
    category: "power",
    level: "partial",
    supply: "6 V nominal, 2 W unregulated",
    limitations: "Open circuit about 8.51 V. 3.5 × 1.1 mm plug. Verify polarity. No direct GPIO or pump.",
  },
  caption: "Solar panel",
  overview,
  feed: true,
  artwork: {
    source: "[Adafruit 5366](https://www.adafruit.com/product/5366)",
    detail: "ETFE panel, orange cable, 3.5 × 1.1 mm plug. Polarity not stated",
  },
  texts: {
    "Verify plug and open-circuit voltage. No direct GPIO connection.": ["Проверьте разъём и напряжение холостого хода. Не подключайте напрямую к GPIO.", "Stecker und Leerlaufspannung prüfen. Nie direkt mit GPIO verbinden.", "Verifica el conector y la tensión en vacío. No conectes directamente a GPIO."],
    "Solar panel": ["Солнечная панель", "Solarmodul", "Panel solar"],
    "Unregulated": ["Без стабилизации", "Ungeregelt", "Sin regular"],
    "3.5 × 1.1 mm barrel plug": ["Штекер 3,5 × 1,1 мм", "Hohlstecker 3,5 × 1,1 mm", "Conector cilíndrico 3,5 × 1,1 mm"],
  },
});
