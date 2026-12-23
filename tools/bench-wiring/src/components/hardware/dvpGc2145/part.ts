import { defineDvpCamera, dvpInterfaces, sccb } from "../shared/dvp.ts";
import { overview } from "./overview.ts";

const wiki = "https://wiki.dfrobot.com/dfr0975/";

export default defineDvpCamera({
  type: "dvpGc2145",
  similar: [{ manufacturer: "DFRobot", mpn: "GC2145 camera of the DFR0975", source: wiki }],
  interfaces: dvpInterfaces(wiki),
  open: [
    "Drawing and part number of the module that DFRobot packs with the DFR0975.",
    "Limits of the supplies. No specification of the module was found.",
    "Use on the XIAO ESP32-S3 Sense. Seeed does not list this sensor.",
    "Side of the contacts on the cable.",
  ],
  examples: [
    {
      title: { en: "GC2145 on the FireBeetle 2 ESP32-S3", ru: "GC2145 на FireBeetle 2 ESP32-S3" },
      parts: { mcu: { type: "esp32s3firebeetle" }, cam: { type: "dvpGc2145" } },
      links: [["mcu:CAM", "cam:FPC"]],
      notes: [
        { en: "The camera answers at 0x3C on the same bus as the header contacts SDA and SCL. An SH1106 display needs address 0x3D or another bus.", ru: "Камера отвечает по адресу 0x3C на той же шине, что и контакты SDA и SCL гребёнки. Дисплею SH1106 нужен адрес 0x3D или другая шина." },
        { en: "The sensor sends no JPEG. The controller has to convert the picture.", ru: "Сенсор не выдаёт JPEG. Снимок преобразует контроллер." },
      ],
    },
  ],
  name: "GC2145 camera module, 24-pin FPC",
  length: 21,
  head: 8,
  size: { source: "estimated", ref: "Typical 21 mm module with an 8 mm head. DFRobot publishes no drawing of its camera" },
  about: {
    manufacturer: "Generic",
    model: "GC2145, 24-pin FPC",
    ic: "GalaxyCore GC2145",
    category: "camera",
    level: "partial",
    supply: "Three supplies from the camera socket: AVDD, DOVDD and DVDD",
    limitations: "1600 × 1200, no JPEG in the sensor. Settings address 0x3C, the same as many OLED displays. DFRobot packs it with the DFR0975 instead of the earlier OV2640. Fits only a 24-pin camera socket with the same contact order.",
  },
  caption: "2 MP camera without JPEG",
  prefix: "cam",
  overview,
  i2c: sccb(0x3c),
  artwork: {
    source: `[DFRobot DFR0975 wiki](${wiki}), [ESP32 camera driver](https://github.com/espressif/esp32-camera)`,
    detail: "Head and cable at the scale of a typical module, contact end enlarged below. Lens and cable colors are illustrative",
  },
  texts: { "2 MP camera without JPEG": ["Камера 2 Мп без JPEG", "2-MP-Kamera ohne JPEG", "Cámara de 2 MP sin JPEG"] },
});
