import { useEffect, useState } from "react";
import { Bot, Gauge } from "lucide-react";
import { num, ui } from "./i18n.ts";
import type { Diagram, Step } from "./model.ts";
import { meterContacts, type Measurement, type Source } from "./measurements.ts";

type Reading = {
  function: string; display: string; value: number | null; base_value: number | null; overload: boolean;
  unit: string; base_unit: string; derived_range: string | null;
  flags: Record<"auto" | "hold" | "rel" | "min" | "max" | "low_battery" | "usb", boolean>;
};
type Current = {
  state: "unknown" | "connected" | "live" | "stale" | "disconnected";
  reason: string | null; port: string | null; ageMs: number | null;
  reading: Reading | null; lastReading: Reading | null; qualifiers: string[]; usable: boolean; unpoweredOnly: boolean; recording: string[];
  latest?: { id: string; label: string | null; by: "person" | "agent" | null; step: number | null; status: string; stoppedAt: string | null; stoppedMsAgo: number | null; savedAs: string | null; frames: number; valid: number } | null;
  bridge: { running: boolean; pid: number | null; version: string | null };
};
type Entry = { at: string; reading: Reading | null };
type Series = { id: string; status: string; end: string | null; stoppedAt: string | null; stats: { frames: number; valid: number; min: number | null; max: number | null; avg: number | null; baseUnit: string | null; evidenceOk: boolean; problems: string[] } };
const api = "/api/instruments/p4390";

async function call(path: string, body?: unknown) {
  const r = await fetch(path, body === undefined ? undefined : { method: "POST", headers: { "Content-Type": "application/json", "Idempotency-Key":crypto.randomUUID() }, body: JSON.stringify(body) });
  const v = await r.json();
  if (!r.ok) throw Error(v.error?.message || "Request failed");
  return v;
}

// Last minute of numeric readings of the shown function, as a small line.
function Chart({ entries, fn }: { entries: Entry[]; fn?: string }) {
  const pts = entries.filter((e) => e.reading && e.reading.function === fn && !e.reading.overload).map((e) => [Date.parse(e.at), e.reading!.base_value!]);
  if (pts.length < 2) return <svg className="dmm-chart" viewBox="0 0 200 40" aria-hidden />;
  const t0 = Date.now() - 60000;
  const vs = pts.map((p) => p[1]);
  const lo = Math.min(...vs), hi = Math.max(...vs), span = hi - lo || Math.abs(hi) || 1;
  const d = pts.map(([t, v], i) => (i ? "L" : "M") + (((t - t0) / 60000) * 200).toFixed(1) + " " + (36 - ((v - lo) / span) * 32).toFixed(1)).join(" ");
  return (
    <svg className="dmm-chart" viewBox="0 0 200 40" role="img" aria-label={ui("Last minute")}>
      <path d={d} fill="none" stroke="currentColor" strokeWidth="1.5" />
      <text x="2" y="9">{num(Number(hi.toPrecision(4)))}</text>
      <text x="2" y="39">{num(Number(lo.toPrecision(4)))}</text>
    </svg>
  );
}

// Live PeakTech P 4390 readings from the Rhizo Edge bench-dmm bridge. A series
// becomes a result only with contacts the person confirms.
export function DmmPanel({ source, dirty, view, step, index, saved }: {
  source?: Source; dirty: boolean; view: Diagram; step?: Step; index: number; saved: (m: Measurement) => void;
}) {
  const [now, setNow] = useState<Current>();
  const [entries, setEntries] = useState<Entry[]>([]);
  const [series, setSeries] = useState<Series>();
  const [form, setForm] = useState<{ from: string; to: string; power: string; probed: string; criterion: string; confirmed: boolean }>();
  const [error, setError] = useState("");
  useEffect(() => {
    let live = true;
    const tick = () =>
      Promise.all([call(api + "/current"), call(api + "/history?seconds=60")]).then(
        ([c, h]) => live && (setNow(c), setEntries(h)),
        () => live && setNow(undefined),
      );
    tick();
    const t = setInterval(tick, 1000);
    return () => {
      live = false;
      clearInterval(t);
    };
  }, []);
  useEffect(() => {
    if (series && !series.stoppedAt) call(api + "/series/" + series.id).then(setSeries, () => {});
  }, [now]);
  if (!now || now.state === "unknown") return null;
  const r = now.reading ?? now.lastReading;
  const fn = r?.function;
  const resistive = now.unpoweredOnly;
  // A series of someone else: an agent through the API, or another window.
  const other = now.latest && now.latest.id !== series?.id ? now.latest : undefined;
  const busy = !!other && !other.stoppedAt;
  // What an agent saved stays in view for a while after it stopped.
  const done = other?.by === "agent" && other.savedAs && (other.stoppedMsAgo ?? Infinity) < 30 * 60000 ? other : undefined;
  function open() {
    const { from = "", to = "" } = meterContacts(view, step);
    // The drawing only suggests the contacts; the person confirms them.
    setForm({ from, to, power: "unknown", probed: "unknown", criterion: "", confirmed: false });
  }
  async function start() {
    try {
      const f = form!;
      setSeries(await call(api + "/series", {
        label: "step-" + (step ? index + 1 : "shared"),
        source: source && {revision:source.revision,run:source.run,step:step?.id},
        ...(f.confirmed && f.from && f.to && { from: f.from, to: f.to }),
        power: f.power,
        probed: f.probed,
        ...(f.criterion.trim() && { criterion: f.criterion.trim() }),
      }));
      setError("");
    } catch (e) {
      setError((e as Error).message);
    }
  }
  async function stop() {
    try {
      setSeries(await call(api + "/series/" + series!.id + "/stop", {}));
    } catch (e) {
      setError((e as Error).message);
    }
  }
  async function keep() {
    try {
      saved(await call(api + "/series/" + series!.id + "/measurement", {}));
      setSeries(undefined);
      setForm(undefined);
      setError("");
    } catch (e) {
      setError((e as Error).message);
    }
  }
  const st = series?.stats;
  return (
    <section className="dmm" data-dmm={now.state} aria-label={ui("Multimeter")}>
      <div className="line">
        <strong>
          <Gauge /> PeakTech P 4390
        </strong>
        <span data-state={now.state} title={now.bridge.running ? "bench-dmm " + now.bridge.version + " · pid " + now.bridge.pid : ui("bench-dmm bridge is not running")}>
          {ui("dmm." + now.state)}{now.port && " · " + now.port}
        </span>
      </div>
      {r && (
        <div className={"dmm-value" + (now.reading ? "" : " old")}>
          <b>{r.display}</b> {r.unit}
          <small>
            {ui("dmm." + r.function)}
            {r.derived_range && " · " + ui("range {0} (derived)", r.derived_range)}
            {" · " + (r.flags.auto ? "AUTO" : ui("manual range"))}
          </small>
        </div>
      )}
      {now.qualifiers.map((q) => (
        <span key={q} className="dmm-flag">{q}</span>
      ))}
      {now.state !== "live" && now.reason && <small>{now.reason}</small>}
      {!now.reading && r && <small>{ui("Last value, not current")}</small>}
      {resistive && <small className="dmm-warn">{ui("Resistance, continuity and diode only on contacts confirmed to carry no voltage.")}</small>}
      <Chart entries={entries} fn={fn} />
      {busy && (
        <div className="dmm-series" data-recording-by={other.by ?? "unknown"}>
          <strong>
            {other.by === "agent" && <Bot />} {ui(other.by === "agent" ? "Recording by an agent" : "A series is recording in another window")}
          </strong>
          <div>
            {[other.label, other.step && ui("Step") + " " + other.step, other.valid + "/" + other.frames + " " + ui("frames")].filter(Boolean).join(" · ")}
          </div>
        </div>
      )}
      {done && !busy && (
        <small data-saved-by="agent">
          <Bot /> {done.step ? ui("Saved as result of step {0}", String(done.step)) : ui("Saved as result")}
          {done.label && " · " + done.label}
        </small>
      )}
      {source && !dirty && !series && !form && !busy && (
        <button type="button" onClick={open}>{ui("Record a series")}</button>
      )}
      {form && !series && (
        <form className="dmm-form" onSubmit={(e) => (e.preventDefault(), start())}>
          <label>{ui("Red lead")}<input value={form.from} onChange={(e) => setForm({ ...form, from: e.target.value, confirmed: false })} /></label>
          <label>COM<input value={form.to} onChange={(e) => setForm({ ...form, to: e.target.value, confirmed: false })} /></label>
          <label className="check">
            <input type="checkbox" checked={form.confirmed} onChange={(e) => setForm({ ...form, confirmed: e.target.checked })} />
            {ui("I confirm the leads are on these contacts")}
          </label>
          <label>{ui("Power")}
            <select value={form.power} onChange={(e) => setForm({ ...form, power: e.target.value })}>
              <option value="unknown">{ui("Unknown")}</option>
              <option value="off">{ui("OFF")}</option>
              <option value="on">{ui("ON")}</option>
            </select>
          </label>
          <label>{ui("Voltage at the probed contacts")}
            <select value={form.probed} onChange={(e) => setForm({ ...form, probed: e.target.value })}>
              <option value="unknown">{ui("Unknown")}</option>
              <option value="unpowered">{ui("None, checked")}</option>
              <option value="powered">{ui("Present")}</option>
            </select>
          </label>
          <label>{ui("Criterion")}<input value={form.criterion} onChange={(e) => setForm({ ...form, criterion: e.target.value })} /></label>
          <div className="line">
            <button type="submit" disabled={resistive && form.probed !== "unpowered"}>{ui("Start")}</button>
            <button type="button" onClick={() => setForm(undefined)}>{ui("Cancel")}</button>
          </div>
        </form>
      )}
      {series && st && (
        <div className="dmm-series">
          <div>
            {st.valid}/{st.frames} · min {st.min ?? "-"} · {ui("avg")} {st.avg === null ? "-" : Number(st.avg.toPrecision(5))} · max {st.max ?? "-"} {st.baseUnit ?? ""}
          </div>
          {series.stoppedAt && series.status !== "complete" && <small className="dmm-warn">{series.status}: {series.end}</small>}
          {st.problems.length > 0 && <small className="dmm-warn">{st.problems.join(", ")}</small>}
          <div className="line">
            {!series.stoppedAt ? (
              <button type="button" onClick={stop}>{ui("Stop")}</button>
            ) : (
              <>
                <button type="button" onClick={keep}>{ui("Save as result")}</button>
                <a href={api + "/series/" + series.id} download={"p4390-" + series.id + ".json"}>JSON</a>
                <a href={api + "/series/" + series.id + "?format=csv"}>CSV</a>
                <button type="button" onClick={() => (setSeries(undefined), setForm(undefined))}>{ui("Discard")}</button>
              </>
            )}
          </div>
        </div>
      )}
      {error && <small role="alert">{error}</small>}
    </section>
  );
}
