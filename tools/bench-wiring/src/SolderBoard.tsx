import { blocked, mod, useViewport } from "./Shortcuts";
import { useLayoutEffect, useRef, useState } from "react";
import { Cable, CircleDot, FlipHorizontal2, Minus, MousePointer2, Plus, Scissors, Spline, Waypoints } from "lucide-react";
import { Face } from "./Faces";
import { drawn } from "./chain.ts";
import { cutName, neighbours, padless, spotCut, strips, type Cut } from "./copper.ts";
import { BoardSide, colors, Joints } from "./components/hardware/shared/SolderFace";
import { ui, evidenceText } from "./i18n.ts";
import { center, contacts, localPoint, scale, usbAttached } from "./layout.ts";
import { evidenceLevels, model, type Device, type Diagram, type Evidence, type Wire } from "./model.ts";
import { jointAt, sideX, solderBoards, unsoldered, type Joint } from "./solder.ts";
import { valueText } from "./values.ts";

export type SolderSide = "top" | "bottom";
const tools = { select: "Choose hole or link", joint: "Solder joint", insulated: "Insulated wire", bare: "Bare wire", bridge: "Solder bridge", cut: "Cut copper" } as const;
const icons = { select: MousePointer2, joint: CircleDot, cut: Scissors, insulated: Cable, bare: Spline, bridge: Waypoints };
type Tool = keyof typeof tools;

// One side of a soldered board in the coordinates of the board. The solder side
// is mirrored here and nowhere else.
export function SolderPicture({ d, wires, board, side, picked = "", wire = "", start = "", onHole, onWire }: {
  d: Diagram; wires: Wire[]; board: Device; side: SolderSide;
  picked?: string; wire?: string; start?: string;
  onHole?: (hole: string) => void;
  onWire?: (id: string) => void;
}) {
  const m = model(board);
  const bottom = side === "bottom";
  const at = (x: number) => sideX(m.w, x, bottom);
  const pins = m.pins.map((p) => ({ ...p, x: at(p.x) }));
  const pos = new Map(pins.map((p) => [board.id + ":" + p.id, p]));
  const graph = drawn(d, wires);
  const net = picked && graph.nets.get(board.id + ":" + picked);
  const same = new Set(net !== "" && net !== undefined ? graph.members[net] : []);
  const mounted = d.devices.filter((x) => x.mount === board.id);
  const leads = new Map(mounted.flatMap((x) => [...contacts(x, board)].map(([pin, hole]) => [hole, pin] as const)));
  const place = (p: number[]) => {
    const [x, y] = localPoint(board, p);
    return [at(x), y];
  };
  const turn = (x: Device) => ((x.rotation || 0) - (board.rotation || 0) + 360) % 360;
  const links = wires.filter((w) => w.kind === "circuit" && [w.from, w.to].some((k) => pos.has(k)));
  const line = (w: Wire) => {
    const here = (w.side ?? "top") === side;
    const ends = [w.from, w.to].map((k) => pos.get(k));
    if (!ends[0] || !ends[1]) {
      // Leaves the board. Only the end that is soldered here is shown.
      const p = (ends[0] ?? ends[1])!;
      const up = p.y < m.h / 2;
      const other = ends[0] ? w.to : w.from;
      return (
        <g key={w.id} data-link={w.id} data-off="" onClick={() => onWire?.(w.id)} opacity={bottom ? 0.45 : 1}>
          <title>{w.from + " → " + w.to}</title>
          <path d={`M${p.x} ${p.y}V${up ? -14 : m.h + 14}`} stroke={w.id === wire ? "#14b795" : "#26313a"} strokeWidth="6" />
          <path d={`M${p.x} ${p.y}V${up ? -14 : m.h + 14}`} stroke={w.color} strokeWidth="4" />
          <text transform={`translate(${p.x + 3} ${up ? -18 : m.h + 18}) rotate(${up ? -60 : 60})`} fontSize="9" fill="currentColor">{other}</text>
        </g>
      );
    }
    const d = "M" + [[ends[0].x, ends[0].y], ...(w.via || []).map(place), [ends[1].x, ends[1].y]].map((p) => p.join(" ")).join("L");
    const kind = w.link ?? "insulated";
    return (
      <g key={w.id} data-link={w.id} data-kind={kind} data-here={here} opacity={here ? 1 : 0.28} fill="none" strokeLinecap="round" strokeLinejoin="round"
        style={{ cursor: onWire && "pointer" }} onClick={() => onWire?.(w.id)}>
        <title>{[w.id, ui(tools[kind]), w.from + " → " + w.to, ui(here ? "This side" : "Other side")].join(" · ")}</title>
        <path d={d} stroke="transparent" strokeWidth="11" />
        {w.id === wire && <path d={d} stroke="#14b795" strokeWidth={kind === "bridge" ? 17 : 10} />}
        {kind === "bridge" ? (
          <path d={d} stroke={colors.joint} strokeWidth="11" />
        ) : kind === "bare" ? (
          <>
            <path d={d} stroke="#5a666e" strokeWidth="4.4" />
            <path d={d} stroke={colors.silver} strokeWidth="2.8" />
          </>
        ) : (
          <>
            <path d={d} stroke="#26313a" strokeWidth="6.4" />
            <path d={d} stroke={w.color} strokeWidth="4.4" />
          </>
        )}
      </g>
    );
  };
  const bodies = mounted.map((x) => {
    const [u, v] = localPoint(board, center(x));
    const b = model(x);
    const k = scale(x);
    const name = x.id + (valueText(x) ? " · " + valueText(x) : "");
    const [, , sw, sh] = b.size?.at ?? [0, 0, b.w, b.h];
    const [w, h] = turn(x) % 180 ? [sh * k, sw * k] : [sw * k, sh * k];
    return bottom ? (
      <g key={x.id} data-behind={x.id} pointerEvents="none">
        <rect x={at(u) - w / 2} y={v - h / 2} width={w} height={h} rx="4" fill="#33414c14" stroke="#33414c" strokeDasharray="6 4" />
        <text x={at(u)} y={v + 4} textAnchor="middle" fontSize="11" fontWeight="bold" fill="#22303a" stroke="#f2f4ef" strokeWidth="3" paintOrder="stroke">{name}</text>
      </g>
    ) : (
      <g key={x.id} data-part={x.id} pointerEvents="none">
        <g transform={`translate(${u} ${v}) rotate(${turn(x)}) scale(${k}) translate(${-b.w / 2} ${-b.h / 2})`} fill="#eef5ff" fontSize="14">
          <Face d={x} contacts={b.pins} plugged={usbAttached(x, wires)} />
        </g>
        <text x={u} y={v + 4} textAnchor="middle" fontSize="11" fontWeight="bold" fill="#fff" stroke="#17232d" strokeWidth="3" paintOrder="stroke">{name}</text>
      </g>
    );
  });
  const label = (hole: string) => {
    const key = board.id + ":" + hole;
    const others = (graph.members[graph.nets.get(key)!] || []).filter((k) => graph.pins.has(k) && !k.startsWith(board.id + ":"));
    return [hole, leads.get(key), others.length && others.slice(0, 6).join(", ")].filter(Boolean).join(" · ");
  };
  return (
    <svg data-solder-side={side} viewBox={[-46, -70, m.w + 92, m.h + 140].join(" ")} fontFamily="Segoe UI, Arial, sans-serif">
      <defs>
        {/* Referenced by the drawing of the controller. */}
        <linearGradient id="metal">
          <stop stopColor="#989fa6" />
          <stop offset=".45" stopColor="#f5f6f7" />
          <stop offset="1" stopColor="#a1abb4" />
        </linearGradient>
      </defs>
      <g>
        <BoardSide board={board} model={m} bottom={bottom} at={at} />
        {!bottom && bodies}
        {[...links].sort((a, b) => Number((a.side ?? "top") === side) - Number((b.side ?? "top") === side)).map(line)}
        {[...leads].map(([hole, pin]) => {
          const p = pos.get(hole)!;
          const fixed = !!jointAt([board], hole);
          return (
            <g key={hole} data-lead={pin} pointerEvents="none" transform={`translate(${p.x} ${p.y})`}>
              {!fixed && <circle r="7.4" fill="none" stroke="#e0851b" strokeWidth="1.8" strokeDasharray="3 2" />}
              <rect x="-3" y="-3" width="6" height="6" rx="1" fill="#59646d" stroke="#eef2f4" />
            </g>
          );
        })}
        <Joints joints={board.joints || []} pins={pins} />
        {[...leads].map(([hole, pin]) => {
          const p = pos.get(hole)!;
          return jointAt([board], hole) && <circle key={pin} cx={p.x} cy={p.y} r="2" fill="#59646d" pointerEvents="none" />;
        })}
        {bottom && bodies}
        {pins.map((p) => {
          const key = board.id + ":" + p.id;
          const on = p.id === picked || p.id === start;
          return (
            <g key={p.id} data-hole={p.id} onClick={() => onHole?.(p.id)} style={{ cursor: onHole && "pointer" }}>
              <title>{label(p.id)}</title>
              {(on || same.has(key)) && <circle cx={p.x} cy={p.y} r={on ? 9 : 7.6} fill="none" stroke={p.id === start ? "#e0851b" : "#0fae8c"} strokeWidth={on ? 3 : 1.8} />}
              {/* Smaller while wires can be picked, so one along a row stays reachable. */}
              <circle cx={p.x} cy={p.y} r={onWire ? 5 : 7.8} fill="transparent" />
            </g>
          );
        })}
      </g>
    </svg>
  );
}

export function SolderBoard({ d, wires, wire, pickWire, edit }: {
  d: Diagram; wires: Wire[]; wire?: string;
  pickWire: (id: string) => void;
  // Absent while a guide is shown. The drawing is read-only then.
  edit?: (p: Partial<Diagram>) => void;
}) {
  const boards = solderBoards(d);
  const [chosen, choose] = useState("");
  const board = boards.find((b) => b.id === chosen) || boards[0];
  const [side, setSide] = useState<SolderSide>("top");
  const [tool, setTool] = useState<Tool>("select");
  const [hole, setHole] = useState("");
  const [start, setStart] = useState("");
  const [color, setColor] = useState("#2d7dd2");
  const [zoom, setZoom] = useState(1);
  const [status, say] = useState("");
  const view = useRef<HTMLDivElement>(null);
  const anchor = useRef<number[]>([]);
  function magnify(factor: number, x?: number, y?: number) {
    const el = view.current!;
    const next = Math.max(1, Math.min(1.5 ** 4, zoom * factor));
    const dx = x ?? el.clientWidth / 2, dy = y ?? el.clientHeight / 2;
    anchor.current = [(el.scrollLeft + dx) * next / zoom - dx, (el.scrollTop + dy) * next / zoom - dy];
    setZoom(next);
  }
  useLayoutEffect(() => {
    const [x, y] = anchor.current;
    if (x !== undefined) view.current?.scrollTo(x, y);
  }, [zoom]);
  const viewport = useViewport(view, (dx, dy) => view.current?.scrollBy(-dx, -dy),
    magnify, () => magnify(1 / zoom), undefined,
    target => !target.closest("[data-hole], [data-link]"));
  useLayoutEffect(() => {
    function cancel(e: KeyboardEvent) {
      if (!blocked(e) && e.key === "Escape") {
        setTool("select");
        setStart("");
        setHole("");
        say("");
      }
    }
    window.addEventListener("keydown", cancel);
    return () => window.removeEventListener("keydown", cancel);
  }, []);
  if (!board) return null;
  const joints = board.joints || [];
  const open = unsoldered({ ...d, wires }, board);
  // A recorded bench starts with an unverified claim, a plan with none.
  const fresh = d.kind === "current-state" ? { evidence: "unverified" as const } : {};
  const put = (more: Partial<Device>) => edit?.({ devices: d.devices.map((x) => (x.id === board.id ? { ...x, ...more } : x)) });
  const save = (list: Joint[]) => put({ joints: list.length ? list : undefined });
  const cuts = board.cuts || [];
  const saveCuts = (list: Cut[]) => put({ cuts: list.length ? list : undefined });
  // The same cut a second time takes it back.
  const toggleCut = (c: Cut) =>
    saveCuts(cuts.some((x) => cutName(x) === cutName(c)) ? cuts.filter((x) => cutName(x) !== cutName(c)) : [...cuts, { ...c, ...fresh }]);
  const copper = strips(model(board)).size > 0;
  const pick = (t: Tool) => {
    setTool(t);
    setStart("");
    say("");
  };
  function click(id: string) {
    say("");
    if (tool === "select" || !edit) return setHole(id === hole ? "" : id);
    if (tool === "joint")
      return save(joints.some((j) => j.hole === id) ? joints.filter((j) => j.hole !== id) : [...joints, { hole: id, ...fresh }]);
    if (!start) return setStart(id);
    if (tool === "cut") {
      setStart("");
      if (start === id && spotCut(board.type) && strips(model(board)).size) return toggleCut({ hole: id });
      if (neighbours(model(board), start, id)) return toggleCut({ between: [start, id] });
      return start === id ? undefined : say("A cut goes between two neighbouring holes of one straight strip.");
    }
    if (start === id) return setStart("");
    const [a, b] = [start, id].map((h) => model(board).pins.find((p) => p.id === h)!);
    if (tool === "bridge" && Math.hypot(a.x - b.x, a.y - b.y) > 17) {
      setStart("");
      return say("A solder bridge only reaches the next hole. Use a wire.");
    }
    let n = 1;
    while (d.wires.some((w) => w.id === "link" + n)) n++;
    edit({
      wires: [...d.wires, {
        id: "link" + n, kind: "circuit", from: board.id + ":" + start, to: board.id + ":" + id,
        color: tool === "insulated" ? color : "#c9d2d8", side, link: tool, ...fresh,
      }],
    });
    setStart("");
  }
  const joint = joints.find((j) => j.hole === hole);
  const near = cuts.filter((c) => (c.between ?? [c.hole]).includes(hole));
  const proof = (label: string, claim: { evidence?: Evidence }, set: (evidence?: Evidence) => void) => (
    <select aria-label={ui(label)} value={claim.evidence || ""} onChange={(e) => set((e.target.value as Evidence) || undefined)}>
      <option value="">{ui("Planned")}</option>
      {evidenceLevels.map((v) => <option key={v} value={v}>{evidenceText(v)}</option>)}
    </select>
  );
  // Absent evidence is left out, as everywhere else in the file.
  const claim = <T extends { evidence?: Evidence }>({ evidence: _, ...rest }: T, evidence?: Evidence) => ({ ...rest, ...(evidence && { evidence }) }) as T;
  return (
    <div className="canvas solder" data-solder={board.id}>
      <div className="solderTools">
        {boards.length > 1 && (
          <select aria-label={ui("Soldered board")} value={board.id} onChange={(e) => { choose(e.target.value); setHole(""); setStart(""); }}>
            {boards.map((b) => <option key={b.id} value={b.id}>{b.id} · {ui(model(b).name)}</option>)}
          </select>
        )}
        <div className="tabs">
          {(["top", "bottom"] as const).map((s) => (
            <button key={s} type="button" name={s} className={s === side ? "on" : ""} aria-pressed={s === side} onClick={() => { setSide(s); setStart(""); }}>
              {s === "bottom" && <FlipHorizontal2 />} {ui(s === "top" ? "Component side" : "Solder side")}
            </button>
          ))}
        </div>
        {edit && (Object.keys(tools) as Tool[]).filter((t) => t !== "cut" || copper).map((t) => {
          const Icon = icons[t];
          return (
            <button key={t} type="button" data-tool={t} aria-pressed={t === tool} title={ui(tools[t])} onClick={() => pick(t)}>
              <Icon /> <span>{ui(tools[t])}</span>
            </button>
          );
        })}
        {edit && tool === "insulated" && <input type="color" aria-label={ui("Wire color")} value={color} onChange={(e) => setColor(e.target.value)} />}
        {edit && (
          <button type="button" data-tool="all" disabled={!open.length} onClick={() => save([...joints, ...open.map((h) => ({ hole: h, ...fresh }))])}>
            {ui("Solder all filled holes")} ({open.length})
          </button>
        )}
      </div>
      <div className="solderView" ref={view} {...viewport}>
        <div style={{ width: zoom * 100 + "%", height: zoom * 100 + "%" }}>
          <SolderPicture d={d} wires={wires} board={board} side={side} picked={hole} start={start} wire={wire} onHole={click} onWire={tool === "select" ? pickWire : undefined} />
        </div>
      </div>
      <div className="solderInfo" role="status">
        {status ? ui(status) : start ? board.id + ":" + start + " → " + ui(tool !== "cut" ? "Click the second hole" : spotCut(board.type) ? "Click the neighbouring hole, or the same hole to cut there" : "Click the neighbouring hole") : side === "bottom" ? ui("Seen from below. Left and right are swapped, hole names stay.") : ui("Seen from the component side.")}
        {hole && (
          <span data-hole-info={hole}>
            <b>{hole}</b> · {ui(padless(board, hole) ? "No pad left" : joint ? "Soldered" : open.includes(hole) ? "Not soldered" : "No joint")}
            {wires.filter((w) => w.kind === "circuit" && [w.from, w.to].includes(board.id + ":" + hole)).map((w) => (
              <button key={w.id} type="button" data-pick-link={w.id} aria-pressed={w.id === wire} onClick={() => pickWire(w.id)}>{w.from} ↔ {w.to}</button>
            ))}
            {joint && edit && (
              proof("Evidence of the joint", joint, (v) => save(joints.map((j) => (j === joint ? claim(j, v) : j))))
            )}
            {near.map((c) => (
              <span key={cutName(c)} data-cut-info={cutName(c)}>
                {ui("Cut")} {(c.between ?? [c.hole]).join(" | ")}
                {edit && proof("Evidence of the cut", c, (v) => saveCuts(cuts.map((x) => (x === c ? claim(x, v) : x))))}
              </span>
            ))}
          </span>
        )}
        <ul className="solderLegend">
          <li><i data-k="lead" />{ui("Component lead")}</li>
          <li><i data-k="pad" />{ui("Pad")}</li>
          <li><i data-k="joint" />{ui("Solder joint")}</li>
          <li><i data-k="wire" />{ui("Insulated wire")}</li>
          <li><i data-k="bare" />{ui("Bare wire")}</li>
          {side === "bottom" && <li><i data-k="copper" />{ui("Copper of the board")}</li>}
          {cuts.length > 0 && <li><i data-k="cut" />{ui("Cut")}</li>}
        </ul>
      </div>
      <div className="zoom">
        <button type="button" aria-label={ui("Zoom out")} title={ui("Zoom out") + " (" + mod + "+-)"} disabled={zoom <= 1} onClick={() => magnify(1 / 1.5)}><Minus /></button>
        <button type="button" aria-label={ui("Zoom in")} title={ui("Zoom in") + " (" + mod + "++)"} disabled={zoom > 5} onClick={() => magnify(1.5)}><Plus /></button>
      </div>
    </div>
  );
}
