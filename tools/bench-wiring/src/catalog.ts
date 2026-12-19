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
  // Who drives the contact. `io` depends on firmware, `od` only pulls low,
  // `supply` is a converter output whose voltage depends on a setting.
  dir?: "in" | "out" | "io" | "od" | "supply";
  // Documented limits of a supply input in volts.
  range?: [number, number];
  // Line of an RS485 pair.
  bus?: "A" | "B";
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
// Breadboard pitch anchors every physical size: 16 units are 2.54 mm.
export const unitsPerMm = 16 / 2.54;
export type Size = {
  // Real width and height of the part itself, without its flexible cable.
  mm: [number, number];
  // verified: maker's drawing or specification. estimated: photo or typical part.
  // compact: deliberately shortened or enlarged, see the reason in ref.
  source: "verified" | "estimated" | "compact";
  ref: string;
  // Where that part is drawn, in local coordinates. May reach outside the box.
  at: [x: number, y: number, w: number, h: number];
};
// A documented value and where it was read. Undocumented values stay absent.
export type Fact<T> = { value: T; source: string };
export type Port = {
  name: string;
  // Contacts of this connector. Empty for a purely mechanical one.
  pins: string[];
  kind?: Fact<string>;
  gender?: Fact<"plug" | "jack" | "pin" | "socket">;
  contacts?: Fact<number>;
  pitchMm?: Fact<number>;
  polarity?: Fact<"center-positive" | "band-cathode">;
  maxVolts?: Fact<number>;
  maxAmps?: Fact<number>;
  wireMm2?: Fact<[number, number]>;
  stripMm?: Fact<number>;
  thread?: Fact<string>;
  threadMm?: Fact<number>;
  cableMm?: Fact<[number, number]>;
  holeMm?: Fact<number>;
};
export type Model = {
  name: string;
  w: number;
  h: number;
  pins: Pin[];
  size?: Size;
  ports?: Port[];
  // Transform from the face's own drawing grid to local coordinates.
  art?: { k: number; x: number; y: number };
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
        ...(volts === undefined && { dir: label === "RST" ? "in" : "io" }),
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
  k = 1,
) {
  const r = (n: number) => Math.round(n * k);
  catalog[type] = {
    name,
    w: r(w),
    h: r(h),
    url,
    note,
    ...(k !== 1 && { art: { k, x: 0, y: 0 } }),
    pins: terms.map(([id, x, y, contact, signal, attrs]) =>
      p(id, r(x), r(y), signal, id, { contact, ...attrs }),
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
// Parts with a fixed cable. Its jacket ends at `tail`, where each contact is the
// start of a conductor that belongs to the part. A circuit wire on such a
// contact is that conductor, not an extension.
export const cableTails: Record<string, { tail: [number, number]; conductors: Record<string, string> }> = {
  sen0601: {
    tail: [300, 68],
    conductors: { VCC: "#8a5630", GND: "#161c27", A: "#f2cf2c", B: "#2b6fd6" },
  },
};
// V1.0 schematic. T drives the transceiver input and R carries its output.
// P2 and P4 share 12V_1 and PGND, so both 12 V screw pairs are the same rail.
partDef(
  "dfr0845",
  "DFRobot DFR0845",
  [320, 256],
  [
    ["T", 126, 242, "port", "UART T · from controller TX", { domain: "logic", dir: "in" }],
    ["R", 150, 242, "port", "UART R · to controller RX", { domain: "logic", dir: "out" }],
    ["-", 174, 242, "port", "Logic GND", ret("logic")],
    ["+", 198, 242, "port", "3.3–5 V", { domain: "logic", range: [3.3, 5] }],
    ["12V", 243, 32, "screw", "12 V out · 2 W", { volts: 12, domain: "isolated", source: true, diode: true, group: "12V_1", label: "12V OUT" }],
    ["GND", 210, 32, "screw", "RS485 GND", { ...ret("isolated"), group: "PGND", label: "ISO GND" }],
    ["A", 177, 32, "screw", "485 A", { domain: "isolated", bus: "A" }],
    ["B", 143, 32, "screw", "485 B", { domain: "isolated", bus: "B" }],
    ["IN+", 110, 32, "screw", "12 V IN", { volts: 12, domain: "external", group: "12V_1", label: "12V IN" }],
    ["IN-", 77, 32, "screw", "Input return", { ...ret("external"), group: "PGND", label: "12V IN GND" }],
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
    ["VCC", 420, 23, "lead", "Brown · 5–30 V", { domain: "sensor", range: [5, 30] }],
    ["GND", 420, 53, "lead", "Black · return", ret("sensor")],
    ["A", 420, 83, "lead", "Yellow · 485 A", { bus: "A" }],
    ["B", 420, 113, "lead", "Blue · 485 B", { bus: "B" }],
  ],
  df("sen0601"),
  "Loose stripped conductors. Verify each color before wiring.",
);
partDef(
  "fit0737",
  "DFRobot FIT0737",
  [390, 128],
  [
    ["A", 378, 78, "screw", "485 A", { label: "A+", bus: "A" }],
    ["B", 378, 50, "screw", "485 B", { label: "B-", bus: "B" }],
    ["USB", 8, 64, "port", "Host"],
    ["GND", 378, 22, "screw", "RS485 ground · isolation unverified", ret("pc")],
    ["5V", 378, 106, "screw", "5 V from USB host", { volts: 5, domain: "pc", source: true }],
  ],
  "https://www.dfrobot.com/product-2189.html",
  undefined,
  1.34,
);
partDef(
  "dfr0523",
  "DFRobot DFR0523",
  [664, 306],
  [
    ["D", 69, 66, "port", "PPM", { dir: "in" }],
    ["+", 96, 66, "port", "5–6 V", { domain: "pump", range: [5, 6] }],
    ["-", 123, 66, "port", "Pump return", ret("pump")],
    ["M+", 30, 170, "pad", "Motor +", { dir: "out" }],
    ["M-", 162, 170, "pad", "Motor −", { dir: "out" }],
  ],
  df("dfr0523"),
  "Verify driver labels. Keep pump disconnected until startup safety is proven. Never use breadboard power.",
);
partDef(
  "dfr0457",
  "DFRobot DFR0457",
  [300, 222],
  [
    ["VIN", 14, 56, "screw", "5–36 V", { range: [5, 36] }],
    ["GND", 14, 111, "screw", "Return", ret("load")],
    ["VOUT", 14, 166, "screw", "Switched load", { dir: "supply" }],
    ["control", 286, 111, "port", "3.3–10 V", { dir: "in" }],
  ],
  df("dfr0457"),
  undefined,
  0.923,
);
partDef(
  "ina260",
  "Adafruit INA260 #4226",
  [236, 244],
  [
    ["VCC", 24, 226, "pad", "2.7–5.5 V", { range: [2.7, 5.5] }],
    ["GND", 51, 226, "pad", "Return", ret("logic")],
    ["SDA", 105, 226, "pad", "I²C data", { dir: "od" }],
    ["SCL", 78, 226, "pad", "I²C clock", { dir: "od" }],
    ["VIN+", 92, 14, "screw", "Source"],
    ["VIN-", 144, 14, "screw", "Load"],
    ["Alert", 132, 226, "pad", "Interrupt output", { dir: "od" }],
    ["VBus", 159, 226, "pad", "Bus sense · check VB"],
  ],
  "https://learn.adafruit.com/adafruit-ina260-current-voltage-power-sensor-breakout/pinouts",
  undefined,
  0.61,
);
// Reference artwork only. The controller does not define a breakout footprint.
catalog.sh1106 = {
  name: "SH1106 OLED",
  w: 224,
  h: 212,
  pins: [
    p("VCC", 88, 10, "Verify rating"),
    p("GND", 104, 10, "Return", "GND", { volts: 0 }),
    p("SCL", 120, 10, "I²C clock", "SCK", { dir: "od" }),
    p("SDA", 136, 10, "I²C data", "SDA", { dir: "od" }),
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
  [852, 262],
  [
    ["+", 806, 206, "port", "12 V nominal", { volts: 12, domain: "supply", source: true }],
    ["-", 690, 206, "port", "Return", ret("supply")],
    ["plug", 838, 70, "port", "5.5 × 2.1 mm barrel plug", barrel("5.5x2.1", "plug")],
  ],
  "https://www.seeedstudio.com/Power-Adapter-12V-2A-EU-p-5732.html",
  plugNote,
);
partDef(
  "dc595",
  "GlobTek TR9CB3000LCP-N(R6B)",
  [984, 316],
  [
    ["+", 938, 226, "port", "5.95 V nominal", { volts: 5.95, domain: "supply", source: true }],
    ["-", 822, 226, "port", "Return", ret("supply")],
    ["plug", 970, 90, "port", "5.5 × 2.5 mm barrel plug", barrel("5.5x2.5", "plug")],
  ],
  "https://www.digikey.ro/ro/products/detail/globtek-inc/TR9CB3000LCP-N-R6B/8598020",
  plugNote,
);
partDef(
  "dc5",
  "5 V DC source",
  [516, 252],
  [
    ["+", 504, 96, "lead", "5 V nominal", { volts: 5, domain: "supply", source: true }],
    ["-", 504, 156, "lead", "Return", ret("supply")],
  ],
  undefined,
  plugNote,
);
partDef(
  "dcJackScrew",
  "DC female to screw terminal",
  [240, 88],
  [
    ["jack", 10, 44, "port", "5.5 × 2.1 mm barrel jack", barrel("5.5x2.1", "jack")],
    ["+", 228, 28, "screw", "Screw terminal + · jack center"],
    ["-", 228, 60, "screw", "Screw terminal − · jack sleeve"],
  ],
  "https://www.adafruit.com/product/368",
  "Markings assume a center-positive plug. Measure polarity at the screws before connecting a load.",
);
partDef(
  "terminalBlock",
  "4-way screw terminal block",
  [208, 108],
  [1, 2, 3, 4].flatMap((n) =>
    (["a", "b"] as const).map(
      (side): Terminal => [
        n + side,
        29 + (n - 1) * 50,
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
  [664, 160],
  [
    ["1", 12, 50, "lead", "Contact"],
    ["2", 12, 110, "lead", "Contact"],
  ],
  "https://www.digikey.com/en/products/detail/standex-meder-electronics/LS03-1A66-PA-500W/385416",
  "Verify contact state and orientation.",
);
partDef(
  "jumper",
  "Jumper cable",
  [304, 44],
  [
    ["1", 8, 18, "port", "End A", { group: "link" }],
    ["2", 294, 18, "port", "End B", { group: "link" }],
  ],
  undefined,
  "Verify continuity. Signal only.",
);
partDef(
  "sen0454",
  "DFRobot SEN0454",
  [490, 300],
  [
    ["V+", 480, 60, "lead", "Red · 7–18 V", { domain: "leak", range: [7, 18] }],
    ["GND", 480, 105, "lead", "Black · return", ret("leak")],
    ["COM", 480, 150, "lead", "Blue", { domain: "relay" }],
    ["NO", 480, 195, "lead", "Green", { domain: "relay" }],
    ["NC", 480, 240, "lead", "Yellow", { domain: "relay" }],
  ],
  "https://www.dfrobot.com/product-2316.html",
  "Verify relay isolation before wiring.",
);
partDef(
  "tps63070",
  "SparkFun COM-15208 · TPS63070",
  [300, 300],
  [
    ["IN", 26, 132, "pad", "3–16 V", { label: "VIN", range: [3, 16] }],
    ["OUT", 274, 136, "pad", "3.3 V, 5 V or custom · by switch", { label: "VOUT", dir: "supply" }],
    ["GND", 26, 166, "pad", "Return", { ...ret("converter"), group: "GND" }],
    ["EN", 102, 16, "pad", "Enable · VIN pull-up", { dir: "in" }],
    ["PG", 198, 16, "pad", "Power good · open drain", { dir: "od" }],
    ["GND2", 274, 170, "pad", "Return", { ...ret("converter"), group: "GND", label: "GND" }],
  ],
  "https://learn.sparkfun.com/tutorials/buck-boost-hookup-guide/all",
  "Regulated 3.3 V, 5 V or custom output, set by the switch. Check the switch and measure VOUT before connecting a load.",
  0.667,
);
partDef(
  "bq25185",
  "Adafruit #6091 · bq25185",
  [290, 246],
  [
    ["DCIN", 270, 82, "pad", "5–18 V", { range: [5, 18] }],
    ["BATT", 88, 232, "port", "Cell port"],
    ["LOAD", 176, 232, "port", "3.0–4.5 V · no 3.3 V regulation", { dir: "supply" }],
    ["GND", 270, 56, "pad", "Return", { ...ret("charger"), group: "GND" }],
    ["USB", 146, 12, "port", "USB-C · 5 V", { volts: 5 }],
    ["BATT-", 116, 232, "port", "Return", { ...ret("charger"), group: "GND" }],
    ["LOAD-", 204, 232, "port", "Return", { ...ret("charger"), group: "GND" }],
  ],
  "https://learn.adafruit.com/adafruit-bq25185-usb-dc-solar-lithium-ion-polymer-charger/pinouts",
  "LOAD is not a regulated 3.3 V output. It is limited to 4.5 V and falls to about 3.0 V with a nearly empty cell. Verify cell compatibility and JST polarity with a meter.",
  0.696,
);
partDef(
  "solar",
  "Voltaic P126",
  [924, 857],
  [
    ["+", 882, 246, "port", "Unregulated"],
    ["-", 782, 246, "port", "Return", ret("solar")],
    ["plug", 906, 110, "port", "3.5 × 1.1 mm barrel plug", barrel("3.5x1.1", "plug")],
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
  2.71,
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
  2.725,
);
partDef(
  "usb3",
  "USB 3.0 A → Micro-B",
  [500, 112],
  [
    ["A", 10, 56, "port", "USB-A plug", { group: "cable" }],
    ["MicroB3", 488, 56, "port", "Wide Micro-B", { group: "cable" }],
  ],
  "https://www.sparkfun.com/usb-3-0-micro-b-cable-1m.html",
  "Wide USB 3.0 Micro-B only.",
);
partDef(
  "usbExtension",
  "USB-A extension",
  [590, 112],
  [
    ["A", 10, 56, "port", "USB-A plug", { group: "cable" }],
    ["socket", 580, 56, "port", "USB-A socket", { group: "cable" }],
  ],
  undefined,
  "Verify cable type and rating.",
);
// Plain carriers of a connection. They join their contacts and do nothing else.
export const splices = ["post", "loose", "gravityCable", "jumper", "terminalBlock", "pinHeader", "leverSplice", "hookLead"];
partDef(
  "pinHeader",
  "4-pin male header",
  [64, 73],
  // `a` goes into the breadboard, `b` takes a female Dupont socket.
  [1, 2, 3, 4].flatMap((n): Terminal[] => [
    [n + "a", 8 + (n - 1) * 16, 65, "port", "Lower pin end", { group: "way" + n }],
    [n + "b", 8 + (n - 1) * 16, 8, "port", "Upper pin end", { group: "way" + n }],
  ]),
  "https://www.digikey.co.uk/en/products/detail/harwin-inc/M20-9994045/3921304",
  "Each pin is separate. The strip breaks at any pin.",
);
partDef(
  "leverSplice",
  "WAGO 221-413",
  [118, 117],
  [1, 2, 3].map((n): Terminal => [String(n), 22 + (n - 1) * 37, 106, "port", "Lever clamp", { group: "link" }]),
  "https://www.wago.com/global/p/221-413_995-012",
  "All three clamps are joined. Strip 11 mm and pull each wire gently.",
);
partDef(
  "hookLead",
  "Banana to hook test lead",
  [640, 64],
  [
    ["banana", 8, 32, "port", "Banana plug", { group: "link" }],
    ["hook", 632, 32, "lead", "Spring hook", { group: "link" }],
  ],
  "https://nz.element14.com/pomona/3782-36-0/test-lead-blk-914-4mm-60v-5a/dp/3704257",
  "Check the voltage rating printed on the lead. Attach and remove it with power off.",
);
partDef(
  "cableGland",
  "Adam Tech CG-P-M16",
  [195, 139],
  [],
  "https://www.digikey.com/en/products/detail/adam-tech/CG-P-M16/17736937",
  "Mechanical part without contacts.",
);
// Ratings belong to the part on the bench, so they are entered per device.
export const rated = ["diode", "tvs", "fuse"];
partDef(
  "diode",
  "Axial diode",
  [128, 32],
  [
    ["K", 8, 16, "lead", "Cathode · band"],
    ["A", 120, 16, "lead", "Anode"],
  ],
  "https://assets.rs-online.com/v1698969091/Datasheets/fe1de7e418d9e2aa1e78ce0f2b832763.pdf",
  "Read the printed type. The band marks the cathode.",
);
partDef(
  "tvs",
  "Axial TVS diode",
  [128, 32],
  [
    ["K", 8, 16, "lead", "Cathode · band"],
    ["A", 120, 16, "lead", "Anode"],
  ],
  "https://st.com/resource/en/datasheet/p6ke18a.pdf",
  "Check whether the type is bidirectional. It limits short pulses, not a wrong supply.",
);
partDef(
  "fuse",
  "Inline fuse holder 5 × 20 mm",
  [380, 76],
  [
    ["1", 8, 38, "lead", "Terminal 1", { group: "link" }],
    ["2", 372, 38, "lead", "Terminal 2", { group: "link" }],
  ],
  "https://uk.rs-online.com/web/p/fuse-holders/8783882",
  "Drawn as an intact fuse. Place it close to the supply and check the rating printed on the fuse.",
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

catalog.dfr0845.art = { k: 0.925, x: 12, y: 19.2 };
// [type, mm, source, reference, drawn rectangle]. Without a rectangle the part
// fills its box. Distances are checked against unitsPerMm in test.mjs.
const sizes: [string, [number, number], Size["source"], string, Size["at"]?][] = [
  ["bb830", [165.1, 54.6], "verified", "BusBoard BB830 datasheet", [8, -6, 1040, 344]],
  ["prt12615", [165.1, 54.29], "verified", "SparkFun PRT-12615 page"],
  ["mb102", [165, 55], "estimated", "Representative MB-102 drawing"],
  ["esp", [25.4, 38.91], "verified", "Espressif dimension drawing V1", [0, 25, 246, 367]],
  ["sh1106", [35.4, 33.5], "estimated", "DisplayModule DM-OLED13-637, same format. Actual PCB maker unconfirmed"],
  ["resistor", [2.4, 6.3], "estimated", "Typical 1/4 W axial body", [13, 40, 16, 40]],
  ["dfr0845", [47, 37], "verified", "DFRobot dimension drawing V1.0. Gravity socket pitch enlarged", [12, 19, 296, 237]],
  ["sen0601", [123, 45], "compact", "DFRobot dimension drawing V1.0, drawn at 83 percent to leave room for its cable. 2 m cable shortened", [-682, -53, 643, 242]],
  ["fit0737", [83, 26], "verified", "DFRobot product page"],
  ["dfr0523", [67.5, 40.3], "verified", "DFRobot pump drawing. Driver 27.4 × 28.7 mm shown separately", [230, 43, 425, 254]],
  ["dfr0457", [44, 32], "verified", "DFRobot wiki"],
  ["ina260", [22.9, 22.8], "verified", "Adafruit INA260 pinout sheet"],
  ["tps63070", [31.75, 31.75], "verified", "SparkFun board file"],
  ["bq25185", [32, 26.3], "verified", "Adafruit product page"],
  ["dc12", [69.3, 41.45], "verified", "Seeed product page", [118, 0, 437, 261]],
  ["dc595", [80.6, 50], "verified", "GlobTek specification", [20, 0, 508, 315]],
  ["dc5", [60, 40], "estimated", "Generic supply, no specific part", [0, 0, 378, 252]],
  ["dcJackScrew", [38, 14], "estimated", "Measured from the Adafruit 368 photo with a US quarter"],
  ["terminalBlock", [33, 17], "estimated", "Typical 8 mm pitch strip"],
  ["float", [83, 24], "verified", "Standex LS03 series datasheet, distributor copy", [130, 4, 523, 152]],
  ["sen0454", [47, 47], "verified", "DFRobot product page", [0, 2, 296, 296]],
  ["solar", [112, 136], "verified", "Adafruit product page", [0, 0, 705, 857]],
  ["pico", [142, 92], "verified", "PicoScope 2200A guide, including connectors"],
  ["xvf3800", [102, 102], "verified", "Seeed product page, version with case", [33, 16, 643, 643]],
  ["usb", [38, 17], "estimated", "Typical USB-A plug with overmold. Cable shortened", [-322, -30, 240, 105]],
  ["usb3", [38, 17], "estimated", "Typical USB-A plug with overmold. Cable shortened", [0, 3, 240, 105]],
  ["usbExtension", [38, 17], "estimated", "Typical USB-A plug with overmold. Cable shortened", [0, 3, 240, 105]],
  ["jumper", [14, 2.54], "estimated", "Typical Dupont housing. Cable shortened", [44, 10, 88, 16]],
  ["gravityCable", [9.9, 6], "compact", "PH2.0 plug enlarged about 1.6 times so its contacts can be selected"],
  ["loose", [2.54, 14], "compact", "Dupont housing shortened to keep nearby holes visible"],
  ["post", [2.54, 14], "compact", "Dupont housing shortened to keep nearby holes visible"],
  ["probe", [130, 14], "compact", "Scope accessory drawn at the oscilloscope's reduced scale"],
  ["pinHeader", [10.16, 11.5], "estimated", "Four positions at 2.54 mm. Pin length typical, depends on the series"],
  ["leverSplice", [18.7, 18.6], "verified", "WAGO 221-413 data sheet"],
  ["hookLead", [40, 9], "estimated", "Typical banana plug with sleeve. Hook typical, cable shortened", [0, 4, 252, 57]],
  ["cableGland", [31, 22], "estimated", "Typical M16 polyamide gland. Only thread, hole and cable range are documented"],
  ["diode", [4.65, 2.35], "verified", "Middle of the DO-41 limits in the Vishay 1N5817 to 1N5819 data sheet", [49.4, 8.6, 29.3, 14.8]],
  ["tvs", [6.4, 3.24], "verified", "Typical DO-15 values in the ST P6KE data sheet", [43.85, 5.8, 40.3, 20.4]],
  ["fuse", [40, 12], "estimated", "Typical inline holder. Cable shortened", [64, 0, 252, 76]],
  ["scope", [265, 161], "compact", "Reduced by design"],
  ["meter", [90, 187], "compact", "Reduced by design"],
];
for (const [type, mm, source, ref, at] of sizes) {
  const m = catalog[type];
  m.size = { mm, source, ref, at: at ?? [0, 0, m.w, m.h] };
}

// Connector facts by type. Add a value only with the document it was read in.
const from = (source: string) => <T,>(value: T): Fact<T> => ({ value, source });
const seeed = from("https://files.seeedstudio.com/Bazaar/product_pdf/110061506.pdf"),
  seeedPlug = from("https://www.digikey.com.mx/en/products/detail/seeed-technology-co-ltd/110061506/21526008"),
  globtek = from("https://cdn.eicom.ru/media/PDF/8145345.pdf"),
  ada368 = from("https://www.adafruit.com/product/368"),
  jackSize = from("https://thepihut.com/collections/adafruit-breakout-boards/products/female-dc-power-adapter-2-1mm-jack-to-screw-terminal-block"),
  ada5366 = from("https://www.adafruit.com/product/5366"),
  dfrWiki = from("https://wiki.dfrobot.com/dfr0845/"),
  dfrCable = from("https://www.dfrobot.com/product-2392.html"),
  kitGuide = from("https://docs.espressif.com/projects/esp-dev-kits/en/latest/esp32c3/esp32-c3-devkitm-1/user_guide.html"),
  harwin = from("https://www.digikey.co.uk/en/products/detail/harwin-inc/M20-9994045/3921304"),
  wago = from("https://cdn.yesss.co.uk/documents/59435.pdf"),
  pomona = from("https://nz.element14.com/pomona/3782-36-0/test-lead-blk-914-4mm-60v-5a/dp/3704257"),
  gland = from("https://www.digikey.com/en/products/detail/adam-tech/CG-P-M16/17736937"),
  vishay = from("https://assets.rs-online.com/v1698969091/Datasheets/fe1de7e418d9e2aa1e78ce0f2b832763.pdf"),
  st = from("https://st.com/resource/en/datasheet/p6ke18a.pdf"),
  littelfuse = from("https://uk.rs-online.com/web/p/fuse-holders/8783882");
const facts: Record<string, Port[]> = {
  esp: [
    { name: "Header J1", pins: ["J1.1", "J1.15"], contacts: kitGuide(15) },
    { name: "Header J3", pins: ["J3.1", "J3.15"], contacts: kitGuide(15) },
  ],
  dfr0845: [{ name: "Gravity socket", pins: ["T", "R", "-", "+"], kind: dfrWiki("PH2.0"), contacts: dfrCable(4) }],
  gravityCable: [{ name: "Gravity plug", pins: ["1", "2", "3", "4"], kind: dfrWiki("PH2.0"), contacts: dfrCable(4) }],
  dc12: [{ name: "Barrel plug", pins: ["plug"], kind: seeedPlug("5.5x2.1"), gender: seeedPlug("plug"), maxVolts: seeed(12), maxAmps: seeed(2) }],
  dc595: [{ name: "Barrel plug", pins: ["plug"], kind: globtek("5.5x2.5"), gender: globtek("plug"), polarity: globtek("center-positive"), maxVolts: globtek(5.95), maxAmps: globtek(3) }],
  dcJackScrew: [{ name: "Barrel jack", pins: ["jack"], kind: jackSize("5.5x2.1"), gender: ada368("jack"), polarity: ada368("center-positive") }],
  solar: [{ name: "Barrel plug", pins: ["plug"], kind: ada5366("3.5x1.1"), gender: ada5366("plug") }],
  pinHeader: [{ name: "Pin header", pins: ["1a", "4a"], pitchMm: harwin(2.54), maxAmps: harwin(3) }],
  leverSplice: [
    { name: "Lever clamps", pins: ["1", "2", "3"], contacts: wago(3), maxVolts: wago(450), maxAmps: wago(32), wireMm2: wago([0.2, 4]), stripMm: wago(11) },
  ],
  hookLead: [{ name: "Banana plug", pins: ["banana"], gender: pomona("plug"), maxAmps: pomona(5) }],
  cableGland: [{ name: "Cable entry", pins: [], thread: gland("M16"), threadMm: gland(9), cableMm: gland([4.5, 8.5]), holeMm: gland(16.3) }],
  diode: [{ name: "Leads", pins: ["K", "A"], polarity: vishay("band-cathode") }],
  tvs: [{ name: "Leads", pins: ["K", "A"], polarity: st("band-cathode") }],
  fuse: [{ name: "Fuse holder", pins: ["1", "2"], kind: littelfuse("5 × 20 mm"), maxVolts: littelfuse(250), maxAmps: littelfuse(10) }],
};
for (const [type, ports] of Object.entries(facts)) catalog[type].ports = ports;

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
