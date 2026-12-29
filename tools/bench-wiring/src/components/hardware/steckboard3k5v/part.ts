import { definePart, pin, type Pin } from "../shared/contract.ts";
import { boardHelp } from "../shared/boardHelp.ts";
import { entry } from "../shared/help.ts";
import { overview } from "./overview.ts";

const url = "https://www.reichelt.de/de/de/shop/produkt/experimentier-steckboard_1920_500_kontakte-67681";
const photo = "https://cdn-reichelt.de/bilder/web/xxl_ws/X400%2FSTECKBOARD_3K5V_01.png?type=ProductXxl";
// Local portrait view, posts at the top. Fit the photographed centres to
// 16 units per pitch. Inter-module gaps and post centres are approximate.
export const sections = ["L", "M", "R"];
export const posts = ["Va", "Vb", "Vc", "GND"];
export const rowY = (n: number) => 390 + (n - 1) * 16;
export const columnX = (section: number, i: number) =>
  210 + section * 284 + (i + (i >= 5 ? 2 : 0)) * 16;
export const railX = (i: number) => 149 + i * 284;
const pins: Pin[] = [];
for (const [s, section] of sections.entries())
  for (let n = 1; n <= 64; n++)
    for (const [i, letter] of [..."abcdefghij"].entries()) {
      const id = letter + section + n;
      const group = section + (i < 5 ? "a-e" : "f-j") + n;
      pins.push(pin(id, columnX(s, i), rowY(n), "Strip " + group, id, { group }));
    }

// D1-D4 run downwards, D5 runs left to right. One pitch is skipped
// between printed groups of five, without a corresponding electrical cut.
for (let d = 1; d <= 5; d++)
  for (const [side, sign] of ["+", "-"].entries())
    for (let i = 0; i < 50; i++) {
      const group = "D" + d + sign;
      const step = (i + Math.floor(i / 5)) * 16;
      const x = d === 5 ? 119 + step : railX(d - 1) + side * 16;
      const y = d === 5 ? 336 + side * 16 : 430 + step;
      pins.push(pin(group + (i + 1), x, y, "Rail " + group, group + (i + 1), { group }));
    }
posts.forEach((id, i) => pins.push(pin(id, 500 + i * 166, 94, "Binding post " + id, id, { contact: "screw" })));

export default definePart({
  type: "steckboard3k5v",
  name: "FREI STECKBOARD 3K5V (EIC-406)",
  mpn: ["STECKBOARD 3K5V", "EIC-406"],
  url, pins, box: [1166, 1480],
  board: {
    dimensionsMm: [235, 185], splitRails: false, columnStep: -16, stripRotation: 270,
    print: "A-J across each L/M/R section, 1-64 down. D1-D4 from left to right, D5 above.",
    holeSummary: "aL1-jL64 / M / R · D1±-D5± · Va Vb Vc GND",
    photo,
  },
  size: { mm: [185, 235], source: "verified", ref: "Reichelt 235 x 185 mm aluminium plate, portrait. Offsets estimated from EIC-406 photo." },
  about: {
    manufacturer: "E-CALL",
    model: "FREI STECKBOARD 3K5V / EIC-406",
    category: "prototyping", level: "physical", supply: "Passive",
    limitations: "Signal currents only. Check each rail across holes 25 and 26 with power off. Posts have no automatic link to rails, plate or earth.",
  },
  open: ["Confirm rail continuity, post isolation and mounting offsets on the delivered revision."],
  artwork: {
    source: `[Reichelt top view](${photo}), [loose posts](${photo.replace("_01.", "_04.")}), [E-CALL catalogue](https://www.ecall-elec.com/customer/ecall-elec/upload/CATALOGUE-new.pdf#page=6), [contact drawing, related EIC-406 listing](https://static.chipdip.ru/lib/494/DOC006494180.pdf)`,
    detail: "Three terminal blocks, five distribution blocks and four removable posts on a black baseplate.",
  },
  caption: "Solderless board",
  overview,
  help: {
    topic: (id) => id.startsWith("D") ? "rail" : posts.includes(id) ? "post" : "strip",
    texts: {
      strip: boardHelp.texts.strip, rail: boardHelp.texts.rail,
      post: entry(0, "Independent binding post. Add a wire to feed a rail.",
        "Отдельная клемма. Для питания шины добавьте провод.",
        "Separate Polklemme. Eine Leitung zur Schiene legen.",
        "Borne independiente. Añade un cable para alimentar el carril."),
    },
  },
});
