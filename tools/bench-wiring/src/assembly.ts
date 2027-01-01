import { catalog, isBoard } from "./catalog.ts";
import { solderBoards } from "./solder.ts";
import { partOf, typesWith } from "./components/hardware/registry.ts";
import { compare, match, overlay, physicalView, withoutLeads, type Change } from "./compare.ts";
import { asDrawn, electrical } from "./electrical.ts";
import { translateMessage } from "./i18n.ts";
import { resolveText } from "./language.ts";
import { isPlug, worldBox } from "./layout.ts";
import { analyze, asProcedure, instrument, model, validate, type Device, type Diagram, type Step, type Wire } from "./model.ts";
import { editLayout } from "./stepLayout.ts";

type Lang = "en" | "ru";
type Text = Record<Lang, string>;
const both = (make: (lang: Lang) => string): Text => ({ en: make("en"), ru: make("ru") });
const t = (en: string, ru: string): Text => ({ en, ru });
const numbered = (items: Text[]) => both((l) => items.map((x, i) => `${i + 1}) ${x[l]}`).join(" "));
function chunks<T>(list: T[], size: number) {
  return Array.from({ length: Math.ceil(list.length / size) }, (_, i) => list.slice(i * size, (i + 1) * size));
}
// Outside supplies. They come off first and go on last, also when unchanged.
const feeds = typesWith("feed");
const refuse = (message: string) => Object.assign(Error(message), { status: 422 });

// Turns the difference between a recorded bench and a proposal into a normal
// guide. Every step is simulated, so the last one is the proposed wiring.
export type AssemblyMap = { removed: string[]; retained: [string, string][]; replaced: string[] };
export function assembly(state: Diagram, proposal: Diagram, step?: Step, capture?: (mapping: AssemblyMap) => void): Diagram {
  const { view, shared } = physicalView(proposal, step);
  const target = asProcedure({ ...view, kind: proposal.kind });
  if (target.devices.some((x) => partOf(x.type)?.outline))
    throw refuse("A PCB is manufactured. Assembly guides cover bench wiring only.");
  if ([state, target].some((d) => solderBoards(d).length))
    throw refuse("A soldered board has its own checklist in the export.");
  const blank = !state.devices.length;
  const start = physicalView(asProcedure(shared ? withoutLeads(state) : state)).view;
  const { changes } = compare(start, target);
  // Knobs, USB power marks and canvas position need no assembly.
  const work = changes.filter((c) => {
    const x = target.devices.find((x) => x.id === c.after);
    return !(c.kind === "device" && c.change === "settings" && (instrument(x?.type) ? !c.from?.startsWith("ratio") : partOf(x?.type)?.usbPower));
  });
  if (!work.length) throw refuse("The proposal matches the recorded bench state. Nothing to assemble.");
  const pairs = match(start, target);
  const changed = (kind: Change["kind"], ...types: Change["change"][]) =>
    work.filter((c) => c.kind === kind && types.includes(c.change));
  const at = overlay(start, target, pairs);

  const ids = new Set([...target.devices, ...target.wires, ...start.devices, ...start.wires].map((x) => x.id));
  const fresh = (id: string) => {
    let next = id + "-old";
    for (let n = 2; ids.has(next); n++) next = id + "-old-" + n;
    ids.add(next);
    return next;
  };
  const taken = new Set([...target.devices, ...target.wires].map((x) => x.id));
  const name = new Map(
    start.devices.map((x) => [x.id, pairs.devices.get(x.id) ?? (taken.has(x.id) ? fresh(x.id) : x.id)]),
  );
  const rename = (key: string) => name.get(key.split(":")[0])! + key.slice(key.indexOf(":"));

  // Parts on their way wait in a column beside the drawing.
  const boxes = [...target.devices, ...start.devices.map(at.place)].map(worldBox);
  const right = Math.max(0, ...boxes.map((b) => b.r)) + 160;
  let down = Math.min(0, ...boxes.map((b) => b.t));
  const park = (x: Device): Device => {
    const { mount, carrier, leadHoles, leadVia, evidence, ...rest } = x;
    const box = worldBox(rest);
    const out = { ...rest, x: Math.round(rest.x + right - box.l), y: Math.round(rest.y + down - box.t) };
    down += box.b - box.t + 60;
    return out;
  };
  const old = (x: Device): Device => {
    const y = at.place(x);
    return {
      ...y,
      id: name.get(x.id)!,
      ...(x.mount && { mount: name.get(x.mount) }),
      ...(x.carrier && { carrier: name.get(x.carrier) }),
    };
  };
  const off = (x: Device): Device => (partOf(x.type)?.usbPower ? { ...x, usbPower: "off" } : x);
  const touched = new Set(changed("device", "added", "remounted", "settings").map((c) => c.after));
  const final = target.devices.map((x) => {
    const { evidence, ...plain } = x;
    return off(touched.has(x.id) ? plain : x);
  });
  const back = new Map([...pairs.devices].map(([a, b]) => [b, a]));
  // Where each part is now.
  const devices = new Map<string, Device>(
    final.map((x) => {
      const prior = start.devices.find((y) => y.id === back.get(x.id));
      if (!prior) return [x.id, x.mount ? park(x) : x];
      if (!touched.has(x.id)) return [x.id, x];
      const was = old(prior);
      const remounted = changed("device", "remounted").some((c) => c.after === x.id);
      const place = remounted
        ? { x: was.x, y: was.y, rotation: was.rotation, mount: was.mount, carrier: was.carrier, leadHoles: was.leadHoles, leadVia: was.leadVia }
        : {};
      return [x.id, { ...x, ...place, evidence: was.evidence, ohms: was.ohms, variant: was.variant, farads: was.farads, rating: was.rating, address: was.address, baud: was.baud, polarity: was.polarity, ratio: was.ratio, connector: was.connector, splitRails: was.splitRails }];
    }),
  );
  const gone = start.devices.filter((x) => !pairs.devices.has(x.id));
  const parked = new Map(gone.map((x) => [name.get(x.id)!, off(park(old(x)))]));
  for (const x of gone) devices.set(name.get(x.id)!, off(old(x)));

  // A moved wire is pulled first and connected later like a new one.
  const redone = new Set(changed("wire", "added", "rewired", "settings").map((c) => c.after));
  const finalWires = target.wires.map((w) => {
    if (!redone.has(w.id)) return w;
    const { evidence, placementConfirmed, ...plain } = w;
    return plain;
  });
  const leaving = new Set(changed("wire", "removed", "rewired", "settings").map((c) => c.before));
  const oldWires = start.wires
    .filter((w) => leaving.has(w.id))
    .map(({ label, via, ...w }): Wire => ({
      ...w,
      id: taken.has(w.id) ? fresh(w.id) : w.id,
      from: rename(w.from),
      to: rename(w.to),
      ...(via && { via: via.map((p) => at.point(p).map(Math.round)) }),
    }));

  const base: Diagram = {
    version: 1,
    kind: "temporary",
    title: both((l) => (l === "en" ? "Assembly · " : "Сборка · ") + resolveText(proposal.title, l)),
    verification: t("Proposed only · not checked on the bench", "Только проект · на стенде не проверено"),
    description: t(
      "Generated from the difference between the recorded bench state and the proposal. It ends with power off.",
      "Создано по разнице между записанным состоянием стенда и проектом. В конце питание отключено.",
    ),
    power: "off",
    reviewRequired: true,
    warnings: [
      ...proposal.warnings,
      blank
        ? t(
            "The recorded bench state is empty, so the real wiring is unknown. Clear the bench or record it before you start.",
            "Записанное состояние стенда пусто, поэтому реальная схема неизвестна. Освободите стенд или запишите его до начала.",
          )
        : t(
            "The recorded bench state may be out of date. Compare it with the real bench before the first step.",
            "Записанное состояние стенда могло устареть. Сверьте его с реальным стендом до первого шага.",
          ),
    ],
    devices: [...final, ...parked.values()],
    wires: finalWires,
    ...(proposal.exclusions && { exclusions: proposal.exclusions }),
    steps: [],
  };

  const part = new Map([...devices.values()].map((x) => [x.id, x]));
  const boards = base.devices.filter((x) => isBoard(x.type)).length;
  const called = (x: Device, l: Lang) => {
    const label = resolveText(x.label, l);
    const text = label && label.length <= 40 ? label : x.id;
    if (x.type === "post") return (l === "en" ? "jumper " : "перемычка ") + text;
    return text === x.id && catalog[x.type] ? `${catalog[x.type].name} (${x.id})` : text;
  };
  const contact = (key: string, l: Lang) => {
    const i = key.indexOf(":"),
      x = part.get(key.slice(0, i))!,
      pin = key.slice(i + 1);
    if (isBoard(x.type)) return boards > 1 ? x.id + " " + pin : pin;
    if (x.type === "loose") return l === "en" ? "free end" : "свободный конец";
    if (x.type === "post") return called(x, l);
    const p = model(x).pins.find((p) => p.id === pin);
    return called(x, l) + " " + (p && p.label !== pin ? `${p.label} [${pin}]` : pin);
  };
  // Hole names alone are enough while there is one breadboard.
  const seat = (text = "", l: Lang) =>
    text.replace(/[\w.-]+:[^\s,]+/g, (k) => (isBoard(part.get(k.split(":")[0])?.type) ? contact(k, l) : k));
  const line = (w: Wire) => both((l) => contact(w.from, l) + " → " + contact(w.to, l) + ".");

  const all = [...finalWires, ...oldWires];
  const on = new Set(all.filter((w) => !redone.has(w.id)).map((w) => w.id));
  const steps: Step[] = [];
  function push(title: Text, instruction: Text, expected: Text, stop: Text) {
    const now: Diagram = {
      ...base,
      devices: base.devices.map((x) => devices.get(x.id)!),
      wires: all.filter((w) => on.has(w.id)),
    };
    const leads = now.wires.filter((w) => w.kind === "lead").map((w) => w.id);
    steps.push(editLayout(base, now, { title, instruction, expected, stop, power: "off", leads }));
  }
  const isFeed = (w: Wire) => [w.from, w.to].some((k) => feeds.includes(part.get(k.split(":")[0])!.type));

  const { findings } = electrical(target);
  const listed = (severity: string) =>
    findings
      .filter((f) => f.severity === severity && !f.excluded)
      .map((f) => both((l) => (typeof f.message === "string" ? translateMessage(f.message, l) : resolveText(f.message, l))));
  const errors = listed("error");
  if (errors.length)
    push(
      t("Stop: fix the proposal first", "Стоп: сначала исправьте проект"),
      numbered(errors),
      t("The electrical check of the proposal shows no error.", "Электрическая проверка проекта не показывает ошибок."),
      t("Do not assemble this wiring while an error remains.", "Не собирайте эту схему, пока есть ошибка."),
    );

  const plugged = all.filter((w) => on.has(w.id) && isFeed(w));
  for (const w of plugged) on.delete(w.id);
  push(
    t("Power off and unplug all supplies", "Отключите питание и отсоедините все источники"),
    both(
      (l) =>
        (l === "en"
          ? "Unplug USB at the computer and every adapter at the wall socket."
          : "Отсоедините USB от компьютера и все блоки питания от розетки.") +
        (plugged.length ? (l === "en" ? " Then disconnect: " : " Затем отключите: ") + numbered(plugged.map(line))[l] : ""),
    ),
    t("No supply is connected. All power LEDs are off.", "Ни один источник не подключён. Индикаторы питания не горят."),
    t("Stop if a supply is connected that this diagram does not show.", "Остановитесь, если подключён источник, которого нет на схеме."),
  );
  for (const group of chunks(oldWires.filter((w) => on.has(w.id)), 4)) {
    for (const w of group) on.delete(w.id);
    push(
      t("Remove old connections", "Уберите старые соединения"),
      numbered(group.map(line)),
      t("Only the listed connections are gone. All others are untouched.", "Убраны только перечисленные соединения. Остальные не тронуты."),
      t("Stop if a wire ends somewhere else than listed. Update the bench state first.", "Остановитесь, если провод идёт в другое место. Сначала обновите состояние стенда."),
    );
  }
  const real = (x: Device) => x.type !== "loose";
  if (gone.length) {
    for (const [id, x] of parked) devices.set(id, x);
    const list = gone.filter(real).map((x) => part.get(name.get(x.id)!)!);
    if (list.length)
      push(
        t("Set old parts aside", "Уберите старые детали"),
        numbered(list.map((x) => both((l) => called(x, l) + "."))),
        t("The listed parts are off the bench.", "Перечисленные детали убраны со стенда."),
        t("Stop if a part is still wired.", "Остановитесь, если деталь ещё подключена."),
      );
  }
  const rows = changed("device", "remounted", "settings");
  if (rows.length) {
    for (const c of rows) devices.set(c.after!, final.find((x) => x.id === c.after)!);
    push(
      t("Move and set parts", "Переставьте и настройте детали"),
      both(
        (l) =>
          (l === "en" ? "Lift all listed parts before inserting any of them. " : "Сначала снимите все перечисленные детали, затем вставляйте. ") +
          numbered(rows.map((c) => both((l) => `${called(part.get(c.after!)!, l)}: ${seat(c.from, l)} → ${seat(c.to, l)}.`)))[l],
      ),
      t("Each part sits in the listed holes with straight pins.", "Каждая деталь стоит в указанных отверстиях, выводы ровные."),
      t("Stop if a part does not line up or needs force.", "Остановитесь, если деталь не совпадает или требует усилия."),
    );
  }
  const depth = (c: Change): number => {
    const x = part.get(c.after!)!;
    return isBoard(x.type) ? 0 : isPlug(x) ? 2 : 1;
  };
  const added = changed("device", "added").sort((a, b) => depth(a) - depth(b));
  for (const c of added) if (!real(part.get(c.after!)!)) devices.set(c.after!, final.find((x) => x.id === c.after)!);
  for (const group of chunks(added.filter((c) => real(part.get(c.after!)!)), 6)) {
    for (const c of group) devices.set(c.after!, final.find((x) => x.id === c.after)!);
    push(
      t("Add parts", "Добавьте детали"),
      numbered(group.map((c) => both((l) => called(part.get(c.after!)!, l) + (c.to === "-" ? "." : `: ${seat(c.to, l)}.`)))),
      t("Each part is in place. Nothing new is wired yet.", "Каждая деталь на месте. Новых соединений ещё нет."),
      t("Stop if the model or pin labels differ from the diagram.", "Остановитесь, если модель или подписи выводов отличаются от схемы."),
    );
  }

  const g = analyze(asDrawn({ ...base, wires: finalWires }));
  const levels = new Map<string, Set<number>>();
  for (const [k, p] of g.pins) {
    if (p.volts === undefined || instrument(part.get(k.split(":")[0])?.type)) continue;
    const n = g.net(k);
    levels.set(n, (levels.get(n) || new Set()).add(p.volts));
  }
  const role = (w: Wire) => {
    if (isFeed(w)) return "feed";
    const v = [...(levels.get(g.net(w.from)) || []), ...(levels.get(g.net(w.to)) || [])];
    return v.some((n) => n !== 0) ? "supply" : v.length ? "ground" : "signal";
  };
  const open = finalWires.filter((w) => !on.has(w.id));
  const stages: [string, Text, Text, Text?][] = [
    ["ground", t("Connect grounds", "Подключите земли"), t("Each listed ground is connected.", "Каждая указанная земля подключена.")],
    ["signal", t("Connect signals", "Подключите сигналы"), t("Each listed signal goes to the printed pin label.", "Каждый указанный сигнал идёт на вывод с этой подписью.")],
    ["supply", t("Connect supply rails", "Подключите линии питания"), t("The supply rails are wired but carry no power.", "Линии питания подключены, но напряжения на них нет.")],
    [
      "feed",
      t("Connect supplies, still unplugged", "Подключите источники, не включая их"),
      t("The plugs are in place. The computer and wall ends stay unplugged.", "Разъёмы на месте. Концы к компьютеру и розетке остаются отсоединёнными."),
      t("Leave the computer and wall ends unplugged. ", "Не подключайте концы к компьютеру и розетке. "),
    ],
  ];
  for (const [kind, title, expected, lead] of stages)
    for (const group of chunks(open.filter((w) => role(w) === kind), 4)) {
      for (const w of group) on.add(w.id);
      push(
        title,
        both((l) => (lead?.[l] || "") + numbered(group.map(line))[l]),
        expected,
        t("Stop if a label on the part differs from the diagram.", "Остановитесь, если подпись на детали отличается от схемы."),
      );
    }

  for (const group of chunks([...listed("risk"), ...listed("unknown")], 4))
    push(
      t("Settle open points", "Проверьте открытые вопросы"),
      numbered(group),
      t("Every point is answered from the board, the firmware or a datasheet.", "На каждый вопрос есть ответ: по плате, прошивке или документации."),
      t("Keep power off while a point is open.", "Не включайте питание, пока вопрос открыт."),
    );
  push(
    t("Compare the bench with the diagram", "Сверьте стенд со схемой"),
    t(
      "Follow every wire by eye from end to end. Keep power off. Use a separate procedure for resistance checks and the first power-up.",
      "Проследите глазами каждый провод от начала до конца. Питание не включайте. Для измерения сопротивления и первого включения используйте отдельную инструкцию.",
    ),
    t("Every connection matches the diagram. Continuity is not proven yet.", "Каждое соединение совпадает со схемой. Электрический контакт ещё не проверен."),
    t("Stop if any connection differs.", "Остановитесь, если хоть одно соединение отличается."),
  );
  const result = validate({ ...base, steps });
  capture?.({
    removed: [...parked.keys(), ...oldWires.map(w => w.id)],
    retained: [...pairs.devices],
    replaced: changed("device", "settings").map(c => c.after!),
  });
  return result;
}
