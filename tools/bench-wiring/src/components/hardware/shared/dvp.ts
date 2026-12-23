import { definePart, pin, unitsPerMm, type Part, type PartInput, type Pin, type Ribbon } from "./contract.ts";

// Parallel camera modules on a flat cable with 24 contacts at 0.5 mm. The order
// is the same in the documents of the modules and of both boards that take them:
// Seeed OV3660 specification, MJY5OAF-F3M-V1 (OV5640), DFR0975 schematic V1.3
// and XIAO ESP32-S3 Sense schematic. Modules with another order exist.
export const dvpKind = "DVP camera, 24 contacts";
export const dvpOrder = [
  "1", "AGND", "SDA", "AVDD", "SCL", "RESET", "VSYNC", "PWDN", "HREF", "DVDD", "DOVDD", "D9",
  "XCLK", "D8", "DGND", "D7", "PCLK", "D6", "D2", "D5", "D3", "D4", "23", "24",
] as const;
type Line = (typeof dvpOrder)[number];

// Camera socket of a board. `nets` names the contact group behind each line.
export const dvpSocket = (nets: Partial<Record<Line, string>>, more: Pick<Ribbon, "volts" | "pullups">): Partial<Pin> => ({
  ribbon: { kind: dvpKind, gender: "socket", lines: dvpOrder.map((l): [string, string?] => (nets[l] ? [l, nets[l]] : [l])), ...more },
});

const camera = (line: string, dir: "in" | "out"): Partial<Pin> => ({ dir, line: "Camera " + line, domain: "logic" });
const facts: Partial<Record<Line, [signal: string, attrs: Partial<Pin>]>> = {
  "1": ["Function depends on the module", {}],
  "23": ["Function depends on the module", {}],
  "24": ["Function depends on the module", {}],
  AGND: ["Analog ground", { volts: 0, domain: "logic" }],
  DGND: ["Digital ground", { volts: 0, domain: "logic" }],
  SDA: ["I2C SDA, camera settings", { dir: "od", domain: "logic" }],
  SCL: ["I2C SCL, camera settings", { dir: "od", domain: "logic" }],
  AVDD: ["Analog supply", {}],
  DOVDD: ["Supply of the signal lines", {}],
  DVDD: ["Core supply", {}],
  RESET: ["Reset, active low", camera("RESET", "in")],
  PWDN: ["Power down, active high", camera("PWDN", "in")],
  XCLK: ["Clock from the controller", camera("XCLK", "in")],
  PCLK: ["Pixel clock", camera("PCLK", "out")],
  VSYNC: ["Frame sync", camera("VSYNC", "out")],
  HREF: ["Line sync", camera("HREF", "out")],
};
// The real ribbon is drawn at true scale. Its contacts are 0.5 mm apart, so a
// second, enlarged strip below shows each of them.
const pitch = 16, margin = 16, strip = 96;
export const dvpWidth = 23 * pitch + 2 * margin;

type Input = Omit<PartInput, "grid" | "box" | "pins" | "terminals" | "size" | "note" | "ribbon"> & {
  // Whole length with the head, and the width of the head.
  length: number;
  head: number;
  size: { source: "verified" | "estimated"; ref: string };
  // Functions of the contacts that differ between modules.
  ends?: Partial<Record<"1" | "23" | "24", [label: string, signal: string]>>;
  ranges?: Partial<Record<"AVDD" | "DOVDD" | "DVDD", [number, number]>>;
};
export function defineDvpCamera({ length, head, size, ends = {}, ranges = {}, ...input }: Input): Part {
  const end = Math.round(length * unitsPerMm);
  const lines = dvpOrder.map((id, i): Pin => {
    const [signal, attrs] = facts[id] ?? ["Image data", camera(id, "out")];
    const own = ends[id as "1"];
    const range = ranges[id as "AVDD"];
    return pin(id, margin + i * pitch, end + strip, own?.[1] ?? signal, own?.[0] ?? (/^\d+$/.test(id) ? "NC" : id), { contact: "pad", form: "FPC", group: id, ...attrs, ...(range && { range }) });
  });
  return definePart({
    ...input,
    note: "Flat cable with 24 contacts, 0.5 mm apart. Compare contact 1 and the contact side with the socket before you insert it. The same sensor is also sold with other cables.",
    box: [dvpWidth, end + strip + 40],
    pins: [
      pin("FPC", dvpWidth / 2, end - 6, "Whole flat cable", "FPC", {
        contact: "port", form: "FPC",
        ribbon: { kind: dvpKind, gender: "plug", lines: dvpOrder.map((l) => [l, l]) },
      }),
      ...lines,
    ],
    size: { mm: [12.5, length], ...size, at: [dvpWidth / 2 - 6.25 * unitsPerMm, 0, 12.5 * unitsPerMm, end] },
    smallPins: true,
    ruled: true,
    descriptor: { fields: { camera: { interface: "DVP", headMm: head, enlargedContacts: true } } },
  });
}
// Every module here answers on the camera bus. Its address is fixed in the chip.
export const sccb = (address: number) => ({ addresses: [address], source: "https://github.com/espressif/esp32-camera/blob/master/driver/include/sensor.h" });
export const dvpInterfaces = (source: string) => [
  { name: "DVP", pins: ["FPC"], note: "8-bit parallel image data with pixel clock, line and frame sync.", source },
];
