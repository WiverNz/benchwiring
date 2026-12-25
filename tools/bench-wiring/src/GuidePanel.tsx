import { control, type Action } from "./controls.ts";
import { ContinuityIndicator } from "./Expected";
import { diodeTest } from "./controls.ts";
import { local, technical, ui } from "./i18n.ts";
import type { Diagram, Step } from "./model.ts";
import { actionDone } from "./guide.ts";

// What an action is called in a list. Older files only have an instruction.
export function actionTitle(d: Diagram, a: Action) {
  if (a.title) return local(a.title);
  const x = a.device && d.devices.find((x) => x.id === a.device);
  const spec = x && control(x.type, a.control!);
  return spec ? `${a.device} · ${technical(spec.label)}${a.value ? " · " + ui(a.value) : ""}` : local(a.instruction);
}
// The one thing to do now and what should happen. Its number opens the other
// actions of the step. A step without actions is a single one. `step` is already the view of this action.
export function ActionCard({ d, step, n, go }: { d: Diagram; step: Step; n: number; go: (n: number) => void }) {
  const actions = step.actions ?? [];
  // SELECT at the shared position chooses the function the result names.
  const diode = [step.preview, ...actions.map((x) => x.preview)].some((p) => p?.kind === "meter" && p.function === diodeTest);
  const a = actions[n];
  return (
    <section className="guidePanel" data-action={n}>
      {actions.length > 1 ? (
        <select aria-label={ui("Action")} value={n} onChange={(e) => go(Number(e.target.value))}>
          {actions.map((a, i) => (
            <option key={i} value={i}>
              {actionDone(step, i) ? "✓ " : ""}
              {ui("Action")} {i + 1} {ui("of")} {actions.length}
              {i !== n && " · " + actionTitle(d, a)}
            </option>
          ))}
        </select>
      ) : (
        <small>{ui("Action")}</small>
      )}
      {a && <h2>{actionTitle(d, a)}</h2>}
      <p className="instruction" aria-live="polite">
        {local(a ? a.instruction : step.instruction)}
        {step.mode === "continuity" && !!step.meter && step.meter === a?.device && a?.control === "select" && <ContinuityIndicator diode={diode} />}
      </p>
      <div className="expect">
        <strong>{ui(a && !a.expected && actions.length > 1 ? "Expected result of the step" : "Expected result")}</strong>
        {local(step.expected)}
        {/* Only for older files. A result of its own says what to expect. */}
        {!a?.expected && step.mode === "continuity" && actions.some((a) => a.device === step.meter && a.control === "select") && <ContinuityIndicator diode={diode} />}
      </div>
    </section>
  );
}
