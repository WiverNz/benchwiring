import { ExpectedResult } from "./Expected";
import { activeOutput, outputDevice, checkOutput } from "./outputs.ts";
import { PanelEditor, GuidePanel, Lens, panelState } from "./Instruments";
import { control } from "./controls.ts";
import { useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  Activity,
  Clock,
  Upload,
  Download,
  Save,
  ChevronRight,
  ChevronLeft,
  Check,
  Power,
  BookOpen,
  Cable,
  TriangleAlert,
  Trash2,
  ArrowRight,
} from "lucide-react";
import { catalog } from "./catalog.ts";
import {
  importFile,
  empty,
  analyze,
  visible,
  model,
  modes,
  type Device,
  type Diagram,
  type Wire,
} from "./model.ts";
import { place, footprint } from "./layout.ts";
import { Undo2, Redo2, RotateCw } from "lucide-react";
import Canvas from "./Canvas";
import "./style.css";
async function api(path: string, opts?: RequestInit) {
  const r = await fetch("/api" + path, opts);
  if (r.status === 204) return;
  const body = await r.json();
  if (!r.ok) throw Error(body.error?.message || body);
  return body;
}
const initial = location.pathname.split("/")[2] || "gpio5-boot-check";
const uid = () => "w" + crypto.randomUUID().slice(0, 8);
type Preview = {
  id: string;
  title: string;
  revision: string;
  createdAt: string;
  expiresAt: string;
  browserUrl: string;
  apiUrl: string;
};
const date = (v: string) =>
  new Date(v).toLocaleString(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  });
function App() {
  const [temporary, setTemporary] = useState(
    location.pathname.startsWith("/preview/"),
  );
  const [expires, expire] = useState("");
  const [previews, setPreviews] = useState<Preview[]>([]);
  const manager = useRef<HTMLDialogElement>(null);
  async function manage() {
    try {
      setPreviews(await api("/diagrams"));
      manager.current?.showModal();
    } catch (e) {
      alert(String(e));
    }
  }
  async function removePreview(p: Preview) {
    const current = temporary && p.id === id;
    if (
      !confirm(
        "Delete temporary diagram “" +
          p.title +
          "”?" +
          (current && dirty ? " Unsaved changes will also be lost." : "") +
          " This cannot be undone.",
      )
    )
      return;
    try {
      await api("/diagrams/" + p.id, {
        method: "DELETE",
        headers: { "If-Match": p.revision },
      });
      if (current) {
        skip.current = true;
        location.replace("/");
        return;
      }
      setPreviews((items) => items.filter((item) => item.id !== p.id));
    } catch (e) {
      manager.current?.close();
      alert(String(e));
    }
  }
  const [actionIndex, actionGo] = useState(0);
  const [panelKey, choose] = useState(["", ""]);
  const [files, list] = useState<Record<string, string>>({}),
    [error, alert] = useState(""),
    [id, name] = useState(initial),
    [rev, stamp] = useState(""),
    [baseline, baselineSet] = useState(""),
    [d, update] = useState<Diagram>(empty("Opening diagram…"));
  const [guide, show] = useState(true),
    [index, jump] = useState(0),
    [done, complete] = useState<number[]>([]),
    [kind, layer] = useState<Wire["kind"]>("circuit"),
    [color, paint] = useState("#42dda6"),
    [selection, select] = useState(["", ""]),
    [key, reset] = useState(0);
  const dirty = !!baseline && JSON.stringify(d) !== baseline;
  const [past, back] = useState<Diagram[]>([]),
    [future, forward] = useState<Diagram[]>([]);
  const [panel, width] = useState(
    Number(localStorage.getItem("bw-width")) || 380,
  );
  const [reconnect, end] = useState<"from" | "to" | null>(null);
  const skip = useRef(false);
  const input = useRef<HTMLInputElement>(null);
  function install(data: Diagram, r = "new", slug = "", preview = false) {
    setTemporary(preview);
    if (!slug) history.replaceState(null, "", "/");
    update(data);
    stamp(r);
    name(slug);
    show(!!data.steps.length);
    layer("circuit");
    baselineSet(slug ? JSON.stringify(data) : "new");
    back([]);
    forward([]);
    end(null);
    complete([]);
    jump(0);
    actionGo(0);
    choose(["", ""]);
    select(["", ""]);
    alert("");
    reset((n) => n + 1);
  }
  useEffect(() => {
    let live = true;
    async function refresh() {
      try {
        const f = await api("");
        if (!live) return;
        list((prev) => (JSON.stringify(prev) === JSON.stringify(f) ? prev : f));
        if (temporary) {
          const response = await fetch("/api/diagrams/" + id, {
            headers: { "If-None-Match": '"' + rev + '"' },
          });
          if (!live || response.status === 304) return;
          if (!response.ok) {
            alert(
              "Preview unavailable or expired. Export any edits or save permanently.",
            );
            return;
          }
          if (dirty) {
            alert("Preview changed. Save permanently or reload.");
            return;
          }
          const data = await response.json();
          if (live) {
            expire(response.headers.get("Expires")!);
            install(
              data,
              response.headers.get("ETag")!.replaceAll('"', ""),
              id,
              true,
            );
          }
          return;
        }
        if (!id || rev === f[id]) return;
        if (dirty) {
          alert("File changed on disk. Save a copy or reload.");
          return;
        }
        if (!Object.hasOwn(f, id)) {
          alert("Diagram unavailable. Waiting for " + id + ".json");
          return;
        }
        const r = await api("/files/" + id);
        if (live) install(r.diagram, r.revision, id);
      } catch (e) {
        if (live) alert(String(e));
      }
    }
    refresh();
    const timer = setInterval(refresh, 1600);
    const warn = (e: BeforeUnloadEvent) => {
      if (dirty && !skip.current) e.preventDefault();
    };
    window.addEventListener("beforeunload", warn);
    return () => {
      live = false;
      clearInterval(timer);
      window.removeEventListener("beforeunload", warn);
    };
  }, [id, rev, dirty, temporary]);
  async function save(copy = false) {
    const slug =
      copy || !id
        ? prompt(
            "Filename without .json",
            d.title.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
          )
        : id;
    if (!slug) return;
    if (!/^[a-z0-9][a-z0-9_-]{0,80}$/.test(slug))
      return alert("Use lowercase letters, numbers, underscores and hyphens.");
    try {
      const keepTemporary = temporary && !copy;
      if (
        temporary &&
        copy &&
        !confirm(
          "Create permanent file " +
            slug +
            ".json? The temporary preview will remain until expiry or deletion.",
        )
      )
        return;
      const r = await api((keepTemporary ? "/diagrams/" : "/files/") + slug, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          "If-Match": copy || !id ? "new" : rev,
        },
        body: JSON.stringify(d),
      });
      name(slug);
      stamp(keepTemporary ? r.revision : r);
      setTemporary(keepTemporary);
      baselineSet(JSON.stringify(d));
      alert("");
      history.replaceState(
        null,
        "",
        (keepTemporary ? "/preview/" : "/diagrams/") + slug,
      );
    } catch (e) {
      alert(String(e));
    }
  }
  function edit(p: Partial<Diagram>) {
    const next = { ...d, ...p };
    if (JSON.stringify(next) === JSON.stringify(d)) return;
    if (p.wires)
      next.steps = next.steps.map((s) =>
        s.actions
          ? {
              ...s,
              actions: s.actions.map((a) => {
                if (
                  !a.wire ||
                  next.wires.some(
                    (w) =>
                      w.id === a.wire &&
                      [w.from, w.to].some((k) => k.startsWith(a.device + ":")),
                  )
                )
                  return a;
                const { wire, ...rest } = a;
                return rest;
              }),
            }
          : s,
      );
    // A disconnected meter or a removed action can invalidate the illustrated result.
    if (p.wires || p.steps)
      next.steps = next.steps.map((step) => {
        if (!step.preview) return step;
        try {
          checkOutput(next, step);
          return step;
        } catch (e) {
          alert(String(e) + ". Removed this result. Undo to restore it.");
          const { preview, ...rest } = step;
          return rest;
        }
      });
    if (d.steps.length && (p.wires || p.devices || p.steps || p.power))
      next.reviewRequired = true;
    back([...past.slice(-59), d]);
    forward([]);
    update(next);
    actionGo(0);
    complete([]);
  }
  const step = guide ? d.steps[index] : undefined;
  const output = activeOutput(step, actionIndex);
  const instrument = step && d.devices.find((x) => x.id === outputDevice(step));
  const currentAction = step?.actions?.[actionIndex];
  const lastAction = Math.max(0, (step?.actions?.length || 0) - 1);
  const wires = step
    ? visible(d, step)
    : d.wires.filter((w) => kind === "lead" || w.kind === "circuit");
  const analysis = analyze({ ...d, wires }, step);
  if (!guide && kind === "lead" && d.steps.length) {
    // Separate tests may reuse the same meter sockets.
    const extra = wires.filter(
      (w) => w.kind === "lead" && !d.steps.some((s) => s.leads.includes(w.id)),
    );
    analysis.warnings = [
      ...new Set(
        d.steps.flatMap(
          (s) =>
            analyze(d, { ...s, leads: [...s.leads, ...extra.map((w) => w.id)] })
              .warnings,
        ),
      ),
    ];
  }
  const [type, target] = selection;
  const wire = type === "wire" ? wires.find((w) => w.id === target) : undefined;
  const pin = type === "pin" ? analysis.pins.get(target) : undefined;
  const device = d.devices.find((x) => type === "device" && x.id === target);
  const label = (k: string) => {
    const p = analysis.pins.get(k);
    const hole = analysis.mounts.get(k.split(":")[0] + ":leg");
    if (hole && k.endsWith(":test")) {
      const a = d.requiredNets
        ?.find((pair) => pair.includes(k))
        ?.find((s) => s !== k);
      const p = a ? analysis.pins.get(a) : undefined;
      return (
        (p?.label || k.split(":")[0]) +
        " · " +
        hole.split(":")[1] +
        (a ? " (" + a.split(":")[1] + ")" : "")
      );
    }
    return k.replace(":", " · ") + (p && p.label !== p.id ? " " + p.label : "");
  };
  function pick(t: string, k: string) {
    if (!guide && t === "pin" && analysis.mounts.has(k)) return;
    end(null);
    if (!guide && wire && reconnect && t === "pin") {
      if (wire.from !== k && wire.to !== k)
        edit({
          wires: d.wires.map((w) =>
            w === wire ? { ...w, [reconnect]: k } : w,
          ),
        });
      return;
    }
    if (!guide && pin && t === "pin" && target !== k) {
      const w = { id: uid(), from: target, to: k, color, kind };
      edit({ wires: [...d.wires, w] });
      select(["wire", w.id]);
      return;
    }
    select(t !== "device" && t === type && target === k ? ["", ""] : [t, k]);
  }
  function changeDevice(a: Device, props: Partial<Device>) {
    edit({ devices: d.devices.map((x) => (x === a ? { ...x, ...props } : x)) });
  }
  function remove() {
    if (!wire && !device) return;
    const gone = new Set(
      d.devices.filter((x) => x === device).map((x) => x.id),
    );
    const keep = (k: string) => !gone.has(k.split(":")[0]);
    const wires = d.wires.filter(
      (w) => w !== wire && keep(w.from) && keep(w.to),
    );
    const steps = d.steps.map((s) => {
      const next = {
        ...s,
        ...(s.actions
          ? {
              actions: s.actions.filter(
                (a) =>
                  !gone.has(a.device) &&
                  (!a.wire || wires.some((w) => w.id === a.wire)),
              ),
            }
          : {}),
        leads: s.leads.filter((id) => wires.some((w) => w.id === id)),
      };
      if (gone.has(outputDevice(s) || "")) delete next.preview;
      if (s.meter && gone.has(s.meter)) {
        delete next.meter;
        delete next.mode;
      }
      return next;
    });
    if (
      JSON.stringify(steps) !== JSON.stringify(d.steps) &&
      !confirm(
        "Remove guide references too? Review step text before using this diagram.",
      )
    )
      return;
    edit({
      devices: d.devices
        .filter((x) => x !== device)
        .map((x) =>
          x.mount && gone.has(x.mount) ? { ...x, mount: undefined } : x,
        ),
      steps,
      wires,
      requiredNets: d.requiredNets?.filter((pair) => pair.every(keep)),
    });
    select(["", ""]);
    end(null);
  }
  function historyStep(redo: boolean) {
    const stack = redo ? future : past;
    if (!stack.length) return;
    if (redo) {
      forward(stack.slice(0, -1));
      back([...past, d]);
    } else {
      back(stack.slice(0, -1));
      forward([...future, d]);
    }
    update(stack.at(-1)!);
    select(["", ""]);
    end(null);
    complete([]);
  }
  useEffect(() => {
    function keypress(e: KeyboardEvent) {
      if (
        manager.current?.open ||
        guide ||
        (e.target as Element).closest("input,textarea,select,[contenteditable]")
      )
        return;
      if (e.key === "Escape") {
        select(["", ""]);
        end(null);
      }
      if (e.key === "Delete" || e.key === "Backspace") {
        e.preventDefault();
        remove();
      }
      if (
        (e.metaKey || e.ctrlKey) &&
        ["z", "y"].includes(e.key.toLowerCase())
      ) {
        e.preventDefault();
        historyStep(e.shiftKey || e.key.toLowerCase() === "y");
      }
    }
    window.addEventListener("keydown", keypress);
    return () => window.removeEventListener("keydown", keypress);
  });
  function go(i: number) {
    jump(i);
    actionGo(0);
    end(null);
    select(["", ""]);
    document.querySelector("aside")?.scrollTo(0, 0);
  }
  function actionMove(n: number) {
    actionGo(n);
    select(["", ""]);
    document.querySelector("aside")?.scrollTo(0, 0);
  }
  const discard = () => !dirty || confirm("Discard unsaved edits?");
  const rows = (items: Wire[]) =>
    items.map((w) => (
      <button
        key={w.id}
        className={"row " + (wire === w ? "chosen" : "")}
        onClick={() => pick("wire", w.id)}
      >
        <i style={{ background: w.color }} />
        {label(w.from)}
        <ArrowRight />
        {label(w.to)}
      </button>
    ));
  return (
    <>
      <header>
        <strong>
          <Activity /> Bench Wiring
        </strong>
        <select
          aria-label="Diagram"
          value={temporary ? "@" : id}
          onChange={(e) => {
            if (e.target.value === "!") {
              if (discard()) install(empty("New diagram"));
            } else if (discard()) {
              skip.current = true;
              location.href = "/diagrams/" + e.target.value;
            }
          }}
        >
          {temporary && <option value="@">Temporary · {d.title}</option>}
          {!id && <option value="">Unsaved</option>}
          <optgroup label="Permanent diagrams">
            {Object.keys(files).map((k) => (
              <option key={k}>{k}</option>
            ))}
          </optgroup>
          <option value="!">＋ New diagram</option>
        </select>
        <button onClick={manage}>
          <Clock />
          Previews
        </button>
        <span className="space" />
        <small>
          {dirty ? "Unsaved changes" : temporary ? "Temporary" : "Permanent"}
        </small>
        <input
          hidden
          ref={input}
          type="file"
          accept=".json"
          onChange={async (e) => {
            const f = e.target.files?.[0];
            e.target.value = "";
            if (f && discard())
              try {
                install(importFile(JSON.parse(await f.text())));
              } catch (err) {
                alert(String(err));
              }
          }}
        />
        <button onClick={() => input.current?.click()}>
          <Upload />
          Import
        </button>
        <button
          onClick={() => {
            const a = document.createElement("a");
            a.download = (id || "diagram") + ".json";
            a.href = URL.createObjectURL(
              new Blob([JSON.stringify(d, null, 2)]),
            );
            a.click();
            setTimeout(() => URL.revokeObjectURL(a.href), 1000);
          }}
        >
          <Download />
          Export
        </button>
        <button onClick={() => save(true)}>
          {temporary ? "Save permanently" : "Save as"}
        </button>
        <button className="primary" onClick={() => save()}>
          <Save />
          Save
        </button>
      </header>
      <dialog
        ref={manager}
        className="previews"
        aria-label="Temporary diagrams"
      >
        <div className="line">
          <h1>Temporary diagrams</h1>
          <button onClick={() => manager.current?.close()}>Close</button>
        </div>
        <p>
          Previews expire seven days after creation. Open one to edit, export or
          save permanently.
        </p>
        {!previews.length && <p>No active previews.</p>}
        {previews.map((p) => (
          <article key={p.id}>
            <div>
              <strong>{p.title}</strong>
              <small>
                {p.id.slice(0, 8)}
                {temporary && id === p.id ? " · Open" : ""}
              </small>
              <div>Created {date(p.createdAt)}</div>
              <div>Expires {date(p.expiresAt)}</div>
            </div>
            <button
              onClick={() => {
                if (temporary && id === p.id) {
                  manager.current?.close();
                  return;
                }
                if (discard()) {
                  skip.current = true;
                  location.href = p.browserUrl;
                }
              }}
            >
              Open
            </button>
            <button className="remove" onClick={() => removePreview(p)}>
              <Trash2 />
              Delete
            </button>
          </article>
        ))}
      </dialog>
      {temporary && (
        <div className="expiry">
          <Clock /> Temporary preview {expires && " · Expires " + date(expires)}
          <span className="space" />
          <button onClick={manage}>Manage</button>
        </div>
      )}
      {error && (
        <div className="error" onClick={() => alert("")}>
          {error} ×
        </div>
      )}
      <main style={{ "--panel": panel + "px" } as React.CSSProperties}>
        <section>
          <nav>
            <h2>{d.title}</h2>
            <div className="tabs">
              <button
                className={!guide ? "on" : ""}
                onClick={() => {
                  show(false);
                  select(["", ""]);
                }}
              >
                <Cable />
                Edit wiring
              </button>
              <button
                className={guide ? "on" : ""}
                disabled={!d.steps.length}
                onClick={() => {
                  show(true);
                  go(index);
                }}
              >
                <BookOpen />
                Guide
              </button>
            </div>
          </nav>
          {!guide && (
            <div className="tools">
              <button
                title="Undo"
                disabled={!past.length}
                onClick={() => historyStep(false)}
              >
                <Undo2 />
              </button>
              <button
                title="Redo"
                disabled={!future.length}
                onClick={() => historyStep(true)}
              >
                <Redo2 />
              </button>
              <button
                disabled={!device}
                onClick={() => {
                  if (device)
                    edit(
                      place(d, {
                        ...device,
                        rotation:
                          ((device.rotation || 0) +
                            (device.mount && device.type === "esp"
                              ? 180
                              : 90)) %
                          360,
                      }),
                    );
                }}
              >
                <RotateCw />
                Rotate
              </button>
              <button
                title="Delete"
                disabled={!device && !wire}
                onClick={remove}
              >
                <Trash2 />
              </button>
              <span>
                {reconnect
                  ? "Select new " + reconnect + " pin"
                  : pin
                    ? label(target)
                    : target || "Select a component or two pins"}
              </span>
            </div>
          )}
          <Canvas
            key={key}
            d={d}
            wires={wires}
            analysis={analysis}
            focus={pin ? target : wire?.from || ""}
            selected={device?.id || ""}
            step={step}
            actionIndex={actionIndex}
            selectedControl={
              device?.id === panelKey[0] ? panelKey[1] : undefined
            }
            onControl={(x, k) => choose([x, k])}
            pick={pick}
            edit={edit}
            guide={guide}
            wire={wire}
          />
          <footer>
            <b />
            Circuit <b className="dash" />
            Test leads <span className="space" />
            {pin
              ? label(target) + " · " + pin.signal
              : wire
                ? label(wire.from) + " → " + label(wire.to)
                : "Drag background to pan · Scroll to zoom · Select a pin to trace"}
          </footer>
        </section>
        <div
          className="divider"
          title="Resize panel"
          onPointerDown={(e) => e.currentTarget.setPointerCapture(e.pointerId)}
          onPointerMove={(e) => {
            if (e.currentTarget.hasPointerCapture(e.pointerId)) {
              const n = Math.max(
                310,
                Math.min(innerWidth * 0.55, innerWidth - e.clientX),
              );
              width(n);
              localStorage.setItem("bw-width", String(n));
            }
          }}
        />
        <aside>
          {analysis.warnings.map((w) => (
            <div key={w} className="warn">
              <TriangleAlert /> {w}
            </div>
          ))}
          {step ? (
            <>
              <div className="line">
                <small>
                  STEP {index + 1} OF {d.steps.length}
                </small>
                <span className={"power " + step.power}>
                  <Power /> {step.actions ? "DUT power" : "Power"}{" "}
                  {step.power.toUpperCase()}
                </span>
              </div>
              <div className="steps">
                {d.steps.map((s, i) => (
                  <button
                    key={i}
                    title={s.title}
                    className={
                      index === i ? "primary" : done.includes(i) ? "passed" : ""
                    }
                    onClick={() => go(i)}
                  >
                    {done.includes(i) ? <Check /> : i + 1}
                  </button>
                ))}
              </div>
              <h1>{step.title}</h1>
              {output && !step.actions?.length && <p>{step.instruction}</p>}
              <GuidePanel
                diagram={d}
                index={index}
                n={actionIndex}
                go={actionMove}
              />
              {output && instrument && (
                <ExpectedResult
                  key={index}
                  inLens={
                    currentAction?.device === instrument.id &&
                    ["display", "screen"].includes(currentAction.control)
                  }
                  p={output}
                  s={panelState(instrument, d, index, actionIndex).s}
                  step={step}
                />
              )}
              {!step.actions?.length &&
                d.devices
                  .filter(
                    (x) =>
                      model(x).panel &&
                      (x === device || (pin && target.startsWith(x.id + ":"))),
                  )
                  .map((x) => (
                    <Lens
                      key={x.id}
                      d={x}
                      {...panelState(x, d, index, 0)}
                      active={pin ? target.split(":")[1] : undefined}
                    />
                  ))}
              <strong>
                {step.meter
                  ? model(d.devices.find((x) => x.id === step.meter)!).name +
                    " · " +
                    step.mode
                  : ""}
              </strong>
              {(d.reviewRequired || d.verification.startsWith("Edited")) && (
                <div className="warn">
                  Check that the edited diagram still matches these instructions
                  before use.
                </div>
              )}
              {(!output || !!step.actions?.length) && <p>{step.instruction}</p>}
              {d.devices.some((x) => x.type === "post") && (
                <div className="legend">
                  Hole IDs locate inserted jumper legs. Touch the exposed ends.
                  Verify the proposed placement before power.
                </div>
              )}
              {d.devices.some((x) => x.mount) && (
                <details>
                  <summary>Physical placement</summary>
                  {d.devices
                    .filter((a) => a.mount)
                    .map((a) => {
                      const ps = footprint(a);
                      return (
                        <p key={a.id}>
                          {a.id} ·{" "}
                          {ps
                            .filter(
                              (_, i) =>
                                ps.length <= 2 || [0, 14, 15, 29].includes(i),
                            )
                            .map(
                              (p) =>
                                p.id +
                                " → " +
                                (analysis.mounts.get(a.id + ":" + p.id) ||
                                  "open"),
                            )
                            .join(", ")}
                        </p>
                      );
                    })}
                  {rows(d.wires.filter((w) => w.kind === "circuit"))}
                </details>
              )}
              {step.command && <code>{step.command}</code>}
              <small>CONNECTIONS</small>
              {rows(wires.filter((w) => w.kind === "lead"))}
              {!output && (
                <>
                  <div className="expect">
                    <small>EXPECTED</small>
                    <br />
                    {step.expected}
                  </div>
                  <div className="stop">{step.stop}</div>
                </>
              )}
              <label>
                <input
                  type="checkbox"
                  checked={done.includes(index)}
                  onChange={(e) =>
                    complete(
                      e.target.checked
                        ? [...done, index]
                        : done.filter((i) => i !== index),
                    )
                  }
                />{" "}
                Check completed
              </label>
              <div className="actions">
                <button
                  disabled={!index && !actionIndex}
                  onClick={() =>
                    actionIndex ? actionMove(actionIndex - 1) : go(index - 1)
                  }
                >
                  <ChevronLeft />
                  Previous
                </button>
                <button
                  className="primary"
                  disabled={
                    index === d.steps.length - 1 && actionIndex === lastAction
                  }
                  onClick={() =>
                    actionIndex < lastAction
                      ? actionMove(actionIndex + 1)
                      : go(index + 1)
                  }
                >
                  Next
                  <ChevronRight />
                </button>
              </div>
            </>
          ) : (
            <>
              <h1>Wiring editor</h1>
              {d.devices
                .filter(
                  (a) => a === device || (pin && a.id === target.split(":")[0]),
                )
                .map((a) => (
                  <PanelEditor
                    key={a.id}
                    d={a}
                    active={
                      a.id === panelKey[0] && control(a.type, panelKey[1])
                        ? panelKey[1]
                        : undefined
                    }
                    choose={(k) => choose([a.id, k])}
                    change={(p) => changeDevice(a, p)}
                  />
                ))}
              <input
                aria-label="Title"
                value={d.title}
                onChange={(e) => edit({ title: e.target.value })}
              />
              <select
                aria-label="Add device"
                value=""
                onChange={(e) => {
                  const t = e.target.value,
                    a = {
                      type: t,
                      id: t + uid().slice(1, 5),
                      x: 200,
                      y: 160,
                      ...(t === "resistor" ? { ohms: 10000 } : {}),
                    };
                  edit({ devices: [...d.devices, a] });
                  select(["device", a.id]);
                  reset((n) => n + 1);
                }}
              >
                <option value="" disabled>
                  ＋ Add device
                </option>
                {Object.entries(catalog).map(([k, m]) => (
                  <option key={k} value={k}>
                    {m.name}
                  </option>
                ))}
              </select>
              <div className="line">
                <select
                  value={kind}
                  onChange={(e) => {
                    layer(e.target.value as Wire["kind"]);
                    select(["", ""]);
                  }}
                >
                  <option value="circuit">Circuit only</option>
                  <option value="lead">All test leads</option>
                </select>
                <input
                  type="color"
                  value={color}
                  onChange={(e) => paint(e.target.value)}
                />
                <button
                  onClick={() =>
                    edit({ power: d.power === "off" ? "on" : "off" })
                  }
                >
                  <Power />
                  {d.power}
                </button>
              </div>
              <p>
                Click two exposed contacts to wire them. Drag the board to carry
                mounted parts, or Alt-drag to lift it away. Test leads from all
                steps appear together in the leads layer.
              </p>
              {device && (
                <>
                  {device.type === "bb830" && (
                    <label>
                      <input
                        type="checkbox"
                        checked={!!device.splitRails}
                        onChange={(e) =>
                          changeDevice(device, { splitRails: e.target.checked })
                        }
                      />
                      Split rails after contact 25
                    </label>
                  )}
                  {footprint(device).length > 0 && (
                    <p>
                      {device.mount
                        ? "Mounted on " +
                          device.mount +
                          " · " +
                          analysis.mounts.get(
                            device.id + ":" + footprint(device)[0].id,
                          )
                        : "Unseated · drag onto a compatible hole"}
                    </p>
                  )}
                  <strong>
                    {model(device).name} · {device.id}
                  </strong>
                  <p>
                    {model(device).url && (
                      <a
                        href={model(device).url}
                        target="_blank"
                        rel="noreferrer"
                      >
                        Manufacturer reference ↗
                      </a>
                    )}
                  </p>
                  {device.type === "probe" && (
                    <select
                      value={device.ratio || 10}
                      onChange={(e) =>
                        changeDevice(device, {
                          ratio: Number(e.target.value) as 1 | 10,
                          settings: Object.fromEntries(
                            Object.entries(device.settings || {}).filter(
                              ([k]) => k !== "ratio",
                            ),
                          ),
                        })
                      }
                    >
                      <option value="1">1×</option>
                      <option value="10">10×</option>
                    </select>
                  )}
                  {device.type === "meter" && (
                    <select
                      value={device.mode || "off"}
                      onChange={(e) =>
                        changeDevice(device, {
                          mode: e.target.value as Device["mode"],
                          settings: Object.fromEntries(
                            Object.entries(device.settings || {}).filter(
                              ([k]) => k !== "dial",
                            ),
                          ),
                        })
                      }
                    >
                      {modes.map((m) => (
                        <option key={m}>{m}</option>
                      ))}
                    </select>
                  )}
                  {device.type === "resistor" && (
                    <label>
                      Ω
                      <input
                        type="number"
                        min="0"
                        value={device.ohms ?? ""}
                        onChange={(e) =>
                          changeDevice(device, { ohms: Number(e.target.value) })
                        }
                      />
                    </label>
                  )}
                </>
              )}
              {wire && (
                <div className="wireEdit">
                  {wire.kind === "lead" && d.steps.length > 0 && (
                    <details>
                      <summary>Include in guide steps</summary>
                      {d.steps.map((s, i) => (
                        <label key={i}>
                          <input
                            type="checkbox"
                            checked={s.leads.includes(wire.id)}
                            onChange={() =>
                              edit({
                                steps: d.steps.map((a) =>
                                  a !== s
                                    ? a
                                    : {
                                        ...s,
                                        ...(s.actions &&
                                        s.leads.includes(wire.id)
                                          ? {
                                              actions: s.actions.filter(
                                                (a) => a.wire !== wire.id,
                                              ),
                                            }
                                          : {}),
                                        leads: s.leads.includes(wire.id)
                                          ? s.leads.filter((k) => k !== wire.id)
                                          : [...s.leads, wire.id],
                                      },
                                ),
                              })
                            }
                          />
                          {i + 1} · {s.title}
                        </label>
                      ))}
                    </details>
                  )}
                  <button onClick={() => end("from")}>
                    From · {label(wire.from)}
                  </button>
                  <button onClick={() => end("to")}>
                    To · {label(wire.to)}
                  </button>
                  <button
                    onClick={() =>
                      edit({
                        wires: d.wires.map((w) =>
                          w === wire ? { ...w, via: undefined } : w,
                        ),
                      })
                    }
                  >
                    Straighten
                  </button>
                  Drag white handles to move ends or bends. Drag teal dots to
                  insert bends. Double-click a bend to remove it.
                  <input
                    type="color"
                    value={wire.color}
                    onChange={(e) =>
                      edit({
                        wires: d.wires.map((w) =>
                          w === wire ? { ...w, color: e.target.value } : w,
                        ),
                      })
                    }
                  />
                </div>
              )}
              {(device || wire) && (
                <button onClick={remove}>
                  <Trash2 />
                  Remove {type}
                </button>
              )}
              {pin && (
                <p>
                  {label(target)} · {pin.signal} {pin.domain}
                </p>
              )}
              <h3>Connections ({wires.length})</h3>
              {rows(wires)}
            </>
          )}
          <hr />
          {guide && device && (
            <p>
              {device.id} · {model(device).name}
            </p>
          )}
          {!guide && d.reviewRequired && (
            <button onClick={() => edit({ reviewRequired: false })}>
              I reviewed the edited guide
            </button>
          )}
          <small>{d.verification}</small>
          <p className="note">
            Instructions only. Verify physical wiring, power and pin labels
            before proceeding.
          </p>
        </aside>
      </main>
    </>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
