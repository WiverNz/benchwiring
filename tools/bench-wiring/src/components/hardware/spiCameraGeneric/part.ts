import { definePart } from "../shared/contract.ts";
import { fifoBox, fifoPins } from "../shared/fifoCamera.ts";
import { spiCameraExamples } from "../shared/spiCamera.ts";
import { overview } from "./overview.ts";

const docs = "https://docs.arducam.com/Arduino-SPI-camera/Legacy-SPI-camera/2MP-Plus/";

export default definePart({
  type: "spiCameraGeneric",
  similar: [{ manufacturer: "Arducam", mpn: "B0067", source: docs }],
  interfaces: [
    { name: "SPI", pins: ["SCK", "MISO", "MOSI", "CS"], note: "Expected as on the Arducam Mini 2MP Plus: mode 0, up to 8 MHz. Not confirmed for copies.", source: docs },
    { name: "I2C", pins: ["SDA", "SCL"], note: "Expected sensor address 0x30. Not confirmed for copies.", source: docs },
  ],
  open: [
    "Pin order. Read the printing on the delivered board, this drawing follows the Arducam original.",
    "Supply range and the voltage of the signals. Some boards take only 3.3 V or only 5 V. Measure MISO, SDA and SCL before they reach a GPIO.",
    "Chip behind the SPI pins and its commands. The Arducam library checks a version register and may refuse a copy.",
    "Size of the buffer, pull-ups on SDA and SCL and the current.",
    "Modules without a buffer chip look alike, have 16 to 20 pins and do not work over SPI.",
  ],
  examples: spiCameraExamples("spiCameraGeneric", "Generic SPI camera", "VCC", true, [
    { en: "Compare every printed name with the drawing first. The order of copies is not confirmed.", ru: "Сначала сверьте каждую надпись на плате со схемой. Порядок контактов у аналогов не подтверждён." },
    { en: "Before connecting signals, supply 3.3 V and GND only and measure MISO, SDA and SCL. More than 3.3 V must not reach a GPIO.", ru: "До подключения сигналов подайте только 3,3 В и GND и измерьте MISO, SDA и SCL. Больше 3,3 В на GPIO подавать нельзя." },
  ]),
  name: "Generic OV2640 SPI camera with FIFO",
  note: "Copy of unknown make. Pin order, voltages and commands are not confirmed. Read the printing and measure before wiring.",
  box: fifoBox,
  pins: fifoPins([3.3, 5]).map((p) => (["GND"].includes(p.id) ? p : { ...p, signal: p.signal + " · verify" })),
  size: { mm: [24.4, 34.1], source: "estimated", ref: "Outline of the Arducam Mini 2MP Plus. Measure the delivered board" },
  about: {
    manufacturer: "Generic",
    model: "OV2640 SPI FIFO module",
    ic: "OmniVision OV2640",
    category: "camera",
    level: "partial",
    supply: "Not confirmed. The Arducam original takes 3.3-5 V",
    limitations: "Inexpensive boards modeled on the Arducam Mini. Electrical and software compatibility differ from seller to seller. Start on a breadboard with 3.3 V and read the version register before anything else. The drawing proves nothing about your unit.",
  },
  caption: "Low-cost SPI camera, unconfirmed",
  prefix: "cam",
  overview,
  ruled: true,
  i2c: { addresses: [0x30], source: docs },
  mount: { pins: () => true, choose: true },
  artwork: {
    source: `[Arducam 2MP Plus as the reference](${docs})`,
    detail: "Outline and pin order of the Arducam original in a neutral color. The dashed lens block marks an unconfirmed part",
  },
  texts: {
    "Low-cost SPI camera, unconfirmed": ["Недорогая камера SPI, не подтверждена", "Günstige SPI-Kamera, unbestätigt", "Cámara SPI económica, sin confirmar"],
    "Copy of unknown make. Pin order, voltages and commands are not confirmed. Read the printing and measure before wiring.": ["Аналог неизвестного производителя. Порядок контактов, напряжения и команды не подтверждены. До подключения прочитайте надписи и измерьте уровни.", "Nachbau unbekannter Herkunft. Pinfolge, Spannungen und Befehle sind nicht bestätigt. Vor dem Anschluss Aufdruck lesen und messen.", "Copia de origen desconocido. El orden de pines, las tensiones y los comandos no están confirmados. Lee la serigrafía y mide antes de cablear."],
    "SPI CS · verify": ["SPI CS · проверить", "SPI CS · prüfen", "SPI CS · comprobar"],
    "SPI MOSI · verify": ["SPI MOSI · проверить", "SPI MOSI · prüfen", "SPI MOSI · comprobar"],
    "SPI MISO · verify": ["SPI MISO · проверить", "SPI MISO · prüfen", "SPI MISO · comprobar"],
    "SPI SCK · verify": ["SPI SCK · проверить", "SPI SCK · prüfen", "SPI SCK · comprobar"],
    "Camera supply · verify": ["Питание камеры · проверить", "Kameraversorgung · prüfen", "Alimentación de la cámara · comprobar"],
    "I2C SDA, camera settings · verify": ["I2C SDA, настройки камеры · проверить", "I2C SDA, Kameraeinstellungen · prüfen", "I2C SDA, ajustes de la cámara · comprobar"],
    "I2C SCL, camera settings · verify": ["I2C SCL, настройки камеры · проверить", "I2C SCL, Kameraeinstellungen · prüfen", "I2C SCL, ajustes de la cámara · comprobar"],
  },
});
