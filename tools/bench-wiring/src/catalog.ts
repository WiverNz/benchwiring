import { collect, partOf, registry, typesWith } from "./components/hardware/registry.ts";
import { railGroup, type BoardSettings, type BoardType } from "./components/hardware/shared/board.ts";
import type { CableTrait, Model, Pin } from "./components/hardware/shared/contract.ts";
import type { Harness } from "./components/hardware/shared/harness.ts";

// Views of the hardware registry for the generic code and the API. A part is
// described in components/hardware/<type>/part.ts, never here.
export { unitsPerMm, type Fact, type Model, type Pin, type Port, type Size } from "./components/hardware/shared/contract.ts";
export { espClearance } from "./components/hardware/esp/part.ts";
export { oppositeMarking, reversedBoard } from "./components/hardware/bb830/part.ts";
export type { BoardType };

export const catalog: Record<string, Model> = Object.fromEntries(registry.map((p) => [p.type, p.model]));
export const breadboards = collect("board");
export function isBoard(type?: string): type is BoardType {
  return !!type && Object.hasOwn(breadboards, type);
}
// Every board with holes for leads, solderless or soldered.
export const isHoled = (type?: string) => isBoard(type) || (!!type && typesWith("solder").includes(type));
const poses = collect("pose");
export const boardDefaults = (type: string) => poses[type] ?? {};
export function railsSplit(board: BoardSettings) {
  return board.splitRails ?? (isBoard(board.type) && breadboards[board.type].splitRails);
}
export function contactGroup(board: BoardSettings, pin: Pin) {
  return isBoard(board.type) ? railGroup(pin.id, railsSplit(board)) ?? pin.group : pin.group;
}
// Shared by the original 830-contact family.
export const boardHoleIds = new Set(catalog.bb830.pins.map((p) => p.id));
// Socket contacts of each module in position order.
export const gravitySockets = collect("socket");
// Keyed sockets and plugs come in kinds. A plug only fits a socket of its kind.
export const socketKind = (type?: string) => partOf(type)?.socketKind ?? "Gravity";
export const plugKind = (type?: string) => partOf(type)?.cable?.kind ?? "Gravity";
// The cable type that fits the socket of this module.
export const plugFor = (type: string) => typesWith("cable").find((t) => plugKind(t) === socketKind(type));
// Crimped conductors of a plug type, by contact.
export const conductorsOf = (type?: string) => partOf(type)?.cable?.conductors ?? {};
// The cable of one device: a fixed one of its type, or the one it was built as.
export const cableOf = (x?: { type: string; harness?: Harness }): CableTrait | undefined => {
  const part = partOf(x?.type);
  return part?.cableFor ? part.cableFor(x!) : part?.cable;
};
export const plugKindOf = (x?: { type: string; harness?: Harness }) => cableOf(x)?.kind ?? "Gravity";
export const cableTails = collect("tail");
export const farPlugs = collect("farPlug");
// Types whose devices may store `cableEnd`.
export const movableEnds = [...Object.keys(cableTails), ...Object.keys(farPlugs)];
// Plain carriers of a connection. They join their contacts and do nothing else.
export const splices = typesWith("splice");
// Ratings belong to the part on the bench, so they are entered per device.
export const rated = registry.filter((p) => p.protection || p.ratings).map((p) => p.type);
