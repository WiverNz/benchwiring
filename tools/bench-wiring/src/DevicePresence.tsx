import { useState } from "react";
import { ui, local } from "./i18n.ts";
import { validate, type Diagram, type Step } from "./model.ts";
import { setPresence } from "./stepLayout.ts";

export function DevicePresence({ base, id, index, apply }: {
  base: Diagram;
  id?: string;
  index?: number;
  apply: (steps: Step[]) => void;
}) {
  const { steps } = base;
  const present = (i: number) => !id || !steps[i].layout?.absent?.includes(id);
  const [first, start] = useState(() => steps.findIndex((_, i) => present(i)));
  const [last, finish] = useState(() => steps.findLastIndex((_, i) => present(i)));
  const [error, report] = useState("");
  function change(device: string, include: (i: number) => boolean) {
    const next = setPresence(steps, device, include);
    // Detect dependencies before the normal editing flow can prune action references.
    for (const [i, step] of next.entries()) {
      if (step === steps[i]) continue;
      try {
        validate({ ...base, steps: [step] });
      } catch {
        report(ui("Step {0} needs this device or its connections. Check the actions and measurement settings.", String(i + 1)));
        return;
      }
    }
    report("");
    apply(next);
  }
  if (!id) {
    const absent = index === undefined ? undefined : steps[index].layout?.absent;
    if (!absent?.length) return null;
    return <>
      <select aria-label={ui("Restore on this step")} value="" onChange={e => {
        const key = e.currentTarget.value;
        if (key) change(key, i => i === index || !steps[i].layout?.absent?.includes(key));
      }}>
        <option value="">{ui("Restore on this step")} ({absent.length})</option>
        {absent.map(key => {
          const device = base.devices.find(x => x.id === key);
          return <option key={key} value={key}>{key} · {device?.name || local(device?.label) || device?.type}</option>;
        })}
      </select>
      {error && <small role="alert">{error}</small>}
    </>;
  }
  const options = steps.map((step, i) => <option key={i} value={i}>{i + 1} · {local(step.title)}</option>);
  return <div className="presence">
    {index !== undefined && <button onClick={() => change(id, i => i !== index && present(i))}>
      {ui("Remove from this step")}
    </button>}
    {steps.length > 1 && <details>
      <summary>{ui("Set device step range")}</summary>
      <small>{ui("Present only in this range. Replaces previous step choices.")}</small>
      <label>{ui("First step")}<select aria-label={ui("First step")} value={first} onChange={e => start(Number(e.target.value))}>
        {first < 0 && <option value={-1}>...</option>}{options}
      </select></label>
      <label>{ui("Last step")}<select aria-label={ui("Last step")} value={last} onChange={e => finish(Number(e.target.value))}>
        {last < 0 && <option value={-1}>...</option>}{options}
      </select></label>
      <button disabled={first < 0 || last < first} onClick={() => change(id, i => i >= first && i <= last)}>
        {ui("Apply range")}
      </button>
    </details>}
    {error && <small role="alert">{error}</small>}
  </div>;
}
