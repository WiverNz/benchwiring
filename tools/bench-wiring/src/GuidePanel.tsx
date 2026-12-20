import { Check, ChevronRight } from "lucide-react";
import { control, type Action } from "./controls.ts";
import { ContinuityIndicator } from "./Expected";
import { actionDone } from "./guide.ts";
import { local, technical, ui } from "./i18n.ts";
import type { Diagram, Step } from "./model.ts";

// What an action is called in a list. Older files only have an instruction.
export function actionTitle(d: Diagram, a: Action) {
  if (a.title) return local(a.title);
  const x = a.device && d.devices.find((x) => x.id === a.device);
  const spec = x && control(x.type, a.control!);
  return spec ? `${a.device} · ${technical(spec.label)}${a.value ? " · " + ui(a.value) : ""}` : local(a.instruction);
}
// The one thing to do now: what, what should happen, and its own mark. A step
// without actions is a single one. `step` is already the view of this action.
export function ActionCard({ d, step, n, done, toggle, highlight, setHighlight }: {
  d: Diagram; step: Step; n: number; done: boolean; toggle: (on: boolean) => void;
  highlight: boolean; setHighlight: (on: boolean) => void;
}) {
  const actions = step.actions ?? [];
  const a = actions[n];
  const finished = actions.filter((_, i) => actionDone(step, i)).length;
  return (
    <section className="guidePanel" data-action={n} data-done={done}>
      <div className="line">
        <small>
          {a ? `${ui("Action")} ${n + 1} ${ui("of")} ${actions.length}` : ui("Action")}
          {actions.length > 1 && ` · ${ui("done")} ${finished}`}
        </small>
        <label className="highlight" title={ui("Dims everything this action does not use. Saved in this browser.")}>
          <input data-nav type="checkbox" name="highlight" checked={highlight} onChange={(e) => setHighlight(e.target.checked)} />
          {ui("Highlight current action")}
        </label>
      </div>
      {a && <h2>{actionTitle(d, a)}</h2>}
      <p className="instruction" aria-live="polite">
        {local(a ? a.instruction : step.instruction)}
        {step.mode === "continuity" && !!step.meter && step.meter === a?.device && a?.control === "select" && <ContinuityIndicator />}
      </p>
      <div className="expect">
        <strong>{ui(a && !a.expected && actions.length > 1 ? "Expected result of the step" : "Expected result")}</strong>
        {local(step.expected)}
        {/* Only for older files. A result of its own says what to expect. */}
        {!a?.expected && step.mode === "continuity" && actions.some((a) => a.device === step.meter && a.control === "select") && <ContinuityIndicator />}
      </div>
      <label className="done" title={ui("Toggle completion of this action") + " (" + ui("Space") + ")"}>
        <input data-nav type="checkbox" name="done" checked={done} onChange={(e) => toggle(e.target.checked)} /> {ui("Completed")}
      </label>
    </section>
  );
}
// All actions of the step. Done, current and later differ in sign and weight,
// not in color alone.
export function ActionList({ d, step, n, go }: { d: Diagram; step: Step; n: number; go: (n: number) => void }) {
  if ((step.actions?.length ?? 0) < 2) return null;
  return (
    <ol className="actionList" aria-label={ui("Actions of this step")}>
      {step.actions!.map((a, i) => {
        const done = actionDone(step, i);
        return (
          <li key={i} data-state={i === n ? "current" : done ? "done" : "later"} data-done={done}>
            <button type="button" aria-current={i === n ? "step" : undefined} title={local(a.instruction)} onClick={() => go(i)}>
              <i aria-hidden="true">{done ? <Check /> : i === n ? <ChevronRight /> : i + 1}</i>
              <span>{actionTitle(d, a)}</span>
              {done && <span className="srOnly">{ui("Completed")}</span>}
            </button>
          </li>
        );
      })}
    </ol>
  );
}
