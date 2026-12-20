import { ChevronRight } from "lucide-react";
import { control, type Action } from "./controls.ts";
import { ContinuityIndicator } from "./Expected";
import { local, technical, ui } from "./i18n.ts";
import type { Diagram, Step } from "./model.ts";

// What an action is called in a list. Older files only have an instruction.
export function actionTitle(d: Diagram, a: Action) {
  if (a.title) return local(a.title);
  const x = a.device && d.devices.find((x) => x.id === a.device);
  const spec = x && control(x.type, a.control!);
  return spec ? `${a.device} · ${technical(spec.label)}${a.value ? " · " + ui(a.value) : ""}` : local(a.instruction);
}
// The one thing to do now and what should happen. A step
// without actions is a single one. `step` is already the view of this action.
export function ActionCard({ d, step, n }: { d: Diagram; step: Step; n: number }) {
  const actions = step.actions ?? [];
  const a = actions[n];
  return (
    <section className="guidePanel" data-action={n}>
      <div className="line">
        <small>
          {a ? `${ui("Action")} ${n + 1} ${ui("of")} ${actions.length}` : ui("Action")}
        </small>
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
    </section>
  );
}
// All actions of the step. The current one differs in sign and weight, not in
// color alone.
export function ActionList({ d, step, n, go }: { d: Diagram; step: Step; n: number; go: (n: number) => void }) {
  if ((step.actions?.length ?? 0) < 2) return null;
  return (
    <ol className="actionList" aria-label={ui("Actions of this step")}>
      {step.actions!.map((a, i) => {
        return (
          <li key={i} data-state={i < n ? "before" : i === n ? "current" : "later"}>
            <button type="button" aria-current={i === n ? "step" : undefined} title={local(a.instruction)} onClick={() => go(i)}>
              <i aria-hidden="true">{i === n ? <ChevronRight /> : i + 1}</i>
              <span>{actionTitle(d, a)}</span>
            </button>
          </li>
        );
      })}
    </ol>
  );
}
