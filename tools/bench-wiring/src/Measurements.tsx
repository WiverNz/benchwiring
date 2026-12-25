import { useEffect, useRef, useState } from "react";
import { ImagePlus, Ruler, Trash2 } from "lucide-react";
import { readCapture, type Capture } from "./capture.ts";
import { Trace } from "./Trace";
import { DmmPanel } from "./DmmPanel.tsx";
import { local, locale, message, num, ui } from "./i18n.ts";
import { endpoint, model, type Diagram, type Step } from "./model.ts";
import {
  channelContact,
  compareReading,
  expectedTrace,
  meterContacts,
  outcomes,
  quantities,
  threads,
  verdicts,
  wiringKey,
  type Measurement,
  type MeasurementInput,
  type Quantity,
  type Source,
} from "./measurements.ts";

const when = (v: string) =>
  new Date(v).toLocaleString(locale, { dateStyle: "medium", timeStyle: "short" });
export function readingOf(m: Pick<Measurement, "value" | "unit" | "state">) {
  return m.value !== undefined ? num(m.value) + " " + m.unit : m.state ? ui("display." + m.state) : "";
}
// The local clock in the format of a datetime-local field.
const clock = () => {
  const t = new Date();
  return new Date(t.getTime() - t.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
};

// Real results next to the illustrated expectation. Records belong to a saved
// revision, so an unsaved drawing cannot receive one.
export function Measurements({
  source,
  dirty,
  base,
  view,
  step,
  index,
  role,
  openCopy,
}: {
  source?: Source;
  dirty: boolean;
  base: Diagram;
  view: Diagram;
  step?: Step;
  index: number;
  role: (key: string) => string;
  openCopy: (d: Diagram) => void;
}) {
  const history = useRef<HTMLDialogElement>(null);
  const [list, setList] = useState<Measurement[]>([]);
  const [error, setError] = useState("");
  const [capture, setCapture] = useState<Capture>();
  const [pictures, setPictures] = useState<File[]>([]);
  const [busy, setBusy] = useState(false);
  const [form, setForm] = useState<Partial<Record<keyof MeasurementInput, string>>>();
  const key = source && source.kind + ":" + source.id;
  const url = source && "/api/measurements?kind=" + source.kind + "&id=" + encodeURIComponent(source.id);
  async function request(path: string, opts?: RequestInit) {
    const r = await fetch(path, opts);
    if (r.status === 204) return;
    const body = await r.json();
    if (!r.ok) throw Error(body.error?.message || "Request failed");
    return body;
  }
  useEffect(() => {
    let live = true;
    setList([]);
    setError("");
    if (url)
      request(url).then(
        (v) => live && setList(v),
        (e) => live && setError(e.message),
      );
    return () => {
      live = false;
    };
  }, [url, source?.revision]);
  const dmm = (
    <DmmPanel source={source} dirty={dirty} view={view} step={step} index={index} saved={(m) => setList((v) => [m, ...v])} />
  );
  if (!source) return dmm;
  const name = JSON.stringify(step?.title);
  const here = list.filter((m) => (step ? !!m.step && JSON.stringify(m.step.title) === name : !m.step));
  const wiring = wiringKey(base, step);
  function open() {
    const { from = "", to = "" } = meterContacts(view, step);
    const meter = view.devices.find((x) => x.id === step?.meter);
    // Only the setup is suggested. The reading always starts empty.
    setForm({ from, to, instrument: meter ? model(meter).name : "", power: "unknown", measuredAt: clock() });
  }
  function close() {
    setForm(undefined);
    setCapture(undefined);
    setPictures([]);
  }
  async function load(files: File[]) {
    if (!files.length) return;
    setBusy(true);
    try {
      const data = await readCapture(
        files.map((f) => ({ name: f.name, size: f.size, bytes: () => f.arrayBuffer() })),
      );
      for (const c of data.channels) {
        const at = channelContact(view, step, c.name);
        if (at) c.at = at;
      }
      setCapture(data);
      setForm({ instrument: data.instrument, power: "unknown" });
      setError("");
    } catch (e) {
      setError((e as Error).message);
    }
    setBusy(false);
  }
  const isImage = (f: File) => ["image/png", "image/jpeg", "image/webp"].includes(f.type);
  async function attach(id: string, files: File[]) {
    let saved: Measurement | undefined;
    for (const f of files)
      saved = await request("/api/measurements/" + id + "/attachments", {
        method: "POST",
        headers: { "Content-Type": f.type },
        body: f,
      });
    if (saved) setList((v) => v.map((m) => (m.id === id ? saved : m)));
  }
  const set = (field: keyof MeasurementInput) => (e: { target: { value: string } }) =>
    setForm((f) => ({
      ...f,
      [field]: e.target.value,
      ...(field === "quantity" && { unit: "", value: "", state: "" }),
      ...(field === "state" && e.target.value && { value: "", unit: "" }),
    }));
  const quantity = form?.quantity as Quantity | undefined;
  async function save() {
    const f = form!;
    const text = (v?: string) => v?.trim() || undefined;
    const value = f.value?.trim() ? Number(f.value.replace(",", ".")) : undefined;
    const input = {
      source,
      step: step && index + 1,
      quantity: text(f.quantity),
      value,
      unit: value === undefined ? undefined : text(f.unit),
      state: text(f.state),
      from: text(f.from),
      to: text(f.to),
      instrument: text(f.instrument),
      power: f.power,
      measuredAt: f.measuredAt ? new Date(f.measuredAt).toISOString() : undefined,
      verdict: text(f.verdict),
      note: text(f.note),
      capture,
    };
    try {
      const saved = await request("/api/measurements", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(input),
      });
      setList((v) => [saved, ...v]);
      const added = pictures;
      close();
      setError("");
      // The reading is already safe if an image fails.
      await attach(saved.id, added);
    } catch (e) {
      setError((e as Error).message);
    }
  }
  async function stored(m: Measurement) {
    try {
      const diagram = await request("/api/measurements/" + m.id + "/diagram");
      history.current?.close();
      openCopy(diagram);
    } catch (e) {
      setError((e as Error).message);
    }
  }
  async function remove(m: Measurement) {
    if (!confirm(ui("Delete this measurement? This cannot be undone."))) return;
    try {
      await request("/api/measurements/" + m.id, { method: "DELETE" });
      setList((v) => v.filter((o) => o !== m));
    } catch (e) {
      setError((e as Error).message);
    }
  }
  const choose = (field: keyof MeasurementInput, label: string, options: [string, string][], empty?: string) => (
    <label>
      {ui(label)}
      <select name={field} value={form?.[field] || ""} onChange={set(field)}>
        {empty !== undefined && <option value="">{empty}</option>}
        {options.map(([v, t]) => (
          <option key={v} value={v}>
            {t}
          </option>
        ))}
      </select>
    </label>
  );
  function compared(m: Measurement) {
    const c = compareReading(m, step, wiring);
    if (!c) return null;
    const [lo, hi, unit] = c.limits!;
    const range = lo === undefined ? "≤ " + num(hi!) : hi === undefined ? "≥ " + num(lo) : num(lo) + " … " + num(hi);
    return (
      <div data-compare={c.result}>
        {ui({ inside: "Inside the expected range", outside: "Outside the expected range", none: "Not compared with the expected range" }[c.result])}{" "}
        {range} {unit}
        {c.reason && ". " + ui(c.reason)}
      </div>
    );
  }
  return (
    <section className="measured" data-measurements={key} aria-label={ui("Measured results")}>
      {dmm}
      <div className="line">
        <strong>
          <Ruler /> {ui("Measured results")} {here.length > 0 && `(${here.length})`}
        </strong>
        {!form && (
          <button type="button" disabled={dirty} title={dirty ? ui("Save the diagram first") : undefined} onClick={open}>
            {ui("Record a result")}
          </button>
        )}
      </div>
      {!form && (
        <label className="button" aria-disabled={dirty || busy}>
          {ui(busy ? "Reading the capture" : "Import a scope capture")}
          <input
            type="file"
            name="capture"
            multiple
            accept=".json,.u16le,.csv"
            disabled={dirty || busy}
            title={ui("Select metadata.json and the sample files of one capture folder")}
            onChange={(e) => {
              const files = [...(e.target.files || [])];
              e.target.value = "";
              load(files);
            }}
          />
        </label>
      )}
      {list.length > here.length && (
        <button type="button" onClick={() => history.current?.showModal()}>
          {ui("All results of this diagram")} ({list.length})
        </button>
      )}
      <dialog ref={history} className="previews measured" aria-label={ui("All results of this diagram")}>
        <div className="line">
          <h1>{ui("All results of this diagram")}</h1>
          <button type="button" onClick={() => history.current?.close()}>
            {ui("Close")}
          </button>
        </div>
        {threads(list).map((g) => (
          <section key={g.quantity + g.at} data-thread={g.quantity + " " + (g.at || "")}>
            <h2>
              {g.at ? [g.at.replace(":", " · "), role(g.at)].filter(Boolean).join(" · ") : ui("No contact named")} · {ui("measured." + g.quantity)}
            </h2>
            {g.records.map((m) => {
              const channel = m.capture?.channels.find((c) => c.at === g.at) || m.capture?.channels[0];
              return (
                <article key={m.id} data-history={m.id}>
                  <div>
                    <strong>
                      {channel
                        ? num(Number(channel.min.toFixed(3))) + " V … " + num(Number(channel.max.toFixed(3))) + " V"
                        : readingOf(m)}
                      {m.to && <span> ↔ {m.to.replace(":", " · ")}</span>}
                    </strong>
                    <div>
                      {when(m.measuredAt || m.createdAt)} · {ui("Power")} {ui(m.power === "unknown" ? "Unknown" : m.power.toUpperCase())}
                    </div>
                    <div>
                      {m.step ? ui("Step") + " " + m.step.index + " · " + local(m.step.title) : ui("Shared wiring")}
                      {m.step && !base.steps.some((s) => JSON.stringify(s.title) === JSON.stringify(m.step!.title)) && (
                        <span data-removed-step> · {ui("This step no longer exists.")}</span>
                      )}
                    </div>
                    {m.note && <p>{local(m.note)}</p>}
                  </div>
                  <button type="button" onClick={() => stored(m)}>
                    {ui("Open the diagram of that time")}
                  </button>
                </article>
              );
            })}
          </section>
        ))}
      </dialog>
      {dirty && <small>{ui("Save the diagram first")}</small>}
      {!here.length && !form && <small>{ui("Nothing has been measured here yet.")}</small>}
      {form && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            save();
          }}
        >
          {capture && (
            <>
              <Trace capture={capture} expected={expectedTrace(step, capture)} />
              {capture.channels.map((c, i) => (
                <label key={c.name}>
                  {c.name} · {num(Number(c.min.toFixed(3)))} V … {num(Number(c.max.toFixed(3)))} V · {ui("probe tip at")}
                  <input
                    name={"at-" + c.name}
                    list="measuredContacts"
                    autoComplete="off"
                    value={c.at || ""}
                    onChange={(e) =>
                      setCapture({
                        ...capture,
                        channels: capture.channels.map((o, j) => (j === i ? { ...o, at: e.target.value || undefined } : o)),
                      })
                    }
                  />
                </label>
              ))}
            </>
          )}
          {!capture && choose("quantity", "Quantity", Object.keys(quantities).map((q) => [q, ui("measured." + q)]), ui("Note only"))}
          {quantity && quantity !== "continuity" && (
            <div className="pair">
              <label>
                {ui("Value you read")}
                <input
                  name="value"
                  inputMode="decimal"
                  autoComplete="off"
                  pattern="\s*[+\-]?\d+([.,]\d+)?\s*"
                  value={form.value || ""}
                  disabled={!!form.state}
                  required={!form.state}
                  onChange={set("value")}
                />
              </label>
              <label>
                {ui("Unit")}
                <select name="unit" value={form.unit || ""} required={!form.state} disabled={!!form.state} onChange={set("unit")}>
                  <option value="" />
                  {quantities[quantity].map((u) => (
                    <option key={u}>{u}</option>
                  ))}
                </select>
              </label>
            </div>
          )}
          {quantity && outcomes[quantity].length > 0 &&
            choose("state", "Display shows", outcomes[quantity].map((v) => [v, ui("display." + v)]), quantity === "continuity" ? "" : ui("A number"))}
          {quantity && (
            <div className="pair">
              {(["from", "to"] as const).map((side) => (
                <label key={side}>
                  {ui(side === "from" ? "Red lead at" : "Black lead at")}
                  <input name={side} list="measuredContacts" required autoComplete="off" value={form[side] || ""} onChange={set(side)} />
                </label>
              ))}
            </div>
          )}
          <datalist id="measuredContacts">
            {view.devices.flatMap((x) =>
              model(x).pins.map((p) => <option key={endpoint(x, p)} value={endpoint(x, p)}>{p.label}</option>),
            )}
          </datalist>
          <div className="pair">
            {choose("power", "Power during the measurement", [["unknown", ui("Unknown")], ["off", ui("OFF")], ["on", ui("ON")]])}
            {choose("verdict", "Your verdict", verdicts.map((v) => [v, ui("verdict." + v)]), ui("None"))}
          </div>
          <div className="pair">
            <label>
              {ui("Instrument")}
              <input name="instrument" maxLength={120} value={form.instrument || ""} onChange={set("instrument")} />
            </label>
            {capture?.capturedAt ? (
              <label>
                {ui("Measured at")}
                <output>{when(capture.capturedAt)}</output>
              </label>
            ) : (
              <label>
                {ui("Measured at")}
                <input name="measuredAt" type="datetime-local" value={form.measuredAt || ""} onChange={set("measuredAt")} />
              </label>
            )}
          </div>
          <label>
            {ui("Note")}
            <textarea name="note" rows={2} required={!quantity && !capture} value={form.note || ""} onChange={set("note")} />
          </label>
          <label>
            {ui("Photos or screenshots")}
            <input
              name="images"
              type="file"
              multiple
              accept="image/png,image/jpeg,image/webp"
              onChange={(e) => setPictures([...(e.target.files || [])].filter(isImage))}
            />
          </label>
          <div className="line">
            <button type="button" onClick={close}>
              {ui("Cancel")}
            </button>
            <button className="primary">{ui("Save result")}</button>
          </div>
        </form>
      )}
      {error && <p className="error" role="alert">{message(error)}</p>}
      {here.map((m) => (
        <article key={m.id} data-measurement={m.id}>
          <div>
            <small className="tag">{ui("MEASURED")}</small>
            {m.quantity && (
              <strong>
                {readingOf(m)} <span>{ui("measured." + m.quantity)}</span>
              </strong>
            )}
            {compared(m)}
            {m.from && m.to && (
              <div>
                {[m.from, m.to].map((k) => [k.replace(":", " · "), role(k)].filter(Boolean).join(" · ")).join(" ↔ ")}
              </div>
            )}
            <div>
              {when(m.measuredAt || m.createdAt)} · {ui("Power")} {ui(m.power === "unknown" ? "Unknown" : m.power.toUpperCase())}
              {m.instrument && " · " + m.instrument}
              {m.recordedBy && " · " + m.recordedBy}
            </div>
            {m.capture && (
              <>
                <Trace capture={m.capture} expected={expectedTrace(step, m.capture)} />
                {m.capture.channels.map((c) => (
                  <div key={c.name} data-channel-result={c.name}>
                    <b>{c.name}</b> {c.at && [c.at.replace(":", " · "), role(c.at)].filter(Boolean).join(" · ")}{" "}
                    {num(Number(c.min.toFixed(3)))} V … {num(Number(c.max.toFixed(3)))} V
                  </div>
                ))}
              </>
            )}
            {!!m.attachments?.length && (
              <div className="pictures">
                {m.attachments.map((a) => {
                  const href = "/api/measurements/" + m.id + "/attachments/" + a.name;
                  return (
                    <a key={a.name} href={href} target="_blank" rel="noreferrer">
                      <img src={href} alt={ui("Photo of the measurement")} loading="lazy" />
                    </a>
                  );
                })}
              </div>
            )}
            {m.verdict && <div data-verdict={m.verdict}>{ui("Your verdict")}: {ui("verdict." + m.verdict)}</div>}
            {m.note && <p>{local(m.note)}</p>}
            {m.wiring !== wiring && (
              <div className="stale" data-stale>
                {ui("The wiring has changed since this measurement.")}
              </div>
            )}
          </div>
          <div className="tools">
            <label className="button" title={ui("Add a photo")}>
              <ImagePlus />
              <input
                type="file"
                name="addImages"
                aria-label={ui("Add a photo")}
                multiple
                accept="image/png,image/jpeg,image/webp"
                onChange={(e) => {
                  const files = [...(e.target.files || [])].filter(isImage);
                  e.target.value = "";
                  attach(m.id, files).then(() => setError(""), (err) => setError(err.message));
                }}
              />
            </label>
            <button type="button" title={ui("Delete")} aria-label={ui("Delete")} onClick={() => remove(m)}>
              <Trash2 />
            </button>
          </div>
        </article>
      ))}
    </section>
  );
}
