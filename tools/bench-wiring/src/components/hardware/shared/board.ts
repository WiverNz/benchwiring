import { definePart, pin, type Board, type Part, type Pin, type Size, type Texts, type About, type Overview } from "./contract.ts";
import { boardHelp } from "./boardHelp.ts";

// Full-size solderless boards share 830 contact IDs. Keep the v1 BB830 pivot
// and hole coordinates independent of the outline and of the print on the case.
export type BoardType = "bb830" | "prt12615" | "mb102" | "steckboard3k5v";
type BoardSettings = { type: string; splitRails?: boolean };
export function railGroup(id: string, split: boolean) {
  const match = /^(.+[+-])(\d+)$/.exec(id);
  if (match) return match[1] + (split && Number(match[2]) > 25 ? "-right" : "");
}

type Input = {
  mpn?: string[];
  type: BoardType;
  name: string;
  url: string;
  box: [number, number];
  // Shift of the rail halves away from the middle.
  railGap?: number;
  board: Board;
  size: Omit<Size, "at"> & { at?: Size["at"] };
  about: About;
  caption: string;
  overview: Overview;
} & Pick<Part, "pose" | "hint" | "descriptor" | "variant" | "open"> & { texts?: Texts };
export function defineBoard({ railGap = 0, ...input }: Input) {
  const [w, h] = input.box;
  const pins: Pin[] = [];
  for (let n = 1; n <= 63; n++) {
    const x = w / 2 + (n - 32) * input.board.columnStep;
    for (const [j, letter] of [..."abcdefghij"].entries()) {
      const group = (j < 5 ? "a-e" : "f-j") + n;
      const y = h / 2 - 88 + j * 16 + (j >= 5 ? 32 : 0);
      pins.push(pin(letter + n, x, y, "Strip " + group, letter + n, { group }));
    }
  }
  for (const [i, rail] of ["T+", "T-", "B+", "B-"].entries())
    for (let j = 0; j < 50; j++) {
      const id = rail + (j + 1);
      const x = w / 2 + (j + Math.floor(j / 5) - 29) * 16 + (j < 25 ? -railGap : railGap);
      pins.push(
        pin(id, x, h / 2 + [-146, -130, 130, 146][i], "Rail " + rail, id, { group: railGroup(id, input.board.splitRails) }),
      );
    }
  return definePart({ ...input, pins, help: boardHelp });
}
export type { BoardSettings };
