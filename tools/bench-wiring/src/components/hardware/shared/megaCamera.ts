import { definePart, pin, ret, type Overview, type Part } from "./contract.ts";
import { spiCameraExamples, spiLine } from "./spiCamera.ts";

// Arducam Mega. Pin order from the wiring picture of the quick start guide, seen
// from the lens side with the cable at the bottom.
export const megaDocs = "https://docs.arducam.com/Arduino-SPI-camera/MEGA-SPI/MEGA-SPI-Camera/";
const start = "https://docs.arducam.com/Arduino-SPI-camera/MEGA-SPI/MEGA-Quick-Start-Guide/";
const product = "https://www.arducam.com/camera-for-any-microcontroller/";

export const defineMega = (type: string, mpn: string, name: string, limitations: string, caption: [string, string, string, string], overview: Overview): Part => definePart({
  type,
  mpn: [mpn],
  interfaces: [{ name: "SPI", pins: ["SCK", "MISO", "MOSI", "CS"], note: "Everything runs over SPI, mode 0. The maker recommends 8 MHz. No I²C.", source: megaDocs }],
  open: [
    "Type of the 6-pin connector and what the other cable end carries. Check it on the delivered cable.",
    "Behavior of MISO while the camera is not selected. Test it before another part shares the SPI bus.",
    "Which supply voltage the stated current belongs to.",
  ],
  examples: spiCameraExamples(type, name, "VCC", false, [
    { en: "The camera needs up to 154 mA while it works. Check that the 3.3 V supply of the board can give it.", ru: "Во время работы камере нужно до 154 мА. Проверьте, что питание 3,3 В платы их обеспечит." },
  ]),
  name,
  url: megaDocs,
  note: "Contacts are the six wires of its cable. Read the names on the case before you connect them.",
  box: [208, 258],
  pins: [
    pin("VCC", 64, 242, "3.3 V or 5 V supply", "VCC", { contact: "lead", range: [3.3, 5], domain: "logic" }),
    pin("GND", 80, 242, "Return", "GND", { contact: "lead", ...ret("logic") }),
    pin("SCK", 96, 242, "SPI SCK", "SCK", { contact: "lead", ...spiLine("SCK") }),
    pin("MISO", 112, 242, "SPI MISO", "MISO", { contact: "lead", ...spiLine("MISO") }),
    pin("MOSI", 128, 242, "SPI MOSI", "MOSI", { contact: "lead", ...spiLine("MOSI") }),
    pin("CS", 144, 242, "SPI CS", "CS", { contact: "lead", ...spiLine("CS") }),
  ],
  size: { mm: [33, 33], source: "verified", ref: "Arducam product page: 33 × 33 × 17 mm. The cable is shortened", at: [0, 0, 208, 208] },
  about: {
    manufacturer: "Arducam",
    model: name.replace("Arducam ", "") + ", " + mpn,
    category: "camera",
    level: "functional",
    supply: "3.3 V or 5 V, 55-56 mA idle, 136-154 mA active",
    limitations,
  },
  caption: caption[0],
  prefix: "cam",
  overview,
  ruled: true,
  draws: [{ pin: "VCC", ma: 154, source: megaDocs }],
  roles: { VCC: "Camera supply" },
  artwork: {
    source: `[Arducam Mega](${megaDocs}), [quick start](${start}), [size](${product}), [SDK](https://github.com/ArduCAM/Arducam_Mega)`,
    detail: "Square case with lens, name plate, side slots and six wires in the order and colors of the wiring picture",
  },
  texts: {
    [caption[0]]: [caption[1], caption[2], caption[3]],
  },
});
