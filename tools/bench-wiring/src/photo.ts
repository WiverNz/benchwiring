import { isHoled } from "./catalog.ts";
import { partOf } from "./components/hardware/registry.ts";
import {
  isPlug,
  espObstructions,
  clearanceReason,
  leadPath,
  contacts,
  coords,
  footprint,
  position,
  center,
  worldBox,
} from "./layout.ts";
import { model, visible, handheld, type Device, type Diagram } from "./model.ts";
import { forStep } from "./stepLayout.ts";
import { inHole } from "./solder.ts";

type Point = number[];
const distance = ([x, y]: Point, [u, v]: Point) => Math.hypot(u - x, v - y);
const box = worldBox;
function bounds(devices: Device[]) {
  const area = box(devices[0]);
  for (const d of devices.slice(1)) {
    const a = box(d);
    area.l = Math.min(area.l, a.l);
    area.r = Math.max(area.r, a.r);
    area.t = Math.min(area.t, a.t);
    area.b = Math.max(area.b, a.b);
  }
  return area;
}
function outside([x, y]: Point, a: ReturnType<typeof box>) {
  return Math.max(0, a.l - x, x - a.r, a.t - y, y - a.b);
}

// Review a validated native diagram. Distances are drawing units, not lead ratings.
export function reviewLayout(base: Diagram) {
  const warnings: {
    code: string;
    id: string;
    step?: number;
    message: string;
  }[] = [];
  const views = base.steps.length ? base.steps : [undefined];
  views.forEach((s, i) => {
    const d = forStep(base, s);
    if (!d.devices.length) return;
    const warn = (code: string, id: string, message: string) =>
      warnings.push({ code, id, step: s ? i + 1 : undefined, message });
    const byId = new Map(d.devices.map((x) => [x.id, x]));
    const boards = d.devices.filter((x) => isHoled(x.type));
    const points = coords(d.devices);
    const area = bounds(d.devices);
    const holes = new Map<string, string>();
    const inserted = new Set<string>();
    const wires = visible(d, s);
    const used = new Set(wires.flatMap((w) => [w.from, w.to]));
    const blocked = espObstructions(d.devices, wires);
    function occupy(hole: string, owner: string) {
      const reason = blocked.get(hole);
      if (reason)
        warn("blocked-hole", owner, hole + " · " + clearanceReason[reason]);
      const other = holes.get(hole);
      if (other)
        warn("hole-conflict", owner, hole + " also occupied by " + other);
      else holes.set(hole, owner);
    }
    for (const x of d.devices) {
      if (
        x.type === "resistor" &&
        [0, 1].some((i) => {
          const path = leadPath(x, i, points.get(x.id + ":" + (i + 1))!);
          return (
            6 +
              path
                .slice(1)
                .reduce((sum, p, j) => sum + distance(path[j], p), 0) >
            160
          );
        })
      )
        warn(
          "lead-reach",
          x.id,
          "Long resistor lead. Check actual reach including bends.",
        );
      if (x.mount) {
        const links = contacts(x, byId.get(x.mount)!);
        if (!links.size)
          warn(
            "misaligned",
            x.id,
            "Mount misses the board grid. Check orientation and all pins.",
          );
        if (!x.evidence && d.kind !== "current-state")
          warn(
            "evidence",
            x.id,
            "Untagged mount. Record photo evidence explicitly.",
          );
        for (const [pin, hole] of links) {
          inserted.add(pin);
          occupy(hole, pin);
        }
      } else if (
        !x.carrier &&
        !isPlug(x) &&
        footprint(x).length &&
        boards.some((b) => !outside(center(x), box(b)))
      )
        warn(
          "no-mount",
          x.id,
          "Body over a board without inserted contacts. Confirm whether it is loose.",
        );
      if (!x.carrier && partOf(x.type)?.carrier === "pcb" && boards.some((b) => !outside(center(x), box(b))))
        warn("smd-on-breadboard", x.id, "SMD part over a breadboard. It has pads instead of pins and cannot be inserted.");
      if (x.carrier) {
        if (outside(center(x), box(byId.get(x.carrier)!)))
          warn(
            "carrier-offset",
            x.id,
            "Module center is outside its visual carrier.",
          );
        if (partOf(x.type)?.carrier === "breadboard" && !model(x).pins.some((p) => used.has(x.id + ":" + p.id)))
          warn(
            "carrier-only",
            x.id,
            "Visual carrier only. Check for visible header wires.",
          );
      }
      if (x.type === "loose" && !used.has(x.id + ":test"))
        warn("orphan", x.id, "Loose end has no drawn wire.");
    }
    for (const w of wires) {
      const ends = [w.from, w.to];
      const from = points.get(w.from)!,
        to = points.get(w.to)!;
      const direct = distance(from, to);
      const touch = handheld(d, w);
      for (const k of ends) {
        const device = byId.get(k.split(":")[0])!;
        if (inserted.has(k) && !touch)
          warn(
            "inserted-pin",
            w.id,
            k + " is already inserted. Confirm the exposed contact.",
          );
        // A handheld tip cannot reach a covered hole but shares an open one.
        if (isHoled(device.type) && touch && blocked.get(k))
          warn("blocked-hole", w.id, k + " · " + clearanceReason[blocked.get(k)!]);
        else if (isHoled(device.type) && !touch && inHole(w)) occupy(k, w.id);
        if (device.type === "loose" && direct > 400)
          warn(
            "distant-end",
            k,
            w.id + " spans more than 25 pitches. Check the visible endpoint.",
          );
      }
      if (!w.evidence && d.kind !== "current-state")
        warn(
          "evidence",
          w.id,
          "Untagged procedure wire. Record photo evidence explicitly.",
        );
      const via = w.via || [],
        path = [from, ...via, to];
      let length = 0,
        redundant = false;
      for (let j = 1; j < path.length; j++) {
        const segment = distance(path[j - 1], path[j]);
        length += segment;
        if (
          j < path.length - 1 &&
          segment +
            distance(path[j], path[j + 1]) -
            distance(path[j - 1], path[j + 1]) <
            0.25
        )
          redundant = true;
      }
      if (redundant || via.length > 4)
        warn("bends", w.id, "Review redundant or numerous bends.");
      if (length > 2 * direct && length - direct > 64)
        warn(
          "detour",
          w.id,
          "Route " +
            Math.round(length) +
            " vs direct " +
            Math.round(direct) +
            " units.",
        );
    }
    // Fit considers stored bends even on hidden leads. Compare with device bounds only.
    const fit = { ...area };
    for (const w of d.wires) {
      let far = false;
      for (const [x, y] of w.via || []) {
        if (outside([x, y], area) > 96) far = true;
        fit.l = Math.min(fit.l, x);
        fit.r = Math.max(fit.r, x);
        fit.t = Math.min(fit.t, y);
        fit.b = Math.max(fit.b, y);
      }
      if (far)
        warn(
          "outside",
          w.id,
          "Bend more than six pitches outside equipment bounds.",
        );
    }
    if (
      fit.r - fit.l > 1.25 * (area.r - area.l) ||
      fit.b - fit.t > 1.25 * (area.b - area.t)
    )
      warn(
        "fit",
        "diagram",
        "Bends enlarge width or height by over 25%. Check Fit to View.",
      );
  });
  return { warnings, screenshotReviewRequired: true };
}
