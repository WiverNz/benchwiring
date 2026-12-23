import { definePart, from } from "../shared/contract.ts";
import { fifoBox, fifoPins } from "../shared/fifoCamera.ts";
import { spiCameraExamples } from "../shared/spiCamera.ts";
import { overview } from "./overview.ts";

const docs = "https://docs.arducam.com/Arduino-SPI-camera/Legacy-SPI-camera/2MP-Plus/";
const sheet = from(docs);

export default definePart({
  type: "arducamMini2mp",
  mpn: ["B0067", "B006701"],
  interfaces: [
    { name: "SPI", pins: ["SCK", "MISO", "MOSI", "CS"], note: "Commands and picture data. Mode 0, up to 8 MHz.", source: docs },
    { name: "I2C", pins: ["SDA", "SCL"], note: "Settings of the sensor at 0x30, written 0x60 and 0x61 in the manual.", source: docs },
  ],
  open: [
    "Pull-ups at SDA and SCL and their voltage. The manual shows none.",
    "Behavior of MISO while the camera is not selected. Test it before another part shares the SPI bus.",
    "Current with a 3.3 V supply. The manual states 70 mA at 5 V.",
  ],
  examples: spiCameraExamples("arducamMini2mp", "Arducam Mini 2MP Plus", "VCC", true, [
    { en: "Start with a short cable and 1 to 4 MHz on SPI, 8 MHz is the limit.", ru: "Начните с коротких проводов и SPI 1-4 МГц, предел 8 МГц." },
  ]),
  name: "Arducam Mini 2MP Plus",
  url: docs,
  note: "Supply it with 3.3 V beside a 3.3 V controller.",
  box: fifoBox,
  pins: fifoPins([3.3, 5]),
  size: { mm: [24.4, 34.1], source: "verified", ref: "Arducam mechanical drawing" },
  ports: [{ name: "Camera pins", pins: ["CS", "SCL"], contacts: sheet(8), pitchMm: sheet(2.54) }],
  about: {
    manufacturer: "Arducam",
    model: "Mini 2MP Plus, B0067 / B006701",
    ic: "OmniVision OV2640",
    category: "camera",
    level: "physical",
    supply: "3.3-5 V, about 70 mA, 20 mA in low-power mode",
    limitations: "1600 × 1200 with JPEG and an 8 MB picture buffer, so the controller needs no camera interface and no extra memory. SPI mode 0 up to 8 MHz. Signals tolerate 3.3 V and 5 V. A single header row, so it stands at the edge of a breadboard and covers what lies below. Older Arduino library, no longer the current series of the maker.",
  },
  caption: "2 MP camera with buffer, SPI",
  prefix: "cam",
  overview,
  ruled: true,
  i2c: { addresses: [0x30], source: docs },
  draws: [{ pin: "VCC", ma: 70, source: docs }],
  mount: { pins: () => true, choose: true },
  artwork: {
    source: `[Arducam 2MP Plus](${docs}), [Arduino library](https://github.com/ArduCAM/Arduino)`,
    detail: "Outline, holes, pin row and pin order from the mechanical drawing. Lens, chips and small parts are illustrative",
  },
  texts: {
    "Camera pins": ["Контакты камеры", "Kameraanschlüsse", "Pines de la cámara"],
    "2 MP camera with buffer, SPI": ["Камера 2 Мп с буфером, SPI", "2-MP-Kamera mit Puffer, SPI", "Cámara de 2 MP con búfer, SPI"],
    "Supply it with 3.3 V beside a 3.3 V controller.": ["С контроллером на 3,3 В питайте её от 3,3 В.", "Neben einem 3,3-V-Controller mit 3,3 V versorgen.", "Con un controlador de 3,3 V, aliméntala con 3,3 V."],
  },
});
