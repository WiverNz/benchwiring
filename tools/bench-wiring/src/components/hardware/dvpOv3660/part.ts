import { defineDvpCamera, dvpInterfaces, sccb } from "../shared/dvp.ts";
import { overview } from "./overview.ts";

const seeed = "https://wiki.seeedstudio.com/xiao_esp32s3_camera_usage/";

export default defineDvpCamera({
  type: "dvpOv3660",
  similar: [{ manufacturer: "Seeed Studio", mpn: "OV3660 of the XIAO ESP32-S3 Sense kit", source: seeed }],
  interfaces: dvpInterfaces(seeed),
  open: [
    "Contact order of OV3660 modules from other makers.",
    "Side of the contacts on the cable.",
  ],
  examples: [
    {
      title: { en: "OV3660 on the XIAO ESP32-S3 Sense", ru: "OV3660 на XIAO ESP32-S3 Sense" },
      parts: { mcu: { type: "esp32s3xiao" }, exp: { type: "xiaoSenseCamera" }, cam: { type: "dvpOv3660" } },
      links: [["mcu:B2B", "exp:B2B"], ["exp:CAM", "cam:FPC"]],
      notes: [
        { en: "The camera uses pins of the board-to-board connector only. All eleven header GPIOs stay free, the microSD card shares SPI.", ru: "Камера использует только межплатный разъём. Все одиннадцать GPIO на гребёнках свободны, карта microSD делит шину SPI." },
      ],
    },
  ],
  name: "OV3660 camera module, 24-pin FPC",
  length: 21.2,
  head: 8,
  size: { source: "verified", ref: "Seeed OV3660 module specification: head 8 × 8 mm, length 21.2 mm, contact end 12.5 mm" },
  ends: { "1": ["NC", "Not connected inside"], "23": ["NC", "Not connected inside"], "24": ["NC", "Not connected inside"] },
  ranges: { AVDD: [2.6, 3], DVDD: [1.425, 1.575] },
  about: {
    manufacturer: "Generic",
    model: "OV3660, 24-pin FPC",
    ic: "OmniVision OV3660",
    category: "camera",
    level: "partial",
    supply: "AVDD 2.6-3.0 V, DOVDD 1.8 or 2.8 V, DVDD 1.5 V from the camera socket",
    limitations: "2048 × 1536, JPEG in the sensor. Settings address 0x3C, the same as many OLED displays. DVDD is taken as 1.5 V ± 5 %. Seeed ships it as an older camera of the Sense kit. Fits only a 24-pin camera socket with the same contact order.",
  },
  caption: "3 MP camera on a flat cable",
  prefix: "cam",
  overview,
  i2c: sccb(0x3c),
  artwork: {
    source: `[Seeed camera guide](${seeed}), [module specification](https://files.seeedstudio.com/wiki/SeeedStudio-XIAO-ESP32S3/new-res/OV3660_Camera_Module_Specification.pdf), [ESP32 camera driver](https://github.com/espressif/esp32-camera)`,
    detail: "Head and cable after the module specification, contact end enlarged below. Lens and cable colors are illustrative",
  },
  texts: { "3 MP camera on a flat cable": ["Камера 3 Мп на шлейфе", "3-MP-Kamera am Flachkabel", "Cámara de 3 MP con cable plano"] },
});
