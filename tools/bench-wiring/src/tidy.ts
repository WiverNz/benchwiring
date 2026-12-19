import { isBoard } from "./catalog.ts";
import { bodyBox, coords, nameBox, nameSpot, place, position, worldBox } from "./layout.ts";
import { resolveText } from "./language.ts";
import { model, type Device, type Diagram, type Wire } from "./model.ts";
import { forStep } from "./stepLayout.ts";

type Rect = { l: number; t: number; r: number; b: number };
type Point = number[];
const owner = (key: string) => key.split(":")[0];
const lengthOf = (pts: Point[]) =>
  pts.slice(1).reduce((n, [x, y], i) => n + Math.hypot(x - pts[i][0], y - pts[i][1]), 0);
const grow = (a: Rect, n: number): Rect => ({ l: a.l - n, t: a.t - n, r: a.r + n, b: a.b + n });
const meets = (a: Rect, b: Rect) => a.l < b.r && a.r > b.l && a.t < b.b && a.b > b.t;

const side = (a: Point, b: Point, c: Point) =>
  Math.sign((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]));
export function crossed(p: Point[], q: Point[]) {
  let n = 0;
  for (let i = 1; i < p.length; i++)
    for (let j = 1; j < q.length; j++) {
      const [a, b, c, e] = [p[i - 1], p[i], q[j - 1], q[j]];
      if (side(a, b, c) * side(a, b, e) < 0 && side(c, e, a) * side(c, e, b) < 0) n++;
    }
  return n;
}
// Length of a segment that lies within a rectangle.
function inside([x, y]: Point, [u, v]: Point, r: Rect) {
  let [a, b] = [0, 1];
  for (const [p, q] of [[x - u, x - r.l], [u - x, r.r - x], [y - v, y - r.t], [v - y, r.b - y]]) {
    if (p === 0) {
      if (q < 0) return 0;
    } else if (p < 0) a = Math.max(a, q / p);
    else b = Math.min(b, q / p);
  }
  return a < b ? (b - a) * Math.hypot(u - x, v - y) : 0;
}
// A lane offset smaller than one lane only looks like a kink. Slide a free
// neighbouring segment until both run on one line.
function unjog(pts: Point[], step: number) {
  const out = pts.map((p) => [...p]);
  for (let i = 1; i < out.length - 2; i++) {
    const [p, q] = [out[i], out[i + 1]];
    const axis = Math.abs(p[0] - q[0]) > Math.abs(p[1] - q[1]) ? 0 : 1;
    const gap = Math.abs(p[axis] - q[axis]);
    if (!gap || gap > step) continue;
    if (i > 1) out[i - 1][axis] = p[axis] = q[axis];
    else if (i + 2 < out.length - 1) out[i + 2][axis] = q[axis] = p[axis];
    else continue;
  }
  // Drop points that no longer turn.
  return out.filter((p, i) => {
    if (!i || i === out.length - 1) return true;
    const [a, b] = [out[i - 1], out[i + 1]];
    if (p[0] === a[0] && p[1] === a[1]) return false;
    return !((a[0] === p[0] && p[0] === b[0]) || (a[1] === p[1] && p[1] === b[1]));
  });
}
// Wires worth routing. Jumpers within one board record real bench photos.
export function routable(d: Diagram, w: Wire, jumpers: boolean) {
  const [a, b] = [w.from, w.to].map((k) => d.devices.find((x) => x.id === owner(k))!);
  return jumpers || a !== b || !isBoard(a.type);
}

// Orthogonal search on a lane grid of one breadboard pitch. Bodies are very
// expensive, lanes in use are expensive, and lanes beside the same bundle are
// slightly cheaper, so related wires run in parallel.
// Which wire goes first decides who gets the inner lane, so a few orders
// compete and the tidiest complete picture wins.
export function routeWires(d: Diagram, wires: Wire[], ids: Set<string>, fixed = new Set<string>()) {
  let best = attempt(d, wires, ids, fixed, 0);
  for (const order of [1, 2, 3]) {
    const next = attempt(d, wires, ids, fixed, order);
    if (next.total < best.total - 1) best = next;
  }
  return best.out;
}
function attempt(d: Diagram, wires: Wire[], ids: Set<string>, fixed: Set<string>, variant: number) {
  const points = coords(d.devices);
  const board = d.devices.find((x) => isBoard(x.type));
  const [hx, hy] = board ? position(board, model(board).pins[0]) : [0, 0];
  const boxes = d.devices.map((x) => ({ x, box: bodyBox(x) }));
  const todo = wires.filter((w) => ids.has(w.id));
  const out = new Map<string, Point[]>();
  if (!todo.length) return { out, total: 0 };
  const pad = 176;
  const all = [...boxes.map((b) => b.box), ...[...points.values()].map(([x, y]) => ({ l: x, r: x, t: y, b: y }))];
  const l = Math.min(...all.map((b) => b.l)) - pad,
    t = Math.min(...all.map((b) => b.t)) - pad,
    r = Math.max(...all.map((b) => b.r)) + pad,
    b = Math.max(...all.map((b) => b.b)) + pad;
  let step = 16;
  while (((r - l) / step) * ((b - t) / step) > 150000) step += 8;
  const mod = (n: number) => ((n % step) + step) % step;
  const x0 = l + mod(hx + step / 2 - l),
    y0 = t + mod(hy + step / 2 - t);
  const W = Math.ceil((r - x0) / step),
    H = Math.ceil((b - y0) / step);
  const cost = new Float32Array(W * H).fill(1);
  const cellX = (x: number) => Math.max(0, Math.min(W - 1, Math.round((x - x0) / step)));
  const cellY = (y: number) => Math.max(0, Math.min(H - 1, Math.round((y - y0) / step)));
  const paint = (a: Rect, n: number) => {
    for (let j = Math.ceil((a.t - y0) / step); j <= Math.floor((a.b - y0) / step); j++)
      for (let i = Math.ceil((a.l - x0) / step); i <= Math.floor((a.r - x0) / step); i++)
        if (i >= 0 && j >= 0 && i < W && j < H) cost[j * W + i] = Math.max(cost[j * W + i], n);
  };
  for (const { x, box } of boxes) {
    if (["loose", "post", "gravityCable"].includes(x.type)) paint(grow(box, 2), 8);
    else if (isBoard(x.type)) paint(box, 1.7);
    else {
      // The space of a fixed cable is costly too, not only the rigid body.
      paint(worldBox(x), 4);
      paint(grow(box, 12), 4);
      paint(box, 40);
    }
    // Keep the name above the part free.
    if (!x.mount && !["loose", "post", "probe"].includes(x.type)) {
      const used = wires
        .flatMap((w) => [w.from, w.to])
        .filter((k) => owner(k) === x.id)
        .map((k) => points.get(k)!);
      for (const c of d.devices) if (c.mount === x.id && c.type === "gravityCable") used.push(points.get(c.id + ":1")!);
      const text = resolveText(x.label);
      paint(nameBox(nameSpot(x, used), text && text.length <= 32 ? text : model(x).name), 9);
    }
  }
  // Wires in use per direction, with the bundle that runs there.
  const lanes = [new Map<number, string>(), new Map<number, string>()];
  const host = (key: string) => {
    const x = d.devices.find((x) => x.id === owner(key))!;
    return x.type === "gravityCable" && x.mount ? x.mount : isBoard(x.type) || x.type === "post" ? "bench" : x.id;
  };
  const bundle = (w: Wire) => [host(w.from), host(w.to)].sort().join("|");
  const occupy = (pts: Point[], name: string) => {
    for (let k = 1; k < pts.length; k++) {
      const [a, b] = [pts[k - 1], pts[k]];
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1])) / step));
      const dir = Math.abs(b[0] - a[0]) >= Math.abs(b[1] - a[1]) ? 0 : 1;
      for (let i = 0; i <= n; i++)
        lanes[dir].set(
          cellY(a[1] + ((b[1] - a[1]) * i) / n) * W + cellX(a[0] + ((b[0] - a[0]) * i) / n),
          name,
        );
    }
  };
  const full = (w: Wire) => [points.get(w.from)!, ...(w.via || []), points.get(w.to)!];
  for (const w of wires) if (!ids.has(w.id)) occupy(full(w), bundle(w));
  const reach = (w: Wire) => {
    const [a, b] = [points.get(w.from)!, points.get(w.to)!];
    return Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]);
  };
  const sizes = new Map<string, number>();
  for (const w of todo) sizes.set(bundle(w), Math.min(sizes.get(bundle(w)) ?? Infinity, reach(w)));
  const order = [...todo].sort(
    (a, b) =>
      Number(a.kind === "lead") - Number(b.kind === "lead") ||
      sizes.get(bundle(a))! - sizes.get(bundle(b))! ||
      bundle(a).localeCompare(bundle(b)) ||
      [
        reach(a) - reach(b),
        reach(b) - reach(a),
        points.get(a.from)![0] - points.get(b.from)![0] || points.get(a.from)![1] - points.get(b.from)![1],
        points.get(b.from)![0] - points.get(a.from)![0] || points.get(b.from)![1] - points.get(a.from)![1],
      ][variant],
  );
  const DX = [1, -1, 0, 0],
    DY = [0, 0, 1, -1];
  function search(a: Point, z: Point, name: string) {
    const start = cellY(a[1]) * W + cellX(a[0]),
      goal = cellY(z[1]) * W + cellX(z[0]);
    if (start === goal) return [];
    const gx = goal % W,
      gy = Math.floor(goal / W);
    const best = new Float32Array(W * H * 4).fill(Infinity);
    const prev = new Int32Array(W * H * 4).fill(-1);
    // Binary heap of [priority, state].
    const heap: [number, number][] = [];
    const push = (v: [number, number]) => {
      let i = heap.push(v) - 1;
      while (i && heap[(i - 1) >> 1][0] > v[0]) {
        heap[i] = heap[(i - 1) >> 1];
        i = (i - 1) >> 1;
      }
      heap[i] = v;
    };
    const pop = () => {
      const top = heap[0],
        v = heap.pop()!;
      if (heap.length) {
        let i = 0;
        for (;;) {
          let c = 2 * i + 1;
          if (c >= heap.length) break;
          if (c + 1 < heap.length && heap[c + 1][0] < heap[c][0]) c++;
          if (heap[c][0] >= v[0]) break;
          heap[i] = heap[c];
          i = c;
        }
        heap[i] = v;
      }
      return top;
    };
    const guess = (c: number) => 0.75 * (Math.abs((c % W) - gx) + Math.abs(Math.floor(c / W) - gy));
    for (let k = 0; k < 4; k++) {
      best[start * 4 + k] = 0;
      push([guess(start), start * 4 + k]);
    }
    while (heap.length) {
      const [, s] = pop();
      const c = s >> 2,
        k = s & 3,
        at = best[s];
      if (c === goal) {
        const cells = [c];
        for (let p = prev[s]; p >= 0; p = prev[p]) if (cells.at(-1) !== p >> 2) cells.push(p >> 2);
        return cells.reverse();
      }
      const x = c % W,
        y = Math.floor(c / W);
      for (let n = 0; n < 4; n++) {
        if ((n ^ 1) === k && c !== start) continue;
        const u = x + DX[n],
          v = y + DY[n];
        if (u < 0 || v < 0 || u >= W || v >= H) continue;
        const next = v * W + u,
          dir = n < 2 ? 0 : 1;
        const side = dir ? 1 : W;
        let price = cost[next];
        if (lanes[dir].has(next)) price += 18;
        else if (lanes[dir].get(next - side) === name || lanes[dir].get(next + side) === name) price -= 0.25;
        if (lanes[1 - dir].has(next)) price += 3;
        if (n !== k && c !== start) price += 5;
        const total = at + price;
        const state = next * 4 + n;
        if (total < best[state] - 1e-4) {
          best[state] = total;
          prev[state] = s;
          push([total + guess(next), state]);
        }
      }
    }
    return [];
  }
  const done = wires.filter((w) => !ids.has(w.id)).map((w) => ({ id: w.id, pts: full(w) }));
  const bodies = boxes.filter(({ x }) => !isBoard(x.type) && !["loose", "post", "gravityCable", "probe"].includes(x.type));
  // Length, bends, crossings and the part hidden behind or over other bodies.
  function worth(pts: Point[], w: Wire) {
    let n = lengthOf(pts) + 30 * (pts.length - 2);
    for (const o of done) n += 50 * crossed(pts, o.pts);
    const own = [owner(w.from), owner(w.to)];
    for (const { x, box } of bodies) {
      if (own.includes(x.id)) continue;
      for (let i = 1; i < pts.length; i++) n += 4 * inside(pts[i - 1], pts[i], box);
    }
    return n;
  }
  for (const w of order) {
    const a = points.get(w.from)!,
      z = points.get(w.to)!;
    const name = bundle(w);
    let via: Point[] = [];
    if (reach(w) > 4 * step) {
      const cells = search(a, z, name).map((c) => [x0 + (c % W) * step, y0 + Math.floor(c / W) * step]);
      const corners = cells.filter((p, i) => {
        if (!i || i === cells.length - 1) return false;
        const [q, n] = [cells[i - 1], cells[i + 1]];
        return (q[0] === p[0]) !== (n[0] === p[0]);
      });
      if (cells.length > 1) {
        const flat = (p: Point, q: Point) => p[1] === q[1];
        const first = flat(cells[0], cells[1]),
          last = flat(cells.at(-2)!, cells.at(-1)!);
        via = corners.map((p) => [...p]);
        if (!via.length) {
          const off = first ? Math.abs(a[1] - z[1]) : Math.abs(a[0] - z[0]);
          if (off > 3)
            via = first
              ? [[(a[0] + z[0]) / 2, a[1]], [(a[0] + z[0]) / 2, z[1]]]
              : [[a[0], (a[1] + z[1]) / 2], [z[0], (a[1] + z[1]) / 2]];
        } else {
          // Line the outer segments up with the actual contacts.
          via[0][first ? 1 : 0] = a[first ? 1 : 0];
          via.at(-1)![last ? 1 : 0] = z[last ? 1 : 0];
        }
        via = unjog([a, ...via, z], step).slice(1, -1);
        via = via.map((p) => p.map((n) => Math.round(n * 10) / 10));
      }
    }
    // A hand-shaped route stays when the new one is no real improvement.
    if (fixed.has(w.id) && worth(full(w), w) <= worth([a, ...via, z], w) + 40) via = w.via || [];
    out.set(w.id, via);
    done.push({ id: w.id, pts: [a, ...via, z] });
    occupy([a, ...via, z], name);
  }
  const total = done.reduce(
    (n, p, i) =>
      n + lengthOf(p.pts) + 30 * p.pts.length + done.slice(i + 1).reduce((m, q) => m + 90 * crossed(p.pts, q.pts), 0),
    0,
  );
  return { out, total };
}

// Parts that belong to a measuring hand or a connector stay where they are.
const movable = (x: Device) =>
  !isBoard(x.type) && !x.mount && !x.carrier && !["loose", "post", "probe", "resistor", "gravityCable"].includes(x.type);

export function arrange(d: Diagram, wires: Wire[]): Diagram {
  let now = d;
  const todo = d.devices.filter(movable);
  const placed = new Set(d.devices.filter((x) => !movable(x)).map((x) => x.id));
  // Ends and cables carried by a part that still has to move are not anchors.
  for (const x of d.devices) if (x.mount && todo.some((b) => b.id === x.mount)) placed.delete(x.id);
  const room = (x: Device) => {
    const b = worldBox(x);
    const small = ["loose", "post", "probe"].includes(x.type);
    return small ? grow(b, 10) : { ...grow(b, 44), t: b.t - 72 };
  };
  const group = (id: string) => [id, ...d.devices.filter((x) => x.mount === id && !isBoard(d.devices.find((b) => b.id === id)!.type)).map((x) => x.id)];
  while (todo.length) {
    const ties = (x: Device) => {
      const ids = group(x.id);
      return wires.filter((w) => {
        const [a, b] = [owner(w.from), owner(w.to)];
        return (ids.includes(a) && placed.has(b)) || (ids.includes(b) && placed.has(a));
      });
    };
    const weight = (x: Device) => ties(x).reduce((n, w) => n + (w.kind === "circuit" ? 10 : 1), 0);
    todo.sort((a, b) => weight(b) - weight(a));
    const x = todo.shift()!;
    const ids = group(x.id),
      mine = ties(x);
    const points = coords(now.devices);
    const solid = now.devices.filter((o) => placed.has(o.id) && (!o.mount || o.type === "gravityCable")).map(room);
    const own = worldBox(x),
      self = { ...own };
    for (const c of now.devices) if (ids.includes(c.id)) {
      const b = worldBox(c);
      self.l = Math.min(self.l, b.l); self.t = Math.min(self.t, b.t);
      self.r = Math.max(self.r, b.r); self.b = Math.max(self.b, b.b);
    }
    const links = mine.map((w) => {
      const inside = ids.includes(owner(w.from));
      const a = points.get(inside ? w.from : w.to)!,
        z = points.get(inside ? w.to : w.from)!;
      // Which way a conductor naturally leaves this contact.
      const gaps = [a[0] - self.l, self.r - a[0], a[1] - self.t, self.b - a[1]];
      const side = gaps.indexOf(Math.min(...gaps));
      return { a, z, side, k: w.kind === "circuit" ? 1 : 0.4 };
    });
    const frame = solid.reduce(
      (n, b) => ({ l: Math.min(n.l, b.l), t: Math.min(n.t, b.t), r: Math.max(n.r, b.r), b: Math.max(n.b, b.b) }),
      { l: Infinity, t: Infinity, r: -Infinity, b: -Infinity },
    );
    const score = (dx: number, dy: number) => {
      const b = { l: self.l + dx, r: self.r + dx, t: self.t + dy, b: self.b + dy };
      if (solid.some((s) => meets(b, s))) return Infinity;
      let n = 0.1 * (Math.abs(dx) + Math.abs(dy));
      for (const { a, z, side, k } of links) {
        const [u, v] = [z[0] - a[0] - dx, z[1] - a[1] - dy];
        const ahead = [-u, u, -v, v][side];
        n += k * (Math.abs(u) + Math.abs(v) + (ahead < 24 ? 260 : 0));
      }
      if (solid.length)
        n += 0.5 * (Math.max(0, frame.l - b.l) + Math.max(0, b.r - frame.r) + Math.max(0, frame.t - b.t) + Math.max(0, b.b - frame.b));
      return n;
    };
    const stay = score(0, 0);
    let best = { n: stay, dx: 0, dy: 0 };
    if (solid.length && (links.length || stay === Infinity)) {
      const reach = 620;
      for (let y = frame.t - (self.b - self.t) - reach; y < frame.b + reach; y += 24)
        for (let u = frame.l - (self.r - self.l) - reach; u < frame.r + reach; u += 24) {
          const dx = Math.round((u - self.l) / 8) * 8,
            dy = Math.round((y - self.t) / 8) * 8;
          const n = score(dx, dy);
          if (n < best.n) best = { n, dx, dy };
        }
      // Line the part up with a contact it nearly faces.
      for (const { a, z } of links) {
        const [u, v] = [z[0] - a[0] - best.dx, z[1] - a[1] - best.dy];
        for (const [x, y] of [[u, 0], [0, v]]) {
          if (!x === !y || Math.abs(x + y) > 14) continue;
          const n = score(best.dx + x, best.dy + y);
          if (n <= best.n + 20) best = { n, dx: best.dx + x, dy: best.dy + y };
        }
      }
      // A good enough place is worth more than a marginal gain.
      if (stay < best.n * 1.2 + 120) best = { n: stay, dx: 0, dy: 0 };
    }
    if (best.dx || best.dy) {
      const ends = now.devices.filter((o) => {
        if (o.type !== "loose") return false;
        const on = wires.filter((w) => [w.from, w.to].includes(o.id + ":test"));
        return on.length > 0 && on.every((w) => ids.includes(owner(w.from)) || ids.includes(owner(w.to)));
      });
      const old = now.devices.find((o) => o.id === x.id)!;
      now = place(now, { ...old, x: old.x + best.dx, y: old.y + best.dy }, false, true, wires);
      now = {
        ...now,
        devices: now.devices.map((o) => ends.some((e) => e.id === o.id) ? { ...o, x: o.x + best.dx, y: o.y + best.dy } : o),
      };
    }
    ids.forEach((id) => placed.add(id));
  }
  return now;
}

export function crossings(d: Diagram, wires: Wire[]) {
  const points = coords(d.devices);
  const paths = wires.map((w) => [points.get(w.from)!, ...(w.via || []), points.get(w.to)!]);
  return paths.reduce((n, p, i) => n + paths.slice(i + 1).reduce((m, q) => m + crossed(p, q), 0), 0);
}
export const wireLength = (d: Diagram, wires: Wire[]) => {
  const points = coords(d.devices);
  return Math.round(wires.reduce((n, w) => n + lengthOf([points.get(w.from)!, ...(w.via || []), points.get(w.to)!]), 0));
};

export type TidyOptions = { move: boolean; jumpers: boolean };
// Changes positions of free parts and stored bends. Never a contact, mount,
// board, evidence or a hole reference.
export function tidy(d: Diagram, wires: Wire[], { move, jumpers }: TidyOptions): Diagram {
  const moved = move ? arrange(d, wires) : d;
  const shown = new Set(wires.map((w) => w.id));
  const live = moved.wires.filter((w) => shown.has(w.id));
  const ids = new Set(live.filter((w) => routable(moved, w, jumpers)).map((w) => w.id));
  const set = (list: Wire[], paths: Map<string, Point[]>) =>
    list.map((w) => {
      const via = paths.get(w.id);
      if (!via) return w;
      const { via: _, ...rest } = w;
      return via.length ? { ...rest, via } : rest;
    });
  const at = new Map(d.devices.map((x) => [x.id, x]));
  const still = (key: string) => {
    const [a, b] = [at.get(owner(key))!, moved.devices.find((x) => x.id === owner(key))!];
    return a.x === b.x && a.y === b.y;
  };
  const fixed = new Set(live.filter((w) => still(w.from) && still(w.to)).map((w) => w.id));
  const next = { ...moved, wires: set(moved.wires, routeWires(moved, live, ids, fixed)) };
  if (!next.steps.length) return next;
  // Absolute positions recorded in steps follow the same shift as their part.
  const before = new Map(d.devices.map((x) => [x.id, x]));
  const shift = new Map(next.devices.map((x) => [x.id, [x.x - before.get(x.id)!.x, x.y - before.get(x.id)!.y]]));
  next.steps = next.steps.map((s) => {
    if (!s.layout) return s;
    const layout = { ...s.layout };
    if (layout.devices)
      layout.devices = layout.devices.map((x) => {
        const [dx, dy] = shift.get(x.id)!;
        return {
          ...x,
          ...(typeof x.x === "number" && { x: x.x + dx }),
          ...(typeof x.y === "number" && { y: x.y + dy }),
        };
      });
    const local = new Set([...(layout.added || []), ...(layout.wires || []).filter((w) => w.via)].map((w) => w.id));
    if (local.size) {
      const view = forStep(next, { ...s, layout });
      const paths = routeWires(view, view.wires, new Set([...local].filter((id) => routable(view, view.wires.find((w) => w.id === id)!, jumpers))));
      if (layout.added) layout.added = set(layout.added, paths);
      if (layout.wires) layout.wires = layout.wires.map((w) => (w.via && paths.has(w.id) ? { ...w, via: paths.get(w.id)! } : w));
    }
    return { ...s, layout };
  });
  return next;
}
