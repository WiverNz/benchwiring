import { defineDvpCamera, dvpInterfaces, sccb } from "../shared/dvp.ts";
import { overview } from "./overview.ts";

const seeed = "https://wiki.seeedstudio.com/xiao_esp32s3_camera_usage/";

export default defineDvpCamera({
  type: "dvpOv5640",
  similar: [{ manufacturer: "Seeed Studio", mpn: "114993115", source: seeed }],
  interfaces: dvpInterfaces(seeed),
  modes: [
    { name: "Fixed focus", how: "The module of the Sense kit. Contacts 23 and 24 stay open.", source: seeed },
    { name: "Autofocus", how: "The separate module 114993115. Contacts 23 and 24 feed the focus motor, firmware has to load the focus program.", source: seeed },
  ],
  open: [
    "Whether the delivered module has autofocus. The kit of the Sense and the separate camera differ.",
    "Use on the DFR0975. DFRobot lists OV2640, OV7725 and GC2145, and the core supply of its V1.3 is 1.8 V.",
    "Side of the contacts on the cable.",
  ],
  examples: [
    {
      title: { en: "OV5640 on the XIAO ESP32-S3 Sense", ru: "OV5640 на XIAO ESP32-S3 Sense" },
      parts: { mcu: { type: "esp32s3xiao" }, exp: { type: "xiaoSenseCamera" }, cam: { type: "dvpOv5640" } },
      links: [["mcu:B2B", "exp:B2B"], ["exp:CAM", "cam:FPC"]],
      notes: [
        { en: "Camera settings run on GPIO39 and GPIO40, apart from the I²C bus of the header. An OLED at 0x3C does not disturb the camera.", ru: "Настройки камеры идут по GPIO39 и GPIO40 отдельно от шины I²C на гребёнке. OLED с адресом 0x3C камере не мешает." },
      ],
    },
  ],
  name: "OV5640 camera module, 24-pin FPC",
  length: 70.5,
  head: 8.5,
  size: { source: "verified", ref: "Drawing of the autofocus module MJY5OAF-F3M-V1, 8.5 × 70.5 mm. Fixed-focus modules are often 21 mm long" },
  ends: { "1": ["STROBE", "Flash output, open on the boards here"], "23": ["AF-GND", "Return of the focus motor"], "24": ["AF-VDD", "Supply of the focus motor, 2.8 V"] },
  ranges: { DVDD: [1.425, 1.575] },
  about: {
    manufacturer: "Generic",
    model: "OV5640, 24-pin FPC",
    ic: "OmniVision OV5640",
    category: "camera",
    level: "partial",
    supply: "AVDD 2.8 V, DOVDD 1.8 or 2.8 V, DVDD 1.5 V from the camera socket",
    limitations: "2592 × 1944, JPEG in the sensor. Settings address 0x3C, the same as many OLED displays and as OV3660 and GC2145. DVDD is taken as 1.5 V ± 5 %. Fits only a 24-pin camera socket with the same contact order.",
  },
  caption: "5 MP camera on a flat cable",
  prefix: "cam",
  overview,
  i2c: sccb(0x3c),
  artwork: {
    source: `[Seeed camera guide](${seeed}), [module specification](https://files.seeedstudio.com/wiki/SeeedStudio-XIAO-ESP32S3/new-res/OV5640_Camera_Module_Specification.pdf), [ESP32 camera driver](https://github.com/espressif/esp32-camera)`,
    detail: "Head and cable after the drawing of an autofocus module, contact end enlarged below. Lens and cable colors are illustrative",
  },
  texts: { "5 MP camera on a flat cable": ["Камера 5 Мп на шлейфе", "5-MP-Kamera am Flachkabel", "Cámara de 5 MP con cable plano"],
    "Flash output, open on the boards here": ["Выход вспышки, на этих платах не подключён", "Blitzausgang, auf den Platinen hier offen", "Salida de flash, abierta en estas placas"],
    "Return of the focus motor": ["Общий мотора фокусировки", "Rückleiter des Fokusmotors", "Retorno del motor de enfoque"],
    "Supply of the focus motor, 2.8 V": ["Питание мотора фокусировки, 2,8 В", "Versorgung des Fokusmotors, 2,8 V", "Alimentación del motor de enfoque, 2,8 V"],
  },
});
