import { useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  Activity,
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
import Canvas from "./Canvas";
import "./style.css";
async function api(path: string, opts?: RequestInit) {
  const r = await fetch("/api" + path, opts);
  const body = await r.json();
  if (!r.ok) throw Error(body);
  return body;
}
const initial = location.pathname.split("/")[2] || "gpio5-boot-check";
const uid = () => "w" + crypto.randomUUID().slice(0, 8);
function App() {
  const [files, list] = useState<Record<string, string>>({}),
    [error, alert] = useState(""),
    [id, name] = useState(initial),
    [rev, stamp] = useState(""),
    [dirty, mark] = useState(false),
    [d, update] = useState<Diagram>(empty("Opening diagram…"));
  const [guide, show] = useState(true),
    [index, jump] = useState(0),
    [done, complete] = useState<number[]>([]),
    [kind, layer] = useState<Wire["kind"]>("circuit"),
    [color, paint] = useState("#42dda6"),
    [selection, select] = useState(["", ""]),
    [key, reset] = useState(0);
  const input = useRef<HTMLInputElement>(null);
  function install(data: Diagram, r = "new", slug = "") {
    update(data);
    stamp(r);
    name(slug);
    show(!!data.steps.length);
    mark(!slug);
    complete([]);
    jump(0);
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
        list(f);
        if (!id || rev === f[id]) return;
        if (dirty) {
          alert("File changed on disk. Save a copy or reload.");
          return;
        }
        if (!Object.hasOwn(f, id)) {
          alert("Diagram unavailable. Waiting for " + id + ".json");
          return;
        }
        const r = await api("/" + id);
        if (live) install(r.diagram, r.revision, id);
      } catch (e) {
        if (live) alert(String(e));
      }
    }
    refresh();
    const timer = setInterval(refresh, 1600);
    const warn = (e: BeforeUnloadEvent) => {
      if (dirty) e.preventDefault();
    };
    window.addEventListener("beforeunload", warn);
    return () => {
      live = false;
      clearInterval(timer);
      window.removeEventListener("beforeunload", warn);
    };
  }, [id, rev, dirty]);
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
      const r = await api("/" + slug, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          "If-Match": copy || !id ? "new" : rev,
        },
        body: JSON.stringify(d),
      });
      name(slug);
      stamp(r);
      mark(false);
      alert("");
      history.replaceState(null, "", "/diagrams/" + slug);
    } catch (e) {
      alert(String(e));
    }
  }
  function edit(p: Partial<Diagram>) {
    update({ ...d, ...p, verification: "Edited · verify on bench" });
    mark(true);
    complete([]);
  }
  const step = guide ? d.steps[index] : undefined;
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
    return k.replace(":", " · ") + (p && p.label !== p.id ? " " + p.label : "");
  };
  function pick(t: string, k: string) {
    if (!guide && pin && t === "pin" && target !== k) {
      const w = { id: uid(), from: target, to: k, color, kind };
      edit({ wires: [...d.wires, w] });
      select(["wire", w.id]);
      return;
    }
    select(t === type && target === k ? ["", ""] : [t, k]);
  }
  function changeDevice(a: Device, props: Partial<Device>) {
    edit({
      devices: d.devices.map((x) => (x.id === a.id ? { ...x, ...props } : x)),
      ...(props.x === undefined
        ? {}
        : {
            wires: d.wires.map((w) =>
              [w.from, w.to].some((k) => k.startsWith(a.id + ":"))
                ? { ...w, via: undefined }
                : w,
            ),
          }),
    });
  }
  function remove() {
    const remaining = d.wires.filter((w) =>
      device
        ? ![w.from, w.to].some((k) => k.startsWith(device.id + ":"))
        : w !== wire,
    );
    if (
      d.steps.some(
        (s) =>
          (device && s.meter === device.id) ||
          s.leads.some((l) => !remaining.some((w) => w.id === l)),
      )
    )
      return alert(
        "Referenced by the guide. Update step references in JSON first.",
      );
    edit({ devices: d.devices.filter((x) => x !== device), wires: remaining });
    select(["", ""]);
  }
  function go(i: number) {
    jump(i);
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
          value={id}
          onChange={(e) => {
            if (e.target.value === "!") {
              if (discard()) install(empty("New diagram"));
            } else location.href = "/diagrams/" + e.target.value;
          }}
        >
          {!id && <option value="">Unsaved</option>}
          {Object.keys(files).map((k) => (
            <option key={k}>{k}</option>
          ))}
          <option value="!">＋ New diagram</option>
        </select>
        <span className="space" />
        <small>{dirty ? "Unsaved changes" : "Local workspace"}</small>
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
        <button onClick={() => save(true)}>Save as</button>
        <button className="primary" onClick={() => save()}>
          <Save />
          Save
        </button>
      </header>
      {error && (
        <div className="error" onClick={() => alert("")}>
          {error} ×
        </div>
      )}
      <main>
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
          <Canvas
            key={key}
            d={d}
            wires={wires}
            analysis={analysis}
            focus={pin ? target : wire?.from || ""}
            selected={device?.id || ""}
            meter={step?.meter}
            mode={step?.mode}
            pick={pick}
            move={(a, x, y) => changeDevice(a, { x, y })}
          />
          <footer>
            <b />
            Circuit <b className="dash" />
            Test leads <span className="space" />
            {pin
              ? label(target) + " · " + pin.signal
              : wire
                ? label(wire.from) + " → " + label(wire.to)
                : "Drag to move · Scroll to zoom · Select a pin to trace"}
          </footer>
        </section>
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
                  <Power /> Power {step.power.toUpperCase()}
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
              <strong>
                {step.meter
                  ? model(d.devices.find((x) => x.id === step.meter)!).name +
                    " · " +
                    step.mode
                  : ""}
              </strong>
              {d.verification.startsWith("Edited") && (
                <div className="warn">
                  Check that the edited diagram still matches these instructions
                  before use.
                </div>
              )}
              <p>{step.instruction}</p>
              {step.command && <code>{step.command}</code>}
              <small>CONNECTIONS</small>
              {rows(wires.filter((w) => w.kind === "lead"))}
              <div className="expect">
                <small>EXPECTED</small>
                <br />
                {step.expected}
              </div>
              <div className="stop">{step.stop}</div>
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
                <button disabled={!index} onClick={() => go(index - 1)}>
                  <ChevronLeft />
                  Previous
                </button>
                <button
                  className="primary"
                  disabled={index === d.steps.length - 1}
                  onClick={() => go(index + 1)}
                >
                  Next
                  <ChevronRight />
                </button>
              </div>
            </>
          ) : (
            <>
              <h1>Wiring editor</h1>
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
                Choose a layer and color. Click two pins to connect. Test leads
                from all steps appear together here.
              </p>
              {device && (
                <>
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
                <p>
                  {label(wire.from)} → {label(wire.to)}{" "}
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
                </p>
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
