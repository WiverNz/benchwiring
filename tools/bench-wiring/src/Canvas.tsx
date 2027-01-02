import { forms } from "./components/hardware/shared/forms.ts";
import { blocked as shortcutBlocked, mod, useViewport } from "./Shortcuts";
import { conductor, conductorWired, crimpEnd, fixedEnd, ownConductor } from "./cable.ts";
import { housingEnds } from "./housing.ts";
import { drawn, wireRole, type Chain } from "./chain.ts";
import type { Mark } from "./compare.ts";
import type { Spot } from "./guide.ts";
import { useFlag } from "./prefs.ts";
import {
  leadDrop,
  dropTarget,
  movedRoute,
  type Drop,
  type Side,
} from "./wireMove";
import { catalog, isHoled } from "./catalog.ts";
import { isDevBoard, partOf } from "./components/hardware/registry.ts";
import { settingText, valueText } from "./values.ts";
import { locale, local, ui, technical, num, evidenceText } from "./i18n.ts";
import { Instrument, panelState } from "./Instruments";
import type { Step } from "./model.ts";
import { memo, useMemo, useLayoutEffect, useRef, useState } from "react";
import { Focus, Tag, Minus, Plus, Scan, RotateCcw } from "lucide-react";
import {
  model,
  endpoint,
  analyze,
  looseEnd,
  plugEnds,
  type Diagram,
  type Device,
  type Wire,
} from "./model.ts";
import {
  conceptual,
  isBase,
  isPlug,
  footprint,
  extent,
  worldBox,
  nameSpot,
  nameBox,
  bodyBox,
  cableEnd,
  espObstructions,
  clearanceReason,
  usbPlugs,
  coords,
  turn,
  leadPath,
  leadTips,
  meterLeadRoute,
  setTips,
  physicalPins,
  place,
  position,
  scale,
  drawingScale,
  center,
} from "./layout.ts";
import { Face, Hole, isPost, Post } from "./Faces";
import { boardAndChip } from "./Library";
type Props = {
  moveEndpoint: (wire: Wire, side: Side, drop: Drop) => void;
  // Takes an unused conductor of a fixed cable to a contact or to free space.
  pullConductor?: (key: string, drop: Drop) => void;
  reconnect: boolean;
  canDetach: boolean;
  tool: string;
  color: string;
  fitId: number;
  snapshot?: boolean;
  add: (type: string, point: number[]) => void;
  floating?: (point: number[]) => void;
  d: Diagram;
  wires: Wire[];
  analysis: ReturnType<typeof analyze>;
  chain?: Chain;
  // Differences to another diagram, numbered like the list beside the canvas.
  changes?: (Mark & { on: boolean })[];
  focus: string;
  selected: string;
  wire?: Wire;
  guide: boolean;
  step?: Step;
  // Parts, wires and contacts of the current action. Everything else steps back.
  lit?: Spot;
  actionIndex: number;
  selectedControl?: string;
  onControl: (id: string, key: string) => void;
  pick: (t: string, k: string) => void;
  edit: (p: Partial<Diagram>) => void;
  // Right click: the part or wire under the pointer, or "" for empty space.
  menu?: (t: "device" | "wire" | "", id: string, x: number, y: number) => void;
};
type Drag = {
  id: string;
  t: string;
  start: number[];
  pan: number[];
  index: number;
  lead?: number;
  independent: boolean;
  moved?: boolean;
};
const depth = (x: Device) =>
  isBase(x.type) ? 0 : isPlug(x) ? 2 : 1;
// Square routes get small rounded corners, so a lane change is easy to follow.
function rounded(pts: number[][], radius = 9) {
  let path = "M" + pts[0];
  for (let i = 1; i < pts.length - 1; i++) {
    const [a, b, c] = [pts[i - 1], pts[i], pts[i + 1]];
    const toward = (p: number[]) => {
      const n = Math.hypot(p[0] - b[0], p[1] - b[1]);
      const k = n ? Math.min(radius, n / 2) / n : 0;
      return [b[0] + (p[0] - b[0]) * k, b[1] + (p[1] - b[1]) * k];
    };
    path += ` L${toward(a)} Q${b} ${toward(c)}`;
  }
  return path + " L" + pts.at(-1);
}
const square = (pts: number[][]) =>
  pts.every((p, i) => !i || Math.abs(p[0] - pts[i - 1][0]) < 1 || Math.abs(p[1] - pts[i - 1][1]) < 1);
// Terminals of one module on different sides of its isolation.
const sides: Record<string, string> = {
  logic: "Low-voltage logic side",
  isolated: "Isolated RS485 side",
  external: "External supply input, isolated side",
};
// Flexible conductors bend smoothly through the stored points. Nets, handles
// and JSON keep the same points as any other wire.
function smooth(pts: number[][]) {
  let path = "M" + pts[0];
  for (let i = 1; i < pts.length; i++) {
    const [a, b, c, e] = [pts[i - 2] || pts[i - 1], pts[i - 1], pts[i], pts[i + 1] || pts[i]];
    const ctrl = [0, 1].map((k) => b[k] + (c[k] - a[k]) / 6);
    const back = [0, 1].map((k) => c[k] - (e[k] - b[k]) / 6);
    path += ` C${ctrl} ${back} ${c}`;
  }
  return path;
}
function contactDisplay(
  devices: Device[], wires: Wire[], { net, pins, mounts }: Props["analysis"],
  chain: Chain | undefined, guide: boolean, focus: string, hoverPin: string,
  attached: string, snap?: Drop,
) {
  const hit = (k: string) =>
    (snap?.key && !snap.problem && net(k) === net(snap.key)) ||
    (!snap && attached && net(k) === net(attached)) ||
    (focus && net(k) === net(focus)) ||
    (!guide && hoverPin && pins.has(hoverPin) && net(k) === net(hoverPin));
  const colors = new Map<string, string>();
  const active = new Set<string>();
  const socketed = new Set(mounts.values());
  const sizes = new Map(devices.map(x => [x.id, drawingScale(x)]));
  const pinScale = (key: string) => sizes.get(key.split(":")[0]) ?? 1;
  for (const w of wires) {
    for (const k of [w.from, w.to]) {
      colors.set(k, w.color);
      if (guide && w.kind === "lead") active.add(net(k));
    }
  }
  // The insulation runs through this contact, so it needs no dot.
  const covers = (k: string) =>
    crimpEnd(devices, k) || conductorWired({ devices, wires }, k);
  function describe(k: string) {
    const p = pins.get(k);
    return p
      ? k +
          " · " +
          p.label +
          " · " +
          technical(p.signal) +
          (p.domain && sides[p.domain] ? " · " + ui(sides[p.domain]) : "") +
          (p.form ? " · " + ui(forms[p.form].name) : "") +
          (mounts.has(k) ? " → " + mounts.get(k) : "")
      : k;
  }
  return { net, hit, colors, active, socketed, covers, describe, chain, pinScale };
}

const ContactLayer = memo(function ContactLayer({ x, contacts, display }: {
  x: Device;
  contacts: ReturnType<typeof physicalPins>;
  display: ReturnType<typeof contactDisplay>;
}) {
  const { net, hit, colors, active, socketed, covers, describe, chain } = display;
  const m = model(x), bb = isHoled(x.type), post = x.type === "post";
  return contacts.map((p) => {
    const k = endpoint(x, p),
      small =
        bb ||
        post ||
        !!partOf(x.type)?.smallPins,
      // The drawn insulation already shows a crimped conductor.
      c = colors.has(k) && !covers(k) ? colors.get(k) : undefined,
      light = hit(k) || !!chain?.pins.has(k) || (active.size > 0 && active.has(net(k)));
    if (m.panel)
      return (
        <circle
          key={k}
          data-t="pin"
          data-id={k}
          cx={p.x}
          cy={p.y}
          r={["COMP", "GND"].includes(p.id) ? 5 : 9}
          fill="transparent"
          stroke={
            hit(k)
              ? "#00f9b5"
              : x.type === "probe" && p.id !== "BNC" && !c
                ? "#ffbf57"
                : "none"
          }
          strokeDasharray={hit(k) ? undefined : "3 3"}
          strokeWidth={2}
        >
          <title>
            {describe(k) + " " + (x.type === "probe" && p.id !== "BNC" && !c ? ui("Loose end") : "")}
          </title>
        </circle>
      );
    return (
      <g
        key={k}
        data-t="pin"
        data-id={k}
        transform={`translate(${p.x} ${p.y})`}
      >
        <title>{describe(k)}</title>
        {(light || (c && !partOf(x.type)?.solder)) && (
          <circle
            r={small || p.contact ? 7 : 10}
            fill={hit(k) ? "#00f9b5" : c || "#ffb842"}
            stroke={light ? "#0c6171" : "white"}
            strokeWidth="1.5"
          />
        )}
        {bb && partOf(x.type)?.solder ? (
          // The drawn pad and joint stay visible.
          c && <circle r="3.4" fill={c} stroke="white" strokeWidth="1.2" />
        ) : bb && !p.contact ? (
          <Hole color={c} />
        ) : isPost(x.type, p) && !c && !light ? (
          <Post />
        ) : p.contact ? (
          // Keep the drawn screw, pad or conductor visible.
          <circle
            data-contact={p.contact}
            r={c ? 5 : 7.5}
            fill={c || "#16283655"}
            visibility={
              !c && (covers(k) || (isPlug(x) && x.mount) || socketed.has(k))
                ? "hidden"
                : undefined
            }
            stroke={
              c
                ? "white"
                : p.domain === "isolated" || p.domain === "external"
                  ? "#63d8ff"
                  : "#ffd57b"
            }
            strokeWidth="1.8"
          />
        ) : (
          <circle
            r={small ? 3.7 : 6}
            fill={c || "#162836"}
            stroke={c ? "white" : "#ffd57b"}
            strokeWidth="1.8"
          />
        )}
        <circle r={small ? 7.8 : 11} fill="transparent" />
      </g>
    );
  });
});

export default function Canvas({
  moveEndpoint,
  pullConductor,
  reconnect,
  canDetach,
  tool,
  color,
  fitId,
  snapshot,
  add,
  floating,
  d,
  wires,
  analysis,
  chain,
  changes,
  focus,
  selected,
  wire,
  guide,
  step,
  lit,
  actionIndex,
  selectedControl,
  onControl,
  pick,
  edit,
  menu,
}: Props) {
  const { pins, mounts } = analysis;
  const action = guide ? step?.actions?.[actionIndex] : undefined;
  const svg = useRef<SVGSVGElement>(null);
  const drag = useRef<Drag | null>(null);
  const [preview, draw] = useState<Diagram>();
  const [view, set] = useState({ x: 0, y: 0, z: 1 });
  const [hover, hint] = useState("");
  const [hoverPin, trace] = useState("");
  const outline = useRef<SVGRectElement>(null);
  const ghost = useRef<SVGLineElement>(null);
  const drawing = tool === "wire";
  const moving = tool === "endpoint";
  const placing = !drawing && !moving && tool !== "select";
  const [snap, setSnap] = useState<Drop>();
  const [inserted, mark] = useState("");
  function finish() {
    drag.current = null;
    draw(undefined);
    setSnap(undefined);
  }
  useLayoutEffect(() => {
    mark("");
  }, [wire?.id]);

  useLayoutEffect(() => {
    if (fitId) fit();
  }, [fitId]);
  useLayoutEffect(() => {
    function cancel(e: KeyboardEvent) {
      if (!shortcutBlocked(e) && e.key === "Escape") {
        finish();
        trace("");
        hint("");
      }
    }
    window.addEventListener("keydown", cancel);
    return () => window.removeEventListener("keydown", cancel);
  }, []);
  const scene = preview || d;
  const points = useMemo(() => coords(scene.devices), [scene.devices]);
  const [labelled, setLabelled] = useFlag("bw-wire-labels", true);
  const [focused, setFocused] = useFlag("bw-focus", false);
  // 1 keeps a part or wire, lower values push it behind the selected chain.
  const fade = (kept: boolean, quiet: number) =>
    !chain || kept ? 1 : focused ? 0.14 : quiet;

  const latest = useRef(d);
  latest.current = d;
  const former = useRef(changes);
  former.current = changes;
  const manual = useRef(false);
  function fit(reset = false, boardOnly = false) {
    manual.current = reset || boardOnly;
    const el = svg.current!,
      data = latest.current;
    const vertices = data.devices
      .filter((x) => !boardOnly || isHoled(x.type))
      .flatMap((x) => {
        const { l, t, r, b } = worldBox(x);
        return [
          [l, t],
          [r, b],
          ...(x.clipPosition
            ? [position(x, { x: x.clipPosition[0], y: x.clipPosition[1] })]
            : []),
        ];
      })
      .concat(
        boardOnly
          ? []
          : data.devices.flatMap((x) => [
              ...(x.leadVia?.flat() || []),
              ...(x.leadHoles || []).flatMap((t) =>
                typeof t === "string" ? [] : [t],
              ),
            ]),
      )
      .concat(boardOnly ? [] : data.wires.flatMap((w) => w.via || []))
      .concat(
        boardOnly
          ? []
          : (former.current || []).flatMap((m) => {
              const b = m.ghost && worldBox(m.ghost);
              return [...(m.route || []), ...(b ? [[b.l, b.t], [b.r, b.b]] : [])];
            }),
      );
    // Explicit names can extend past a mounted part and the edge of its board.
    if (!boardOnly) {
      for (const text of el.querySelectorAll<SVGTextElement>("[data-instance-name]")) {
        const { x, y, width, height } = text.getBBox();
        vertices.push([x, y], [x + width, y + height]);
      }
    }
    if (!vertices.length) vertices.push([0, 0], [900, 600]);
    const xs = vertices.map((p) => p[0]),
      ys = vertices.map((p) => p[1]);
    const l = Math.min(...xs) - 42,
      t = Math.min(...ys) - 56,
      w = Math.max(...xs) + 42 - l,
      h = Math.max(...ys) + 32 - t;
    const z = reset
      ? 1
      : Math.min(
          boardOnly ? 4 : 1.7,
          el.clientWidth / w,
          Math.max(1, el.clientHeight - 44) / h,
        );
    set({
      z,
      x: (el.clientWidth - w * z) / 2 - l * z,
      y: (el.clientHeight - 44 - h * z) / 2 - t * z,
    });
  }
  function zoom(
    f: number,
    x = svg.current!.clientWidth / 2,
    y = svg.current!.clientHeight / 2,
  ) {
    if (drag.current) return;
    manual.current = true;
    set((v) => {
      const z = Math.max(Math.min(0.05, v.z), Math.min(4, v.z * f));
      return { x: x + ((v.x - x) * z) / v.z, y: y + ((v.y - y) * z) / v.z, z };
    });
  }
  const viewport = useViewport(svg, (dx, dy) => {
    manual.current = true;
    set(v => ({ ...v, x: v.x + dx, y: v.y + dy }));
  }, zoom, () => fit(), () => !!drag.current);
  useLayoutEffect(() => {
    // Export measures text at unit scale. Fitting the hidden SVG changes font metrics.
    if (snapshot) return;
    const el = svg.current!,
      observer = new ResizeObserver(() => {
        if (!manual.current) fit();
      });
    observer.observe(el);
    return () => {
      observer.disconnect();
    };
  }, [snapshot]);
  function world(x: number, y: number) {
    const r = svg.current!.getBoundingClientRect();
    return [(x - r.left - view.x) / view.z, (y - r.top - view.y) / view.z];
  }
  function target(el: Element | null) {
    const a = el?.closest<SVGElement>("[data-t]");
    return {
      id: a?.dataset.id || "",
      t: a?.dataset.t || "",
      index: Number(a?.dataset.index),
      lead: a?.dataset.lead === undefined ? undefined : Number(a.dataset.lead),
    };
  }
  const attached =
    wire && [wire.from, wire.to].includes(inserted) ? inserted : "";
  // Moving a part changes its transform and clearance, but leaves the other
  // parts' local pins, wire ends and analyzed nets intact until release.
  const display = useMemo(
    () => contactDisplay(d.devices, wires, analysis, chain, guide, focus, hoverPin, attached, snap),
    [d.devices, wires, analysis, chain, guide, focus, hoverPin, attached, snap, locale],
  );
  const { hit, colors, covers, describe, pinScale } = display;
  const shown = wires.map((w) => scene.wires.find((a) => a.id === w.id)!);
  const blocked = useMemo(() => espObstructions(scene.devices, wires), [scene.devices, wires]);
  const obstruction = (key: string) => ui(clearanceReason[blocked.get(key)!]);
  // Stand-in for the conductor while it is being dragged.
  const pulled = (key: string): Wire => ({
    id: "", from: key, to: "", kind: "circuit", color: conductor(d.devices, key)!,
  });
  function destination(w: Wire, side: Side, x: number, y: number) {
    const point = world(x, y);
    const rect = svg.current!.getBoundingClientRect();
    if (x < rect.left || y < rect.top || x > rect.right || y > rect.bottom)
      return { point, problem: "Drop on a contact" };
    return dropTarget(
      point,
      points,
      d,
      wires,
      w,
      side,
      { mounts, pins },
      canDetach,
    );
  }
  const resistor =
    !guide && tool === "select"
      ? scene.devices.find((x) => x.id === selected && x.type === "resistor")
      : undefined;
  function replacePart(part: Device) {
    return {
      ...d,
      devices: d.devices.map((x) => (x.id === part.id ? part : x)),
    };
  }
  function bend(
    part: Device,
    i: number,
    j: number,
    point?: number[],
    insert = false,
  ) {
    const leadVia: NonNullable<Device["leadVia"]> = [
      [...(part.leadVia?.[0] || [])],
      [...(part.leadVia?.[1] || [])],
    ];
    leadVia[i].splice(j, insert ? 0 : 1, ...(point ? [point] : []));
    return replacePart({ ...part, leadVia });
  }
  function dragLead(a: Drag, i: number, clientX: number, clientY: number) {
    const part = d.devices.find((x) => x.id === a.id)!;
    const point = world(clientX, clientY);
    if (a.t !== "leadTip")
      return bend(part, i, a.index, point, a.t === "leadInsert");
    const pin = part.id + ":" + (i + 1);
    const dest = leadDrop(point, points, d, wires, pin, { mounts, pins });
    const rect = svg.current!.getBoundingClientRect();
    if (
      clientX < rect.left ||
      clientX > rect.right ||
      clientY < rect.top ||
      clientY > rect.bottom
    )
      dest.problem = "Drop on a contact";
    setSnap(dest);
    if (dest.problem || (dest.key && mounts.get(pin) === dest.key)) return;
    const tips = leadTips(part, d.devices);
    tips[i] = dest.key?.split(":")[1] ?? dest.point;
    return replacePart(
      setTips(part, tips, dest.key?.split(":")[0] ?? part.mount),
    );
  }
  // Keep the grab areas disjoint even for neighboring holes at reduced zoom.
  const tipRadius = resistor
    ? Math.min(
        11,
        Math.max(
          3,
          (view.z *
            Math.hypot(
              ...points
                .get(resistor.id + ":1")!
                .map((n, i) => n - points.get(resistor.id + ":2")![i]),
            )) /
            2,
        ),
      )
    : 11;
  const selectedWire = wire && shown.find((w) => w.id === wire.id);
  function pathPoints(w: Wire) {
    const side = drag.current?.t;
    if (
      snap &&
      drag.current?.id === w.id &&
      (side === "from" || side === "to")
    ) {
      return [
        side === "from" ? snap.point : points.get(w.from)!,
        ...(movedRoute(w, side, snap.point, points) || []),
        side === "to" ? snap.point : points.get(w.to)!,
      ];
    }
    return [points.get(w.from)!, ...(w.via || []), points.get(w.to)!];
  }
  // Rendered route. Edit handles keep using pathPoints and the stored bends.
  // Both ends take a ribbon or a whole board.
  const flat = (w: Wire) => [w.from, w.to].every((k) => {
    const [id, pin] = k.split(/:(.*)/s);
    const x = scene.devices.find((x) => x.id === id);
    return !!x && !!model(x).pins.find((p) => p.id === pin)?.ribbon;
  });
  function drawnPoints(w: Wire) {
    return meterLeadRoute(scene.devices, w, pathPoints(w));
  }
  function wiredAt(x: Device) {
    return [...new Set(shown.flatMap((w) => [w.from, w.to]))]
      .filter((k) => k.startsWith(x.id + ":"))
      .concat(
        // A seated plug leaves the module where its socket is.
        scene.devices.filter((c) => c.mount === x.id && isPlug(c)).map((c) => c.id + ":" + footprint(c)[0].id),
      )
      .map((k) => points.get(k)!);
  }
  // One short function label per wire, on its longest free stretch.
  const tags = labelled && shown.length ? wireTags() : [];
  // Numbers of neighbouring changes must stay readable, so each takes free space.
  const badges = changes ? badgeSpots(changes) : [];
  function badgeSpots(list: Mark[]) {
    const used: number[][] = [];
    const free = ([x, y]: number[]) => used.every(([u, v]) => Math.abs(u - x) >= 60 || Math.abs(v - y) >= 32);
    const along = (pts: number[][]) =>
      pts
        .slice(1)
        .map((b, i) => [pts[i], b])
        .sort(([a, b], [c, d]) => Math.hypot(d[0] - c[0], d[1] - c[1]) - Math.hypot(b[0] - a[0], b[1] - a[1]))
        .flatMap(([a, b]) => [0.33, 0.67, 0.2, 0.8, 0.5, 0.08, 0.92].map((t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]));
    return list.map((m) => {
      const w = shown.find((w) => w.id === m.wire);
      const part = scene.devices.find((x) => x.id === m.device) || m.ghost;
      const route = w ? drawnPoints(w) : m.route;
      const box = part && bodyBox(part);
      const spots = route
        ? along(route)
        : box
          ? [[box.l + 14, box.t - 4], [box.r - 14, box.t - 4], [box.l + 14, box.b + 4], [box.r - 14, box.b + 4]]
          : [[0, 0]];
      const [x, y] = spots[0];
      for (let ring = 1; ring < 12; ring++)
        for (const [dx, dy] of [[0, -1], [-1, 0], [1, 0], [0, 1], [-1, -1], [1, -1], [-1, 1], [1, 1]])
          spots.push([x + dx * ring * 62, y + dy * ring * 34]);
      const spot = spots.find(free) || spots[0];
      used.push(spot);
      return spot;
    });
  }
  function wireTags() {
    const graph = drawn(scene, shown);
    type Box = { l: number; t: number; r: number; b: number };
    const taken: Box[] = scene.devices.filter((x) => !isHoled(x.type)).map(bodyBox);
    for (const x of scene.devices)
      if (!x.mount && !["loose", "post", "probe"].includes(x.type)) {
        const text = local(x.label);
        taken.push(nameBox(nameSpot(x, wiredAt(x)), x.name?.trim() || (text && text.length <= 32 ? text : ui(model(x).name))));
      }
    const longest = (w: Wire) => {
      const pts = drawnPoints(w);
      return pts
        .slice(1)
        .map((p, i) => ({ a: pts[i], b: p, n: Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]) }))
        .sort((p, q) => q.n - p.n);
    };
    const around = (x: number, y: number, w: number, h: number): Box => ({
      l: x - w / 2, r: x + w / 2, t: y - h / 2, b: y + h / 2,
    });
    const list = shown.map((w) => ({ w, segments: longest(w) }));
    // The evidence mark owns the middle of each wire.
    for (const { w, segments } of list)
      if (w.evidence || w.placementConfirmed || scene.kind === "current-state" || looseEnd(scene, w)) {
        const { a, b } = segments[0];
        taken.push(around((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 24, 24));
      }
    const result: { w: Wire; text: string; x: number; y: number; width: number; turned: boolean }[] = [];
    for (const { w, segments } of list) {
      const text = wireRole(graph, w).map((v) => ui(v)).join(" · ");
      if (!text) continue;
      const width = text.length * 6.6 + 20;
      search: for (const { a, b, n } of segments.slice(0, 3)) {
        const turned = Math.abs(b[1] - a[1]) > Math.abs(b[0] - a[0]);
        if (n < width + 12) continue;
        for (const at of [0.5, 0.3, 0.7, 0.2, 0.8, 0.4, 0.6]) {
          if (Math.min(at, 1 - at) * n < width / 2 + 4) continue;
          const x = a[0] + (b[0] - a[0]) * at,
            y = a[1] + (b[1] - a[1]) * at;
          const box = turned ? around(x, y, 17, width) : around(x, y, width, 17);
          if (taken.some((o) => box.l < o.r && box.r > o.l && box.t < o.b && box.b > o.t)) continue;
          taken.push(box);
          result.push({ w, text, x, y, width, turned });
          break search;
        }
      }
    }
    return result;
  }
  function route(w: Wire, via: number[][]) {
    return {
      ...d,
      wires: d.wires.map((a) => (a.id === w.id ? { ...a, via } : a)),
    };
  }
  return (
    <div
      className={
        snap
          ? "canvas draggingEnd"
          : tool === "select"
            ? "canvas"
            : "canvas placing"
      }
    >
      <svg
        {...viewport}
        ref={svg}
        width="100%"
        height="100%"
        fill="#eef5ff"
        onContextMenu={(e) => {
          // Shift keeps the browser menu, for example to inspect the page.
          if (!menu || e.shiftKey) return;
          e.preventDefault();
          if (drag.current) return;
          const el = e.target as Element;
          const a = target(el);
          if (wire && ["from", "to", "bend", "insert"].includes(a.t))
            return menu("wire", wire.id, e.clientX, e.clientY);
          if (a.t === "wire") return menu("wire", a.id, e.clientX, e.clientY);
          // A contact belongs to its part, and lead handles sit in its group.
          const part = (el.closest<SVGElement>("[data-id]")?.dataset.id ?? "").split(":")[0];
          if (d.devices.some((x) => x.id === part))
            return menu("device", part, e.clientX, e.clientY);
          menu("", "", e.clientX, e.clientY);
        }}
        onDragOver={(e) => {
          if (
            !guide &&
            e.dataTransfer.types.includes("application/x-bench-part")
          )
            e.preventDefault();
        }}
        onDrop={(e) => {
          e.preventDefault();
          if (!guide)
            add(
              e.dataTransfer.getData("application/x-bench-part"),
              world(e.clientX, e.clientY),
            );
        }}
        onPointerDown={(e) => {
          if (e.button !== 0 || drag.current) return;
          mark("");
          if (target(e.target as Element).t === "blocked") return;
          if (placing) {
            add(tool, world(e.clientX, e.clientY));
            return;
          }
          if (drawing) {
            const h = document
              .elementsFromPoint(e.clientX, e.clientY)
              .map(target)
              .find((a) => a.t === "pin");
            if (h) {
              if (mounts.has(h.id))
                hint(h.id + " · " + ui("Use an exposed breadboard hole"));
              else pick("pin", h.id);
            } else if (!target(e.target as Element).t)
              floating?.(world(e.clientX, e.clientY));
            return;
          }
          let a = target(e.target as Element);
          if (
            !guide &&
            tool === "select" &&
            (e.target as Element).closest("[data-usb-power]")
          ) {
            const usb = d.devices.find(
              (x) => partOf(x.type)?.usbPower && x.id === a.id,
            );
            if (usb) {
              pick("device", usb.id);
              edit(
                replacePart({
                  ...usb,
                  usbPower: usb.usbPower === "on" ? "off" : "on",
                }),
              );
              return;
            }
          }
          if (!guide && a.t === "tail") pick("device", a.id);
          if (!guide && a.t === "clip") {
            pick("device", a.id);
            onControl(a.id, "clip");
          }
          if (!guide) {
            const handle = a.t === "from" || a.t === "to";
            const loose =
              a.t === "device" &&
              d.devices.some((x) => x.type === "loose" && x.id === a.id);
            const endKey = loose ? a.id + ":test" : a.id;
            const match = handle
              ? wire
              : (a.t === "pin" && !reconnect) || loose
                ? wires.find((w) => w.from === endKey || w.to === endKey)
                : undefined;
            if (match && a.t === "pin" && fixedEnd(d.devices, match, endKey) && !crimpEnd(d.devices, endKey)) {
              // Here the conductor only leaves its jacket.
              pick("wire", match.id);
              return;
            }
            if (
              !match && a.t === "pin" && !reconnect && !moving && tool === "select" &&
              pullConductor && conductor(d.devices, a.id)
            ) {
              drag.current = {
                ...a, t: "pull", start: [e.clientX, e.clientY], pan: [view.x, view.y], independent: false,
              };
              trace("");
              e.currentTarget.setPointerCapture(e.pointerId);
              return;
            }
            if (match) {
              const side = handle ? a.t : match.from === endKey ? "from" : "to";
              drag.current = {
                ...a,
                t: side,
                id: match.id,
                start: [e.clientX, e.clientY],
                pan: [view.x, view.y],
                independent: false,
              };
              if (loose && !moving) pick("device", a.id);
              else pick("endpoint", match.id);
              hint("");
              trace("");
              e.currentTarget.setPointerCapture(e.pointerId);
              return;
            }
            if (moving && a.t === "device") return;
          }
          const btn = (e.target as SVGElement).dataset.control;
          if (a.t === "device") onControl(a.id, btn || "");
          if (a.t === "pin" && (guide || !focus || mounts.has(a.id))) {
            const [id, key] = a.id.split(":");
            onControl(id, key);
          }

          if (!guide && a.t === "pin" && mounts.has(a.id)) {
            a = { ...a, id: a.id.split(":")[0], t: "device" };
          }
          if (a.t === "pin" || a.t === "wire") {
            pick(a.t, a.id);
            return;
          }
          if (a.t === "device") {
            pick(a.t, a.id);
            if (guide) a.t = "";
          }
          drag.current = {
            ...a,
            start: [e.clientX, e.clientY],
            pan: [view.x, view.y],
            independent: e.altKey,
          };
          // Keep the click target on the bend for native double-click removal.
          const capture =
            a.t === "leadBend" ? (e.target as SVGElement) : e.currentTarget;
          capture.setPointerCapture(e.pointerId);
        }}
        onPointerMove={(e) => {
          const a = drag.current;
          if (!a) {
            const h = target(e.target as Element);
            if (h.t === "device") {
              const [u, v] = world(e.clientX, e.clientY);
              for (const [key, reason] of blocked) {
                if (reason !== "pcb") continue;
                const [x, y] = points.get(key)!;
                if (Math.hypot(u - x, v - y) < 7) {
                  hint(key + " · " + obstruction(key));
                  trace("");
                  return;
                }
              }
            }
            trace(h.t === "pin" ? h.id : "");
            hint(
              h.t === "blocked"
                ? h.id + " · " + obstruction(h.id)
                : h.t === "pin"
                  ? describe(h.id)
                  : "",
            );
            if (outline.current) {
              const [x, y] = world(e.clientX, e.clientY);
              outline.current.setAttribute(
                "transform",
                "translate(" + x + " " + y + ")",
              );
              outline.current.style.visibility = "visible";
            }
            if (ghost.current) {
              const [x, y] = world(e.clientX, e.clientY);
              ghost.current.setAttribute("x2", String(x));
              ghost.current.setAttribute("y2", String(y));
              ghost.current.style.visibility = "visible";
            }
            return;
          }
          const dx = e.clientX - a.start[0],
            dy = e.clientY - a.start[1];
          if (Math.hypot(dx, dy) < 3) {
            setSnap(undefined);
            draw(undefined);
            return;
          }
          a.moved = true;
          const p = world(e.clientX, e.clientY);
          if (a.lead !== undefined) {
            draw(dragLead(a, a.lead, e.clientX, e.clientY));
          } else if (a.t === "pull") {
            setSnap(destination(pulled(a.id), "to", e.clientX, e.clientY));
          } else if (a.t === "tail") {
            const part = d.devices.find((x) => x.id === a.id)!;
            const [u, v] = cableEnd(part)!;
            const z = view.z * scale(part);
            const [x, y] = turn(dx / z, dy / z, -(part.rotation || 0));
            draw(replacePart({ ...part, cableEnd: [Math.round(u + x), Math.round(v + y)] }));
          } else if (a.t === "from" || a.t === "to") {
            const w = wires.find((w) => w.id === a.id);
            if (w) {
              if (wire?.id !== w.id) pick("endpoint", w.id);
              setSnap(destination(w, a.t, e.clientX, e.clientY));
            }
          } else if (a.t === "clip") {
            const probe = d.devices.find((x) => x.id === a.id)!;
            const [u, v] = probe.clipPosition || [152, 58];
            const z = view.z * scale(probe);
            const [x, y] = turn(dx / z, dy / z, -(probe.rotation || 0));
            const offset = [u + x - 152, v + y - 58];
            const factor = Math.min(1, 100 / Math.hypot(...offset));
            draw(
              replacePart({
                ...probe,
                clipPosition: [
                  Math.round(152 + offset[0] * factor),
                  Math.round(58 + offset[1] * factor),
                ],
              }),
            );
          } else if (a.t === "device") {
            const x = d.devices.find((x) => x.id === a.id)!;
            draw(
              place(
                d,
                {
                  ...x,
                  x: Math.round(x.x + dx / view.z),
                  y: Math.round(x.y + dy / view.z),
                },
                a.independent,
                false,
                wires,
              ),
            );
          } else if (a.t && wire) {
            const via = [...(wire.via || [])];
            if (a.t === "bend") via[a.index] = p;
            else if (a.t === "insert") via.splice(a.index, 0, p);

            draw(route(wire, via));
          } else {
            manual.current = true;
            set({ ...view, x: a.pan[0] + dx, y: a.pan[1] + dy });
          }
        }}
        onPointerUp={(e) => {
          const a = drag.current;
          if (a?.lead !== undefined) {
            if (
              Math.hypot(e.clientX - a.start[0], e.clientY - a.start[1]) >= 3
            ) {
              const next = dragLead(a, a.lead, e.clientX, e.clientY);
              if (next) edit(next);
            }
          } else if (a?.t === "pull") {
            if (Math.hypot(e.clientX - a.start[0], e.clientY - a.start[1]) < 3) pick("pin", a.id);
            else {
              const dest = destination(pulled(a.id), "to", e.clientX, e.clientY);
              if (dest.problem) hint([dest.key, ui(dest.problem)].filter(Boolean).join(" · "));
              else pullConductor?.(a.id, dest);
            }
          } else if (a && (a.t === "from" || a.t === "to")) {
            const w = wires.find((w) => w.id === a.id);
            if (
              w &&
              Math.hypot(e.clientX - a.start[0], e.clientY - a.start[1]) >= 3
            ) {
              const dest = destination(w, a.t, e.clientX, e.clientY);
              if (dest.problem)
                hint([dest.key, ui(dest.problem)].filter(Boolean).join(" · "));
              else {
                moveEndpoint(w, a.t, dest);
                mark(dest.key || "");
              }
            }
          } else if (a && !a.t && !a.id) {
            // Only a click on empty space clears the selection. Panning keeps it.
            if (!a.moved) pick("", "");
          } else if (preview) edit(preview);
          finish();
        }}
        onLostPointerCapture={finish}
        onPointerCancel={finish}
        onPointerLeave={() => {
          trace("");
          hint("");
          if (ghost.current) ghost.current.style.visibility = "hidden";
          if (outline.current) outline.current.style.visibility = "hidden";
        }}
      >
        <defs>
          <linearGradient id="metal">
            <stop stopColor="#989fa6" />
            <stop offset=".45" stopColor="#f5f6f7" />
            <stop offset="1" stopColor="#a1abb4" />
          </linearGradient>
          <pattern
            id="grid"
            width="20"
            height="16"
            patternUnits="userSpaceOnUse"
          >
            <path d="M20 0H0V16" stroke="#304050" fill="none" />
          </pattern>
        </defs>
        <g transform={`translate(${view.x} ${view.y}) scale(${view.z})`}>
          {[...scene.devices]
            // Boards at the back, plugs in front of their sockets.
            .sort((a, b) => depth(a) - depth(b))
            .map((x) => {
              const m = model(x),
                e = extent(x),
                over = worldBox(x),
                contacts = physicalPins(x, scene.devices),
                post = x.type === "post",
                sel = x.id === selected;
              const [cx, cy] = center(x);
              const board = scene.devices.find((a) => a.id === x.mount);
              // Only a single horizontal trench has a name lane at the host's center.
              const centerLane = board && !partOf(board.type)?.board?.stripRotation &&
                !((board.rotation || 0) % 180);
              const controller = board && isDevBoard(x.type);
              const beside = centerLane && controller && over.r - over.l > over.b - over.t;
              const seated = beside || (centerLane && x.type === "resistor");
              const left =
                post &&
                x.rotation !== 180 &&
                !scene.devices.some(
                  (a) => a.type === "post" && a.x === x.x - 16 && a.y === x.y,
                );
              const custom = x.name?.trim();
              const label = local(x.label);
              const manual = partOf(x.type)?.usbPower && x.usbPower && x.usbPower !== "unknown";
              const name =
                (manual ? [custom, ui("USB power · manual")].filter(Boolean).join(" · ") : custom) ||
                (label.length <= 32 ? label : "") ||
                (x.type === "resistor"
                  ? x.id + " · " + valueText(x)
                  : post
                    ? x.id
                    : valueText(x)
                      ? x.id + " · " + valueText(x)
                      : [ui(m.name), settingText(x)].filter(Boolean).join(" · "));
              // At the left edge a USB plug can fill the gap beside the controller.
              const tight = beside && over.l - worldBox(board).l < 190;
              const spot = beside && !tight
                ? { x: over.l - 12, y: (over.t + over.b) / 2 + 5, anchor: "end" as const }
                : post || (x.mount && (!controller || tight))
                  ? undefined
                  : nameSpot(x, wiredAt(x));
              const showCaption = !partOf(x.type)?.unnamed && !(isPlug(x) && x.mount) &&
                !(post && !x.mount) && !(x.type === "resistor" && label.length > 32) && !tight;
              return (
                <g
                  key={x.id}
                  data-t="device"
                  data-id={x.id}
                  opacity={
                    !chain && lit
                      ? lit.devices.has(x.id) ? 1 : isBase(x.type) ? 0.55 : 0.25
                      : isBase(x.type) ? (chain && focused ? 0.5 : 1) : fade(!!chain?.devices.has(x.id), 1)
                  }
                >
                  <title>
                    {(post && x.mount ? ui("Male-to-male jumper, inserted in {0}", mounts.get(x.id + ":leg")?.split(":")[1] ?? "?") + " · " : "") +
                      [custom, label || (!custom && name), custom && ui(m.name), x.id].filter(Boolean).join(" · ") + " " +
                      (x.evidence ? ui(x.evidence) : "") + " " + (local(x.description) || "") + " " + (boardAndChip(x.type) || "")}
                  </title>
                  <g
                    transform={`translate(${cx} ${cy}) rotate(${x.rotation || 0}) scale(${scale(x)}) translate(${-m.w / 2} ${-m.h / 2})`}
                  >
                    {m.panel ? (
                      <g
                        transform={`scale(${m.w / m.panel.w} ${m.h / m.panel.h})`}
                      >
                        <rect
                          width={m.panel.w}
                          height={m.panel.h}
                          fill="transparent"
                        />
                        <Instrument
                          d={x}
                          {...panelState(
                            x,
                            d,
                            step ? d.steps.indexOf(step) : -1,
                            actionIndex,
                          )}
                          active={
                            action?.device === x.id
                              ? action.control
                              : sel
                                ? selectedControl
                                : undefined
                          }
                        />
                      </g>
                    ) : (
                      <Face
                        d={
                          x.type === "loose"
                            ? {
                                ...x,
                                connector:
                                  shown.map((w) => [w, plugEnds(scene.devices, w)] as const)
                                    .map(([w, p]) => w.from === x.id + ":test" ? p.from : w.to === x.id + ":test" ? p.to : undefined)
                                    .find(Boolean) ??
                                  x.connector,
                              }
                            : x
                        }
                        plugged={usbPlugs(x, shown)}
                        contacts={contacts}
                        wired={
                          (cableEnd(x) || model(x).piece) &&
                          contacts
                            .filter((p) => conductorWired({ devices: scene.devices, wires: shown }, endpoint(x, p)))
                            .map((p) => p.id)
                        }
                        colors={
                          model(x).piece &&
                          Object.fromEntries(
                            shown.flatMap((w) => [w.from, w.to].filter((k) => k.startsWith(x.id + ":")).map((k) => [k.slice(x.id.length + 1), w.color])),
                          )
                        }
                        tint={
                          x.type === "loose"
                            ? shown.find((w) => [w.from, w.to].includes(x.id + ":test"))?.color
                            : undefined
                        }
                        active={sel ? selectedControl : undefined}
                      />
                    )}
                    {sel && (
                      <rect
                        x={x.type === "resistor" ? 9 : e.x - 4}
                        y={x.type === "resistor" ? 36 : e.y - 4}
                        width={x.type === "resistor" ? 24 : e.w + 8}
                        height={x.type === "resistor" ? 48 : e.h + 8}
                        stroke="#40e1c0"
                        vectorEffect="non-scaling-stroke"
                        pointerEvents="none"
                        strokeWidth="2"
                        fill="none"
                        strokeDasharray="7 3"
                        rx="6"
                      />
                    )}
                    <ContactLayer x={x} contacts={contacts} display={display} />
                  </g>
                  {(custom || showCaption) && (
                    <text
                      data-caption={x.id}
                      data-instance-name={custom ? true : undefined}
                      pointerEvents={seated && !tight ? "none" : undefined}
                      x={
                        post
                          ? cx + (left ? -12 : 12)
                          : spot?.x ?? (over.l + over.r) / 2
                      }
                      y={
                        tight
                          ? worldBox(board).t - 20
                          : post
                            ? cy + (x.rotation === 180 ? 17 : -9)
                            : spot?.y ?? (seated ? center(board)[1] + 5 : over.t - 4)
                      }
                      textAnchor={post ? (left ? "end" : "start") : (spot?.anchor ?? "middle")}
                      stroke="#122537"
                      strokeWidth="5"
                      paintOrder="stroke"
                      fontWeight="bold"
                      fontSize={post ? 12 : tight ? 18 : x.mount || x.carrier ? 13 : 18}
                    >
                      {name}
                    </text>
                  )}
                </g>
              );
            })}
          {[...blocked].map(([k, region]) => {
            // Keep the PCB artwork, controls and device drag area usable in Select.
            if (region === "pcb" && !(drawing || moving || reconnect || snap))
              return null;
            const color = {
              pcb: "#b4c6cf",
              antenna: "#ffd28a",
              usb: "#72e6ff",
              margin: "#ff9376",
            }[region];
            const [x, y] = points.get(k)!;
            return (
              <g
                key={k}
                transform={`translate(${x} ${y})`}
                data-t="blocked"
                data-region={region}
                data-id={k}
                style={{ cursor: "not-allowed" }}
              >
                <title>{k + " · " + obstruction(k)}</title>
                <circle r={7} fill="transparent" />
                <path
                  d="M-3 -3L3 3M-3 3L3 -3"
                  stroke="#12181d"
                  strokeWidth={4}
                />
                <path
                  d="M-3 -3L3 3M-3 3L3 -3"
                  stroke={color}
                  strokeWidth={1.6}
                />
              </g>
            );
          })}
          {scene.devices.map((x) => {
            // One housing holds the sockets of some cables, drawn behind them.
            const h = housingEnds(scene.devices, shown, x);
            if (!h?.ok) return null;
            const [p, q] = [h.points[0], h.points.at(-1)!];
            const n = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
            const r = [(q[0] - p[0]) / n, (q[1] - p[1]) / n];
            const [cx, cy] = center(x);
            let s = [-r[1], r[0]];
            if ((cx - p[0]) * s[0] + (cy - p[1]) * s[1] < 0) s = [-s[0], -s[1]];
            const at = (k: number, m: number) => [p[0] + r[0] * k + s[0] * m, p[1] + r[1] * k + s[1] * m].join(" ");
            return (
              <path
                key={"housing-" + x.id}
                data-housing={x.id}
                pointerEvents="none"
                d={`M${at(-9, 2)}L${at(n + 9, 2)}L${at(n + 9, 26)}L${at(-9, 26)}Z`}
                fill="#1b2025"
                stroke="#90a3b4"
                strokeWidth="1.5"
              />
            );
          })}
          {shown.map((w) => {
            const pts = drawnPoints(w);
            const path = ownConductor(scene.devices, w) || [w.from, w.to].some((k) => crimpEnd(scene.devices, k))
              ? square(pts)
                ? rounded(pts, 22)
                : smooth(pts)
              : rounded(pts);
            const open = looseEnd(scene, w);
            const planned = conceptual(scene.devices, w);
            const plugs = plugEnds(scene.devices, w);
            const status =
              w.evidence ||
              (scene.kind === "current-state" ? "unverified" : "");
            const [a, b] = pts
              .slice(1)
              .map((pt, i) => [pts[i], pt])
              .reduce((best, pair) =>
                lengthOf(pair) > lengthOf(best) ? pair : best,
              );
            function lengthOf([[x, y], [u, v]]: number[][]) {
              return Math.hypot(u - x, v - y);
            }
            const detail = [
              w.from + " → " + w.to,
              status && evidenceText(status),
              w.placementConfirmed && ui("Verified by me"),
              open && ui("Loose end"),
              planned && ui("Same net, not a routed trace"),
              w.side === "bottom" && ui("Solder side"),
              w.link && ui({ insulated: "Insulated wire", bare: "Bare wire", bridge: "Solder bridge" }[w.link]),
              local(w.label),
            ]
              .filter(Boolean)
              .join(" · ");
            return (
              <g
                key={w.id}
                data-t="wire"
                data-id={w.id}
                data-planned={planned || undefined}
                data-link-kind={w.link}
                data-link-side={w.side}
                fill="none"
                strokeLinejoin="round"
                strokeLinecap="round"
                opacity={
                  chain
                    ? fade(chain.wires.has(w.id), 0.34)
                    : focus && !hit(w.from)
                    ? 0.42
                    : lit
                    ? lit.wires.has(w.id) ? 1 : 0.16
                    : action?.wire && w.kind === "lead" && w.id !== action.wire
                      ? 0.55
                      : 1
                }
              >
                <title>{detail}</title>
                <path d={path} stroke="transparent" strokeWidth="11" />
                {w.side === "bottom" || w.link === "bare" || w.link === "bridge" ? (
                  // Behind the board: dashed. Bare metal: without the dark insulation edge.
                  <path
                    d={path}
                    stroke={hit(w.from) || chain?.wires.has(w.id) ? "#44f5cc" : w.color}
                    strokeWidth={w.link === "bridge" ? 10 : w.link === "bare" ? 3 : 4}
                    strokeDasharray={w.side === "bottom" && w.link !== "bridge" ? "6 5" : undefined}
                  />
                ) : planned ? (
                  // A net of the board. Thin and dashed, so it cannot pass for copper.
                  <path
                    d={path}
                    stroke={hit(w.from) || chain?.wires.has(w.id) ? "#44f5cc" : w.color}
                    strokeWidth={hit(w.from) || chain?.wires.has(w.id) ? 4 : 2.5}
                    strokeDasharray="9 6"
                  />
                ) : flat(w) ? (
                  // A flat cable or two boards plugged together, all lines at once.
                  <g data-ribbon strokeLinejoin="round" strokeLinecap="butt">
                    <path d={path} stroke={hit(w.from) || chain?.wires.has(w.id) || action?.wire === w.id ? "#44f5cc" : "#0a1422"} strokeWidth="32" />
                    <path d={path} stroke={w.color} strokeWidth="28" />
                    {[20, 12, 4].map((n) => (
                      <g key={n}>
                        <path d={path} stroke="#0a142270" strokeWidth={n} />
                        <path d={path} stroke={w.color} strokeWidth={n - 1.6} />
                      </g>
                    ))}
                  </g>
                ) : (
                  <>
                    <path
                      d={path}
                      stroke={
                        hit(w.from) || chain?.wires.has(w.id)
                          ? "#44f5cc"
                          : ["#161c27", "#1f2937", "#000000"].includes(
                                w.color.toLowerCase(),
                              )
                            ? "#a0afc4"
                            : "#0a1422"
                      }
                      strokeWidth={
                        hit(w.from) || chain?.wires.has(w.id) || action?.wire === w.id ? 10 : 7
                      }
                    />
                    <path d={path} stroke={w.color} strokeWidth="5" />
                  </>
                )}
                {ownConductor(scene.devices, w) &&
                  [w.from, w.to].map((k, i) => {
                    // Stripped end of the sensor's own wire in a terminal.
                    const [p, q] = i ? [pts.at(-1)!, pts.at(-2)!] : [pts[0], pts[1]];
                    const own = scene.devices.find((x) => k.startsWith(x.id + ":") && conductor([x], k));
                    if (own) {
                      // Hide the seam where the wire leaves the drawn cable.
                      const [x, y] = turn(-5, 0, own.rotation || 0);
                      return <path key={i} d={`M${p[0] + x} ${p[1] + y}L${p}`} stroke={w.color} strokeWidth="5" strokeLinecap="butt" />;
                    }
                    if (open || (i ? plugs.to : plugs.from)) return null;
                    const n = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
                    const tip = Math.min(15, n / 2) / n;
                    return (
                      <path
                        key={i}
                        data-bare={k}
                        d={`M${p} L${p[0] + (q[0] - p[0]) * tip} ${p[1] + (q[1] - p[1]) * tip}`}
                        stroke="#f0a96e"
                        strokeWidth="4"
                      />
                    );
                  })}
                {[plugs.from, plugs.to].map((plug, i) => {
                  if (
                    !plug ||
                    scene.devices.some(
                      (x) =>
                        x.type === "loose" &&
                        x.id + ":test" === (i ? w.to : w.from),
                    )
                  )
                    return null;
                  const [x, y] = pts[i ? pts.length - 1 : 0];
                  let [a, b] = pts[i ? pts.length - 2 : 1];
                  const room = Math.hypot(b - y, a - x);
                  const end = scene.devices.find((x) => (i ? w.to : w.from).startsWith(x.id + ":"));
                  const bare = plug === "socket" ? (partOf(end?.type)?.bareEnd ?? 0) : 0;
                  if (bare) {
                    // A housing sits in line with the pin it is pushed onto,
                    // wherever the wire turns afterwards.
                    const [u, v] = center(end!);
                    [a, b] = [2 * x - u, 2 * y - v];
                  }
                  return (
                    <g
                      key={i}
                      data-plug={plug}
                      pointerEvents="none"
                      transform={`translate(${x} ${y}) rotate(${(Math.atan2(b - y, a - x) * 180) / Math.PI}) scale(${bare ? Math.max(0.75, Math.min(1, room / 66)) : Math.min(1, room / 52)})`}
                    >
                      <path d={`M0 0 H${10 + bare}`} stroke={bare ? "#6b4a12" : "#ded7bc"} strokeWidth={bare ? 6 : 3} />
                      {bare > 0 && <path data-bare-end d={`M0 0 H${bare}`} stroke="#f0c05a" strokeWidth="3.6" />}
                      <rect
                        x={plug === "socket" ? bare : 8}
                        y="-5"
                        width={plug === "socket" ? 22 : 14}
                        height="10"
                        rx="2"
                        fill="#202c39"
                        stroke="#90a3b4"
                      />
                      {plug === "socket" && (
                        <rect
                          x={bare + 1}
                          y="-3"
                          width="5"
                          height="6"
                          stroke="#ebb64d"
                          fill="#080a0c"
                        />
                      )}
                      <path d={`M${18 + bare} 0 H${22 + bare}`} stroke={w.color} strokeWidth="5" />
                    </g>
                  );
                })}
                {w.placementConfirmed && (
                  <g
                    data-confirmed="true"
                    transform={`translate(${(a[0] + b[0]) / 2} ${(a[1] + b[1]) / 2 - (status || open ? 21 : 0)})`}
                  >
                    <title>{ui("Verified by me")}</title>
                    <path
                      d="M0 -10 L10 0 0 10 -10 0Z"
                      fill="#6550bc"
                      stroke="#f2eaff"
                      strokeWidth="2"
                    />
                  </g>
                )}
                {(status || open) && (
                  <g
                    transform={`translate(${(a[0] + b[0]) / 2} ${(a[1] + b[1]) / 2})`}
                    data-evidence={status || "open"}
                  >
                    <circle
                      r="9"
                      fill="#112234"
                      stroke={status === "verified" ? "#48e2bb" : "#ffc463"}
                      strokeWidth="2"
                    />
                    {status === "observed" ? (
                      <>
                        <path
                          d="M-6 0Q0 -8 6 0Q0 8 -6 0Z"
                          stroke="#ffdb83"
                          strokeWidth="1.4"
                        />
                        <circle r="2" fill="#ffdb83" />
                      </>
                    ) : (
                      <text
                        textAnchor="middle"
                        y="5"
                        fill={status === "verified" ? "#48e2bb" : "#ffdb83"}
                        fontSize="14"
                        fontWeight="bold"
                      >
                        {status === "verified" ? "✓" : "?"}
                      </text>
                    )}
                  </g>
                )}
                {w.kind === "lead" && (
                  <path
                    d={path}
                    stroke="#ffffffad"
                    strokeWidth="2"
                    strokeDasharray="5 10"
                  />
                )}
              </g>
            );
          })}
          {tags.map(({ w, text, x, y, width, turned }) => (
            <g
              key={w.id}
              data-wire-label={w.id}
              pointerEvents="none"
              opacity={chain ? fade(chain.wires.has(w.id), 0.34) : lit && !lit.wires.has(w.id) ? 0.16 : 1}
              transform={`translate(${x} ${y}) rotate(${turned ? -90 : 0})`}
            >
              <rect x={-width / 2} y="-8" width={width} height="16" rx="5" fill="#0f1b28" stroke="#8ba0b3" />
              <rect x={-width / 2 + 3} y="-5" width="5" height="10" rx="2" fill={w.color} stroke="#8ba0b3" strokeWidth=".6" />
              <text x="4" y="4" textAnchor="middle" fontSize="11" fontWeight="bold" fill="#eef5ff">
                {text}
              </text>
            </g>
          ))}
          {shown.map((w) => {
            if (w.kind !== "lead") return null;
            const meter = (k: string) =>
              scene.devices.some(
                (x) => x.type === "meter" && k.startsWith(x.id + ":"),
              );
            const start = meter(w.from),
              end = meter(w.to);
            if (!start && !end) return null;
            const path = drawnPoints(w);
            if (start) path.reverse();
            const [[x, y], [u, v]] = path;
            const angle = (Math.atan2(v - y, u - x) * 180) / Math.PI;
            return (
              <g
                key={w.id}
                pointerEvents="none"
                opacity={!chain && lit && !lit.wires.has(w.id) ? 0.16 : undefined}
                transform={`translate(${x} ${y}) rotate(${angle}) scale(${Math.min(1, Math.hypot(u - x, v - y) / 70)})`}
              >
                <path d="M1 0L22 -2V2Z" fill="#dbe4ed" stroke="#667b8a" />
                <rect
                  x="17"
                  y="-5"
                  width="46"
                  height="10"
                  rx="4"
                  fill={w.color}
                  stroke="#8091a4"
                />
                <rect
                  x="30"
                  y="-10"
                  width="4"
                  height="20"
                  rx="1"
                  fill={w.color}
                />
                <path d="M40 -3h18" stroke="#ffffff70" strokeWidth="2" />
              </g>
            );
          })}
          {action?.wire &&
            shown
              .filter((w) => w.id === action.wire)
              .flatMap((w) => [w.from, w.to])
              .map((k) => (
                <circle
                  key={k}
                  pointerEvents="none"
                  cx={points.get(k)![0]}
                  cy={points.get(k)![1]}
                  r={/:(COMP|GND)$/.test(k) ? 6 : 11}
                  fill="none"
                  stroke="#ff8818"
                  strokeWidth="3"
                />
              ))}
          {[...colors].filter(([k]) => !covers(k)).map(([k, c]) => (
            <circle
              key={k}
              className="plug"
              opacity={!chain && lit && !lit.pins.has(k) ? 0.25 : undefined}
              data-t="pin"
              data-id={k}
              cx={points.get(k)![0]}
              cy={points.get(k)![1]}
              r={(/:(COMP|GND)$/.test(k) ? 3.5 : 6) * pinScale(k)}
              stroke="white"
              fill={c}
              strokeWidth={2 * pinScale(k)}
            >
              <title>{describe(k)}</title>
            </circle>
          ))}
          {!chain && lit && [...lit.pins].filter((k) => points.has(k)).map((k) => {
            const [x, y] = points.get(k)!;
            const probe = lit.probes.find((p) => p.key === k);
            const black = probe?.side === "black";
            // Screen sized. Black sits above its contact and red below it, so
            // two neighbours do not cover each other.
            return (
              <g key={k} data-spot={k} data-probe={probe?.side} pointerEvents="none" transform={`translate(${x} ${y}) scale(${1 / view.z})`}>
                <circle r="13" fill="none" stroke="#fff" strokeWidth="6" strokeOpacity=".85" />
                <circle r="13" fill="none" stroke="#e8710a" strokeWidth="3" strokeDasharray="7 3" />
                {probe && (
                  <g transform={`translate(0 ${black ? -30 : 30})`}>
                    <rect x="-48" y="-11" width="96" height="22" rx="6" fill={black ? "#14181d" : "#c5221f"} stroke="#fff" strokeWidth="2" />
                    <text y="5" textAnchor="middle" fontSize="13" fontWeight="bold" fill="#fff">{ui(black ? "black" : "red")} · {probe.jack}</text>
                  </g>
                )}
              </g>
            );
          })}
          {changes?.map((m, i) => {
            const box = m.ghost && worldBox(m.ghost);
            const paint = { added: "#1f9d62", removed: "#d84a3a", changed: "#c98412" }[m.shape];
            const [x, y] = badges[i];
            return (
              <g key={m.id} data-mark={m.id} data-shape={m.shape} data-on={m.on} pointerEvents="none">
                {m.route && (
                  <path d={rounded(m.route)} data-ghost fill="none" stroke={paint} strokeWidth={m.on ? 6 : 3.5} strokeDasharray="3 8" strokeLinecap="round" />
                )}
                {box && (
                  <rect
                    data-ghost x={box.l} y={box.t} width={box.r - box.l} height={box.b - box.t} rx="6"
                    fill={paint} fillOpacity={m.on ? 0.25 : 0.1} stroke={paint} strokeWidth={m.on ? 5 : 2.5} strokeDasharray="10 7"
                  />
                )}
                <g transform={`translate(${x} ${y}) scale(${m.on ? 1.35 : 1})`}>
                  <path
                    d={{
                      added: "M-20 -11H20V11H-20Z",
                      removed: "M-26 0L-14 -13H14L26 0L14 13H-14Z",
                      changed: "M-20 0A20 13 0 1 0 20 0A20 13 0 1 0 -20 0Z",
                    }[m.shape]}
                    fill="#0f1b28" stroke={paint} strokeWidth="3"
                  />
                  <text y="5" textAnchor="middle" fontSize="14" fontWeight="bold" fill="#fff">{m.text}</text>
                </g>
              </g>
            );
          })}
          {placing && (
            <rect
              ref={outline}
              x={-catalog[tool].w / 2}
              y={-catalog[tool].h / 2}
              width={catalog[tool].w}
              height={catalog[tool].h}
              transform="translate(0 0)"
              visibility="hidden"
              style={{
                scale: String(+(partOf(tool)?.scale ?? 1).toFixed(6)),
                transformBox: "fill-box",
                transformOrigin: "center",
              }}
              rx={6}
              pointerEvents="none"
              fill="#24ebc325"
              stroke="#27e2bc"
              strokeDasharray="7 4"
              strokeWidth="3"
            />
          )}
          {drawing && points.has(focus) && (
            <line
              key={focus}
              ref={ghost}
              x1={points.get(focus)![0]}
              y1={points.get(focus)![1]}
              visibility="hidden"
              pointerEvents="none"
              stroke={color}
              strokeWidth="4"
              strokeDasharray="7 4"
            />
          )}
          {!guide &&
            tool === "select" &&
            !snapshot &&
            !reconnect &&
            scene.devices
              .filter((x) => x.type === "probe")
              .map((probe) => {
                const [x, y] = points.get(probe.id + ":clip")!;
                return (
                  <g
                    key={probe.id}
                    data-t="clip"
                    data-id={probe.id}
                    transform={`translate(${x} ${y}) rotate(${probe.rotation || 0}) scale(${scale(probe)})`}
                    style={{ cursor: "grab" }}
                  >
                    <title>
                      {ui("Drag the ground clip to reposition it.")}
                    </title>
                    <rect
                      x="-32"
                      y="-10"
                      width="42"
                      height="20"
                      fill="transparent"
                    />
                    <circle
                      r={Math.max(9, 10 / view.z)}
                      fill="transparent"
                      stroke={selected === probe.id ? "#45ddba" : "none"}
                      strokeWidth={1.5 / view.z}
                    />
                  </g>
                );
              })}
          {!guide &&
            tool === "select" &&
            !snapshot &&
            !reconnect &&
            scene.devices.filter(cableEnd).map((x) => {
              const [u, v] = cableEnd(x)!;
              const [cx, cy] = position(x, { x: u, y: v });
              return (
                <g
                  key={x.id}
                  data-t="tail"
                  data-id={x.id}
                  transform={`translate(${cx} ${cy}) rotate(${x.rotation || 0}) scale(${scale(x)})`}
                  style={{ cursor: "grab" }}
                >
                  <title>{ui("Drag the cable end")}</title>
                  <rect x="-44" y="-15" width="48" height="30" fill="transparent" />
                  {selected === x.id && (
                    <circle cx="-8" r={Math.max(7, 8 / view.z)} fill="white" stroke="#008671" strokeWidth={2.5 / view.z} />
                  )}
                </g>
              );
            })}
          {snap && drag.current?.t === "pull" && (
            <path
              d={`M${points.get(drag.current.id)} L${snap.point}`}
              stroke={conductor(scene.devices, drag.current.id)}
              strokeWidth="5"
              strokeLinecap="round"
              pointerEvents="none"
              data-pulling
            />
          )}
          {resistor &&
            [0, 1].map((i) => {
              const pin = resistor.id + ":" + (i + 1);
              const pts = leadPath(resistor, i, points.get(pin)!);
              return (
                <g key={pin} style={{ cursor: "grab" }}>
                  {pts.slice(1).map(([x, y], j) => {
                    const [u, v] = pts[j];
                    const tip = j === pts.length - 2;
                    // Keep the two insertion handles apart when the leads cross.
                    const fraction =
                      Math.hypot(x - u, y - v) * view.z > 40 ? 0.33 : 0.5;
                    const attrs = {
                      "data-id": resistor.id,
                      "data-lead": i,
                      "data-index": j,
                    };
                    return (
                      <g key={j}>
                        <circle
                          {...attrs}
                          data-t="leadInsert"
                          cx={u + (x - u) * fraction}
                          cy={v + (y - v) * fraction}
                          r={Math.min(6 / view.z, Math.hypot(x - u, y - v) / 5)}
                          fill="#21dad1"
                          stroke="#104858"
                        >
                          <title>{ui("Drag to insert bend")}</title>
                        </circle>
                        {tip ? (
                          <g
                            {...attrs}
                            data-t="leadTip"
                            transform={`translate(${x} ${y}) scale(${1 / view.z})`}
                          >
                            <title>{pin + " · " + (mounts.get(pin) || ui("Loose end"))}</title>
                            <circle r={tipRadius} fill="transparent" />
                            <circle
                              r={Math.min(8, tipRadius)}
                              fill="#132d39"
                              stroke={mounts.has(pin) ? "#41edce" : "#ffc657"}
                              strokeWidth="2"
                            />
                            <text
                              y="3.5"
                              textAnchor="middle"
                              fill="white"
                              fontSize={Math.min(10, tipRadius * 1.6)}
                              fontWeight="bold"
                            >
                              {i + 1}
                            </text>
                          </g>
                        ) : (
                          <circle
                            {...attrs}
                            data-t="leadBend"
                            cx={x}
                            cy={y}
                            r={6 / view.z}
                            fill="white"
                            stroke="#008671"
                            strokeWidth="2"
                            vectorEffect="non-scaling-stroke"
                            onDoubleClick={() => edit(bend(resistor, i, j))}
                          >
                            <title>
                              {ui(
                                "Drag {0} · double-click a bend to remove",
                                ui("bend"),
                              )}
                            </title>
                          </circle>
                        )}
                      </g>
                    );
                  })}
                </g>
              );
            })}
          {snap && (
            <g
              pointerEvents="none"
              data-snap={snap.key || "loose"}
              data-blocked={!!snap.problem}
              transform={`translate(${snap.point.join(" ")}) scale(${1 / view.z})`}
            >
              <circle r="12" fill="none" stroke="#112337" strokeWidth="6" />
              <circle
                r="12"
                fill="none"
                stroke={snap.problem ? "#ff795f" : "#42ffca"}
                strokeWidth="3"
              />
              <circle
                r="4"
                fill={snap.problem ? "#ff795f" : "#42ffca"}
                stroke="#112337"
                strokeWidth="2"
              />
            </g>
          )}
          {selectedWire &&
            !guide &&
            !snap &&
            pathPoints(selectedWire).map(([x, y], i, pts) => {
              const kind =
                i === 0 ? "from" : i === pts.length - 1 ? "to" : "bend";
              return (
                <g key={i} style={{ cursor: "grab" }}>
                  {i > 0 && (
                    <circle
                      data-t="insert"
                      data-index={i - 1}
                      cx={(x + pts[i - 1][0]) / 2}
                      cy={(y + pts[i - 1][1]) / 2}
                      r="6"
                      fill="#21dad1"
                      stroke="#124352"
                    >
                      <title>{ui("Drag to insert bend")}</title>
                    </circle>
                  )}
                  <circle
                    data-t={kind}
                    data-index={i - 1}
                    cx={x}
                    cy={y}
                    r={kind === "bend" ? 7 : 8}
                    fill="white"
                    stroke="#008671"
                    strokeWidth="3"
                    onDoubleClick={() => {
                      if (kind === "bend")
                        edit(
                          route(
                            selectedWire,
                            selectedWire.via!.filter((_, j) => j !== i - 1),
                          ),
                        );
                    }}
                  >
                    <title>
                      {kind === "bend"
                        ? ui(
                            "Drag {0} · double-click a bend to remove",
                            ui(kind),
                          )
                        : ui("Drag a wire end to a contact")}
                    </title>
                  </circle>
                </g>
              );
            })}
        </g>
      </svg>
      <div className="zoom">
        <button aria-label={ui("Zoom out")} title={ui("Zoom out") + " (" + mod + "+-)"} onClick={() => zoom(1 / 1.15)}>
          <Minus />
        </button>
        {Math.round(view.z * 100)}%
        <button aria-label={ui("Zoom in")} title={ui("Zoom in") + " (" + mod + "++)"} onClick={() => zoom(1.15)}>
          <Plus />
        </button>
        <button aria-label={ui("Fit to view")} title={ui("Fit to view") + " (" + mod + "+0)"} onClick={() => fit()}>
          <Scan />
          {ui("Fit")}
        </button>
        {d.devices.some((a) => isHoled(a.type)) && (
          <button title={ui("Fit breadboard")} onClick={() => fit(false, true)}>
            {ui("Board")}
          </button>
        )}
        <button title={ui("Reset zoom")} onClick={() => fit(true)}>
          <RotateCcw /> 100%
        </button>
        <button
          title={ui("Fade everything outside the selected chain")}
          aria-pressed={focused}
          className={focused ? "on" : ""}
          onClick={() => setFocused(!focused)}
        >
          <Focus />
          {ui("Focus")}
        </button>
        <button
          title={ui("Show what each wire carries")}
          aria-pressed={labelled}
          className={labelled ? "on" : ""}
          onClick={() => setLabelled(!labelled)}
        >
          <Tag />
          {ui("Labels")}
        </button>
      </div>
      {snap ? (
        <div
          className={"tooltip snapHint" + (snap.problem ? " blocked" : "")}
          role="status"
        >
          {ui("Move endpoint")} · {snap.key || ui("Loose end")} ·{" "}
          {snap.key && blocked.has(snap.key)
            ? obstruction(snap.key)
            : ui(
                snap.problem ||
                  (snap.key ? "Release to insert" : "Release to detach"),
              )}
        </div>
      ) : (
        hover && <div className="tooltip">{hover}</div>
      )}
    </div>
  );
}
