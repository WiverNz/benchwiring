import { defineDvpCamera, dvpInterfaces, sccb } from "../shared/dvp.ts";
import { overview } from "./overview.ts";

const seeed = "https://wiki.seeedstudio.com/xiao_esp32s3_camera_usage/";

export default defineDvpCamera({
  type: "dvpOv2640",
  similar: [{ manufacturer: "Seeed Studio", mpn: "OV2640 of the XIAO ESP32-S3 Sense kit", source: seeed }],
  interfaces: dvpInterfaces(seeed),
  open: [
    "Maker and part number of the module. OV2640 modules differ in cable length, lens and contact order.",
    "Core voltage at DVDD. Seeed changed its board from 1.3 V to 1.5 V, the DFR0975 schematic V1.3 gives 1.8 V.",
    "Side of the contacts on the cable.",
  ],
  examples: [
    {
      title: { en: "OV2640 on the FireBeetle 2 ESP32-S3", ru: "OV2640 на FireBeetle 2 ESP32-S3" },
      parts: { mcu: { type: "esp32s3firebeetle" }, cam: { type: "dvpOv2640" } },
      links: [["mcu:CAM", "cam:FPC"]],
      notes: [
        { en: "The camera takes GPIO4 to GPIO8 and shares GPIO1 and GPIO2 with the I²C contacts of the header.", ru: "Камера занимает GPIO4-GPIO8 и делит GPIO1 и GPIO2 с контактами I²C на гребёнке." },
        { en: "Boards V1.0 switch the camera supply through an AXP313A. Firmware has to turn it on.", ru: "На платах V1.0 питание камеры включает AXP313A. Это должна сделать прошивка." },
      ],
    },
  ],
  name: "OV2640 camera module, 24-pin FPC",
  length: 21,
  head: 8,
  size: { source: "estimated", ref: "Typical 21 mm module with an 8 mm head. The contact end follows the 24-pin sockets" },
  ends: { "1": ["NC", "Not connected inside"], "23": ["NC", "Not connected inside"], "24": ["NC", "Not connected inside"] },
  about: {
    manufacturer: "Generic",
    model: "OV2640, 24-pin FPC",
    ic: "OmniVision OV2640",
    category: "camera",
    level: "partial",
    supply: "Three supplies from the camera socket: AVDD, DOVDD and DVDD",
    limitations: "1600 × 1200, JPEG in the sensor, fixed focus. Settings address 0x30. Fits only a 24-pin camera socket with the same contact order. No breadboard.",
  },
  caption: "2 MP camera on a flat cable",
  prefix: "cam",
  overview,
  i2c: sccb(0x30),
  artwork: {
    source: `[Seeed camera guide](${seeed}), [sensor datasheet](https://files.seeedstudio.com/wiki/SeeedStudio-XIAO-ESP32S3/res/OV2640_datasheet.pdf), [ESP32 camera driver](https://github.com/espressif/esp32-camera)`,
    detail: "Head and cable at the scale of a typical module, contact end enlarged below. Lens and cable colors are illustrative",
  },
  texts: { "2 MP camera on a flat cable": ["Камера 2 Мп на шлейфе", "2-MP-Kamera am Flachkabel", "Cámara de 2 MP con cable plano"] },
});
