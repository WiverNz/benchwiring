import { partOf } from "./components/hardware/registry.ts";
import { rootOf } from "./cord.ts";
import { harnessText } from "./components/hardware/shared/harness.ts";
import { connectionPairs } from "./connections.ts";
import { match, physicalView } from "./compare.ts";
import { forStep } from "./stepLayout.ts";
import { actionStep, guideWires, probes } from "./guide.ts";
import { visible, handheld, model, type Device, type Diagram, type Wire } from "./model.ts";
import { outputDevice } from "./outputs.ts";
import type { AssemblyMap } from "./assembly.ts";

type Use = { step: number; action: number; id: string; wire: boolean };
export type Row = {
  key: string; group: string; type?: string; title: string; details: string;
  ids: string[]; recorded: string[]; uses: Use[]; need: number | null; parents: string[];
};
const sorted = (o?: object) => Object.entries(o ?? {}).sort(([a],[b]) => a < b ? -1 : a > b ? 1 : 0);
const spec = (x: Device) => [x.type, x.part, sorted(x.variant), x.ohms, x.farads, sorted(x.rating),
  x.connector, x.ways, x.usbData, x.headers, x.holes, x.outline, x.harness && { ...x.harness, pitch: undefined }];
const owner = (pin: string) => pin.split(":")[0];
function item(x: Device) {
  const part = partOf(x.type);
  const group = part?.instrument ? "Measuring instruments" : part?.section==="cable" || part?.about.category === "cable"
    ? "Cables and connectors" : part?.feed ? "Power supplies" : "Components";
  const details = [x.part, x.ohms != null && x.ohms + " Ω", x.farads != null && x.farads + " F",
    ...sorted(x.variant).map(([,v]) => v), ...sorted(x.rating).map(([k,v]) => k+" "+v),
    x.connector, x.ways && "1×" + x.ways, x.usbData, x.harness && harnessText(x.harness)].filter(Boolean).join(" · ");
  // A strip in another length has the name of that length, not of the default.
  return { group, title: (part && model(x).name) ?? x.type, type: x.type as string | undefined, details, spec: JSON.stringify(spec(x)),
    uncertain: !!((part?.resistive && x.ohms == null) || (part?.capacitive && x.farads == null)) };
}
function cable(d: Diagram, w: Wire) {
  const meter = handheld(d,w);
  const sockets = meter ? probes({...d, wires:[w]}, { leads:[w.id] } as Diagram["steps"][number]) : [];
  const ends = [w.from,w.to].map(owner).map(id => partOf(d.devices.find(x => x.id === id)?.type));
  if (w.kind==="circuit" && ends.some((p,i)=>Object.hasOwn(p?.tail?.conductors ?? {},
    [w.from,w.to][i].split(":")[1]))) return;
  if (w.kind === "circuit") {
    const [a, b] = [w.from, w.to].map((key) => {
      const device = d.devices.find((x) => x.id === owner(key));
      return device && model(device).pins.find((p) => device.id + ":" + p.id === key);
    });
    // The conductor belongs to the cut cord. A mated plug also needs no jumper.
    if (a?.cutEnd || b?.cutEnd) return;
    if (a?.connector && b?.connector && connectionPairs(w, a, b).length) return;
  }
  if (!meter && (w.link === "bridge" || ends.some(p => p?.section === "probe" ||
    (p?.about.category === "cable" && !p.endpointOnly && (p.splice || p.usbPower))))) return;
  const details = [w.fromConnector,w.toConnector].sort().filter(Boolean).join(" / ");
  return { group: w.kind === "lead" ? "Measuring instruments" : "Cables and connectors",
    title: meter ? "Meter lead" : w.kind === "lead" ? "Test lead" : "Jumper wire",
    type: undefined, details: sockets[0]?.jack ?? details, spec: JSON.stringify([w.kind, meter, sockets[0]?.side, details,w.gauge,w.link]),
    uncertain: !meter && w.kind === "lead" && !details };
}
type Unit = ReturnType<typeof item> & { id: string; identity: string; uses: Use[]; removed: boolean };

export function preparation(base: Diagram, bench?: Diagram, mapping?: AssemblyMap): Row[] {
  const units = new Map<string, Unit>();
  const parents = new Map<string, Set<string>>();
  function parent(id:string,device:string) {
    const set=parents.get(id) ?? new Set<string>();
    set.add(device);
    parents.set(id,set);
  }
  const localSpecs = new Map<string, Set<number>>();
  const removed = new Set(mapping?.removed);
  const stock: Unit[] = [];
  function collect(d: Diagram, wires: Wire[], step: number, action: number, used: Set<string>) {
    function add(id: string, wire: boolean, info: ReturnType<typeof item>, identity = id) {
      const key = JSON.stringify([identity,info.spec]);
      const unit: Unit = units.get(key) ?? {...info,id,identity,uses:[],removed:removed.has(id)};
      if (step < 0) return void stock.push({...unit,removed:false});
      units.set(key,unit);
      if (used.has(id) && !unit.uses.some(u => u.step === step))
        unit.uses.push({step,action,id,wire});
    }
    // A piece of a cut cord is still the one part it was cut from.
    for (const x of d.devices) if (!partOf(x.type)?.endpointOnly) add(rootOf(x),false,item(x));
    for (const w of wires) {
      if (step>=0) {
        for (const [a,b] of [[w.from,w.to],[w.to,w.from]]) {
          const part=partOf(d.devices.find(x=>x.id===owner(a))?.type);
          if (!part?.instrument || part.section==="probe") continue;
          if (handheld(d,w)) parent(w.id,owner(a));
          else if (partOf(d.devices.find(x=>x.id===owner(b))?.type)?.section==="probe")
            parent(owner(b),owner(a));
        }
      }
      const info = cable(d,w);
      if (!info) continue;
      const local = step >= 0 && base.steps[step].layout?.added?.some(a => a.id === w.id);
      let identity = local ? JSON.stringify([base.steps[step].id ?? step,w.id]) : w.id;
      if (handheld(d,w)) {
        const socket = [w.from,w.to].find(p => {
          const part=partOf(d.devices.find(x => x.id === owner(p))?.type);
          return part?.instrument && part.section!=="probe";
        });
        if (socket) identity = socket;
      } else if (local) {
        const ids = localSpecs.get(info.spec) ?? new Set();
        ids.add(step);
        localSpecs.set(info.spec,ids);
      }
      add(w.id,true,info,identity);
    }
  }
  if (bench) collect(bench,bench.wires,-1,0,new Set());
  const pairs = bench ? match(physicalView(bench).view,physicalView(base).view) : undefined;
  base.steps.forEach((s,i) => {
    const d = forStep(base,s);
    for (let n=0; n<Math.max(1,s.actions?.length ?? 0); n++) {
      const a = s.actions?.[n], now = actionStep(s,n);
      const wires = guideWires(base,i,n,visible(d,now));
      const ids = new Set<string>();
      for (const id of [now.meter,outputDevice(now),a?.device,a?.wire,...(a?.targets ?? []),
        ...s.layout?.devices?.map(x=>x.id) ?? []]) if (id) ids.add(owner(id));
      for (const x of d.devices) if (x.mount && (ids.has(x.id) || !i && !s.actions?.length)) {
        ids.add(x.id);
        ids.add(x.mount);
      }
      for (const w of wires) {
        if (w.kind === "lead" || ids.has(w.id) || s.layout?.added?.some(x=>x.id===w.id) ||
            s.layout?.wires?.some(x=>x.id===w.id) || (!i && !s.actions?.length)) {
          ids.add(w.id); ids.add(owner(w.from)); ids.add(owner(w.to));
        }
      }
      for (const x of d.devices) if (x.piece && ids.has(x.id)) ids.add(x.piece);
      collect(d,wires,i,n,ids);
    }
  });
  const rows = new Map<string,Row>();
  const identities = new Map<Row,string[]>();
  const allocated = new Set<Unit>();
  const matches = new Map<Unit,Unit>();
  for (const exact of [true,false]) for (const u of units.values()) {
    if (matches.has(u) || u.removed) continue;
    const candidate = stock.find(x => !allocated.has(x) && x.spec===u.spec &&
      (exact ? (u.type ? pairs?.devices : pairs?.wires)?.get(x.id)===u.id ||
        (x.identity.includes(":") && x.identity===u.identity) :
        !!u.type && (!!partOf(u.type)?.interchangeable || partOf(u.type)?.section==="resistor")));
    if (candidate) { allocated.add(candidate); matches.set(u,candidate); }
  }
  for (const u of units.values()) {
    const group = u.removed ? "To remove" : u.group;
    const key = JSON.stringify([group,u.spec]);
    const row: Row = rows.get(key) ?? {key,group,title:u.title,type:u.type,details:u.details,
      ids:[],recorded:[],uses:[],need:0,parents:[]};
    for (const id of parents.get(u.id) ?? []) if(!row.parents.includes(id)) row.parents.push(id);
    rows.set(key,row);
    row.ids.push(u.id);
    const members=identities.get(row) ?? [];
    members.push(u.identity);
    identities.set(row,members);
    row.uses.push(...u.uses);
    const found = matches.get(u);
    if (found) row.recorded.push(found.id);
    const unknown = stock.some(x => {
      if (allocated.has(x) || !x.type || x.type!==u.type) return false;
      const before = bench?.devices.find(d=>d.id===x.id);
      const after = base.devices.find(d=>d.id===u.id);
      const fields=(d:Device)=>JSON.stringify([d.connector!=null,d.ways!=null,d.usbData!=null,
        d.part!=null,Object.keys(d.rating??{}).sort(),Object.keys(d.variant??{}).sort()]);
      return x.uncertain || (!!before && !!after && fields(before)!==fields(after));
    });
    if (u.removed || !bench?.devices.length || u.uncertain || (!found && unknown) ||
      (base.reviewRequired && !mapping) || (localSpecs.get(u.spec)?.size ?? 0)>1) row.need=null;
    else if (!found && row.need!==null) row.need++;
  }
  for (const r of rows.values()) {
    r.key = JSON.stringify([r.key,r.ids.sort(),r.recorded.sort(),r.need,r.parents.sort(),identities.get(r)?.sort()]);
  }
  return [...rows.values()];
}
