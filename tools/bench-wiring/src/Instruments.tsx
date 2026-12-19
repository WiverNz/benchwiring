import { local, ui, technical } from "./i18n.ts";
import { ContinuityIndicator } from "./Expected";
import { activeOutput, outputDevice, type Output, type Reading } from "./outputs.ts";
import { ChevronLeft, ChevronRight, Maximize2 } from "lucide-react";
import { useId, useState, useRef } from "react";
import { control, dialForMode, panels, type Settings, modeForDial } from "./controls.ts";
import { panelFaces } from "./components/hardware/faces.ts";
import { partOf } from "./components/hardware/registry.ts";
import type { Device, Diagram } from "./model.ts";

export function panelState(x: Device, d: Diagram, index: number, n: number) {
  const settings = { ...x.settings };
  const step = d.steps[index];
  if (!step) return { s: settings };
  // Each guide step can be opened directly. Replay scope/probe targets and explicit meter plugs,
  // never the leads or a previous meter reading.
  for (let i = 0; i <= index; i++) {
    const s = d.steps[i];
    if (i === index && x.type === "meter" && s.meter === x.id)
      settings.dial =
        x.settings?.dial && modeForDial(x.settings.dial) === s.mode
          ? x.settings.dial
          : dialForMode[s.mode!];
    const actions = s.actions || [];
    for (const a of i === index ? actions.slice(0, n + 1) : actions) {
      if (
        a.device !== x.id ||
        (i < index && a.control === "screen" && s.preview)
      )
        continue;
      if (
        x.type === "meter" &&
        i < index &&
        !["10A", "mA", "COM", "VΩ"].includes(a.control)
      )
        continue;
      if (x.type === "scope" && a.control === "single")
        settings.runStop = "armed";
      if (a.control.startsWith("dial.")) settings.dial = a.control.slice(5);
      if (a.value) settings[a.control] = a.value;
    }
  }
  // Explicit local panel targets take precedence over settings replayed from earlier steps.
  const override = step.layout?.devices?.find((change) => change.id === x.id);
  if (override?.settings) Object.assign(settings, override.settings);
  if (override?.ratio) settings.ratio = override.ratio + "X";
  if (x.type === "meter") {
    if (step.meter === x.id && step.preview?.kind === "meter") {
      settings.dial = step.preview.dial;
      delete settings.display;
      const red =
        step.preview.dial === "10A"
          ? "10A"
          : step.mode === "current"
            ? "mA"
            : "VΩ";
      for (const pin of ["10A", "mA", "VΩ"])
        if (pin !== red) delete settings[pin];
    }
    for (const wire of d.wires.filter(
      (w) => w.kind === "circuit" || step.leads.includes(w.id),
    )) {
      for (const k of [wire.from, wire.to])
        if (k.startsWith(x.id + ":")) settings[k.split(":")[1]] = "plugged";
    }
  }
  const output =
    x.id === outputDevice(step) ? activeOutput(step, n) : undefined;
  if (!output && step.preview?.kind === "scope" && step.preview.device === x.id)
    delete settings.screen;

  if (output?.kind === "scope") {
    for (let i = 1; i <= 4; i++)
      settings["channel" + i] = output.channels.some((c) => c.channel === i)
        ? "on"
        : "off";
    for (const c of output.channels)
      settings["scale" + c.channel] = c.vDiv + " V/div";
    settings.timebase = output.timeDiv + " s/div";
    if (output.trigger) {
      settings.trigger = "CH" + output.trigger.source;
      settings.slope = output.trigger.edge;
      settings.level = output.trigger.level + " V";
    }
  }
  // Before its result stage, the step's meter still shows what to expect.
  const pending =
    !output && step.meter === x.id && step.preview?.kind === "meter"
      ? step.preview
      : undefined;
  return { s: settings, output, pending };
}
export function Instrument({
  d,
  s,
  output,
  pending,
  active,
}: {
  d: Device;
  s: Settings;
  output?: Output;
  pending?: Reading;
  active?: string;
}) {
  const panel = panels[d.type],
    Draw = panelFaces[d.type],
    id = useId(),
    paint = `url(#${id})`;
  const current = control(d.type, active || "");
  const moveClip = d.clipPosition
    ? `translate(${d.clipPosition[0] - 152} ${d.clipPosition[1] - 58})`
    : undefined;
  return (
    <g fontFamily="Arial,sans-serif">
      <defs>
        <linearGradient id={id} x1="0" x2="0.68" y1="0" y2="1">
          <stop stopColor="#fafafa" />
          <stop offset=".48" stopColor="#e9e9ea" />
          <stop offset=".75" stopColor="#fdfdfd" />
          <stop offset="1" stopColor="#b9c0c6" />
        </linearGradient>
      </defs>
      <Draw d={d} s={s} output={output} pending={pending} paint={paint} />
      {Object.entries(panel.controls).map(([key, t]) =>
        /^scale\d$/.test(key) ? null : (
          <rect
            key={key}
            data-control={key}
            transform={key === "clip" ? moveClip : undefined}
            data-device={d.id}
            x={t.x - t.w / 2}
            y={t.y - t.h / 2}
            width={t.w}
            height={t.h}
            rx={4}
            fill="transparent"
          >
            <title>
              {technical(t.label)}
              {s[key] ? " · " + ui(s[key]) : ""}
            </title>
          </rect>
        ),
      )}
      {current &&
        [10, 5].map((w, i) => (
          <rect
            key={i}
            data-focus={active}
            transform={active === "clip" ? moveClip : undefined}
            pointerEvents="none"
            x={current.x - current.w / 2 - 4}
            y={current.y - current.h / 2 - 4}
            width={current.w + 8}
            height={current.h + 8}
            fill="none"
            stroke={i ? "#ff7b13" : "#652509"}
            strokeWidth={d.type === "probe" ? w / 3 : w}
            rx={8}
          />
        ))}
    </g>
  );
}
export function Lens({
  d,
  s,
  output,
  pending,
  active,
  choose,
  full = false,
}: {
  d: Device;
  s: Settings;
  output?: Output;
  pending?: Reading;
  active?: string;
  choose?: (key: string) => void;
  full?: boolean;
}) {
  const [toggle, set] = useState(false);
  const panel = panels[d.type],
    t = control(d.type, active || "");
  const detail = t && (full ? toggle : !toggle);
  const wholeDial = d.type === "meter" && !!active?.startsWith("dial");
  const w = wholeDial && detail
    ? 400
    : detail
    ? Math.min(
        panel.w,
        Math.max(
          partOf(d.type)?.lens ?? 206,
          t.w * 1.35,
          t.h * 1.85,
        ),
      )
    : panel.w;
  const h = detail ? Math.min(panel.h, w * 0.66) : panel.h;
  const [fx, fy] = wholeDial ? [262, 505] : [t?.x ?? 0, t?.y ?? 0];
  const x = detail ? Math.max(0, Math.min(panel.w - w, fx - w / 2)) : 0;
  const y = detail ? Math.max(0, Math.min(panel.h - h, fy - h / 2)) : 0;
  const dialog = useRef<HTMLDialogElement>(null);
  const [large, expand] = useState(false);
  const screen = (
    <svg
      className={choose ? "editable" : ""}
      key={String(!!detail)}
      viewBox={`${x - 4} ${y - 4} ${w + 8} ${h + 8}`}
      onClick={(e) => {
        const key = (e.target as SVGElement).dataset.control;
        if (key) choose?.(key);
      }}
    >
      <Instrument
        d={d.clipPosition ? { ...d, clipPosition: undefined } : d}
        s={s}
        output={output}
        pending={pending}
        active={active}
      />
    </svg>
  );
  return (
    <div className="lens" role="group" aria-label={ui("Instrument preview")}>
      <div className="line">
        <small>{ui("ILLUSTRATION · NOT LIVE")}</small>
        <div className="pair">
          {t && (
            <button onClick={() => set(!toggle)}>
              {detail ? ui("Full panel") : ui("Magnify")}
            </button>
          )}
          <button
            title={ui("Enlarge")}
            aria-label={ui("Enlarge")}
            aria-haspopup="dialog"
            onClick={() => {
              expand(true);
              dialog.current?.showModal();
            }}
          >
            <Maximize2 />
          </button>
        </div>
      </div>
      {screen}
      <dialog
        ref={dialog}
        className="instrumentZoom"
        aria-label={ui("Instrument preview")}
        onClose={() => expand(false)}
      >
        <div className="line">
          {ui("ILLUSTRATION · NOT LIVE")}
          <button onClick={() => dialog.current?.close()}>
            {ui("Close preview")}
          </button>
        </div>
        {large && screen}
      </dialog>
    </div>
  );
}
export function PanelEditor({
  d,
  active,
  choose,
  change,
}: {
  d: Device;
  active?: string;
  choose: (k: string) => void;
  change: (props: Partial<Device>) => void;
}) {
  const panel = panels[d.type];
  if (!panel) return null;
  const id = active || "",
    t = control(d.type, id);
  const field = id.startsWith("dial.") ? "dial" : id;
  const spec = control(d.type, field);
  const val = d.settings?.[field] || "";
  function update(v: string) {
    const settings = { ...d.settings };
    if (v.trim()) settings[field] = v;
    else delete settings[field];
    const props: Partial<Device> = { settings };
    if (field === "ratio") {
      props.ratio = v === "1X" ? 1 : 10;
      delete settings.ratio;
    }
    if (field === "dial") props.mode = modeForDial(v);
    change(props);
  }
  return (
    <div className="config">
      <strong>
        {d.id} · {ui("Intended controls")}
      </strong>
      <Lens
        key={id}
        d={d}
        s={d.settings || {}}
        active={id}
        choose={choose}
        full={!id}
      />
      {id === "verticalScale" && (
        <div className="pair">
          {[1, 2, 3, 4].map((i) => (
            <button key={i} onClick={() => choose("scale" + i)}>
              CH{i}
            </button>
          ))}
        </div>
      )}
      <select
        aria-label={ui("Panel control")}
        value={id}
        onChange={(e) => choose(e.target.value)}
      >
        <option value="">{ui("Click a control or choose one")}</option>
        {Object.entries(panel.controls).map(([k, a]) => (
          <option key={k} value={k}>
            {technical(a.label)}
          </option>
        ))}
      </select>
      {t && spec && (
        <>
          <label>
            {spec.options ? ui("Intended value") : ui("Setting or instruction")}
          </label>
          {spec.options ? (
            <select
              aria-label={ui("Intended value")}
              value={field === "ratio" ? (d.ratio || 10) + "X" : val}
              onChange={(e) => update(e.target.value)}
            >
              {field !== "ratio" && (
                <option value="">{ui("Unspecified")}</option>
              )}
              {spec.options.map((v) => (
                <option key={v} value={v}>
                  {ui(v)}
                </option>
              ))}
            </select>
          ) : (
            <input
              aria-label={ui("Setting or instruction")}
              placeholder={technical(t.label)}
              value={val}
              onChange={(e) => update(e.target.value)}
            />
          )}
          {id.startsWith("dial.") && (
            <button onClick={() => update(id.slice(5))}>
              {ui("Set selector to")} {t.label.split(" · ")[1]}
            </button>
          )}
        </>
      )}
    </div>
  );
}
export function GuidePanel({
  children,
  diagram,
  index,
  n,
  go,
  choose,
}: {
  children: React.ReactNode;
  choose: (id: string, key: string) => void;
  diagram: Diagram;
  index: number;
  n: number;
  go: (n: number) => void;
}) {
  const step = diagram.steps[index],
    devices = diagram.devices;
  const actions = step.actions || [];
  const a = actions[n];
  if (!a) return children;
  const d = devices.find((x) => x.id === a.device)!;
  const spec = control(d.type, a.control)!;
  const s = panelState(d, diagram, index, n);
  return (
    <div className="guidePanel">
      <div className="line">
        <small>
          {ui("Action")} {n + 1} {ui("of")} {actions.length}
        </small>
        <div className="pair">
          <button
            disabled={!n}
            onClick={() => go(n - 1)}
            title={ui("Previous action") + " (←)"}
            aria-label={ui("Previous action")}
          >
            <ChevronLeft />
          </button>
          <button
            className="primary"
            title={ui("Next action") + " (→)"}
            aria-label={ui("Next action")}
            disabled={n === actions.length - 1}
            onClick={() => go(n + 1)}
          >
            <ChevronRight />
          </button>
        </div>
      </div>
      <strong>
        {d.id} · {technical(spec.label)}
        {a.value ? " · " + ui(a.value) : ""}
      </strong>
      <p className="instruction" aria-live="polite">
        {local(a.instruction)}
        {step.mode === "continuity" && step.meter === a.device && a.control === "select" && (
          <ContinuityIndicator />
        )}
      </p>
      {children}
      <Lens
        key={index + "-" + n}
        d={d}
        {...s}
        active={a.control}
        choose={(key) => choose(d.id, key)}
        full={a.focus === "panel"}
      />
    </div>
  );
}
