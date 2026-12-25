import { useLayoutEffect, useRef, useState } from "react";
import type { Diagram, Step } from "./model.ts";
import {
  checkOutput,
  units,
  waves,
  states,
  meterFunctions,
  annunciators,
  readingUnits,
  type Output,
  type Reading,
  type Scope,
  type Trace,
} from "./outputs.ts";
import { modeForDial, diodeTest } from "./controls.ts";
import { ui, errorText } from "./i18n.ts";

function numberField(
  name: string,
  label: string,
  value?: number,
  required = false,
) {
  return (
    <label>
      {label}
      <input
        type="number"
        step="any"
        name={name}
        defaultValue={value}
        required={required}
      />
    </label>
  );
}
function MeterFields({ s, p }: { s: Step; p?: Reading }) {
  const options = (Object.keys(units) as Reading["dial"][]).filter(
    (k) => modeForDial(k) === s.mode,
  );
  const [dial, setDial] = useState(p?.dial || options[0]);
  const [state, setState] = useState<string>(p?.state || "");
  const [fn, setFn] = useState<string>(p?.function || "continuity");
  const diode = dial === "continuity" && fn === diodeTest;
  return (
    <>
      <label>
        {ui("Meter mode")}
        <select
          name="dial"
          value={dial}
          onChange={(e) => setDial(e.target.value as Reading["dial"])}
        >
          {options.map((k) => (
            <option key={k} value={k}>
              {ui(k)}
            </option>
          ))}
        </select>
      </label>
      {dial === "continuity" && (
        <label>
          {ui("Function")}
          <select name="function" value={fn} onChange={(e) => setFn(e.target.value)}>
            {meterFunctions.map((k) => (
              <option key={k} value={k}>
                {ui(k === diodeTest ? "Diode" : "Continuity")}
              </option>
            ))}
          </select>
        </label>
      )}
      <fieldset>
        <legend>{ui("Lit symbols")}</legend>
        {annunciators.map((k) => (
          <label key={k}>
            <input type="checkbox" name="annunciators" value={k} defaultChecked={p?.annunciators?.includes(k)} />
            {k}
          </label>
        ))}
      </fieldset>
      <label>
        {ui("Display")}
        <select
          name="state"
          value={state}
          onChange={(e) => setState(e.target.value)}
        >
          <option value="">{ui("Reading")}</option>
          {states
            .filter(
              (k) =>
                (dial === "continuity" && !diode) ||
                !["continuity", "noTone"].includes(k),
            )
            .map((k) => (
              <option key={k} value={k}>
                {ui(k)}
              </option>
            ))}
        </select>
      </label>
      {!state && (
        <>
          {numberField("value", ui("Reading"), p?.value, true)}
          <label>
            {ui("Unit")}
            <select name="unit" key={dial + fn} defaultValue={p?.unit}>
              {readingUnits({ dial, function: diode ? diodeTest : undefined }).map((k) => (
                <option key={k}>{k}</option>
              ))}
            </select>
          </label>
          {numberField("precision", ui("Decimals"), p?.precision)}
          {numberField("min", "Min", p?.range?.[0])}
          {numberField("max", "Max", p?.range?.[1])}
        </>
      )}
    </>
  );
}
function ScopeFields({ p }: { p?: Scope }) {
  return (
    <>
      {numberField("timeDiv", "s/div", p?.timeDiv, true)}
      <label>
        {ui("Trigger")}
        <select name="source" defaultValue={p?.trigger?.source || ""}>
          <option value="">-</option>
          {[1, 2, 3, 4].map((i) => (
            <option value={i} key={i}>
              CH{i}
            </option>
          ))}
        </select>
      </label>
      {numberField("level", ui("Trigger") + " · V", p?.trigger?.level)}
      {numberField("position", ui("Trigger") + " · 0-1", p?.trigger?.position)}
      <label>
        {ui("Edge")}
        <select name="edge" defaultValue={p?.trigger?.edge}>
          {["rising", "falling"].map((k) => (
            <option key={k} value={k}>
              {ui(k)}
            </option>
          ))}
        </select>
      </label>
      {[1, 2, 3, 4].map((i) => {
        const c = p?.channels.find((x) => x.channel === i);
        return (
          <details key={i} open={!!c}>
            <summary>CH{i}</summary>
            <label>
              {ui("Waveform")}
              <select name={i + "wave"} defaultValue={c?.wave || ""}>
                <option value="">-</option>
                {waves
                  .filter((k) => k !== "custom" || c?.points)
                  .map((k) => (
                    <option key={k} value={k}>
                      {ui(k)}
                    </option>
                  ))}
              </select>
            </label>
            {numberField(i + "vDiv", "V/div", c?.vDiv)}
            {numberField(i + "zeroDiv", "0 V · div", c?.zeroDiv)}
            {numberField(i + "low", "LOW · V", c?.low)}
            {numberField(i + "high", "HIGH · V", c?.high)}
            {numberField(i + "start", ui("Start") + " · s", c?.start)}
            {numberField(i + "duration", ui("duration") + " · s", c?.duration)}
            {numberField(i + "frequency", "Hz", c?.frequency)}
            {numberField(i + "period", ui("Period") + " · s", c?.period)}
            {numberField(i + "duty", ui("Duty cycle") + " · 0-1", c?.duty)}
          </details>
        );
      })}
    </>
  );
}
function readResult(f: FormData, s: Step, source: string): Output {
  const str = (name: string) => String(f.get(name) || "");
  const num = (name: string) =>
    str(name) === "" ? undefined : Number(str(name));
  const prev = s.preview;
  const common = { note: prev?.note, fromAction: num("fromAction") };
  if (source === "meter") {
    const dial = str("dial") as Reading["dial"];
    const lit = f.getAll("annunciators").map(String) as Reading["annunciators"];
    // Continuity is the default and is not written.
    const extra = {
      function: dial === "continuity" && str("function") === diodeTest ? diodeTest : undefined,
      annunciators: lit?.length ? lit : undefined,
    };
    if (str("state"))
      return {
        ...common,
        kind: "meter",
        dial,
        state: str("state") as Reading["state"],
        ...extra,
      };
    return {
      ...common,
      kind: "meter",
      dial,
      ...extra,
      value: num("value"),
      unit: str("unit"),
      precision: num("precision"),
      range: str("min") || str("max") ? [num("min")!, num("max")!] : undefined,
    };
  }
  const channels: Trace[] = [];
  const order =
    prev?.kind === "scope" ? prev.channels.map((c) => c.channel) : [];
  for (const i of new Set([...order, 1, 2, 3, 4])) {
    if (!str(i + "wave")) continue;
    const old =
      prev?.kind === "scope"
        ? prev.channels.find((c) => c.channel === i)
        : undefined;
    const trace: Trace = {
      ...old,
      channel: i,
      wave: str(i + "wave") as Trace["wave"],
      vDiv: num(i + "vDiv")!,
    };
    for (const field of [
      "low",
      "high",
      "zeroDiv",
      "frequency",
      "duration",
      "start",
      "period",
      "duty",
    ] as const)
      trace[field] = num(i + field);
    channels.push(trace);
  }
  return {
    ...common,
    kind: "scope",
    device: source.slice(1),
    timeDiv: num("timeDiv")!,
    channels,
    trigger: str("source")
      ? {
          source: num("source")!,
          level: num("level")!,
          position: num("position") ?? 0.5,
          edge: str("edge") as "rising" | "falling",
        }
      : undefined,
  };
}
export function ResultEditor({
  d,
  step,
  apply,
}: {
  d: Diagram;
  step: Step;
  apply: (value?: Output) => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [source, choose] = useState("");
  const [error, setError] = useState("");
  const p = step.preview;
  const form = useRef<HTMLFormElement>(null);
  const [revision, edited] = useState(0);
  // Read after mode changes have mounted the appropriate controls.
  useLayoutEffect(() => {
    if (!revision || !form.current || !dialog.current?.open) return;
    try {
      const preview = source
        ? readResult(new FormData(form.current), step, source)
        : undefined;
      checkOutput(d, { ...step, preview });
      setError("");
      if (form.current.checkValidity()) apply(preview);
    } catch (err) {
      setError(errorText(String(err)));
    }
  }, [revision]);
  return (
    <>
      <button
        className="resultEdit"
        onClick={() => {
          choose(p?.kind === "meter" ? "meter" : p ? "@" + p.device : "");
          setError("");
          dialog.current?.showModal();
        }}
      >
        {ui("Expected result")} · {ui("Edit")}
      </button>
      <dialog ref={dialog} className="resultForm" onClose={() => choose("")}>
        <form
          ref={form}
          onSubmit={(e) => e.preventDefault()}
          onChange={() => edited((n) => n + 1)}
        >
          <h2>{ui("Expected result")}</h2>
          <p>{ui("Review instructions and limits separately.")}</p>
          <select
            aria-label={ui("Expected instrument display")}
            value={source}
            onChange={(e) => choose(e.target.value)}
          >
            <option value="">{ui("none")}</option>
            {step.meter && step.mode !== "off" && (
              <option value="meter">
                {step.meter} · {ui(step.mode!)}
              </option>
            )}
            {d.devices
              .filter((a) => a.type === "scope")
              .map((a) => (
                <option key={a.id} value={"@" + a.id}>
                  {a.id} · DHO814
                </option>
              ))}
          </select>
          {source && (
            <div key={source}>
              {step.actions?.length
                ? numberField("fromAction", ui("Action"), p?.fromAction)
                : null}
              {source === "meter" ? (
                <MeterFields s={step} p={p?.kind === "meter" ? p : undefined} />
              ) : (
                <ScopeFields p={p?.kind === "scope" ? p : undefined} />
              )}
            </div>
          )}
          {error && <div className="warn">{error}</div>}
          <div className="pair">
            <button type="button" onClick={() => dialog.current?.close()}>
              {ui("Close")}
            </button>
          </div>
        </form>
      </dialog>
    </>
  );
}
