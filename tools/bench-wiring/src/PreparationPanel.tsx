import { useEffect, useRef, useState, useMemo } from "react";
import { createPortal } from "react-dom";
import { ClipboardList } from "lucide-react";
import { request, type Bench, type Run } from "./documents.ts";
import { ui, local } from "./i18n.ts";
import { Thumbnail } from "./Library.tsx";
import { ownershipOf } from "./equipment.ts";
import { preparation } from "./preparation.ts";
import type { Diagram } from "./model.ts";
import type { AssemblyMap } from "./assembly.ts";
import "./preparation.css";

type Props = {
  head: string; bench?: string | null; run?: Run; draft?: Diagram; index?: number;
  start?: (id:string)=>void;
  refresh?: ()=>Promise<void>;
  save?: (row:string,checked:boolean)=>Promise<void>;
  locate?: (step:number,action:number,id:string,wire:boolean)=>void;
};
type Data = { diagram:Diagram; mapping?:AssemblyMap; baseline?:Diagram; latest?:Diagram; current?:Bench; failed?:boolean };

export function Preparation(props:Props) {
  const [open,show] = useState(false);
  return <>
    <button className="prepButton" title={ui("Preparation")} aria-label={ui("Preparation")} onClick={()=>show(true)}>
      <ClipboardList size={16}/>{props.start && ui("Preparation")}
    </button>
    {open && createPortal(<Panel key={JSON.stringify([props.head,props.bench,props.run?.id])}
      {...props} close={()=>show(false)}/>,document.body)}
  </>;
}

function Panel({head,bench,run,draft,index,start,save,locate,close,refresh}:Props & {close:()=>void}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [data,set] = useState<Data>();
  const [tick,reload] = useState(0);
  const [error,report] = useState("");
  const [current,filter] = useState(false);
  const [latest,compare] = useState(false);
  const [busy,wait] = useState(false);
  const retry=useRef({payload:"",key:""});
  const [checks,mark] = useState<string[]>([]);
  useEffect(()=>{ dialog.current?.showModal(); },[]);
  useEffect(()=>{
    let live=true;
    async function load() {
      const r = draft ? {content:draft} : await request("revisions/"+head);
      const result:Data={diagram:r.content};
      try {
        if (run?.baseline) result.baseline=(await request("revisions/"+run.baseline)).content;
        if (bench) {
          const b=await request("benches/"+bench+"/current");
          result.current=b;
          result.latest=b.record?.content;
          if (!run) result.baseline=result.latest;
        }
        if (r.assembly?.baseline===(run ? run.baseline : result.current?.current)) result.mapping=r.assembly;
      } catch { result.failed=true; }
      if(live) set(result);
    }
    load().catch(e=>{if(live) report(String(e));});
    return ()=>{live=false;};
  },[head,bench,run?.baseline,draft,tick]);
  const changed=!!run && !!data?.current && data.current.current!==run.baseline;
  const live=changed && latest;
  const baseline=live ? data?.latest : data?.baseline;
  const rows=useMemo(()=>data ? preparation(data.diagram,baseline,live ? undefined : data.mapping) : [],[data,baseline,live]);
  const checked=live || draft ? [] : run?.prepared ?? checks;
  const actionable=rows.filter(r=>r.need);
  const review=rows.filter(r=>r.need===null && r.group!=="To remove");
  const shown=rows.filter(r=>!current || r.uses.some(u=>u.step===index));
  async function submit(fn:()=>Promise<void>) {
    if(busy) return;
    wait(true);
    try { await fn(); }
    catch { report(ui("Review changes before retrying")); }
    finally {wait(false);}
  }
  const b=data?.current;
  return <dialog ref={dialog} className="prep" aria-label={ui("Preparation")} onCancel={close}>
    <div className="prepBar"><strong>{ui("Preparation")}</strong><button onClick={close}>{ui("Close")}</button></div>
    {error && <p role="alert">{error}</p>}
    {data?.failed && <p role="alert">{ui("Review changes before retrying")}</p>}
    {(error || data?.failed || run) && <button disabled={busy} onClick={async()=>{
      await refresh?.();
      report("");set(undefined);mark([]);reload(tick+1);
    }}>{ui("Reload list")}</button>}
    {data && <>
      <h3>{local(data.diagram.title)} · {draft ? ui("Local preview") : head.slice(0,7)}</h3>
      <p>{b?.name ?? (bench || ui("No bench selected"))} {run && " · #"+run.id.slice(0,7)}
        {" · "}{(run && !live ? run.baseline : b?.current)?.slice(0,7)}
        {bench && !baseline?.devices.length && ui(baseline ? "Empty drawing":"No bench record")}</p>
      {changed && <p>{ui("Bench changed")} <button onClick={()=>compare(!latest)}>{ui(live?"Run baseline":"Compare latest")}</button></p>}
      <p>{ui("Check physical equipment separately")} · {ui("Check on bench")} {review.length}</p>
      {index!==undefined && <div className="prepBar">{[false,true].map(v=><button key={String(v)} aria-pressed={current===v}
        onClick={()=>filter(v)}>{ui(v?"Current step":"Entire procedure")}</button>)}</div>}
      {!live && !draft && !!actionable.length && <div className="prepBar">
        <b>{ui("Prepared rows")} {actionable.filter(r=>checked.includes(r.key)).length} / {actionable.length}</b>
        <progress value={actionable.filter(r=>checked.includes(r.key)).length} max={actionable.length}/>
      </div>}
      {[...new Set(shown.map(r=>r.group))].map(group=><section key={group}>
        <h4>{ui(group)}</h4>
        {shown.filter(r=>r.group===group).map(r=><div className="prepLine" key={r.key}>
          {r.type && <Thumbnail type={r.type}/>}
          <details><summary>{ui(r.title)} {r.details} × {r.ids.length}
            {!!r.parents.length && <small>↳ {r.parents.join(", ")}</small>}
          </summary>
            <small>{r.ids.join(", ")} {r.type && ownershipOf(r.type)==="owned" && " · "+ui("Inventory model")}</small>
            {!!r.recorded.length && <p>{ui("Recorded on bench")} · {r.recorded.join(", ")}</p>}
            {!r.uses.length && <p>{ui("No recorded use")}</p>}
            {r.uses.map((u,i)=><button key={i} disabled={!locate} onClick={()=>{close();locate?.(u.step,u.action,u.id,u.wire);}}>
              {u.id} · {u.step+1}.{u.action+1} {local(data.diagram.steps[u.step].title)}</button>)}
          </details>
          {group!=="To remove" && <div>{r.need===null ? <b className="prepUnknown">{ui("Check on bench")}</b> : <>
            <small>{ui("Recorded on bench")} {r.recorded.length}</small>
            {!!r.need && <label><input type="checkbox" checked={checked.includes(r.key)}
              disabled={live || !!draft || busy || !!error || (!start && !save) || (!!run && run.status!=="active")}
              onChange={e=>{
                const on=e.target.checked;
                if(save) void submit(()=>save(r.key,on));
                else mark(on?[...checks,r.key]:checks.filter(k=>k!==r.key));
              }}/>{ui("To prepare")} {r.need}</label>}
          </>}</div>}
        </div>)}
      </section>)}
      {start && !!data.diagram.steps.length && <button className="primary" disabled={busy || !!error || data.failed}
        onClick={()=>submit(async()=>{
          const input={revision:head,bench:bench||null,preparation:{
            head,bench:bench||null,baseline:b?.current??null,version:b?.version??null,checked:checks}};
          const payload=JSON.stringify(input);
          if(retry.current.payload!==payload) retry.current={payload,key:crypto.randomUUID()};
          const created=await request("runs",input,undefined,retry.current.key);
          start(created.id);
        })}>{ui("New run")}</button>}
    </>}
  </dialog>;
}
