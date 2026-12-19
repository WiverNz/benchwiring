import { useEffect, useMemo, useRef } from "react";
import { X } from "lucide-react";
import Canvas from "./Canvas";
import { ui, local } from "./i18n.ts";
import { analyze, visible, type Diagram, type Step } from "./model.ts";
import { netReport } from "./solderPlan.ts";
import { NetList } from "./SolderPanel";
import { forStep } from "./stepLayout.ts";

function Still({ base, step }: { base: Diagram; step?: Step }) {
  const d = forStep(base, step);
  const none = () => {};
  return (
    <div className="still" inert aria-hidden="true">
      <Canvas d={d} wires={visible(d, step).filter((w) => w.kind === "circuit")} analysis={analyze(base, step)} guide selected="" focus="" actionIndex={0}
        reconnect={false} canDetach={false} tool="select" color="" fitId={1} moveEndpoint={none} add={none} pick={none} edit={none} onControl={none} />
    </div>
  );
}
// Two drawings and their nets. Both stay as they are.
export function SolderCompare({ original, plan, step, close }: { original: Diagram; plan: Diagram; step?: Step; close: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => dialog.current!.showModal(), []);
  const report = useMemo(() => netReport(plan, original, step), [plan, original, step]);
  const count = (state: string) => report.nets.filter((n) => n.state === state).length;
  return (
    <dialog ref={dialog} className="previews solderCompare" aria-label={ui("Breadboard and soldered board")} onClose={close}>
      <div className="line">
        <strong>{ui("Breadboard and soldered board")}</strong>
        <span className="space" />
        <button type="button" aria-label={ui("Close")} onClick={() => dialog.current!.close()}><X /></button>
      </div>
      <div className="pair">
        {[{ title: ui("Original breadboard"), base: original }, { title: ui("Soldered plan"), base: plan, step }].map((x) => (
          <figure key={x.title}>
            <figcaption><b>{x.title}</b> · {local(x.base.title)}</figcaption>
            <Still base={x.base} step={x.step} />
          </figure>
        ))}
      </div>
      <p role="status" data-report>
        {report.nets.length
          ? `${ui("net.open")}: ${count("open")} · ${ui("net.drawn")}: ${count("drawn")} · ${ui("net.verified")}: ${count("verified")} · ${ui("net.joined")}: ${report.joined.length}`
          : ui("The original has no nets between parts.")}
      </p>
      <NetList nets={report.nets} joined={report.joined} />
    </dialog>
  );
}
