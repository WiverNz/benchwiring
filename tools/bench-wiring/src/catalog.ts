import { panels } from "./controls.ts";
export type Pin = {
  id: string;
  label: string;
  x: number;
  y: number;
  signal: string;
  group?: string;
  volts?: number;
  domain?: string;
  source?: boolean;
};
export type Model = {
  name: string;
  w: number;
  h: number;
  pins: Pin[];
  panel?: (typeof panels)[string];
  note?: string;
  url?: string;
};
const p = (
  id: string,
  x: number,
  y: number,
  signal: string,
  label = id,
  attrs: Partial<Pin> = {},
): Pin => ({ id, x, y, signal, label, ...attrs });
const headers = [
  "GND 3V3 3V3 IO2 IO3 GND RST GND IO0 IO1 IO10 GND 5V 5V GND",
  "GND TX RX GND IO9 IO8 GND IO7 IO6 IO5 IO4 GND IO18 IO19 GND",
];
// Photo-based clearance envelope in unscaled ESP coordinates, not a dimensioned part drawing.
export const espClearance = {
  bodyStart: 25,
  bodyEnd: 392,
  // Local hole centers one pitch past the last header. Keep a safety
  // margin at the corner and alongside the fixed receptacle.
  keepouts: [{ x: -9, y: 402 }, { x: 87, y: 402 }],
  usbNeck: { x: 84, y: 395, w: 78, h: 17 },
  // Center the grip on the USB port. The bench cable leaves the sockets
  // beside the center two rows accessible on both sides.
  usbGrip: { x: 75, y: 412, w: 96, h: 100 },
  antenna: { x: 59, y: -35, w: 128, h: 60 },
};
const esp = headers.flatMap((row, i) =>
  row.split(" ").map((label, j) => {
    const volts = ({ GND: 0, "3V3": 3.3, "5V": 5 } as Record<string, number>)[
      label
    ];
    const gpio = label === "TX" ? 21 : label === "RX" ? 20 : label.slice(2);
    const fn: Record<string, string> = {
      21: "UART0 TX",
      20: "UART0 RX",
      2: "strap",
      8: "strap / RGB",
      9: "strap / BOOT",
      18: "USB D−",
      19: "USB D+",
      5: "ADC2 / MTDI",
    };
    return p(
      "J" + (i ? 3 : 1) + "." + (j + 1),
      i ? 231 : 15,
      42 + j * 24,
      volts !== undefined
        ? volts
          ? volts + " V rail"
          : "Logic GND"
        : label === "RST"
          ? "Reset / EN"
          : "GPIO" + gpio + " · 3.3 V " + (fn[gpio] || "I/O"),
      label,
      {
        group: volts === undefined ? undefined : label,
        volts,
        domain: "logic",
      },
    );
  }),
);
esp.push(
  p("USB", 123, 394, "Micro-B · 5 V USB input", "USB", {
    volts: 5,
    domain: "logic",
  }),
);
// Dimensions are published L × W × H in mm. Keep the v1 BB830 pivot and
// hole coordinates independent of the outline and of the print on the case.
export const breadboards = {
  bb830: {
    dimensionsMm: [165.1, 54.6, 8.5], splitRails: false, columnStep: 16,
    print: "1 and multiples of 5 to 60, A–J on right, 63 at left in factory view",
    photo: "https://www.busboard.com/images/products/BPS-BB830_Top.jpg",
  },
  prt12615: {
    dimensionsMm: [165.1, 54.29, 9.68], splitRails: true, columnStep: 16,
    print: "Opposing 0–60 scales every 5, IDs count from the left with A at top left",
    photo: "https://www.sparkfun.com/media/catalog/product/1/2/12615-02.jpg",
  },
  mb102: {
    dimensionsMm: [165, 55, 10], splitRails: false, columnStep: -16,
    print: "Representative portrait print, lowercase a–j, 1 and multiples of 5 to 60",
    photo: "https://images.100y.com.tw/pdf_file/26-MB-102.pdf",
  },
};
export type BoardType = keyof typeof breadboards;
export function isBoard(type?: string): type is BoardType {
  return !!type && Object.hasOwn(breadboards, type);
}
export function boardDefaults(type: string) {
  return type === "bb830" ? { reversedMarkings: true, rotation: 180 } : {};
}
type BoardSettings = { type: string; splitRails?: boolean };
export function railsSplit(board: BoardSettings) {
  return board.splitRails ?? (isBoard(board.type) && breadboards[board.type].splitRails);
}
export function contactGroup(board: BoardSettings, pin: Pin) {
  if (!isBoard(board.type) || !/^[TB][+-]/.test(pin.id)) return pin.group;
  return pin.id.slice(0, 2) + (railsSplit(board) && Number(pin.id.slice(2)) > 25 ? "-right" : "");
}

function boardModel(type: BoardType, name: string, url: string): Model {
  const spark = type === "prt12615";
  const w = type === "bb830" ? 1056 : 1040;
  const h = type === "bb830" ? 332 : spark ? 342 : 346;
  const pins: Pin[] = [];
  for (let n = 1; n <= 63; n++) {
    const x = w / 2 + (n - 32) * breadboards[type].columnStep;
    for (const [j, letter] of [..."abcdefghij"].entries()) {
      const group = (j < 5 ? "a–e" : "f–j") + n;
      const y = h / 2 - 88 + j * 16 + (j >= 5 ? 32 : 0);
      pins.push(p(letter + n, x, y, "Strip " + group, letter + n, { group }));
    }
  }
  for (const [i, rail] of ["T+", "T-", "B+", "B-"].entries()) {
    for (let j = 0; j < 50; j++) {
      const id = rail + (j + 1);
      const x =
        w / 2 +
        (j + Math.floor(j / 5) - 29) * 16 +
        (spark ? (j < 25 ? -8 : 8) : 0);
      const pin = p(id, x, h / 2 + [-146, -130, 130, 146][i], "Rail " + rail);
      pin.group = contactGroup({ type }, pin);
      pins.push(pin);
    }
  }
  return { name, w, h, pins, url };
}
export const catalog: Record<string, Model> = {
  esp: {
    name: "ESP32-C3-DevKitM-1-N4X",
    w: 246,
    h: 420,
    pins: esp,
    url: "https://docs.espressif.com/projects/esp-dev-kits/en/latest/esp32c3/esp32-c3-devkitm-1/user_guide.html",
  },
  meter: {
    name: "PeakTech P4390",
    w: 216,
    h: 344,
    pins: ["10A", "mA", "COM", "VΩ"].map((id, i) =>
      p(
        id,
        33 + i * 50,
        316,
        [
          "10 A input",
          "µA / mA input",
          "Black lead",
          "Red · voltage / Ω / continuity",
        ][i],
      ),
    ),
    url: "https://media.pt-cdn.de/production/public/media/2d/35/cc/1631104109/PeakTech_4390_09-2021_DE-EN.pdf",
  },
  scope: {
    name: "RIGOL DHO814",
    w: 328,
    h: 206,
    pins: [1, 2, 3, 4].map((i) =>
      p(
        "CH" + i,
        40 + 58 * (i - 1),
        180,
        "BNC input · shell to protective earth",
      ),
    ),
    url: "https://rigoltechnologies.com/wp-content/uploads/2026/07/DHO800_UserGuide_EN.pdf",
  },
  probe: {
    name: "Passive probe",
    w: 192,
    h: 64,
    pins: [
      p("BNC", 4, 24, "To scope channel"),
      p("tip", 188, 24, "Signal tip"),
      p("clip", 152, 58, "Ground clip · check scope reference", "clip", {
        domain: "probe",
        volts: 0,
      }),
    ],
  },
  resistor: {
    name: "Resistor",
    w: 42,
    h: 120,
    pins: [p("1", 21, 4, "Terminal 1"), p("2", 21, 116, "Terminal 2")],
  },
  usb: {
    name: "USB 2.0 A → Micro-B",
    w: 148,
    h: 44,
    pins: [
      p("USB", 144, 22, "USB power + return", "USB", {
        volts: 5,
        source: true,
      }),
    ],
  },
  bb830: boardModel(
    "bb830",
    "BusBoard BB830",
    "https://www.busboard.com/documents/datasheets/BPS-DAT-%28BB830%29-Datasheet.pdf",
  ),
  prt12615: boardModel(
    "prt12615",
    "SparkFun PRT-12615",
    "https://www.sparkfun.com/breadboard-full-size-bare.html",
  ),
  mb102: boardModel("mb102", "Generic MB-102", breadboards.mb102.photo),
};
const holes = catalog.bb830.pins;
export const boardHoleIds = new Set(holes.map((p) => p.id));
type Terminal = [string, string, number?, string?, boolean?];
function moduleDef(
  type: string,
  name: string,
  terms: Terminal[],
  url?: string,
  note = "Functional labels only. Verify connector order and polarity.",
) {
  catalog[type] = {
    name,
    w: 250,
    h: 66 + terms.length * 26,
    url,
    note,
    pins: terms.map(([id, signal, volts, domain, source], i) =>
      p(id, 12, 56 + i * 26, signal, id, { volts, domain, source }),
    ),
  };
}
const df = (id: string) => "https://wiki.dfrobot.com/" + id + "/";
moduleDef(
  "dfr0845",
  "DFRobot DFR0845",
  [
    ["T", "UART TX", undefined, "logic"],
    ["R", "UART RX", undefined, "logic"],
    ["-", "Logic GND", 0, "logic"],
    ["+", "3.3–5 V", undefined, "logic"],
    ["12V", "12 V out · 2 W", 12, "isolated", true],
    ["GND", "RS485 GND", 0, "isolated"],
    ["A", "485 A", undefined, "isolated"],
    ["B", "485 B", undefined, "isolated"],
    ["IN+", "12 V IN", 12, "external"],
    ["IN-", "Input return", 0, "external"],
  ],
  df("dfr0845"),
);
moduleDef(
  "sen0601",
  "DFRobot SEN0601",
  [
    ["VCC", "Brown · 5–30 V", undefined, "sensor"],
    ["GND", "Black · return", 0, "sensor"],
    ["A", "Yellow · 485 A"],
    ["B", "Blue · 485 B"],
  ],
  df("sen0601"),
);
moduleDef(
  "fit0737",
  "DFRobot FIT0737",
  [
    ["A", "485 A"],
    ["B", "485 B"],
    ["USB", "Host"],
  ],
  "https://www.dfrobot.com/product-2189.html",
);
moduleDef(
  "dfr0523",
  "DFRobot DFR0523",
  [
    ["D", "PPM"],
    ["+", "5–6 V", undefined, "pump"],
    ["-", "Pump return", 0, "pump"],
    ["M+", "Motor +"],
    ["M-", "Motor −"],
  ],
  df("dfr0523"),
  "Verify driver labels. Keep pump disconnected until startup safety is proven. Never use breadboard power.",
);
moduleDef(
  "dfr0457",
  "DFRobot DFR0457",
  [
    ["VIN", "5–36 V"],
    ["GND", "Return", 0, "load"],
    ["VOUT", "Switched load"],
    ["control", "3.3–10 V"],
  ],
  df("dfr0457"),
);
moduleDef(
  "ina260",
  "Adafruit INA260 #4226",
  [
    ["VCC", "2.7–5.5 V"],
    ["GND", "Return", 0, "logic"],
    ["SDA", "I²C data"],
    ["SCL", "I²C clock"],
    ["VIN+", "Source"],
    ["VIN-", "Load"],
    ["Alert", "Interrupt output"],
    ["VBus", "Bus sense · check VB"],
  ],
  "https://learn.adafruit.com/adafruit-ina260-current-voltage-power-sensor-breakout/pinouts",
);
// Reference artwork only. The controller does not define a breakout footprint.
catalog.sh1106 = {
  name: "SH1106 OLED",
  w: 224,
  h: 212,
  pins: [
    p("VCC", 88, 10, "Verify rating"),
    p("GND", 104, 10, "Return", "GND", { volts: 0 }),
    p("SCL", 120, 10, "I²C clock", "SCK"),
    p("SDA", 136, 10, "I²C data"),
  ],
  url: "https://www.ktron.in/wp-content/uploads/2024/08/1.3-Inch-I2C-IIC-Blue-1.pdf",
  note: "Unverified PCB. Read labels and check supply and pull-ups.",
};
catalog.loose = {
  name: "Loose end",
  w: 18,
  h: 46,
  pins: [p("test", 9, 5, "Open contact")],
};

for (const [key, name, v] of [
  ["dc12", "Seeed 110061506", 12],
  ["dc595", "GlobTek TR9CB3000LCP-N(R6B)", 5.95],
  ["dc5", "5 V DC source", 5],
] as const)
  moduleDef(
    key,
    name,
    [
      ["+", v + " V nominal", v, "supply", true],
      ["-", "Return", 0, "supply"],
    ],
    undefined,
    "Unverified plug. Measure voltage and polarity before use.",
  );
moduleDef(
  "float",
  "LS03-1A66-PA-500W",
  [
    ["1", "Contact"],
    ["2", "Contact"],
  ],
  "https://www.digikey.com/en/products/detail/standex-meder-electronics/LS03-1A66-PA-500W/385416",
  "Verify contact state and orientation.",
);
moduleDef(
  "jumper",
  "Jumper cable",
  [
    ["1", "End A"],
    ["2", "End B"],
  ],
  undefined,
  "Verify continuity. Signal only.",
);
catalog.jumper.pins.forEach((t) => (t.group = "link"));
moduleDef(
  "sen0454",
  "DFRobot SEN0454",
  [
    ["V+", "Red · 7–18 V", undefined, "leak"],
    ["GND", "Black · return", 0, "leak"],
    ["COM", "Blue", undefined, "relay"],
    ["NO", "Green", undefined, "relay"],
    ["NC", "Yellow", undefined, "relay"],
  ],
  "https://www.dfrobot.com/product-2316.html",
  "Verify relay isolation before wiring.",
);
moduleDef(
  "tps63070",
  "SparkFun COM-15208",
  [
    ["IN", "3–16 V"],
    ["OUT", "Verify setting"],
    ["GND", "Return", 0, "converter"],
    ["EN", "Enable · VIN pull-up"],
    ["PG", "Power good · open drain"],
  ],
  "https://learn.sparkfun.com/tutorials/buck-boost-hookup-guide/all",
  "Verify terminals and measure output before connecting a load.",
);
moduleDef(
  "bq25185",
  "Adafruit #6091",
  [
    ["DCIN", "5–18 V"],
    ["BATT", "Cell port"],
    ["LOAD", "Variable output"],
    ["GND", "Return", 0, "charger"],
    ["USB", "USB-C · 5 V", 5],
  ],
  "https://learn.adafruit.com/adafruit-bq25185-usb-dc-solar-lithium-ion-polymer-charger/pinouts",
  "Functional ports only. Verify cell compatibility and connector polarity.",
);
moduleDef(
  "solar",
  "Voltaic P126",
  [
    ["+", "Unregulated"],
    ["-", "Return", 0, "solar"],
  ],
  "https://www.adafruit.com/product/5366",
  "Verify plug and open-circuit voltage. No direct GPIO connection.",
);
moduleDef(
  "pico",
  "PicoScope 2205A",
  [
    ["A", "Analog input"],
    ["B", "Analog input"],
    ["AWG", "Generator"],
    ["USB", "Host"],
    ["GND", "BNC shells", 0, "pc"],
  ],
  "https://www.picotech.com/oscilloscope/2000/picoscope-2205a",
  "Verify common PC ground. Logical ports only.",
);
catalog.dc12.url =
  "https://www.seeedstudio.com/Power-Adapter-12V-2A-EU-p-5732.html";
catalog.dc595.url =
  "https://www.digikey.ro/ro/products/detail/globtek-inc/TR9CB3000LCP-N-R6B/8598020";
catalog.tps63070.pins[0].label = "VIN";
catalog.tps63070.pins[1].label = "VOUT";
moduleDef(
  "xvf3800",
  "ReSpeaker XVF3800",
  [
    ["USB", "USB-C · data + power"],
    ["AUX", "3.5 mm audio out"],
    ["SPK", "JST speaker output"],
  ],
  "https://wiki.seeedstudio.com/respeaker_xvf3800_introduction/",
  "Check revision, firmware and accessible ports.",
);
moduleDef(
  "usb3",
  "USB 3.0 A → Micro-B",
  [
    ["A", "USB-A plug"],
    ["MicroB3", "Wide Micro-B"],
  ],
  "https://www.sparkfun.com/usb-3-0-micro-b-cable-1m.html",
  "Wide USB 3.0 Micro-B only.",
);
moduleDef(
  "usbExtension",
  "USB-A extension",
  [
    ["A", "USB-A plug"],
    ["socket", "USB-A socket"],
  ],
  undefined,
  "Verify cable type and rating.",
);
for (const type of ["usb3", "usbExtension"])
  for (const pin of catalog[type].pins) pin.group = "cable";
catalog.post = {
  name: "Jumper test point",
  w: 16,
  h: 32,
  pins: [
    p("leg", 8, 28, "Inserted male end", "leg", { group: "link" }),
    p("test", 8, 4, "Exposed jumper end", "test", { group: "link" }),
  ],
};

// Keep endpoint IDs stable while matching the socket centres in the new faces.
for (const [key, panel] of Object.entries(panels)) {
  const m = catalog[key];
  m.panel = panel;
  for (const pin of m.pins) {
    const pt = panel.controls[pin.id];
    pin.x = (pt.x * m.w) / panel.w;
    pin.y = (pt.y * m.h) / panel.h;
  }
}
for (const id of ["COMP", "GND"]) {
  const m = catalog.scope,
    t = panels.scope.controls[id];
  m.pins.push(
    p(
      id,
      (t.x * m.w) / panels.scope.w,
      (t.y * m.h) / panels.scope.h,
      t.label,
      id,
      id === "GND" ? { volts: 0, domain: "earth" } : {},
    ),
  );
}

// Same column and physical socket, opposite BB830 printing convention.
export function oppositeMarking(id: string) {
  if (/^[TB]/.test(id))
    return id[0] + (id[1] === "+" ? "-" : "+") + id.slice(2);
  return "jihgfedcba"["abcdefghij".indexOf(id[0])] + id.slice(1);
}
const byHole = new Map(holes.map((p) => [p.id, p]));
export const reversedBoard: Model = {
  ...catalog.bb830,
  pins: holes.map((p) => ({ ...p, y: byHole.get(oppositeMarking(p.id))!.y })),
};
