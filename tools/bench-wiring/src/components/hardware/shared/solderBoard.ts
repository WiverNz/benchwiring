import { definePart, pin, unitsPerMm, type Part, type Pin, type PartInput } from "./contract.ts";
import { boardHelp } from "./boardHelp.ts";

const pitch = 16;
// Even sizes keep every hole on whole units, so parts snap without rounding.
export const even = (mm: number) => 2 * Math.round((mm * unitsPerMm) / 2);

// Adafruit Perma-Proto. Positions and nets follow the Eagle board files: five
// hole strips, four rails over the full length, all holes plated through.
// Seen from the labelled side row J is on top and each rail pair starts blue.
type Input = { type: string; name: string; url: string; columns: number; widthMm: number; drills: number[] } &
  Pick<PartInput, "caption" | "overview" | "about" | "texts" | "prefix">;
export function definePermaProto({ columns, widthMm, drills, ...input }: Input): Part {
  const w = even(widthMm),
    h = even(50.8);
  const x = (n: number) => w / 2 + (n - (columns + 1) / 2) * pitch;
  const all = Array.from({ length: columns }, (_, i) => i + 1);
  const rail = (id: string, y: number) => all.map((n) => pin(id + n, x(n), h / 2 + y, "Rail " + id, id + n, { group: id }));
  const pins: Pin[] = [
    ...rail("T-", -136),
    ...rail("T+", -120),
    ...all.flatMap((n) =>
      [..."jihgfedcba"].map((row, i) => {
        const group = (i < 5 ? "f-j" : "a-e") + n;
        return pin(row + n, x(n), h / 2 - 88 + i * pitch + (i < 5 ? 0 : 32), "Strip " + group, row + n, { group });
      }),
    ),
    ...rail("B-", 120),
    ...rail("B+", 136),
  ];
  return definePart({
    ...input,
    box: [w, h],
    pins,
    section: "solder",
    solder: { layout: "breadboard", holeMm: 1.2, padMm: 1.93, drills: drills.map((mm) => [w / 2 + mm * unitsPerMm, h / 2, 3.2]) },
    size: { mm: [widthMm, 50.8], source: "verified", ref: "Board outline in the Adafruit Eagle file" },
    artwork: { source: "[Adafruit board files](https://github.com/adafruit/Adafruit-Perma-Proto-PCB)", detail: "Outline, holes, copper and print from the board file" },
    help: boardHelp,
  });
}
