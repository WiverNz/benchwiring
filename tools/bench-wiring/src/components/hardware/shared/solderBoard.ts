import { definePart, pin, unitsPerMm, type Part, type Pin, type PartInput, type SolderBoard } from "./contract.ts";
import { boardHelp } from "./boardHelp.ts";

const pitch = 16;
// Even sizes keep every hole on whole units, so parts snap without rounding.
export const even = (mm: number) => 2 * Math.round((mm * unitsPerMm) / 2);

// Adafruit Perma-Proto. Positions and nets follow the Eagle board files: five
// hole strips, rails without a gap, all holes plated through. Seen from the
// labelled side row J is on top and each rail pair starts blue.
type Rail = { id: string; y: number; from?: number; to?: number; group?: string };
type Extra = { id: string; x: number; y: number; label?: string; signal?: string } & Partial<Pick<Pin, "group" | "volts" | "domain">>;
type Input = {
  mpn?: string[];
  type: string; name: string; url: string; columns: number; widthMm: number; heightMm?: number;
  // Mounting holes in mm from the middle: x alone on the center line, or x, y
  // and the diameter.
  drills: (number | [number, number, number])[];
  rails?: Rail[];
  // Strips the board leaves out, such as "a-e16".
  without?: string[];
  // Holes beside the field, in mm from its middle with y up as in a board file.
  extra?: Extra[];
  // Middle of the field from the middle of the board, in local units.
  shift?: [number, number];
  print?: SolderBoard["print"];
  repo?: string;
} & Pick<PartInput, "caption" | "overview" | "about" | "texts" | "prefix">;
const pair: Rail[] = [{ id: "T-", y: -136 }, { id: "T+", y: -120 }, { id: "B-", y: 120 }, { id: "B+", y: 136 }];
export function definePermaProto({
  columns, widthMm, heightMm = 50.8, drills, rails = pair, without = [], extra = [], shift = [0, 0],
  print = { letters: true, numbers: true }, repo = "https://github.com/adafruit/Adafruit-Perma-Proto-PCB", ...input
}: Input): Part {
  const w = even(widthMm),
    h = even(heightMm);
  const [cx, cy] = [w / 2 + shift[0], h / 2 + shift[1]];
  const x = (n: number) => cx + (n - (columns + 1) / 2) * pitch;
  const local = (mm: number) => +(mm * unitsPerMm).toFixed(3);
  const all = Array.from({ length: columns }, (_, i) => i + 1);
  const rail = ({ id, y, from = 1, to = columns, group = id }: Rail) =>
    all.filter((n) => n >= from && n <= to).map((n) => pin(id + n, x(n), cy + y, "Rail " + id, id + n, { group }));
  const pins: Pin[] = [
    ...rails.filter((r) => r.y < 0).flatMap(rail),
    ...all.flatMap((n) =>
      [..."jihgfedcba"].flatMap((row, i) => {
        const group = (i < 5 ? "f-j" : "a-e") + n;
        return without.includes(group) ? [] : [pin(row + n, x(n), cy - 88 + i * pitch + (i < 5 ? 0 : 32), "Strip " + group, row + n, { group })];
      }),
    ),
    ...rails.filter((r) => r.y > 0).flatMap(rail),
    ...extra.map(({ id, x: u, y: v, label = id, signal = "Separate pad", ...more }) => pin(id, +(cx + local(u)).toFixed(3), +(cy - local(v)).toFixed(3), signal, label, more)),
  ];
  return definePart({
    ...input,
    box: [w, h],
    pins,
    section: "solder",
    solder: {
      layout: "breadboard", holeMm: 1.2, padMm: 1.93, print,
      drills: drills.map((d) => {
        const [u, v, mm] = typeof d === "number" ? [d, 0, 3.2] : d;
        return [w / 2 + u * unitsPerMm, h / 2 - v * unitsPerMm, mm];
      }),
    },
    size: { mm: [widthMm, heightMm], source: "verified", ref: "Board outline in the Adafruit Eagle file" },
    artwork: { source: `[Adafruit board files](${repo})`, detail: "Outline, holes, copper and print from the board file" },
    help: boardHelp,
  });
}
// Single holes left and right of the field on the boards for tins. They carry no
// print, so they are named by side, row from the top and distance from the field.
export const sidePads = (columns: number, rows: number, skip: (row: number, n: number) => boolean = () => false): Extra[] =>
  (["L", "R"] as const).flatMap((side) =>
    Array.from({ length: rows }, (_, j) =>
      [1, 2, 3].flatMap((n) =>
        skip(j, n) ? [] : [{ id: side + String.fromCharCode(65 + j) + n, x: (side === "L" ? -1 : 1) * ((columns - 1) / 2 + n) * 2.54, y: ((rows - 1) / 2 - j) * 2.54 }],
      ),
    ).flat(),
  );
