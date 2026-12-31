import { isHoled } from "./catalog.ts";
import { drawn } from "./chain.ts";
import { match } from "./compare.ts";
import { partOf } from "./components/hardware/registry.ts";
import { languages, resolveText, type LocalText } from "./language.ts";
import { isPlug, worldBox } from "./layout.ts";
import { instrument, model, visible, type Device, type Diagram, type Step, type Wire } from "./model.ts";
import { intended, isSolderBoard, unsoldered, solderBoards } from "./solder.ts";
import { forStep } from "./stepLayout.ts";

// From a breadboard to a soldered board. Both directions only read: a proposal
// is a new diagram, and placement, links and joints stay decisions of a person.

// What a permanent board has no use for: breadboards, loose jumpers, test
// points and instruments.
const left = (x: Device) => (isHoled(x.type) && !isSolderBoard(x.type)) || instrument(x.type) || !!partOf(x.type)?.interchangeable;
const circuit = (d: Diagram, s?: Step) => visible(d, s).filter((w) => w.kind === "circuit");
const owner = (key: string) => key.slice(0, key.indexOf(":"));

// Nets of a drawing as contacts of its parts. Contacts that a part joins inside
// count once.
export function intendedNets(base: Diagram, step?: Step): string[][] {
  const d = forStep(base, step);
  const g = drawn(d, circuit(d, step));
  return g.members.flatMap((list) => {
    const inside = new Map<string, string>();
    for (const k of list) {
      // Nodes of contact groups have no pin of their own.
      const e = g.pins.get(k);
      if (!e || left(e.device) || isSolderBoard(e.device.type)) continue;
      const id = e.device.id + "#" + (e.pin.group ?? e.pin.id);
      if (!inside.has(id)) inside.set(id, k);
    }
    return inside.size > 1 ? [[...inside.values()]] : [];
  });
}

export function connectivity(base: Diagram, step?: Step) {
  return {
    devices: forStep(base, step).devices.filter(x => !left(x) && !isSolderBoard(x.type)).map(({id}) => ({id})),
    requiredNets: intendedNets(base, step).flatMap(([a, ...rest]) => rest.map(b => [a,b])),
  };
}

export type BoardChoice = { type: string; outline?: [number, number]; holes?: [number, number] };
export function solderProposal(base: Diagram, choice: BoardChoice, step?: Step, slug?: string): Diagram {
  if (!isSolderBoard(choice.type)) throw Object.assign(Error("Choose a soldered board"), { status: 422 });
  const d = forStep(base, step);
  if (!d.devices.some((x) => !left(x))) throw Object.assign(Error("This diagram has no parts to solder"), { status: 422 });
  const gone = new Set(d.devices.filter((x) => left(x) || isSolderBoard(x.type)).map((x) => x.id));
  const loose: Device[] = [];
  const kept = d.devices.flatMap((x) => {
    if (gone.has(x.id)) return [];
    const { evidence, ...rest } = x;
    if ((!x.mount || !gone.has(x.mount)) && (!x.carrier || !gone.has(x.carrier))) return [rest as Device];
    const { mount, carrier, leadHoles, leadVia, ...free } = rest;
    loose.push(free as Device);
    return [];
  });
  const was = d.devices.find((x) => isHoled(x.type));
  let id = partOf(choice.type)!.prefix! + 1;
  for (let n = 2; d.devices.some((x) => x.id === id); n++) id = partOf(choice.type)!.prefix! + n;
  const board: Device = { id, type: choice.type, x: 0, y: 0, ...(choice.outline && { outline: choice.outline }), ...(choice.holes && { holes: choice.holes }) };
  const m = model(board);
  const spot = was && worldBox(was);
  board.x = Math.round(spot ? (spot.l + spot.r - m.w) / 2 : 0);
  board.y = Math.round(spot ? (spot.t + spot.b - m.h) / 2 : Math.max(0, ...kept.map((x) => worldBox(x).b)) + 80);
  // Parts from the breadboard wait in a row below everything else.
  const low = Math.max(...[...kept, board].map((x) => worldBox(x).b)) + 70;
  let right = board.x;
  const waiting = loose.map((x) => {
    const box = worldBox(x);
    const next = { ...x, x: Math.round(x.x + right - box.l), y: Math.round(x.y + low - box.t) };
    right += box.r - box.l + 50;
    return next;
  });
  // Only wires that never touched the breadboard are still the same wires.
  const wires = circuit(d, step)
    .filter((w) => [w.from, w.to].every((k) => !gone.has(owner(k))))
    .map(({ evidence, placementConfirmed, ...w }): Wire => w);
  const each = (text: (lang: string) => string): LocalText => Object.fromEntries(Object.keys(languages).map((l) => [l, text(l)]));
  const word: Record<string, string> = { en: "Soldered board", ru: "Паяная плата", de: "Gelötete Platine", es: "Placa soldada" };
  return {
    version: 1,
    kind: "walkthrough",
    ...(slug && { derivedFrom: slug }),
    title: each((l) => word[l] + " · " + resolveText(base.title, l)),
    verification: {
      en: "Proposal. Placement, links and joints are still open",
      ru: "Предложение. Размещение, соединения и пайки ещё не выбраны",
      de: "Vorschlag. Platzierung, Verbindungen und Lötstellen sind noch offen",
      es: "Propuesta. La colocación, las conexiones y las soldaduras siguen abiertas",
    },
    warnings: [{
      en: "The nets come from the drawing of the breadboard. Compare them with the real wiring before soldering.",
      ru: "Цепи взяты из схемы макетной платы. Перед пайкой сверьте их с настоящей проводкой.",
      de: "Die Netze stammen aus der Zeichnung des Steckbretts. Vor dem Löten mit der echten Verdrahtung vergleichen.",
      es: "Las redes proceden del dibujo de la placa de pruebas. Compáralas con el cableado real antes de soldar.",
    }],
    power: "off",
    devices: [board, ...kept, ...waiting],
    wires,
    steps: [],
    requiredNets: intendedNets(base, step).flatMap(([a, ...rest]) => rest.map((b) => [a, b])),
  };
}

export type NetRow = {
  contacts: string[];
  // open: parts of it are apart. drawn: joined in the plan. verified: every
  // joint and wire on it was checked by a person.
  state: "open" | "drawn" | "verified";
  // Contacts that are joined already, one list per separate piece.
  pieces: string[][];
  // Original contacts whose part is not in this diagram.
  missing: string[];
};
export type NetReport = { nets: NetRow[]; joined: [string, string][] };
// The nets of `original`, or the required nets of the plan itself.
export function netReport(base: Diagram, original?: Diagram, step?: Step): NetReport {
  const d = forStep(base, step);
  const names = original && match(original, d).devices;
  const groups = original
    ? intendedNets(original).map((g) => g.map((k) => ({ was: k, now: names!.get(owner(k)) && names!.get(owner(k)) + k.slice(k.indexOf(":")) })))
    : intended(d).map((g) => g.map((k) => ({ was: k, now: k as string | undefined })));
  const wires = circuit(d, step);
  const plan = drawn(d, wires);
  const sure = drawn(d, wires.filter((w) => w.evidence === "verified"), [], (j) => j.evidence === "verified");
  const first = new Map<number, string>();
  const joined: [string, string][] = [];
  const nets = groups.map((g): NetRow => {
    const here = g.flatMap((k) => (k.now && plan.nets.has(k.now) ? [k.now] : []));
    const pieces = new Map<number, string[]>();
    for (const k of here) pieces.set(plan.nets.get(k)!, [...(pieces.get(plan.nets.get(k)!) || []), k]);
    for (const [n, [k]] of pieces) {
      if (first.has(n)) joined.push([first.get(n)!, k]);
      else first.set(n, k);
    }
    const missing = g.filter((k) => !k.now || !plan.nets.has(k.now)).map((k) => k.was);
    const open = pieces.size > 1 || missing.length > 0;
    return {
      contacts: g.map((k) => k.now ?? k.was),
      state: open ? "open" : new Set(here.map((k) => sure.nets.get(k))).size === 1 ? "verified" : "drawn",
      pieces: [...pieces.values()],
      missing,
    };
  });
  return { nets, joined };
}

// Decisions that are still open on a soldered board.
export function openWork(base: Diagram, step?: Step) {
  const d = forStep(base, step);
  const boards = solderBoards(d);
  const { nets, joined } = netReport(d);
  return {
    boards: boards.map((b) => ({
      id: b.id,
      type: b.type,
      holes: model(b).pins.length,
      joints: b.joints?.length ?? 0,
      verifiedJoints: b.joints?.filter((j) => j.evidence === "verified").length ?? 0,
      unsoldered: unsoldered(d, b),
    })),
    unplaced: boards.length
      ? d.devices.filter((x) => !x.mount && !isPlug(x) && !isHoled(x.type) && !left(x) && partOf(x.type)?.mount).map((x) => x.id)
      : [],
    openNets: nets.filter((n) => n.state === "open").length,
    nets,
    joined,
  };
}
