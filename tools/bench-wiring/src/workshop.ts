import { isHoled, unitsPerMm } from "./catalog.ts";
import { drilledHoles, drillsOf } from "./copper.ts";
import { partOf } from "./components/hardware/registry.ts";
import { num, translate } from "./i18n.ts";
import { resolveText, type languages } from "./language.ts";
import { contacts, coords, footprint } from "./layout.ts";
import { model, type Device, type Diagram } from "./model.ts";
import { intended, isSolderBoard, solderBoards, unsoldered } from "./solder.ts";
import { settingText, valueText } from "./values.ts";

// Papers for the soldering bench: what is needed and in which order. Both come
// from the drawing and prove nothing about the real board.
type Language = keyof typeof languages;
export type PartRow = { ids: string[]; name: string; value: string; count: number; note: string };

const used = (d: Diagram) => {
  const boards = new Set(solderBoards(d).map((b) => b.id));
  const links = d.wires.filter((w) => w.kind === "circuit" && [w.from, w.to].some((k) => boards.has(k.split(":")[0])));
  const near = new Set(links.flatMap((w) => [w.from, w.to]).map((k) => k.split(":")[0]));
  return { links, devices: d.devices.filter((x) => boards.has(x.id) || boards.has(x.mount!) || (near.has(x.id) && !isHoled(x.type))) };
};
const length = (d: Diagram, w: Diagram["wires"][number]) => {
  const at = coords(d.devices);
  const path = [at.get(w.from)!, ...(w.via || []), at.get(w.to)!];
  return path.slice(1).reduce((n, [x, y], i) => n + Math.hypot(x - path[i][0], y - path[i][1]), 0) / unitsPerMm;
};
// Straight rows of contacts, as female headers are sold.
function headerRows(x: Device) {
  const rows = new Map<number, number>();
  for (const p of footprint(x)) rows.set(Math.round(p.x), (rows.get(Math.round(p.x)) || 0) + 1);
  const other = new Map<number, number>();
  for (const p of footprint(x)) other.set(Math.round(p.y), (other.get(Math.round(p.y)) || 0) + 1);
  return [...(rows.size <= other.size ? rows : other).values()];
}

export function partList(d: Diagram, lang: Language): PartRow[] {
  const t = (key: string, value = "") => translate(key, lang).replace("{0}", () => value);
  const rows = new Map<string, PartRow>();
  const add = (id: string, name: string, value = "", note = "") => {
    const key = [name, value, note].join("|");
    if (!rows.has(key)) rows.set(key, { ids: [], name, value, count: 0, note });
    const row = rows.get(key)!;
    row.ids.push(id);
    row.count++;
  };
  const { links, devices } = used(d);
  for (const x of devices) {
    const m = model(x);
    const size = partOf(x.type)?.solder && m.size!.mm.join(" × ") + " mm";
    const { volts, amps } = x.rating || {};
    const rating = [amps && num(amps) + " A", volts && num(volts) + " V"].filter(Boolean).join(" ");
    const off = !isSolderBoard(x.type) && !devices.some((b) => b.id === x.mount && isSolderBoard(b.type));
    add(x.id, x.type === "unknown" ? m.name : t(m.name), size || valueText(x, lang) || rating || settingText(x, lang), off ? t("Beside the board") : "");
    if (x.socketed && !off) for (const n of headerRows(x)) add(x.id, t("Female header, 2.54 mm"), t("{0} contacts", String(n)), t("Solder the header, not the module"));
  }
  for (const [side, title] of [["top", "Component side"], ["bottom", "Solder side"]] as const)
    for (const [kind, name] of [["insulated", "Insulated wire"], ["bare", "Bare wire"], ["bridge", "Solder bridge"]] as const)
      for (const w of links) {
        if ((w.link ?? "insulated") !== kind || (w.side ?? "top") !== side) continue;
        add(w.id, t(name), kind === "bridge" ? "" : t("about {0} mm", String(Math.ceil(length(d, w) / 5) * 5 + 10)), t(title));
      }
  return [...rows.values()];
}
const cell = (s: string | number) => (/[",;\n]/.test(String(s)) ? '"' + String(s).replaceAll('"', '""') + '"' : String(s));
export function partsCsv(d: Diagram, lang: Language) {
  const t = (key: string) => translate(key, lang);
  const head = ["Reference", "Component", "Value", "Quantity", "Note"].map(t);
  // Excel needs the mark to read UTF-8.
  return "\ufeff" + [head, ...partList(d, lang).map((r) => [r.ids.join(" "), r.name, r.value, r.count, r.note])].map((r) => r.map(cell).join(",")).join("\r\n") + "\r\n";
}

export type Section = { title: string; items: string[] };
export function checklist(d: Diagram, lang: Language): Section[] {
  const t = (key: string, value = "") => translate(key, lang).replace("{0}", () => value);
  const { links, devices } = used(d);
  const boards = solderBoards(d);
  const seat = (x: Device) => {
    const board = boards.find((b) => b.id === x.mount)!;
    const pairs = [...contacts(x, board)].map(([p, h]) => [p.split(":")[1], h.split(":")[1]]);
    const text = pairs.length > 6 ? [pairs[0], pairs.at(-1)!] : pairs;
    const name = t(model(x).name) + (valueText(x, lang) ? " " + valueText(x, lang) : "");
    return `${x.id} · ${name}: ${text.map((p) => p.join(" → ")).join(pairs.length > 6 ? " … " : ", ") || t("open")}`;
  };
  const placed = devices.filter((x) => boards.some((b) => b.id === x.mount));
  // Flat parts first, so the board still lies flat while soldering.
  const flat = (x: Device) => !!partOf(x.type)?.resistive || !!partOf(x.type)?.protection;
  const headers = placed.filter((x) => x.socketed || (!flat(x) && partOf(x.type)?.splice));
  const rest = placed.filter((x) => !flat(x) && !headers.includes(x));
  const link = (w: Diagram["wires"][number]) =>
    `${w.id} · ${t({ insulated: "Insulated wire", bare: "Bare wire", bridge: "Solder bridge" }[w.link ?? "insulated"])}: ${w.from} ↔ ${w.to}`;
  const nets = intended(d);
  const cuts = boards.flatMap((b) => (b.cuts || []).map((c) => c.hole ? t("{0}: cut the strip at this hole", b.id + ":" + c.hole) : t("{0}: cut the strip between these holes", b.id + ":" + c.between!.join(" | "))));
  const drills = boards.filter((b) => b.drills?.length);
  const open = boards.flatMap((b) => unsoldered(d, b).map((h) => b.id + ":" + h));
  return [
    { title: t("Before soldering"), items: [
      t("All supplies are off and unplugged. No module is in a socket."),
      ...boards.map((b) => `${b.id} · ${t(model(b).name)}, ${model(b).size!.mm.join(" × ")} mm. ${t("Mark hole {0} on both sides.", model(b).pins[0].id)}`),
      t("On the solder side left and right are swapped. Use the mirrored picture."),
      ...(open.length ? [t("Still without a joint in the plan: {0}", open.join(" "))] : []),
    ] },
    { title: t("Cuts and mounting holes"), items: [
      ...cuts,
      ...(cuts.length ? [t("Cut on the copper side. Measure that each cut has no continuity.")] : []),
      ...drills.map((b) => `${b.id} · ${t("Mounting holes: {0}", String(drillsOf(b).length))}${drilledHoles(b).size ? ". " + t("Unusable holes: {0}", [...drilledHoles(b)].join(" ")) : ""}`),
    ] },
    { title: t("Low parts"), items: placed.filter(flat).map(seat) },
    { title: t("Headers, sockets and terminals"), items: headers.map((x) => seat(x) + (x.socketed ? " · " + t("Solder the header, not the module") : "")) },
    { title: t("Other parts"), items: rest.map(seat) },
    { title: t("Links on the component side"), items: links.filter((w) => (w.side ?? "top") === "top").map(link) },
    { title: t("Links on the solder side"), items: links.filter((w) => w.side === "bottom").map(link) },
    { title: t("Inspection without power"), items: [
      t("Every joint is shiny, wets pad and lead, and touches no neighbour."),
      ...nets.map((n) => t("Continuity: {0}", n.join(" ↔ "))),
      ...nets.slice(1).map((n, i) => t("No continuity: {0}", nets[i][0] + " ↔ " + n[0])),
      t("Measure supply against ground. A short must be found before the first power-up."),
    ] },
    { title: t("First power-up"), items: [
      t("Keep modules out of their sockets and measure the supply at the empty contacts."),
      t("Limit the current of the supply. Switch off at once if a part gets warm or the voltage drops."),
      t("Record readings under Measurements. This list is not a test result."),
    ] },
  ].filter((s) => s.items.length);
}
export function checklistText(d: Diagram, lang: Language) {
  const title = resolveText(d.title, lang);
  return "# " + title + "\n\n" + resolveText(d.verification, lang) + "\n" +
    checklist(d, lang).map((s) => "\n## " + s.title + "\n\n" + s.items.map((i) => "- [ ] " + i + "\n").join("")).join("");
}
