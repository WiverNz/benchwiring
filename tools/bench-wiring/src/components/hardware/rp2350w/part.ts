import { datasheet, definePico2W } from "../shared/pico2w.ts";
import { entry } from "../shared/help.ts";
import { overview } from "./overview.ts";

// SC1634. Raspberry Pi writes "with headers", shops write "WH". The keyed JST SH
// debug connector stands where the bare board has three holes. Its order follows
// the debug connector specification and the pads of the bare board, its place an
// official photo.
export default definePico2W({
  type: "rp2350w",
  mpn: ["SC1634"],
  open: [
    "Order of the debug contacts, derived and not printed by the maker.",
  ],
  name: "Raspberry Pi Pico 2 WH (SC1634)",
  model: "Pico 2 W with headers, SC1634",
  headers: "soldered",
  // Pin 1 SC, 2 GND, 3 SD by the debug connector specification. The debug
  // cable plugs in as one piece.
  socket: ["SWCLK", "SWGND", "SWDIO"],
  socketKind: "JST SH 3-pin debug",
  limitations: "The headers are soldered at the factory and point down. The debug connector is JST SH with 1.0 mm pitch, drawn wider. It takes no Dupont wire and does not supply the board. Its pin order on this version is not printed by the maker, only derived.",
  debug: {
    x: 84, y: 193, form: "JST-SH",
    help: entry(0,
      "Line of the 3-pin JST SH debug connector for a debug probe. The connector does not supply the board.",
      "Линия трёхконтактного разъёма JST SH для отладчика. Питания на плату разъём не подаёт.",
      "Leitung des 3-poligen JST-SH-Anschlusses für eine Debug Probe. Der Anschluss versorgt die Platine nicht.",
      "Línea del conector JST SH de 3 contactos para una sonda de depuración. El conector no alimenta la placa."),
  },
  overview,
  artwork: {
    source: `[Pico 2 W datasheet](${datasheet}), [variants with headers](https://github.com/raspberrypi/documentation/blob/master/documentation/asciidoc/microcontrollers/pico-series/about_pico.adoc)`,
    detail: "Outline, 17.78 mm between the rows and pin order from figures 2 and 3. Debug connector by the [specification](https://pip.raspberrypi.com/documents/RP-008189-DS), its place measured in an official photo. Chip, button, crystal, shield and small parts placed after a photo of a Pico 2 WH from above, square ground pads",
  },
  texts: {
    "Raspberry Pi Pico 2 WH (SC1634)": ["Raspberry Pi Pico 2 WH (SC1634)", "Raspberry Pi Pico 2 WH (SC1634)", "Raspberry Pi Pico 2 WH (SC1634)"],
  },
});
