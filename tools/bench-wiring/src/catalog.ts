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
  // The module already feeds this rail through its own series diode.
  diode?: boolean;
  // How a conductor or cable physically attaches. Drawing metadata only.
  contact?: "screw" | "lead" | "pad" | "port";
  // Two-pole DC connector. A plug in a jack of the same kind joins both poles.
  connector?: {
    kind: string;
    gender: "plug" | "jack";
    center: string;
    sleeve: string;
  };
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
  // Keep the catalog field for v1 readers. The socket alone leaves E59 free.
  keepouts: [] as { x: number; y: number }[],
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
// Contacts sit on the connector drawn in EquipmentArt.tsx. Order follows the
// manufacturer photos listed in docs/HARDWARE_COVERAGE.md.
type Attach = NonNullable<Pin["contact"]>;
type Terminal = [
  id: string,
  x: number,
  y: number,
  contact: Attach,
  signal: string,
  attrs?: Partial<Pin>,
];
const photoOrder =
  "Contact order follows manufacturer images. Verify labels and polarity on your unit.";
function partDef(
  type: string,
  name: string,
  [w, h]: [number, number],
  terms: Terminal[],
  url?: string,
  note = photoOrder,
) {
  catalog[type] = {
    name,
    w,
    h,
    url,
    note,
    pins: terms.map(([id, x, y, contact, signal, attrs]) =>
      p(id, x, y, signal, id, { contact, ...attrs }),
    ),
  };
}
const df = (id: string) => "https://wiki.dfrobot.com/" + id + "/";
const ret = (domain: string) => ({ volts: 0, domain });
// Socket contacts in position order 1-4, matched to the plug by position.
export const gravitySockets: Record<string, string[]> = {
  dfr0845: ["T", "R", "-", "+"],
};
// Insulation colors in plug position order. Colors identify conductors only.
export const gravityConductors: Record<string, string> = {
  green: "#1c9b5e",
  blue: "#2450a4",
  black: "#161c27",
  red: "#d9302c",
};
// V1.0 schematic. T drives the transceiver input and R carries its output.
// P2 and P4 share 12V_1 and PGND, so both 12 V screw pairs are the same rail.
partDef(
  "dfr0845",
  "DFRobot DFR0845",
  [320, 256],
  [
    ["T", 126, 242, "port", "UART T · from controller TX", { domain: "logic" }],
    ["R", 150, 242, "port", "UART R · to controller RX", { domain: "logic" }],
    ["-", 174, 242, "port", "Logic GND", ret("logic")],
    ["+", 198, 242, "port", "3.3–5 V", { domain: "logic" }],
    ["12V", 250, 14, "screw", "12 V out · 2 W", { volts: 12, domain: "isolated", source: true, diode: true, group: "12V_1" }],
    ["GND", 214, 14, "screw", "RS485 GND", { ...ret("isolated"), group: "PGND" }],
    ["A", 178, 14, "screw", "485 A", { domain: "isolated" }],
    ["B", 142, 14, "screw", "485 B", { domain: "isolated" }],
    ["IN+", 106, 14, "screw", "12 V IN", { volts: 12, domain: "external", group: "12V_1" }],
    ["IN-", 70, 14, "screw", "Input return", { ...ret("external"), group: "PGND" }],
  ],
  df("dfr0845"),
);
partDef(
  "gravityCable",
  "Gravity 4-pin cable",
  [104, 60],
  Object.keys(gravityConductors).flatMap((name, i): Terminal[] => [
    [String(i + 1), 16 + i * 24, 12, "port", "Plug position " + (i + 1), { group: "way" + (i + 1) }],
    [name, 16 + i * 24, 50, "port", "Crimped conductor · " + name, { group: "way" + (i + 1) }],
  ]),
  "https://www.dfrobot.com/product-2392.html",
  "Functions follow the socket position, not the wire color. Connect with power off.",
);
partDef(
  "sen0601",
  "DFRobot SEN0601",
  [430, 136],
  [
    ["VCC", 420, 23, "lead", "Brown · 5–30 V", { domain: "sensor" }],
    ["GND", 420, 53, "lead", "Black · return", ret("sensor")],
    ["A", 420, 83, "lead", "Yellow · 485 A"],
    ["B", 420, 113, "lead", "Blue · 485 B"],
  ],
  df("sen0601"),
  "Loose stripped conductors. Verify each color before wiring.",
);
partDef(
  "fit0737",
  "DFRobot FIT0737",
  [390, 128],
  [
    ["A", 378, 78, "screw", "485 A", { label: "A+" }],
    ["B", 378, 50, "screw", "485 B", { label: "B-" }],
    ["USB", 8, 64, "port", "Host"],
    ["GND", 378, 22, "screw", "RS485 ground · isolation unverified", ret("pc")],
    ["5V", 378, 106, "screw", "5 V from USB host", { volts: 5, domain: "pc", source: true }],
  ],
  "https://www.dfrobot.com/product-2189.html",
);
partDef(
  "dfr0523",
  "DFRobot DFR0523",
  [430, 210],
  [
    ["D", 318, 32, "port", "PPM"],
    ["+", 342, 32, "port", "5–6 V", { domain: "pump" }],
    ["-", 366, 32, "port", "Pump return", ret("pump")],
    ["M+", 284, 124, "pad", "Motor +"],
    ["M-", 400, 124, "pad", "Motor −"],
  ],
  df("dfr0523"),
  "Verify driver labels. Keep pump disconnected until startup safety is proven. Never use breadboard power.",
);
partDef(
  "dfr0457",
  "DFRobot DFR0457",
  [300, 222],
  [
    ["VIN", 14, 56, "screw", "5–36 V"],
    ["GND", 14, 111, "screw", "Return", ret("load")],
    ["VOUT", 14, 166, "screw", "Switched load"],
    ["control", 286, 111, "port", "3.3–10 V"],
  ],
  df("dfr0457"),
);
partDef(
  "ina260",
  "Adafruit INA260 #4226",
  [236, 244],
  [
    ["VCC", 24, 226, "pad", "2.7–5.5 V"],
    ["GND", 51, 226, "pad", "Return", ret("logic")],
    ["SDA", 105, 226, "pad", "I²C data"],
    ["SCL", 78, 226, "pad", "I²C clock"],
    ["VIN+", 92, 14, "screw", "Source"],
    ["VIN-", 144, 14, "screw", "Load"],
    ["Alert", 132, 226, "pad", "Interrupt output"],
    ["VBus", 159, 226, "pad", "Bus sense · check VB"],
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

// The plug is one attachment point for both conductors. The + and - contacts
// expose its center and sleeve for probes or an individually wired lead.
const barrel = (kind: string, gender: "plug" | "jack") => ({
  connector: { kind, gender, center: "+", sleeve: "-" },
});
const plugNote = "Unverified plug. Measure voltage and polarity before use.";
partDef(
  "dc12",
  "Seeed 110061506",
  [340, 164],
  [
    ["+", 318, 136, "port", "12 V nominal", { volts: 12, domain: "supply", source: true }],
    ["-", 230, 136, "port", "Return", ret("supply")],
    ["plug", 328, 46, "port", "5.5 × 2.1 mm barrel plug", barrel("5.5x2.1", "plug")],
  ],
  "https://www.seeedstudio.com/Power-Adapter-12V-2A-EU-p-5732.html",
  plugNote,
);
partDef(
  "dc595",
  "GlobTek TR9CB3000LCP-N(R6B)",
  [340, 164],
  [
    ["+", 318, 136, "port", "5.95 V nominal", { volts: 5.95, domain: "supply", source: true }],
    ["-", 230, 136, "port", "Return", ret("supply")],
    ["plug", 328, 46, "port", "5.5 × 2.5 mm barrel plug", barrel("5.5x2.5", "plug")],
  ],
  "https://www.digikey.ro/ro/products/detail/globtek-inc/TR9CB3000LCP-N-R6B/8598020",
  plugNote,
);
partDef(
  "dc5",
  "5 V DC source",
  [270, 110],
  [
    ["+", 260, 36, "lead", "5 V nominal", { volts: 5, domain: "supply", source: true }],
    ["-", 260, 74, "lead", "Return", ret("supply")],
  ],
  undefined,
  plugNote,
);
partDef(
  "dcJackScrew",
  "DC female to screw terminal",
  [224, 88],
  [
    ["jack", 10, 44, "port", "5.5 × 2.1 mm barrel jack", barrel("5.5x2.1", "jack")],
    ["+", 212, 28, "screw", "Screw terminal + · jack center"],
    ["-", 212, 60, "screw", "Screw terminal − · jack sleeve"],
  ],
  "https://www.adafruit.com/product/368",
  "Markings assume a center-positive plug. Measure polarity at the screws before connecting a load.",
);
partDef(
  "terminalBlock",
  "4-way screw terminal block",
  [152, 108],
  [1, 2, 3, 4].flatMap((n) =>
    (["a", "b"] as const).map(
      (side): Terminal => [
        n + side,
        25 + (n - 1) * 34,
        side === "a" ? 14 : 94,
        "screw",
        "Screw terminal",
        { group: "way" + n },
      ],
    ),
  ),
  undefined,
  "Generic splice. Check wire size, current rating and continuity.",
);
partDef(
  "float",
  "LS03-1A66-PA-500W",
  [400, 104],
  [
    ["1", 12, 34, "lead", "Contact"],
    ["2", 12, 70, "lead", "Contact"],
  ],
  "https://www.digikey.com/en/products/detail/standex-meder-electronics/LS03-1A66-PA-500W/385416",
  "Verify contact state and orientation.",
);
partDef(
  "jumper",
  "Jumper cable",
  [230, 60],
  [
    ["1", 8, 30, "port", "End A", { group: "link" }],
    ["2", 222, 30, "port", "End B", { group: "link" }],
  ],
  undefined,
  "Verify continuity. Signal only.",
);
partDef(
  "sen0454",
  "DFRobot SEN0454",
  [370, 160],
  [
    ["V+", 360, 20, "lead", "Red · 7–18 V", { domain: "leak" }],
    ["GND", 360, 50, "lead", "Black · return", ret("leak")],
    ["COM", 360, 80, "lead", "Blue", { domain: "relay" }],
    ["NO", 360, 110, "lead", "Green", { domain: "relay" }],
    ["NC", 360, 140, "lead", "Yellow", { domain: "relay" }],
  ],
  "https://www.dfrobot.com/product-2316.html",
  "Verify relay isolation before wiring.",
);
partDef(
  "tps63070",
  "SparkFun COM-15208",
  [300, 300],
  [
    ["IN", 26, 132, "pad", "3–16 V", { label: "VIN" }],
    ["OUT", 274, 136, "pad", "Verify setting", { label: "VOUT" }],
    ["GND", 26, 166, "pad", "Return", { ...ret("converter"), group: "GND" }],
    ["EN", 102, 16, "pad", "Enable · VIN pull-up"],
    ["PG", 198, 16, "pad", "Power good · open drain"],
    ["GND2", 274, 170, "pad", "Return", { ...ret("converter"), group: "GND", label: "GND" }],
  ],
  "https://learn.sparkfun.com/tutorials/buck-boost-hookup-guide/all",
  "Verify terminals and measure output before connecting a load.",
);
partDef(
  "bq25185",
  "Adafruit #6091",
  [290, 246],
  [
    ["DCIN", 270, 82, "pad", "5–18 V"],
    ["BATT", 88, 232, "port", "Cell port"],
    ["LOAD", 176, 232, "port", "Variable output"],
    ["GND", 270, 56, "pad", "Return", { ...ret("charger"), group: "GND" }],
    ["USB", 146, 12, "port", "USB-C · 5 V", { volts: 5 }],
    ["BATT-", 116, 232, "port", "Return", { ...ret("charger"), group: "GND" }],
    ["LOAD-", 204, 232, "port", "Return", { ...ret("charger"), group: "GND" }],
  ],
  "https://learn.adafruit.com/adafruit-bq25185-usb-dc-solar-lithium-ion-polymer-charger/pinouts",
  "Verify cell compatibility and JST polarity with a meter. Connectors are not keyed to a standard.",
);
partDef(
  "solar",
  "Voltaic P126",
  [370, 216],
  [
    ["+", 348, 136, "port", "Unregulated"],
    ["-", 260, 136, "port", "Return", ret("solar")],
    ["plug", 358, 46, "port", "3.5 × 1.1 mm barrel plug", barrel("3.5x1.1", "plug")],
  ],
  "https://www.adafruit.com/product/5366",
  "Verify plug and open-circuit voltage. No direct GPIO connection.",
);
partDef(
  "pico",
  "PicoScope 2205A",
  [330, 226],
  [
    ["A", 76, 196, "port", "Analog input"],
    ["B", 165, 196, "port", "Analog input"],
    ["AWG", 254, 196, "port", "Generator"],
    ["USB", 165, 12, "port", "Host"],
    ["GND", 104, 208, "port", "BNC shells", ret("pc")],
  ],
  "https://www.picotech.com/oscilloscope/2000/picoscope-2205a",
  "Verify common PC ground. Logical ports only.",
);
partDef(
  "xvf3800",
  "ReSpeaker XVF3800",
  [260, 276],
  [
    ["USB", 80, 250, "port", "USB-C · data + power"],
    ["AUX", 124, 262, "port", "3.5 mm audio out"],
    ["SPK", 204, 234, "port", "JST speaker output"],
  ],
  "https://wiki.seeedstudio.com/respeaker_xvf3800_introduction/",
  "Check revision, firmware and accessible ports.",
);
partDef(
  "usb3",
  "USB 3.0 A → Micro-B",
  [300, 96],
  [
    ["A", 8, 40, "port", "USB-A plug", { group: "cable" }],
    ["MicroB3", 292, 40, "port", "Wide Micro-B", { group: "cable" }],
  ],
  "https://www.sparkfun.com/usb-3-0-micro-b-cable-1m.html",
  "Wide USB 3.0 Micro-B only.",
);
partDef(
  "usbExtension",
  "USB-A extension",
  [300, 96],
  [
    ["A", 8, 40, "port", "USB-A plug", { group: "cable" }],
    ["socket", 292, 40, "port", "USB-A socket", { group: "cable" }],
  ],
  undefined,
  "Verify cable type and rating.",
);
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
