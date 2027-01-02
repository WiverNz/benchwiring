import { deviceText, editPatch, prepareEdit, remember, travel } from "./editing.ts";
import { blocked, mod, Navigation, Shortcuts } from "./Shortcuts";
import { VariantPicker, hasVariants } from "./VariantPicker";
import { Appearance, useAppearance } from "./Appearance";
import { ExportDialog } from "./Export";
import { LiveInput } from "./LiveInput";
import { hasDupontEnds, movedRoute, type Drop, type Side } from "./wireMove";
import { reviewLayout } from "./photo.ts";
import { Library, PartProperties } from "./Library";
import { Sparkles, PanelRightOpen,
  PanelRightClose,
  SaveAll,
  ShieldCheck,
  Eye,
  CircleHelp,
  CircleDashed,
  Unplug,
  BadgeCheck,
  SlidersHorizontal,
  MousePointer2,
  Plus,
  Copy,
  Scan,
  CircuitBoard,
  Plug,
} from "lucide-react";
import { helpFor, overviewFor } from "./help.ts";
import { ComponentHelp } from "./ComponentHelp";
import { Measurements } from "./Measurements.tsx";
import { forStep, stepLayout } from "./stepLayout";
import { DevicePresence } from "./DevicePresence";
import { Endpoints } from "./Endpoints";
import { ResultEditor } from "./ResultEditor";
import { DeviceText, Translations, translationError } from "./Translations";
import { Findings, findingId } from "./Findings";
import { Changes } from "./Changes";
import { ProductionCheck } from "./ProductionCheck";
import { production } from "./production.ts";
import { SolderBoard } from "./SolderBoard";
import { SolderCompare } from "./SolderCompare";
import { SolderPanel } from "./SolderPanel";
import { openWork, solderProposal } from "./solderPlan.ts";
import { SolderSeat } from "./SolderSeat";
import { CornerHoles } from "./CornerHoles";
import { isSolderBoard, sizeLimit, solderBoards, withWays } from "./solder.ts";
import { Ports } from "./Ports";
import Schematic from "./Schematic.tsx";
import { compare, marks, physicalView as benchView, withoutLeads } from "./compare.ts";
import { electrical, expired, reviewElectrical } from "./electrical.ts";
import type { Finding } from "./ruleset.ts";
import {
  local,
  ui,
  technical,
  evidenceText,
  num,
  type Language,
  translate,
  locale,
  setLanguage,
  message,
  errorText,
} from "./i18n.ts";
import { languages, resolveText, type LocalText } from "./language.ts";
import { CordPanel } from "./CordPanel";
import { HousingPanel } from "./HousingPanel";
import { cutDevice, joinPiece, splitConductor } from "./cutting.ts";
import { actionDone, actionStep, applyProgress, drawnWires, guideDevices, guideWires, markedBy, progress, sameButMarks, spotlight, type Progress } from "./guide.ts";
import { ActionCard } from "./GuidePanel";
import { useFlag } from "./prefs.ts";
import { ExpectedResult } from "./Expected";
import { activeOutput, outputDevice } from "./outputs.ts";
import { PanelEditor, Lens, panelState } from "./Instruments";
import { control } from "./controls.ts";
import { useMemo, useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  Target,
  GitCompareArrows,
  Layers2,
  Workflow,
  BookOpenCheck,
  Move,
  Clock,
  Upload,
  Download,
  Save,
  ChevronRight,
  ChevronLeft,
  Power,
  BookOpen,
  Cable,
  TriangleAlert,
  Trash2,
  ArrowRight,
} from "lucide-react";
import { PhysicalPlacement, EvidenceField } from "./Physical";
import { BusFields, GaugeField } from "./Settings";
import { type Chain, chain, drawn, pinRole, proof, wireRole } from "./chain.ts";
import { crossings, tidy, wireLength, type TidyOptions } from "./tidy.ts";
import { reharness } from "./cable.ts";
import { defaultHarness } from "./components/hardware/shared/harness.ts";
import { cableEnds, cableKit, conductor, crimped, crimpEnd, fixedEnd, fixedText, ownConductor, seatCable } from "./cable.ts";
import { cableOf, catalog, isBoard, isHoled, rated, boardDefaults, railsSplit, gravitySockets, plugFor } from "./catalog.ts";
import {
  importFile,
  rewire,
  looseEnd,
  asProcedure,
  validate,
  type Step,
  empty,
  finished,
  analyze,
  visible,
  model,
  modes,
  type Device,
  type Diagram,
  type Wire,
} from "./model.ts";
import {
  conceptual,
  settle,
  isPlug,
  espObstructions,
  reservedHoles,
  coords,
  place,
  resizeDevice,
  canResize,
  minSizePercent,
  maxSizePercent,
  footprint,
  position,
  oledRoute,
  flipMarkings,
  snap,
  followCables,
} from "./layout.ts";
import { Undo2, Redo2, RotateCw, RotateCcw, ZoomIn, ZoomOut, Maximize2, PanelRight, Bot } from "lucide-react";
import { ContextMenu, type MenuItem } from "./ContextMenu";
import { typing } from "./Shortcuts";
import Canvas from "./Canvas";
import { isDevBoard, partOf, typesWith } from "./components/hardware/registry.ts";
import { Recovery, openDocument } from "./Recovery";
import "./style.css";
import { DocumentPicker } from "./DocumentPicker.tsx";
import { Preparation } from "./PreparationPanel.tsx";
import { content, request, withMarks, type Entry, type Run } from "./documents.ts";
import { emptyState, snapshot } from "./current.ts";
const initial = location.pathname.split("/")[2] || "";
const uid = () => "w" + crypto.randomUUID().slice(0,8);
setLanguage(localStorage.getItem("bw-language") || "en");
const appTitle = document.title;
const compactQuery = "(width < 710px), (width < 1060px) and (height < 710px)";
function App() {
  const appearance = useAppearance();
  const [lang, changeLang] = useState(locale);
  const [benchId, benchSet] = useState(localStorage.getItem("bw-bench") || "");
  function selectBench(value:string) {
    localStorage.setItem("bw-bench",value);
    benchSet(value);
  }
  const [doc, setDoc] = useState<Entry>();
  const [run, setRun] = useState<Run>();
  const [contextLabel,setContextLabel]=useState("");
  const temporary = doc?.status==="draft";
  const [exporting,setExporting]=useState(false);
  async function currentRequest() {
    if (!benchId) throw Error(ui("Select bench"));
    const b = await request("benches/"+benchId+"/current");
    return {diagram:(b.record?.content ?? emptyState()) as Diagram,revision:b.current as string,version:b.version,name:b.name,id:b.id};
  }
  const [actionIndex, actionGo] = useState(0);
  const [highlight, setHighlight] = useFlag("bw-highlight", false);
  const [panelKey, choose] = useState(["", ""]),
    [error, alert] = useState(""),
    [id, name] = useState(initial),
    [rev, stamp] = useState(""),
    [baseline, baselineSet] = useState(""),
    [base, update] = useState<Diagram>(
      empty(
        Object.fromEntries(
          Object.keys(languages).map((k) => [
            k,
            translate("Opening diagram…", k as Language),
          ]),
        ),
      ),
    );
  const loaded = !!baseline;
  openDocument.diagram = loaded ? base : undefined;
  openDocument.name = id;
  const [guide, show] = useState(true),
    [index, jump] = useState(0),
    [kind, layer] = useState<Wire["kind"]>("circuit"),
    [color, paint] = useState("#42dda6"),
    [selection, select] = useState(["", ""]),
    [key, reset] = useState(0);
  const [shared, setShared] = useState(false);
  const active = guide || !shared ? base.steps[index] : undefined;
  const editing = !guide && active;
  const d = forStep(base, active);
  // During a guide the leads and results of the current action apply.
  const now = guide && active ? actionStep(active, actionIndex) : active;
  const isCurrent = base.analysisContext==="physical";
  // The latest render, for marks that arrive while the page polls.
  const latest = useRef({ base, index, action: actionIndex });
  // Marks on their way to the server. Only the answer to the last one counts.
  const marking = useRef({ sent: 0, open: 0 });
  latest.current = { base, index, action: actionIndex };
  const stateView = base.kind==="state";
  const promote = useRef<HTMLDialogElement>(null);
  const [prior,setPrior] = useState<Awaited<ReturnType<typeof currentRequest>>>();
  async function confirmPromotion() {
    try {
      if (dirty || !doc || doc.status!=="published" || doc.bench!==benchId || base.scope!=="whole") throw Error(ui("Publish whole state"));
      const previous=await currentRequest();
      setPrior(previous);
      setAgainst(previous);
      promote.current?.showModal();
    } catch(e) {alert(String(e));}
  }
  async function publish() {
    if (!prior || dirty || !confirm(ui("Confirm wiring"))) return;
    try {
      await request("benches/"+prior.id+"/current",{revision:rev,confirmed:true,approved:true},prior.version);
      location.href="/revisions/"+rev;
    } catch(e){promote.current?.close();alert(String(e));}
  }
  const dirty = !!baseline && JSON.stringify(base) !== baseline;
  const marker = dirty ? "*" : "";
  // The open diagram shows its unsaved progress, others their saved state.
  const tick = (done?: boolean) => (done ? "✓ " : "");
  const done = tick(finished(base));
  const tabTitle = marker + local(base.title) + " · " + appTitle;
  useEffect(() => {
    document.title = tabTitle;
  }, [tabTitle]);
  const [past, back] = useState<Diagram[]>([]),
    [future, forward] = useState<Diagram[]>([]);
  const [collapsed, collapse] = useState<boolean>();
  const [compact, compactSet] = useState(
    () => matchMedia(compactQuery).matches,
  );
  useEffect(() => {
    const media = matchMedia(compactQuery);
    const resize = () => {
      compactSet(media.matches);
      collapse(undefined);
    };
    media.addEventListener("change", resize);
    return () => media.removeEventListener("change", resize);
  }, []);
  const folded = collapsed ?? (compact && !guide);
  const [feedback, notify] = useState("");
  useEffect(() => {
    if (!feedback) return;
    const timer = setTimeout(() => notify(""), 1700);
    return () => clearTimeout(timer);
  }, [feedback]);
  const [panel, width] = useState(
    Number(localStorage.getItem("bw-width")) || 350,
  );
  const [reconnect, end] = useState<"from" | "to" | null>(null);
  const [library, setLibrary] = useState(false);
  const [tool, setTool] = useState("select");
  const [fitId, fitNow] = useState(0);
  // Part whose variant the second step asks for, right after it was placed.
  const [picking, setPicking] = useState("");
  function startTool(next = "select", keepScroll = false) {
    if (next === "select" && !keepScroll)
      document.querySelector(".guideBody, aside:not(.guide)")?.scrollTo(0, 0);
    setLibrary(false);
    setTool(next);
    end(null);
    select(["", ""]);
    choose(["", ""]);
  }
  function nextId(prefix: string) {
    let n = 1;
    while (d.devices.some((x) => x.id === prefix + n)) n++;
    return prefix + n;
  }
  function addPart(type: string, [x, y]: number[], source?: Device) {
    if (editing || !Object.hasOwn(catalog, type)) return;
    const m = catalog[type];
    const part: Device = {
      ...(type === "resistor" ? { ohms: 10000 } : {}),
      ...(!source && boardDefaults(type)),
      ...(!source && sizeLimit(type) && { outline: sizeLimit(type)!.initial }),
      // A built cable starts from the first preset and is chosen next.
      ...(!source && partOf(type)?.cableFor && { harness: defaultHarness }),
      ...source,
      type,
      id: nextId(type === "resistor" ? "R" : (partOf(type)?.prefix ?? type)),
      x: Math.round(x - m.w / 2),
      y: Math.round(y - m.h / 2),
      mount: undefined,
      carrier: undefined,
      leadHoles: undefined,
      leadVia: undefined,
      evidence: undefined,
    };
    const cable =
      cableOf(part) &&
      cableKit(d, { ...part, ...snap(part, d.devices, d.wires) });
    if (
      !commit({
        devices: [...d.devices, ...(cable ? cable.devices : [settle(part, d.devices)])],
        ...(cable && { wires: [...d.wires, ...cable.wires] }),
      })
    )
      return;
    startTool();
    select(["device", part.id]);
    if (!d.devices.length) fitNow((n) => n + 1);
    if (!source && hasVariants(type)) setPicking(part.id);
  }
  const fieldHistory = useRef<HTMLInputElement | HTMLTextAreaElement | null>(null);
  const positionStart = useRef<Diagram | null>(null);
  // Read-only second view. The choice is not part of the diagram.
  const [sheet, setSheet] = useState(false);
  const [against, setAgainst] = useState<Awaited<ReturnType<typeof currentRequest>>>();
  const [prototype, setPrototype] = useState<Diagram>();
  const [solder, setSolder] = useState(false);
  const [original, setOriginal] = useState<Diagram>();
  const [picked, setPicked] = useState<{ id: string; at: string }>();
  const skip = useRef(false);
  const fresh = useRef(false);
  const installs = useRef(0);
  const input = useRef<HTMLInputElement>(null);
  const discard = () => !dirty || confirm(ui("Discard unsaved edits?"));
  function install(data: Diagram, r = "new", slug = "") {
    installs.current++;
    collapse(undefined);
    startTool();
    fresh.current = false;
    if (!slug) {setRun(undefined);setDoc(undefined);setContextLabel("");}
    if (!slug) history.replaceState(null, "", "/");
    setAgainst(undefined);
    update(data);
    stamp(r);
    name(slug);
    setShared(false);
    show(!!data.steps.length);
    layer("circuit");
    baselineSet(slug ? JSON.stringify(data) : "new");
    back([]);
    forward([]);
    end(null);
    jump(Math.max(0, data.steps.findIndex((step) => !step.completed)));
    actionGo(Math.max(0,data.steps.find(s=>!s.completed)?.actions?.findIndex(a=>!a.completed)??0));
    choose(["", ""]);
    select(["", ""]);
    alert("");
    reset((n) => n + 1);
  }
  useEffect(()=>{
    let live=true;
    async function refresh() {
      if (dirty || marking.current.open || promote.current?.open || location.pathname==="/") return;
      try {
        const path=location.pathname.slice(1);
        const item=await request(path);
        if (!live) return;
        // The procedure was saved: this run continues on the new revision.
        if (path.startsWith("runs/") && item.status==="superseded" && item.next) {
          history.replaceState(null,"","/runs/"+item.next);
          notify("Instructions updated");
          return void refresh();
        }
        const execution:Run|undefined=path.startsWith("runs/")?item:undefined;
        if (execution && run?.id===execution.id && run?.version===execution.version) {
          if(execution.bench) {
            const b=await request("benches/"+execution.bench);
            if(live) setContextLabel(b.name+(b.current!==execution.baseline?" · "+ui("Bench changed"):""));
          }
          return;
        }
        if (loaded && path.startsWith("documents/") && item.head===rev && doc?.version===item.version) {
          if (!item.bench || ((await request("benches/"+item.bench)).current===rev)===isCurrent) return;
        }

        const r=path.startsWith("revisions/")?item:await request("revisions/"+(execution?.revision??item.head));
        const meta:Entry=path.startsWith("documents/")?item:await request("documents/"+r.document);
        const owner=execution?.bench || meta.bench;
        const b=owner?await request("benches/"+owner):undefined;
        if (!live || marking.current.open) return;
        if (owner && !loaded) selectBench(owner);
        setContextLabel(b ? b.name + (execution && b.current!==execution.baseline ? " · "+ui("Bench changed") : "") : "");
        let data:Diagram=r.content;
        if (b?.current===r.id) data={...data,analysisContext:"physical"};
        if (execution) data=withMarks(data,execution);
        setRun(execution);
        setDoc(meta);
        if (execution && run && rev===r.id) progressed(data,r.id);
        else if (!loaded || rev!==r.id || isCurrent!==(data.analysisContext==="physical")) install(data,r.id,meta.id);
      } catch(e) {if(live) alert(String(e));}
    }
    void refresh();
    const timer = setInterval(refresh, 1600);
    const warn = (e: BeforeUnloadEvent) => {
      if (dirty && !skip.current) e.preventDefault();
    };
    window.addEventListener("beforeunload", warn);
    return () => {
      live = false;
      clearInterval(timer);
      window.removeEventListener("beforeunload", warn);
    };
  },[id,rev,dirty,doc?.version,run?.version,loaded,isCurrent]);
  function newDiagram(kind:"state"|"procedure") {
    if(!discard()) return;
    install({...empty({en:"New diagram",ru:"Новая схема"}),version:2,kind,...(kind==="state"&&{scope:"whole"})});
    fresh.current=true;
  }
  async function derive() {
    if (!doc || dirty) return alert(ui("Save"));
    const target:Diagram = stateView ? {...base,kind:"procedure"} :
      {...snapshot(base,active,confirm(ui("Include test leads"))),kind:"state",scope:"partial",title:active?.title??base.title};
    try {
      const result=await request("documents",{source:rev,sourceStep:stateView?undefined:active?.id,bench:doc.bench,content:content(target)});
      location.href="/documents/"+result.id;
    } catch (e) {alert(String(e));}
  }
  const savingDocument=useRef(false);
  async function save(mode:"save"|"copy"="save") {
    if(!loaded||savingDocument.current) return;
    const missing=translationError(base,fresh.current);
    if(missing) return alert(missing);
    const copy=mode==="copy" || !doc;
    if (!copy && (doc?.head!==rev || run)) return alert(ui("Save as"));
    const opened=installs.current;
    savingDocument.current=true;
    try {
      const prepared=content(base);
      const saved=await request(copy?"documents":"documents/"+id,{content:prepared,...(copy&&{bench:benchId||null,source:doc?rev:undefined})},copy?undefined:doc?.version);
      if (installs.current!==opened) return;
      history.replaceState(null,"","/documents/"+saved.id);
      setDoc(saved);setRun(undefined);name(saved.id);stamp(saved.head);
      if(copy && doc && doc.bench!==(benchId||null)) {
        const persisted=await request("revisions/"+saved.head);
        if(opened!==installs.current)return;
        if(latest.current.base===base) install(persisted.content,saved.head,saved.id);
        else baselineSet(JSON.stringify(persisted.content));
        return;
      }
      update(now=>now===base?prepared:now);
      baselineSet(JSON.stringify(prepared));notify("Saved");alert("");
    } catch(e){alert(String(e));}finally{savingDocument.current=false;}
  }
  function edit(p: Partial<Diagram>, stepChanges?: Partial<Step>) {
    commit(editPatch(base, p, editing ? index : -1, stepChanges));
  }
  // The first action nobody marked yet, where someone who follows the guide is.
  const firstOpen = (data: Diagram): [number, number] => {
    for (const [i, s] of data.steps.entries())
      for (let n = 0; n < (s.actions?.length || 1); n++) if (!(s.actions?.length ? actionDone(s, n) : s.completed)) return [i, n];
    return [-1, 0];
  };
  // New marks, from this page or an agent. The view stays where it is, unless
  // it showed the first open action and that one is done now.
  function progressed(data: Diagram, r: string) {
    const { base, index, action: actionIndex } = latest.current;
    const [i, n] = firstOpen(base);
    const [j, m] = firstOpen(data);
    update(data);
    stamp(r);
    baselineSet(JSON.stringify(data));
    if (i === index && n === actionIndex && j >= 0 && (j !== i || m !== n)) go(j, m);
  }
  // Why the person may not make this change, or nothing.
  function markRefused(checked: boolean, action?: number) {
    if (!base.steps[index]) return;
    try {
      applyProgress(base, { step: index + 1, ...(action !== undefined && { action: action + 1 }), completed: checked }, "person");
    } catch (e) {
      return (e as Error).message;
    }
  }
  // Space: the current action is done, go on. Shift+Space takes its mark away.
  // A step with one action at most is marked as a whole.
  function markAndGo(undo = false) {
    const s = base.steps[index];
    if (!s) return;
    const n = (s.actions?.length || 0) > 1 ? actionIndex : undefined;
    const done = n === undefined ? !!s.completed : actionDone(s, n);
    if (undo) {
      if (done) void setCompleted(false, n);
      return;
    }
    if (!done) {
      const refused = markRefused(true, n);
      if (refused) return notify(refused);
      void setCompleted(true, n);
    }
    if (run && !dirty) walk(1);
  }
  async function setCompleted(checked: boolean, action?: number) {
    const refused = markRefused(checked, action);
    if (refused) return notify(refused);
    if(!run || dirty || marking.current.open) return alert(ui("Start run first"));
    const step=base.steps[index];
    const opened=installs.current;
    marking.current.open++;
    const optimistic=applyProgress(base,{step:index+1,action:action===undefined?undefined:action+1,completed:checked},"person");
    update(optimistic);
    baselineSet(JSON.stringify(optimistic));
    try {
      const result=await request("runs/"+run.id+"/marks",{step:step.id,action:action===undefined?undefined:step.actions?.[action]?.id,completed:checked},run.version);
      if (opened===installs.current) {
        setRun(result);
        progressed(withMarks(base,result),rev);
      }
    } catch(e){if(opened===installs.current){update(base);baselineSet(baseline);alert(String(e));}}finally{marking.current.open--;}
  }
  function commit(p: Partial<Diagram>, textOnly = false) {
    const remove = new Set<number>();
    let result = prepareEdit(base, p, textOnly, remove);
    while (result.kind === "preview") {
      const title = result.step.title;
      const message = errorText(result.error).replace(resolveText(title), local(title));
      if (!confirm(message + " " + ui("Remove incompatible preview?"))) return false;
      remove.add(result.index);
      result = prepareEdit(base, p, textOnly, remove);
    }
    if (result.kind === "invalid") alert(result.error);
    if (result.kind !== "ready") return false;
    record(result.next);
    actionGo(0);
    return true;
  }
  function applyHistory(state: ReturnType<typeof remember>) {
    back(state.past);
    forward(state.future);
    update(state.base);
  }
  function record(next: Diagram) {
    // A continuous typing session in one inspector field is one undo operation.
    const activeField = document.activeElement;
    const field =
      ((activeField instanceof HTMLInputElement && ["text", "number", "range"].includes(activeField.type)) ||
        (activeField instanceof HTMLTextAreaElement && activeField.name === "description")) &&
      activeField.closest("#inspector")
        ? activeField
        : null;
    applyHistory(remember({ past, base, future }, next, !!field && fieldHistory.current === field));
    fieldHistory.current = field;
  }
  const step = guide && d.steps[index] ? actionStep(d.steps[index], actionIndex) : undefined;
  const output = activeOutput(step, actionIndex);
  const spot = guide && highlight && active ? spotlight(d, d.steps[index], actionIndex) : undefined;
  const instrument = step && d.devices.find((x) => x.id === outputDevice(step));
  const currentAction = step?.actions?.[actionIndex];
  const physicalView =
    stateView ||
    (!d.steps.length &&
      (d.wires.some((w) => w.evidence) ||
        d.devices.some((x) => x.type === "loose")));
  const visibleWires = now
    ? visible(d, now)
    : physicalView
      ? d.wires
      : d.wires.filter((w) => kind === "lead" || w.kind === "circuit");
  const wires = guide && active ? guideWires(base, index, actionIndex, visibleWires) : visibleWires;
  // Cut and stripped ends appear with the action that makes them.
  const stagedParts = guide && active ? guideDevices(base, index, actionIndex, d.devices) : d.devices;
  const staged = stagedParts === d.devices ? d : { ...d, devices: stagedParts };
  const stagedWires = staged === d ? wires : drawnWires(stagedParts, wires);
  const analysis = now ? analyze(base, now) : analyze({ ...d, wires });
  if (!guide && !editing && kind === "lead" && d.steps.length) {
    // Separate tests may reuse the same meter sockets.
    const extra = wires.filter(
      (w) => w.kind === "lead" && !d.steps.some((s) => s.leads.includes(w.id)),
    );
    analysis.warnings = [
      ...new Set(
        d.steps.flatMap(
          (s) =>
            analyze(d, { ...s, leads: [...s.leads, ...extra.map((w) => w.id)] })
              .warnings,
        ),
      ),
    ];
  }
  const check = useMemo(
    () => (now ? electrical(base, now) : electrical({ ...d, wires })),
    [base, now, guide, kind, physicalView],
  );
  const stale = useMemo(
    () =>
      base.exclusions?.length
        ? expired(base, [...reviewElectrical(base).steps.flatMap((s) => s.findings), ...check.findings])
        : [],
    [base, check],
  );
  // Guide keeps authored warnings and analyzer findings outside disclosures.
  const advisory = new Set(d.warnings);
  for (const part of d.devices) {
    const note = model(part).note;
    if (note) advisory.add(part.id + " · " + note);
  }
  let longLead = "";
  if (!guide) {
    const checks = reviewLayout({ ...d, steps: [], wires }).warnings;
    for (const check of checks) {
      if (["no-mount", "lead-reach", "carrier-offset"].includes(check.code)) {
        const text = check.id + " · " + check.message;
        if (
          check.code === "lead-reach" &&
          selection[0] === "device" &&
          selection[1] === check.id &&
          !folded
        ) {
          longLead = check.message;
          continue;
        }
        advisory.add(text);
        analysis.warnings.push(text);
      }
    }
  }
  const [type, target] = selection;
  const wire = type === "wire" ? wires.find((w) => w.id === target) : undefined;
  const pin = type === "pin" ? analysis.pins.get(target) : undefined;
  const device = d.devices.find((x) => type === "device" && x.id === target);
  // Follows the drawing for the eye. Continuity stays with the analyzer.
  const graph = drawn(d, wires);
  const comparison = useMemo(() => {
    if (!against) return;
    const { view, shared } = benchView(base, active);
    const before = benchView(against.diagram).view;
    const from = shared ? withoutLeads(before) : before;
    const result = compare(from, view);
    return { ...result, shared, marks: marks(from, view, result) };
  }, [against, base, active]);
  // Only drawings with a bare module have a production part.
  const needs = useMemo(() => {
    const result = production(base, active, prototype);
    return result.modules.length ? result : undefined;
  }, [base, active, prototype]);
  const work = useMemo(() => (solderBoards(base).length ? openWork(base, active) : undefined), [base, active]);
  const breadboard = base.devices.some((x) => isBoard(x.type));
  // Another window may replace the recorded state meanwhile.
  useEffect(()=>setAgainst(undefined),[benchId]);
  const pickedAt = [guide, index, ...selection].join("|");
  const shownFinding =
    picked?.at === pickedAt ? check.findings.find((f) => findingId(f) === picked.id) : undefined;
  const shownChange =
    picked?.at === pickedAt ? comparison?.changes.find((c) => c.id === picked.id) : undefined;
  const trail: Chain | undefined = shownChange ? {
    pins: new Set(shownChange.contacts),
    wires: new Set(shownChange.kind === "wire" && shownChange.after ? [shownChange.after] : []),
    devices: new Set([
      ...shownChange.contacts.map((k) => k.split(":")[0]),
      ...(shownChange.kind === "device" && shownChange.after ? [shownChange.after] : []),
    ]),
    order: [],
  } : shownFinding ? {
    pins: new Set(shownFinding.contacts),
    wires: new Set(shownFinding.wires),
    devices: new Set(shownFinding.contacts.map((k) => k.split(":")[0])),
    order: [],
  } : chain(graph, {
    device: device?.id,
    pins: wire ? [wire.from, wire.to] : pin ? [target] : undefined,
  });
  const results = (
    <Measurements
      key={"results-" + (active ? index : "shared")}
      source={id && rev && rev!=="new"?{id,revision:rev,run:run?.id}:undefined}
      dirty={dirty}
      base={base}
      view={d}
      step={active}
      index={index}
      role={(k) => {
        const e = graph.pins.get(k);
        return e ? ui(pinRole(e.device.type, e.pin)) : "";
      }}
      openCopy={(data) => {
        if (discard()) install(importFile(data));
      }}
    />
  );
  const [plan, setPlan] = useState<TidyOptions>();
  const tidied = plan && tidy(editing ? { ...d, steps: [] } : base, wires, plan);
  const proposal = tidied && forStep(tidied, editing ? undefined : active);
  // Another edit makes the proposal outdated.
  useEffect(() => setPlan(undefined), [base, index, guide, shared]);
  const label = (k: string) => {
    const p = analysis.pins.get(k);
    const hole = analysis.mounts.get(k.split(":")[0] + ":leg");
    if (hole && k.endsWith(":test")) {
      const a = d.requiredNets
        ?.find((pair) => pair.includes(k))
        ?.find((s) => s !== k);
      const p =
        a && analysis.net(a) === analysis.net(k)
          ? analysis.pins.get(a)
          : undefined;
      return (
        (p?.label || k.split(":")[0]) +
        " · " +
        hole.split(":")[1] +
        (a && p ? " (" + a.split(":")[1] + ")" : "")
      );
    }
    return k.replace(":", " · ") + (p && p.label !== p.id ? " " + p.label : "");
  };
  useEffect(() => {
    if (folded) return;
    const inspector = document.querySelector("aside");
    if (!inspector) return;
    const anchor =
      !guide && (wire || device)
        ? inspector.querySelector(wire ? ".wireEditAnchor" : ".deviceEdit")
        : null;
    if (guide) return;
    inspector.scrollTop = anchor
      ? inspector.scrollTop +
        anchor.getBoundingClientRect().top -
        inspector.getBoundingClientRect().top -
        44
      : 0;
  }, [guide, folded, wire?.id, device?.id, index, key]);
  function moveToJ() {
    if (!device || partOf(device.type)?.carrier !== "breadboard") return;
    const occupied = new Set([
      ...analysis.mounts.values(),
      ...d.wires.flatMap((w) => [w.from, w.to]),
    ]);
    const points = coords(d.devices);
    const updated: Wire[] = [];
    for (const wire of d.wires) {
      let next = wire;
      for (const side of ["from", "to"] as const) {
        if (!wire[side].startsWith(device.id + ":")) continue;
        const dest = analysis.mounts.get(wire[side])!.replace(":i", ":j");
        if (occupied.has(dest))
          return alert(dest + " · " + ui("Occupied contact"));
        occupied.add(dest);
        const far = wire[side === "from" ? "to" : "from"];
        const via = oledRoute(device, points.get(dest)!, points.get(far)!);
        next = {
          ...rewire(next, side, dest),
          [side + "Connector"]: "pin",
          via: side === "from" ? via : via?.reverse(),
        };
      }
      updated.push(next);
    }
    if (
      confirm(
        ui("Move direct OLED ends to J and reset their routes and checks?"),
      )
    )
      edit({ wires: updated });
  }
  function moveEndpoint(w: Wire, side: Side, { key, point, problem }: Drop) {
    if (problem || key === w.from || key === w.to || (!key && editing)) return;
    const held = [w[side], key].find((k) => k && crimped(d, k, w.kind));
    if (held) return alert(ui(fixedText(d.devices, held)));
    const points = coords(d.devices);
    const previous = d.devices.find(
      (x) => x.type === "loose" && w[side] === x.id + ":test",
    );
    const disposable =
      previous &&
      !editing &&
      !d.steps.length &&
      !d.requiredNets?.some((pair) => pair.includes(w[side])) &&
      !d.wires.some(
        (other) =>
          other.id !== w.id && [other.from, other.to].includes(w[side]),
      );
    let devices = disposable
      ? d.devices.filter((x) => x !== previous)
      : d.devices;
    if (!key) {
      const loose = freeConnector(
        point,
        points.get(w[side === "from" ? "to" : "from"])!,
      );
      if (disposable) {
        loose.id = previous.id;
        loose.connector = previous.connector;
      }
      loose.connector =
        (side === "from" ? w.fromConnector : w.toConnector) ||
        previous?.connector ||
        (ownConductor(d.devices, w) ? "bare" : w.kind === "lead" ? "unknown" : "pin");
      devices = [...devices, { ...(disposable ? previous : {}), ...loose }];
      key = loose.id + ":test";
    }
    const changed = {
      ...rewire(w, side, key),
      ...(!w.evidence && planned(key, w[side === "from" ? "to" : "from"]) && { evidence: undefined }),
      ...(previous &&
        (previous.connector === "pin" || previous.connector === "socket") && {
          [side + "Connector"]: previous.connector,
        }),
      via: movedRoute(w, side, point, points),
    };
    const updated = d.wires.map((a) => (a.id === w.id ? changed : a));
    if (!editing && d.steps.length) {
      // A shared endpoint edit also invalidates step confirmations where
      // that endpoint is inherited. Leave unrelated steps and wires alone.
      const steps = d.steps.map((s) => {
        if (!s.layout?.wires) return s;
        return {
          ...s,
          layout: {
            ...s.layout,
            wires: s.layout.wires.map((a) =>
              a.id === w.id && !a[side] && a.placementConfirmed
                ? { ...a, placementConfirmed: null }
                : a,
            ),
          },
        };
      });
      edit({ devices, wires: updated, steps });
    } else edit({ devices, wires: updated });
    select(["wire", w.id]);
    end(null);
    setTool("select");
  }
  function detachEnd(side: Side) {
    if (!wire) return;
    const [x, y] = coords(d.devices).get(wire[side])!;
    moveEndpoint(wire, side, { point: [x + 23, y + 27] });
  }
  function reconnectWire(side: Side, key: string) {
    if (wire)
      moveEndpoint(wire, side, { key, point: coords(d.devices).get(key)! });
  }
  // A link to a soldered board is a plan until somebody records evidence.
  const planned = (...keys: string[]) =>
    d.analysisContext !== "physical" && keys.some((k) => isSolderBoard(d.devices.find((x) => x.id === k.split(":")[0])?.type));
  function connect(to: string, free?: Device) {
    const held = [target, to].find((k) => crimped(d, k, kind));
    if (held) return alert(ui(fixedText(d.devices, held)));
    const own = kind === "circuit" ? conductor(d.devices, target) || conductor(d.devices, to) : undefined;
    if (own && free) free = { ...free, connector: "bare" };
    const w: Wire = {
      // Restoring a removed conductor of the cable keeps its female end.
      ...(crimpEnd(d.devices, target) && { toConnector: "socket" }),
      ...(crimpEnd(d.devices, to) && { fromConnector: "socket" }),
      ...(hasDupontEnds(d.devices, { kind, from: target, to }) && {
        fromConnector: "pin",
        toConnector: "pin",
      }),
      id: uid(),
      from: target,
      to,
      color: own || color,
      kind,
      ...(!planned(target, to) && { evidence: "unverified" }),
    };
    edit({
      wires: [...d.wires, w],
      ...(free ? { devices: [...d.devices, free] } : {}),
    });
    setTool("select");
    choose(["", ""]);
    select(["wire", w.id]);
  }
  function pullConductor(from: string, { key, point, problem }: Drop) {
    if (problem || (!key && editing) || crimped(d, from)) return;
    const free = key ? undefined : { ...freeConnector(point, coords(d.devices).get(from)!), connector: "bare" as const };
    const w: Wire = {
      id: uid(),
      from,
      to: key || free!.id + ":test",
      color: conductor(d.devices, from)!,
      kind: "circuit",
      evidence: "unverified",
    };
    edit({ wires: [...d.wires, w], ...(free && { devices: [...d.devices, free] }) });
    select(["wire", w.id]);
  }
  function freeConnector([x, y]: number[], [a, b]: number[]): Device {
    const p = catalog.loose.pins[0];

    const rotation =
      Math.abs(a - x) > Math.abs(b - y) ? (x > a ? 270 : 90) : y > b ? 0 : 180;
    const [u, v] = position(
      { id: "end", type: "loose", x: 0, y: 0, rotation },
      p,
    );
    const part: Device = {
      rotation,
      id: nextId("end"),
      type: "loose",
      connector: kind === "lead" ? "unknown" : "pin",
      x: Math.round(x - u),
      y: Math.round(y - v),
    };
    return part;
  }
  function floatAt(point: number[]) {
    if (!pin || editing) return;
    const part = freeConnector(point, coords(d.devices).get(target)!);
    connect(part.id + ":test", part);
  }
  function pick(t: string, k: string) {
    if (t === "endpoint") {
      end(null);
      select(["wire", k]);
      return;
    }
    if (
      !guide &&
      t === "pin" &&
      (analysis.mounts.has(k) || espObstructions(d.devices, wires).has(k))
    )
      return;
    if (
      !guide &&
      t === "pin" &&
      (tool === "wire" || reconnect) &&
      d.devices.some((b) => isHoled(b.type) && k.startsWith(b.id + ":")) &&
      reservedHoles(d.devices, "", wires).has(k)
    )
      return alert(k + " · " + ui("Occupied contact"));
    end(null);
    if (!guide && wire && reconnect && t === "pin") {
      reconnectWire(reconnect, k);
      return;
    }
    if (!guide && tool === "wire" && pin && t === "pin" && target !== k) {
      connect(k);
      return;
    }
    select(t !== "device" && t === type && target === k ? ["", ""] : [t, k]);
  }
  function changeDevice(a: Device, props: Partial<Device>) {
    let changes: Partial<Step> = {};
    if (editing && a.type === "meter" && props.mode !== undefined) {
      const dial =
        props.settings?.dial ||
        (
          {
            voltage: "dc",
            resistance: "ohms",
            continuity: "continuity",
            frequency: "hz",
            off: "off",
            current: "mA",
          } as const
        )[props.mode];
      changes = { meter: a.id, mode: props.mode };
      if (editing.actions)
        changes.actions = editing.actions.map((action) => {
          if (action.device !== a.id || !action.control) return action;
          if (action.control.startsWith("dial."))
            return { ...action, control: "dial." + dial };
          return action.control === "dial"
            ? { ...action, value: dial }
            : action;
        });
    }
    edit(
      {
        devices: d.devices.map((x) => (x === a ? { ...x, ...props } : x)),
        ...(isPlug(a) && {
          wires: followCables(d.wires, [a], [{ ...a, ...props }]),
        }),
        ...(a.type === "loose" &&
          props.connector && {
            wires: d.wires.map((w) => {
              const tip = a.id + ":test";
              if (w.from !== tip && w.to !== tip) return w;
              const plug =
                props.connector === "pin" || props.connector === "socket"
                  ? props.connector
                  : undefined;
              return {
                ...w,
                [w.from === tip ? "fromConnector" : "toConnector"]: plug,
                placementConfirmed: undefined,
              };
            }),
          }),
      },
      changes,
    );
  }
  // A part mounted across a board gap only fits the other way round.
  function rotate(a: Device, clockwise = true) {
    const quarter = a.mount && partOf(a.type)?.mount?.across ? 180 : 90;
    edit(place(d, { ...a, rotation: ((a.rotation || 0) + (clockwise ? quarter : 360 - quarter)) % 360 }, false, false, wires));
  }
  const canDuplicate = (a?: Device) => !!a && !editing && a.type !== "unknown";
  function duplicate(a: Device) {
    addPart(a.type, [a.x + model(a).w / 2 + 40, a.y + model(a).h / 2 + 40], a);
  }
  // Right-click menu of the drawing: the part or wire under the pointer, or the view.
  const [menu, setMenu] = useState<{ t: "device" | "wire" | ""; id: string; x: number; y: number }>();
  function openMenu(t: "device" | "wire" | "", id: string, x: number, y: number) {
    if (t && !(t === type && id === target)) {
      end(null);
      select([t, id]);
    }
    setMenu({ t, id, x, y });
  }
  function menuItems(): MenuItem[] {
    const view: MenuItem[] = [
      { label: ui("Fit to view"), icon: <Scan />, keys: mod + "+0", run: () => fitNow((n) => n + 1) },
      ...(folded ? [{ label: ui("Show inspector"), icon: <PanelRight />, run: () => collapse(false) }] : []),
    ];
    const history: MenuItem[] = guide ? [] : [
      { label: ui("Undo"), icon: <Undo2 />, keys: mod + "+Z", disabled: !past.length, run: () => historyStep(false) },
      { label: ui("Redo"), icon: <Redo2 />, keys: mod + "+Y", disabled: !future.length, run: () => historyStep(true) },
    ];
    if (menu?.t === "device" && device?.id === menu.id && !guide) {
      const a = device;
      const percent = a.sizePercent ?? 100;
      const sized = canResize(a.type);
      const size = (p: number) => changeDevice(a, resizeDevice(a, p, d));
      return [
        { label: ui("Rotate right"), icon: <RotateCw />, run: () => rotate(a) },
        { label: ui("Rotate left"), icon: <RotateCcw />, run: () => rotate(a, false) },
        ...(sized ? [
          "separator" as const,
          { label: ui("Larger"), icon: <ZoomIn />, keys: percent + "%", disabled: percent >= maxSizePercent,
            run: () => size(Math.min(maxSizePercent, Math.floor(percent / 10) * 10 + 10)) },
          { label: ui("Smaller"), icon: <ZoomOut />, disabled: percent <= minSizePercent,
            run: () => size(Math.max(minSizePercent, Math.ceil(percent / 10) * 10 - 10)) },
          { label: ui("Restore original size"), icon: <Maximize2 />, disabled: percent === 100, run: () => size(100) },
        ] : []),
        "separator",
        { label: ui("Duplicate"), icon: <Copy />, disabled: !canDuplicate(a), run: () => duplicate(a) },
        { label: ui("Delete"), icon: <Trash2 />, keys: "Delete", disabled: !!editing, run: remove },
        "separator",
        ...history,
        ...view,
      ];
    }
    if (menu?.t === "wire" && wire?.id === menu.id && !guide)
      return [
        { label: ui("Move endpoint"), icon: <Move />, run: () => startTool("endpoint") },
        { label: ui("Delete"), icon: <Trash2 />, keys: "Delete", run: remove },
        "separator",
        ...history,
        ...view,
      ];
    return [...history, ...(history.length ? ["separator" as const] : []), ...view];
  }
  function remove() {
    if (!wire && !device) return;
    if (editing) {
      if (!wire) return;
      if (
        editing.actions?.some((a) => a.wire === wire.id) &&
        !confirm(
          ui(
            "Remove guide references too? Review step text before using this diagram.",
          ),
        )
      )
        return;
      edit({ wires: d.wires.filter((w) => w !== wire) });
      select(["", ""]);
      end(null);
      return;
    }
    const gone = new Set(
      device ? [device, ...cableEnds(d, device)].map((x) => x.id) : [],
    );
    const keep = (k: string) => !gone.has(k.split(":")[0]);
    const wires = d.wires.filter(
      (w) => w !== wire && keep(w.from) && keep(w.to),
    );
    const steps = d.steps.map((s) => {
      if (s.layout) {
        const layout = { ...s.layout };
        const kept = (id: string) => wires.some((w) => w.id === id);
        if (layout.absent) layout.absent = layout.absent.filter(keep);
        if (layout.removed) layout.removed = layout.removed.filter(kept);
        if (layout.wires)
          layout.wires = layout.wires.filter(
            (w) =>
              kept(w.id) && (!w.from || keep(w.from)) && (!w.to || keep(w.to)),
          );
        if (layout.added)
          layout.added = layout.added.filter((w) => keep(w.from) && keep(w.to));
        if (layout.devices)
          layout.devices = layout.devices
            .filter((x) => !gone.has(x.id))
            .map((x) =>
              x.carrier && gone.has(x.carrier)
                ? { ...x, carrier: null }
                : x.mount && gone.has(x.mount)
                  ? {
                      ...x,
                      mount: null,
                      leadHoles: null,
                      leadVia: null,
                      evidence: null,
                    }
                  : x,
            );
        s = { ...s, layout };
      }
      const remaining = stepLayout({ ...d, wires }, s).wires;
      const next = {
        ...s,
        ...(s.actions
          ? {
              actions: s.actions.filter(
                (a) =>
                  !(a.device && gone.has(a.device)) &&
                  (!a.wire || remaining.some((w) => w.id === a.wire)),
              ),
            }
          : {}),
        leads: s.leads.filter((id) => remaining.some((w) => w.id === id)),
      };
      if (gone.has(outputDevice(s) || "")) delete next.preview;
      if (s.meter && gone.has(s.meter)) {
        delete next.meter;
        delete next.mode;
      }
      return next;
    });
    if (
      JSON.stringify(steps) !== JSON.stringify(d.steps) &&
      !confirm(
        ui(
          "Remove guide references too? Review step text before using this diagram.",
        ),
      )
    )
      return;
    edit({
      devices: d.devices
        .filter((x) => !gone.has(x.id))
        .map((x) =>
          x.carrier && gone.has(x.carrier)
            ? { ...x, carrier: undefined }
            : x.mount && gone.has(x.mount)
              ? {
                  ...x,
                  mount: undefined,
                  leadHoles: undefined,
                  leadVia: undefined,
                  evidence: undefined,
                }
              : x,
        ),
      steps,
      wires,
      requiredNets: d.requiredNets?.filter((pair) => pair.every(keep)),
    });
    select(["", ""]);
    end(null);
  }
  function historyStep(redo: boolean) {
    startTool();
    const state = travel({ past, base, future }, redo);
    if (!state) return;
    notify(redo ? "Redo" : "Undo");
    fieldHistory.current = null;
    applyHistory(state);
    const next = state.base;
    jump(Math.max(0, Math.min(index, next.steps.length - 1)));
    actionGo(0);
    select(["", ""]);
    end(null);
  }
  const shortcuts = useRef<HTMLDialogElement>(null);
  const space = useRef<{ step?: Step } | null>(null);
  useEffect(() => {
    function release() { space.current = null; }
    function keyup(e: KeyboardEvent) {
      if (e.key !== " ") return;
      const held = space.current;
      release();
      // A focused button or checkbox is activated on release. In Guide the key is ours.
      if (guide && step && !typing(e)) e.preventDefault();
      if (step && held?.step === base.steps[index] && !typing(e) && !e.ctrlKey && !e.metaKey)
        markAndGo(e.shiftKey);
    }
    function keypress(e: KeyboardEvent) {
      const command = e.ctrlKey || e.metaKey;
      const letter = e.key.toLowerCase();
      const saving = command && !e.shiftKey && !e.altKey &&
        (letter === "s" || e.code === "KeyS");
      if (e.key !== " ") release();
      // Guide is driven by the keyboard wherever the focus is, except in text entry:
      // Space marks the current action done and goes on, the arrows move.
      if (guide && step && loaded && !command && !e.altKey && !typing(e)) {
        const move = !e.shiftKey && { ArrowRight: () => walk(1), ArrowLeft: () => walk(-1), Home: () => actionMove(0), End: () => actionMove(lastAction(index)) }[e.key];
        if (e.key === " ") {
          e.preventDefault();
          // Wait for release so a pan gesture never records physical work.
          if (!e.repeat) space.current = { step: base.steps[index] };
          return;
        }
        if (move) {
          e.preventDefault();
          move();
          return;
        }
      }
      if (blocked(e)) {
        if (saving) e.preventDefault();
        return;
      }
      if (saving) {
        e.preventDefault();
        if (loaded && !e.repeat && (dirty || !id)) void save();
        return;
      }
      if (!command && e.key === "?") {
        e.preventDefault();
        shortcuts.current?.showModal();
        return;
      }
      if (!loaded) return;
      if (!command && !e.shiftKey && e.key === "Escape") {
        if (proposal) setPlan(undefined);
        else startTool();
        return;
      }
      if (!command && !e.shiftKey && e.key === " ") {
        const native = e.target instanceof Element && e.target.closest("button,summary,a,input,[role=button]");
        if (!native) e.preventDefault();
        // Wait for release so a pan gesture never records physical work.
        if (!e.repeat) space.current = { step: !native && guide ? base.steps[index] : undefined };
        return;
      }
      if (step && !command && !e.shiftKey) {
        switch (e.key) {
          case "Home": actionMove(0); break;
          case "End": actionMove(lastAction(index)); break;
          case "ArrowRight":
            walk(1);
            break;
          case "ArrowLeft":
            walk(-1);
            break;
          default: return;
        }
        e.preventDefault();
        return;
      }
      if (guide || sheet || proposal || (window.getSelection()?.toString() && !command)) return;
      if (!command && !e.shiftKey && (e.key === "Delete" || e.key === "Backspace")) {
        e.preventDefault();
        if (!e.repeat) remove();
      }
      if (command && (["z", "y"].includes(letter) || ["KeyZ", "KeyY"].includes(e.code))) {
        e.preventDefault();
        historyStep(e.shiftKey || letter === "y" || (letter !== "z" && e.code === "KeyY"));
      }
    }
    // Capture, so a focused control never acts on these keys first.
    window.addEventListener("keydown", keypress, true);
    window.addEventListener("keyup", keyup, true);
    window.addEventListener("blur", release);
    return () => {
      window.removeEventListener("keydown", keypress, true);
      window.removeEventListener("keyup", keyup, true);
      window.removeEventListener("blur", release);
    };
  });
  function addStep() {
    const n = base.steps.length + 1;
    const draft: Step = {
      id:crypto.randomUUID(),
      title: { en: "Step " + n, ru: "Шаг " + n },
      power: "off",
      leads: [],
      instruction: {
        en: "Draft. Keep power off.",
        ru: "Черновик. Не включайте питание.",
      },
      expected: { en: "Not specified", ru: "Не задано" },
      stop: {
        en: "Stop until the procedure is reviewed.",
        ru: "Не продолжайте до проверки инструкции.",
      },
    };
    if (commit({ steps: [...base.steps, draft] })) {
      setShared(false);
      layer("lead");
      go(n - 1);
    }
  }
  function go(i: number, action = 0) {
    // The guide scroll effect places the new step; see useEffect above.
    startTool("select", true);
    choose(["", ""]);
    jump(i);
    actionGo(action);
    end(null);
    select(["", ""]);
  }
  const lastAction = (i: number) => Math.max(0, (base.steps[i]?.actions?.length || 0) - 1);
  // Action by action, then on to the neighbouring step.
  function walk(direction: 1 | -1) {
    const n = actionIndex + direction;
    if (n >= 0 && n <= lastAction(index)) actionMove(n);
    else if (base.steps[index + direction]) go(index + direction, direction > 0 ? 0 : lastAction(index - 1));
  }
  function actionMove(n: number) {
    choose(["", ""]);
    actionGo(n);
    document.querySelector(".guideBody")?.scrollTo(0, 0);
    select(["", ""]);
  }
  const helpDevice =
    device ||
    (pin ? d.devices.find((x) => x.id === target.split(":")[0]) : undefined);
  const topic = pin
    ? target.split(":")[1]
    : helpDevice?.id === panelKey[0]
      ? panelKey[1]
      : "";
  const help =
    helpDevice && topic ? helpFor(helpDevice, topic, lang) : undefined;
  // The whole part is selected, not a contact or a control of it.
  const about =
    helpDevice && !pin && !topic && (guide || (tool === "select" && !reconnect))
      ? overviewFor(helpDevice, lang)
      : undefined;
  const helpSource = about ? about.source : help?.source;
  const [explained, explain] = useState(false);
  function helpMessage() {
    if (!guide) {
      if (reconnect)
        return ui(
          reconnect === "from" ? "Select new from pin" : "Select new to pin",
        );
      if (tool === "wire")
        return !pin
          ? ui("Pick the first contact")
          : ui(
              editing
                ? "Pick another contact"
                : "Pick a contact or click empty space for a loose end",
            );
      if (tool === "endpoint") return ui("Drag a wire end to a contact");
      if (tool !== "select")
        return ui("Click to place {0}", ui(catalog[tool].name));
      if (device?.type === "probe" && !help)
        return ui("Drag the ground clip to reposition it.");
      if (device?.type === "resistor")
        return ui(
          "Drag numbered tips to holes or empty space. Drag teal dots to bend leads. Double-click a bend to remove it.",
        );
      if (wire)
        return ui(
          "Drag white handles to move ends or bends. Drag teal dots to insert bends. Double-click a bend to remove it.",
        );
    }
    return (
      help?.text ||
      (pin
        ? technical(pin.signal)
        : ui(
            "Select a pin, hole or instrument control to see its function here.",
          ))
    );
  }
  function inspect(id: string, key: string) {
    select(["device", id]);
    choose([id, key]);
  }
  const role = (w: Wire) => wireRole(graph, w).map((v) => ui(v)).join(" · ");
  const part = (x: Device) => {
    const text = local(x.label);
    return x.name?.trim() || (text && text.length <= 26 ? text : ui(model(x).name));
  };
  const path = trail && trail.order.length > 1 && (
    <div className="chain" data-chain>
      <strong>{ui("Signal chain")}</strong>
      <span>
        {trail.order.map((level, i) => (
          <span key={i}>
            {i > 0 && " → "}
            {level.map((x, j) => (
              <span key={x.id}>
                {j > 0 && " + "}
                <button onClick={() => select(["device", x.id])}>{part(x)}</button>
              </span>
            ))}
          </span>
        ))}
      </span>
      <small>{ui("Follows the drawing. Not a continuity check.")}</small>
    </div>
  );
  const proofs = wires.map(proof);
  const tally = (test: (p: ReturnType<typeof proof>) => boolean) => proofs.filter(test).length;
  const standing = wires.length > 0 && (
    <div className="proofs" data-proofs>
      <span title={ui("Planned or assumed. Nobody confirmed these on the bench.")}>
        <CircleDashed /> {tally((p) => p.drawn)} {ui("only drawn")}
      </span>
      <span title={ui("Visible in a photo. The contact itself was not tested.")}>
        <Eye /> {tally((p) => p.photo)} {ui("seen in a photo")}
      </span>
      <span title={ui("Physical placement only. Continuity requires a separate test.")}>
        <BadgeCheck /> {tally((p) => p.physical)} {ui("checked by hand")}
      </span>
      <span title={ui("Somebody recorded an electrical test.")}>
        <ShieldCheck /> {tally((p) => p.electrical)} {ui("measured")}
      </span>
    </div>
  );
  const rows = (items: Wire[]) =>
    items.map((w) => {
      const evidence = w.evidence || "unverified";
      const Icon = {
        planned: CircleDashed,
        verified: ShieldCheck,
        observed: Eye,
        inferred: CircleHelp,
        unverified: CircleDashed,
      }[evidence];
      const status = [
        evidenceText(evidence),
        w.placementConfirmed && ui("Verified by me"),
        looseEnd(d, w) && ui("Loose end"),
      ]
        .filter(Boolean)
        .join(" · ");
      const caption = local(w.label);
      return (
        <button
          key={w.id}
          className={"row " + (wire === w ? "chosen" : "")}
          aria-pressed={wire === w}
          title={[label(w.from) + " → " + label(w.to), status, caption]
            .filter(Boolean)
            .join("\n")}
          onClick={() => pick("wire", w.id)}
        >
          <i style={{ background: w.color }} />
          <span>{label(w.from)}</span>
          <ArrowRight />
          <span>{label(w.to)}</span>
          <span
            className={"marks " + evidence}
            title={status}
            role="img"
            aria-label={status}
          >
            {looseEnd(d, w) && <Unplug />}
            {w.placementConfirmed && <BadgeCheck />}
            <Icon />
          </span>
          {role(w) && <em data-role={w.id}>{role(w)}</em>}
          {caption && (
            <span className={guide ? "caption" : "srOnly"}>{caption}</span>
          )}
        </button>
      );
    });
  const alerts = analysis.warnings.filter((w) => !advisory.has(w));
  const notes = analysis.warnings.filter((w) => advisory.has(w));
  const warningText = (w: (typeof notes)[number]) =>
    typeof w === "string" && !d.warnings.includes(w) ? message(w) : local(w);
  const reference = (
    <>
      <hr />
      {guide && device && (
        <p>
          {device.name?.trim() && <strong>{device.name}</strong>}
          {device.id} · {ui(model(device).name)}
          {device.description && <span style={{ display: "block", whiteSpace: "pre-wrap" }}>{local(device.description)}</span>}
        </p>
      )}
      {!guide && d.reviewRequired && (
        <button onClick={() => commit({ reviewRequired: false })}>
          {ui("I reviewed the edited guide")}
        </button>
      )}
      <small>{local(d.verification)}</small>
      <p className="note">
        {ui(
          "Instructions only. Verify physical wiring, power and pin labels before proceeding.",
        )}
      </p>
    </>
  );
  const context = (
    <>
      {helpDevice &&
        (isDevBoard(helpDevice.type) || (guide && model(helpDevice).panel)) && (
          <div className="boardHelp">
            <label>
              {ui(
                isDevBoard(helpDevice.type) ? "Board reference" : "Control help",
              )}{" "}
              · {helpDevice.id}
              <select
                aria-label={ui(
                  isDevBoard(helpDevice.type)
                    ? "Board reference"
                    : "Control help",
                )}
                value={topic}
                onChange={(e) => inspect(helpDevice.id, e.target.value)}
              >
                <option value="">
                  {ui(
                    isDevBoard(helpDevice.type)
                      ? "Choose a button or pin"
                      : "Click a control or choose one",
                  )}
                </option>
                {isDevBoard(helpDevice.type) ? (
                  <>
                    {partOf(helpDevice.type)?.mcu?.buttons?.map((b) => (
                      <option key={b} value={b}>
                        {b}
                      </option>
                    ))}
                    {model(helpDevice).pins.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.id} · {p.label} · {technical(p.signal)}
                      </option>
                    ))}
                  </>
                ) : (
                  Object.entries(model(helpDevice).panel!.controls).map(
                    ([key, c]) => (
                      <option key={key} value={key}>
                        {technical(c.label)}
                      </option>
                    ),
                  )
                )}
              </select>
            </label>
          </div>
        )}
      {d.description && (
        <details className="description">
          <summary title={local(d.title)}>{local(d.title)}</summary>
          <p>{local(d.description)}</p>
        </details>
      )}
    </>
  );
  const safetyNotes = notes.filter((w) => d.warnings.includes(w));
  const pickFinding = (f: Finding) => {
    const id = findingId(f);
    setPicked(shownFinding && picked?.id === id ? undefined : { id, at: pickedAt });
  };
  const differences = comparison && (
    <Changes
      key={against!.revision + "|" + JSON.stringify(comparison.changes)}
      comparison={comparison}
      empty={!against!.diagram.devices.length}
      shared={comparison.shared}
      picked={shownChange?.id}
      pick={(c) => setPicked(shownChange?.id === c.id ? undefined : { id: c.id, at: pickedAt })}
      close={() => setAgainst(undefined)}
      build={async () =>
        (
          await request("assembly",{diagram:content(base),bench:benchId,baseline:against!.revision,step:active?.id})
        ).browserUrl
      }
    />
  );
  const failures = check.findings.filter(
    (f) => f.severity === "error" && !analysis.warnings.includes(f.message),
  );
  const hazards = (
    <>
      {failures.map((f) => (
        <button type="button" className="warn hazard" data-failure={f.code} key={findingId(f)} onClick={() => pickFinding(f)}>
          <TriangleAlert /> {message(f.message as string)}
        </button>
      ))}
      {alerts.map((w, i) => (
        <div className="warn hazard" key={i}>
          <TriangleAlert /> {warningText(w)}
        </div>
      ))}
    </>
  );
  const warnings = (
    <>
      {!step && hazards}
      {!step && !!notes.length && (
        <div className="advisory">
          <TriangleAlert />
          <div>
            {warningText(notes[0])}
            {notes.length > 1 && (
              <details key={key}>
                <summary>
                  {ui("Warnings")} (+{notes.length - 1})
                </summary>
                {notes.slice(1).map((w, i) => (
                  <p key={i}>{warningText(w)}</p>
                ))}
              </details>
            )}
          </div>
        </div>
      )}
      {needs && (
        <ProductionCheck
          result={needs}
          show={(contact) => select(["pin", contact])}
          compare={async () => {
            if (prototype) return setPrototype(undefined);
            try {
              setPrototype((await currentRequest()).diagram);
            } catch (e) {
              alert(String(e));
            }
          }}
        />
      )}
      {!guide && (
        <SolderPanel
          work={work}
          source={breadboard}
          show={(contact) => {
            setSolder(false);
            select(["pin", contact]);
          }}
          create={(choice) => {
            if (!discard()) return;
            try {
              install(validate(solderProposal(base, choice, active, id || undefined)));
              setOriginal(undefined);
            } catch (e) {
              alert(String(e));
            }
          }}
          compare={async () => {
            try {
              setOriginal((await currentRequest()).diagram);
            } catch (e) {
              alert(String(e));
            }
          }}
        />
      )}
      {original && <SolderCompare original={original} plan={base} step={active} close={() => setOriginal(undefined)} />}
      {d.devices.length > 0 && (
        <Findings
          check={check}
          expired={stale}
          picked={shownFinding && picked?.id}
          pick={pickFinding}
          exclude={
            guide
              ? undefined
              : (f, reason) =>
                  record({
                    ...base,
                    exclusions: [
                      ...(base.exclusions || []),
                      { code: f.code, contacts: f.contacts, reason: { [locale]: reason } },
                    ],
                  })
          }
          restore={
            guide
              ? undefined
              : (x) => {
                  const exclusions = (base.exclusions || []).filter(
                    (e) => e.code !== x.code || e.contacts.join() !== x.contacts.join(),
                  );
                  const { exclusions: _, ...rest } = base;
                  record(exclusions.length ? { ...base, exclusions } : rest);
                }
          }
        />
      )}
    </>
  );

  const modeControls = (
    <>
      {!isCurrent && !!base.devices.length && (
        <button
          className="promote"
          title={ui("Compare with the bench")}
          aria-label={ui("Compare with the bench")}
          aria-pressed={!!against}
          onClick={async () => {
            if (against) return setAgainst(undefined);
            try {
              setAgainst(await currentRequest());
              collapse(false);
              fitNow((n) => n + 1);
            } catch (e) {
              alert(String(e));
            }
          }}
        >
          <GitCompareArrows /> <span>{ui("Compare with the bench")}</span>
        </button>
      )}
      {doc && <button className="promote" onClick={derive} aria-label={ui(stateView?"New procedure":"Extract state")} title={ui(stateView?"New procedure":"Extract state")}><SaveAll/><span>{ui(stateView?"New procedure":"Extract state")}</span></button>}
      {!isCurrent && stateView && !!base.devices.length && (
        <button
          className="promote"
          title={ui("Set as current state")}
          aria-label={ui("Set as current state")}
          onClick={confirmPromotion}
        >
          <Target /> <span>{ui("Set as current state")}</span>
        </button>
      )}
      {!!base.devices.length && (
        <button
          className="promote"
          title={ui("view.schematic")}
          aria-label={ui("view.schematic")}
          aria-pressed={sheet}
          onClick={() => {
            // Keep the selection, so both views show the same item.
            setLibrary(false);
            setTool("select");
            end(null);
            setPlan(undefined);
            setSolder(false);
            setSheet(!sheet);
          }}
        >
          <Workflow /> <span>{ui("view.schematic")}</span>
        </button>
      )}
      {!!work && (
        <button
          className="promote"
          title={ui("Both sides")}
          aria-label={ui("Both sides")}
          aria-pressed={solder}
          onClick={() => {
            setLibrary(false);
            setTool("select");
            end(null);
            setPlan(undefined);
            setSheet(false);
            setSolder(!solder);
          }}
        >
          <Layers2 /> <span>{ui("Both sides")}</span>
        </button>
      )}
      <div className="tabs">
        <button
          title={ui("Edit wiring")}
          aria-label={ui("Edit wiring")}
          className={!guide ? "on" : ""}
          onClick={() => {
            if (guide) {
              setShared(false);
              layer("lead");
              end(null);
            }
            startTool();
            show(false);
            select(["", ""]);
          }}
        >
          <Cable />
          {ui("Edit wiring")}
        </button>
        <button
          title={ui("Guide")}
          aria-label={ui("Guide")}
          className={guide ? "on" : ""}
          disabled={!d.steps.length}
          onClick={() => {
            collapse(false);
            show(true);
            go(index);
          }}
        >
          <BookOpen />
          {ui("Guide")}
        </button>
      </div>
    </>
  );
  const toggleLabel = ui(folded ? "Show inspector" : "Hide inspector");
  return (
    <>
      <header>
        <strong>
          <img src="/icon.png" alt="" width="29" height="29" /> Bench Wiring
        </strong>
        <select
          className="lang"
          aria-label={ui("Language")}
          value={lang}
          onChange={(e) => {
            setLanguage(e.target.value);
            changeLang(locale);
          }}
        >
          {Object.entries(languages).map(([code, label]) => (
            <option key={code} value={code}>
              {label}
            </option>
          ))}
        </select>
        <DocumentPicker title={marker+local(base.title)} bench={benchId} select={selectBench} create={newDiagram}
          report={alert} open={path=>{if(discard()){skip.current=true;location.href=path;}}}/>
        {guide && !!base.steps.length && <Preparation head={run?.revision ?? rev} bench={run ? run.bench : doc?.bench || benchId}
          run={run} draft={dirty || !rev || rev==="new" ? base : undefined} index={index}
          locate={(i,n,id,wire)=>{go(i,n);select([wire?"wire":"device",id]);}}
          save={run && !dirty ? async(row,checked)=>{
            if(marking.current.open) throw Error("Busy");
            marking.current.open++;
            const opened=installs.current;
            try {
              const updated=await request("runs/"+run.id+"/preparation",{row,checked},run.version);
              if(opened===installs.current) setRun(updated);
            } finally {marking.current.open--;}
          } : undefined}/>}
        {guide && <nav>{modeControls}</nav>}
        <span className="space docTitle" title={local(d.title)}>
          {contextLabel} {run ? `${base.steps.filter(s=>s.completed).length}/${base.steps.length}` : done} {rev && rev!=="new" && rev.slice(0,7)}
        </span>
        {(dirty || !temporary || feedback) && (
          <small role="status" className={dirty ? "dirty" : "saved"}>
            {dirty
              ? ui("Unsaved changes")
              : ui(feedback || (isCurrent ? "Current state" : run ? run.status : doc?.status || "draft"))}
          </small>
        )}
        <input
          hidden
          ref={input}
          type="file"
          accept=".json"
          onChange={async (e) => {
            const f = e.target.files?.[0];
            e.target.value = "";
            if (f && discard())
              try {
                const raw=JSON.parse(await f.text());
                if (raw?.version!==2 && !Array.isArray(raw?.parts)) throw Error(ui("Invalid version or metadata"));
                install(importFile(raw));
              } catch (err) {
                alert(String(err));
              }
          }}
        />
        <button
          title={ui("Import")}
          aria-label={ui("Import")}
          onClick={() => input.current?.click()}
        >
          <Upload />
          {ui("Import")}
        </button>
        <button
          title={ui("Export")}
          aria-label={ui("Export")}
          aria-haspopup="dialog"
          onClick={() => setExporting(true)}
        >
          <Download />
          {ui("Export")}
        </button>
        <button
          title={ui("Save as")} aria-label={ui("Save as")} onClick={()=>save("copy")}>
          <SaveAll />{ui("Save as")}
        </button>
        <button
          className="primary"
          aria-label={ui("Save")}
          title={ui("Save") + " (" + mod + "+S)"}
          onClick={() => save()}
        >
          <Save />
          {ui("Save")}
        </button>
        <Appearance {...appearance} />
        <Shortcuts dialog={shortcuts} />
        {picking && d.devices.some((x) => x.id === picking) && (
          <VariantPicker
            key={picking}
            device={d.devices.find((x) => x.id === picking)!}
            pick={(c) => {
              const x = d.devices.find((x) => x.id === picking)!;
              const { harness, ...rest } = c;
              // New ends or conductors change the contacts and wires of the cable.
              const built = harness && reharness(base, x.id, harness);
              if (built) commit(built);
              if (Object.keys(rest).length) changeDevice(built ? { ...x, harness } : x, rest);
            }}
            close={() => setPicking("")}
          />
        )}
        <button
          className="panelToggle"
          title={toggleLabel}
          aria-label={toggleLabel}
          aria-controls="inspector"
          aria-expanded={!folded}
          onClick={() => collapse(!folded)}
        >
          {folded ? <PanelRightOpen /> : <PanelRightClose />}
        </button>
      </header>
      {exporting && (
        <ExportDialog
          base={content(base)}
          step={active}
          shown={now}
          actionIndex={
            editing
              ? Math.max(0, (editing.actions?.length || 1) - 1)
              : actionIndex
          }
          revision={rev}
          dirty={dirty}
          name={id || "diagram"}
          sheet={sheet}
          evidence={id && "/api/measurements?document="+id}
          missing={translationError(base, fresh.current)}
          close={() => setExporting(false)}
        />
      )}
      <dialog ref={promote} className="previews promotion">
        <h2>{ui("Set as current state")} · {prior?.name}</h2>
        <p>{local(base.title)} · {base.power} · {base.devices.length} {ui("devices")}</p>
        <ul>{comparison?.changes.map((c,i)=><li key={i}>{c.change} {c.before} {c.after}</li>)}</ul>
        <button onClick={()=>promote.current?.close()}>{ui("Close")}</button>
        <button onClick={publish}>{ui("Replace current state")}</button>
      </dialog>
      {error && (
        <div className="error" onClick={() => alert("")}>
          {errorText(error)} ×
        </div>
      )}
      <main
        className={folded ? "folded" : ""}
        style={{ "--panel": panel + "px" } as React.CSSProperties}
      >
        <section>
          {!guide && (
            <nav>
              <div
                // The view of both sides has its own tools and keeps the history.
                className={solder && work ? "tools historyOnly" : "tools"}
                // Its actions belong to the wiring view.
                style={sheet ? { visibility: "hidden" } : undefined}
                role="group"
                aria-label={ui("Wiring editor")}
              >
                <button
                  title={ui("Select / Move")}
                  aria-label={ui("Select / Move")}
                  aria-pressed={tool === "select" && !library}
                  className={tool === "select" && !library ? "activeTool" : ""}
                  onClick={() => startTool()}
                >
                  <MousePointer2 />
                  {ui("Select / Move")}
                </button>
                <button
                  title={ui("Add component")}
                  aria-label={ui("Add component")}
                  aria-pressed={library}
                  className={library ? "activeTool" : ""}
                  onClick={() => {
                    startTool();
                    setShared(true);
                    setLibrary(!library);
                  }}
                >
                  <Plus />
                  {ui("Add component")}
                </button>
                <button
                  title={ui("Add wire")}
                  aria-label={ui("Add wire")}
                  aria-pressed={tool === "wire"}
                  className={tool === "wire" ? "activeTool" : ""}
                  onClick={() => startTool("wire")}
                >
                  <Cable />
                  {ui("Add wire")}
                </button>
                <button
                  title={ui("Move endpoint")}
                  aria-label={ui("Move endpoint")}
                  aria-pressed={tool === "endpoint"}
                  className={tool === "endpoint" ? "activeTool" : ""}
                  onClick={() => {
                    startTool("endpoint");
                    if (wire) select(["wire", wire.id]);
                  }}
                >
                  <Move />
                  {ui("Move endpoint")}
                </button>
                {tool === "wire" && (
                  <>
                    <input
                      aria-label={ui("Wire color")}
                      className="toolColor"
                      type="color"
                      value={color}
                      onChange={(e) => paint(e.target.value)}
                    />
                    <select
                      aria-label={ui("Wire kind")}
                      value={kind}
                      onChange={(e) => layer(e.target.value as Wire["kind"])}
                    >
                      <option value="circuit">{ui("Circuit")}</option>
                      <option value="lead">{ui("Test leads")}</option>
                    </select>
                  </>
                )}
                <button
                  title={ui("Add resistor")}
                  aria-label={ui("Add resistor")}
                  aria-pressed={tool === "resistor"}
                  className={tool === "resistor" ? "activeTool" : ""}
                  onClick={() => {
                    setShared(true);
                    startTool("resistor");
                  }}
                >
                  <CircuitBoard />
                  {ui("Add resistor")}
                </button>
                <button
                  title={ui("Add probe")}
                  aria-label={ui("Add probe")}
                  aria-pressed={tool === "probe"}
                  className={tool === "probe" ? "activeTool" : ""}
                  onClick={() => {
                    setShared(true);
                    startTool("probe");
                  }}
                >
                  <Plug />
                  {ui("Add probe")}
                </button>
                <i className="separator" />
                <button
                  aria-label={ui("Duplicate")}
                  disabled={!canDuplicate(device)}
                  title={ui("Duplicate")}
                  onClick={() => {
                    if (device) duplicate(device);
                  }}
                >
                  <Copy />
                  {ui("Duplicate")}
                </button>
                <button
                  aria-label={ui("Tidy layout")}
                  aria-pressed={!!plan}
                  disabled={!d.wires.length}
                  title={ui("Preview a cleaner layout. Holes and connections stay the same.")}
                  onClick={() => {
                    startTool();
                    setPlan(plan ? undefined : { move: !editing, jumpers: false });
                    fitNow((n) => n + 1);
                  }}
                >
                  <Sparkles />
                  {ui("Tidy")}
                </button>
                <button
                  aria-label={ui("Fit")}
                  title={ui("Fit to view")}
                  onClick={() => fitNow((n) => n + 1)}
                >
                  <Scan />
                  {ui("Fit")}
                </button>
                <i className="separator" />
                <button
                  data-history
                  aria-label={ui("Undo")}
                  title={ui("Undo") + " (" + mod + "+Z)"}
                  disabled={!past.length}
                  onClick={() => historyStep(false)}
                >
                  <Undo2 />
                </button>
                <button
                  data-history
                  aria-label={ui("Redo")}
                  title={ui("Redo") + " (" + mod + "+Y)"}
                  disabled={!future.length}
                  onClick={() => historyStep(true)}
                >
                  <Redo2 />
                </button>
                <button
                  title={ui("Rotate")}
                  aria-label={ui("Rotate")}
                  disabled={!device}
                  onClick={() => {
                    if (device) rotate(device);
                  }}
                >
                  <RotateCw />
                  {ui("Rotate")}
                </button>
                <button
                  data-history
                  aria-label={ui("Delete")}
                  title={ui("Delete") + " (Delete / Backspace)"}
                  disabled={!wire && (!device || !!editing)}
                  onClick={remove}
                >
                  <Trash2 />
                </button>
                {editing && (
                  <span className="instruction">
                    {ui("Step")} {index + 1}
                  </span>
                )}
              </div>
              {modeControls}
            </nav>
          )}
          {folded && analysis.warnings.length + failures.length > 0 && (
            <button
              className={"warningStrip" + (alerts.length + failures.length ? " hazard" : "")}
              onClick={() => {
                collapse(false);
                requestAnimationFrame(() =>
                  document
                    .querySelector(".guideBody, aside:not(.guide)")
                    ?.scrollTo(0, 0),
                );
              }}
            >
              <TriangleAlert /> {ui("Warnings")} ({analysis.warnings.length + failures.length}){" "}
              <span>{warningText(failures[0]?.message ?? alerts[0] ?? notes[0])}</span>
            </button>
          )}
          {proposal && plan && (
            <div className="tidy" role="region" aria-label={ui("Tidy layout")}>
              <strong>{ui("Tidy layout")}</strong>
              <label>
                <input
                  type="checkbox"
                  checked={plan.move}
                  onChange={(e) => setPlan({ ...plan, move: e.target.checked })}
                />
                {ui("Move parts outside the breadboard")}
              </label>
              <label>
                <input
                  type="checkbox"
                  checked={plan.jumpers}
                  onChange={(e) => setPlan({ ...plan, jumpers: e.target.checked })}
                />
                {ui("Also reroute jumpers on the breadboard")}
              </label>
              <small data-tidy>
                {ui("Wire length")} {wireLength(d, wires)} →{" "}
                {wireLength(proposal, proposal.wires.filter((w) => wires.some((a) => a.id === w.id)))}
                {" · "}
                {ui("Crossings")} {crossings(d, wires)} →{" "}
                {crossings(proposal, proposal.wires.filter((w) => wires.some((a) => a.id === w.id)))}
              </small>
              <span className="space" />
              <button onClick={() => setPlan(undefined)}>{ui("Cancel")}</button>
              <button
                className="primary"
                onClick={() => {
                  if (editing) edit({ devices: proposal.devices, wires: [...proposal.wires] });
                  else {
                    // Geometry only. Contacts, evidence and step marks survive.
                    record({ ...base, devices: tidied!.devices, wires: tidied!.wires, steps: tidied!.steps });
                  }
                  setPlan(undefined);
                  fitNow((n) => n + 1);
                }}
              >
                {ui("Apply")}
              </button>
            </div>
          )}
          <div className={"workspace" + (proposal ? " proposing" : "")}>
            {library && !guide && (
              <Library choose={startTool} close={() => setLibrary(false)} />
            )}
            <Navigation.Provider value={{ guide, space }}>
            {solder && work ? (
              <SolderBoard
                key={"solder-" + key}
                d={d}
                wires={wires}
                wire={wire?.id}
                pickWire={(id) => select(["wire", id])}
                edit={guide ? undefined : edit}
              />
            ) : sheet && base.devices.length ? (
              <Schematic
                key={"sheet-" + key}
                d={d}
                wires={wires}
                chain={trail}
                selected={device?.id}
                wire={wire?.id}
                pin={pin ? target : ""}
                pick={pick}
              />
            ) : <Canvas
              moveEndpoint={moveEndpoint}
              pullConductor={pullConductor}
              reconnect={!!reconnect}
              canDetach={!editing}
              fitId={fitId}
              tool={guide ? "select" : tool}
              color={color}
              add={addPart}
              floating={!editing && pin ? floatAt : undefined}
              key={key}
              d={proposal || staged}
              wires={
                proposal
                  ? wires.map((w) => proposal.wires.find((a) => a.id === w.id)!)
                  : stagedWires
              }
              analysis={analysis}
              chain={proposal ? undefined : trail}
              changes={proposal ? undefined : comparison?.marks.map((m) => ({ ...m, on: m.id === shownChange?.id }))}
              focus={pin ? target : wire?.from || ""}
              selected={device?.id || ""}
              step={active}
              actionIndex={
                editing
                  ? Math.max(0, (editing.actions?.length || 1) - 1)
                  : actionIndex
              }
              selectedControl={
                device?.id === panelKey[0] ? panelKey[1] : undefined
              }
              onControl={(x, k) => choose([x, k])}
              pick={pick}
              edit={edit}
              guide={guide}
              wire={wire}
              lit={spot}
              menu={proposal ? undefined : openMenu}
            />}
            {menu && (
              <ContextMenu
                key={menu.x + "," + menu.y}
                x={menu.x}
                y={menu.y}
                title={menu.t === "device" && device ? ui(model(device).name) + " · " + device.id : menu.t === "wire" && wire ? label(wire.from) + " → " + label(wire.to) : undefined}
                items={menuItems()}
                close={() => setMenu(undefined)}
              />
            )}
            </Navigation.Provider>
          </div>
          <footer>
            <b />
            {ui("Circuit")}
            <b className="dash" />
            {ui("Test leads")}
            {wires.some((w) => conceptual(d.devices, w)) && (
              <>
                <b className="net" />
                {ui("Same net, not a routed trace")}
              </>
            )}
            <span className="space" />
            {pin
              ? label(target) + " · " + technical(pin.signal)
              : wire
                ? label(wire.from) + " → " + label(wire.to)
                : sheet
                  ? ui("Read-only view. Select a part or a net to find it in the wiring.")
                : physicalView
                  ? "◉ " +
                    ui("observed") +
                    " · ? " +
                    ui("inferred") +
                    " / " +
                    ui("unverified") +
                    " · ✓ " +
                    evidenceText("verified")
                  : ui(
                      "Drag background to pan · Wheel to zoom · Select a pin to trace",
                    )}
          </footer>
        </section>
        <div
          className="divider"
          title={ui("Resize panel")}
          onPointerDown={(e) => e.currentTarget.setPointerCapture(e.pointerId)}
          onPointerMove={(e) => {
            if (e.currentTarget.hasPointerCapture(e.pointerId)) {
              const n = Math.max(
                310,
                Math.min(innerWidth * 0.55, innerWidth - e.clientX),
              );
              width(n);
              localStorage.setItem("bw-width", String(n));
            }
          }}
        />
        <aside
          id="inspector"
          className={step ? "guide" : undefined}
          onPointerDownCapture={e => {
            if (e.target instanceof HTMLInputElement && e.target.type === "range") {
              // A track click can change the value before the browser focuses the slider.
              e.target.focus({ preventScroll: true });
              fieldHistory.current = null;
            }
          }}
          onFocusCapture={(e) => {
            if (e.target.closest(".position input")) positionStart.current = d;
          }}
          onBlurCapture={() => {
            fieldHistory.current = null;
            positionStart.current = null;
          }}
        >
          {!guide && (
            <h1 className="inspectorHeading">
              <SlidersHorizontal />
              {ui("Wiring editor")}
            </h1>
          )}
          {stateView && (
            <div className="scopeEdit">
              <strong>{isCurrent?"◉ "+ui("Current state"):ui("state")}</strong>
              {!guide && <label><input type="checkbox" checked={base.scope==="whole"} onChange={e=>edit({scope:e.target.checked?"whole":"partial"})}/>{ui("Whole bench")}</label>}
              {!base.devices.length && (
                <span>
                  {ui(
                    "No wiring recorded. Add devices or choose Set as current state on another diagram.",
                  )}
                </span>
              )}
              {base.derivedFrom && <small>{base.derivedFrom}</small>}
            </div>
          )}
          {!guide && !stateView && (
            <div className="scopeEdit">
              <label>
                {ui("Edit scope")}
                <select
                  aria-label={ui("Edit scope")}
                  value={editing ? index : "all"}
                  onChange={(e) => {
                    if (e.target.value === "new") {
                      addStep();
                      return;
                    }
                    const all = e.target.value === "all";
                    setShared(all);
                    layer(all ? "circuit" : "lead");
                    go(all ? index : Number(e.target.value));
                    choose(["", ""]);
                  }}
                >
                  <option value="all">{ui("Shared wiring")}</option>
                  {base.steps.map((s, i) => (
                    <option key={i} value={i}>
                      {ui("Step")} {i + 1} · {local(s.title)}
                    </option>
                  ))}
                  <option value="new">{ui("＋ New step")}</option>
                </select>
              </label>
              <small>
                {ui(
                  editing
                    ? "Changes apply to this step only."
                    : "Shared edits affect all steps without overrides.",
                )}
              </small>
            </div>
          )}
          {step ? (
            <>
              <div className="steps">
                <select
                  aria-label={ui("Step")}
                  value={index}
                  onChange={(e) => go(Number(e.target.value))}
                >
                  {d.steps.map((s, i) => (
                    <option key={i} value={i}>
                      {s.completed ? "✓ " : ""}
                      {ui("Step")} {i + 1} {ui("of")} {d.steps.length}
                      {!s.completed && progress(s).done > 0 && " · " + progress(s).done + "/" + progress(s).total}
                      {i !== index && " · " + local(s.title)}
                    </option>
                  ))}
                </select>
                <span className={"power " + step.power}>
                  <Power /> {step.actions?.some((a) => a.device) ? ui("DUT power") : ui("Power")}{" "}
                  {ui(step.power.toUpperCase())}
                </span>
              </div>
              <label className="highlight" title={ui("Dims everything the current action does not use. One setting for all steps, saved in this browser.")}>
                <input data-nav type="checkbox" name="highlight" checked={highlight} onChange={(e) => setHighlight(e.target.checked)} />
                {ui("Highlight current action")}
              </label>
              <div className="guideBody" key={key + "-" + index} tabIndex={0}>
                <h1 aria-live="polite">{local(step.title)}</h1>
                {differences}
                {hazards}
                <ActionCard
                  d={d}
                  step={step}
                  n={actionIndex}
                  go={actionMove}
                />
                <div className="stop">
                  <b>{ui("Stop condition")}</b>
                  <div>{local(step.stop)}</div>
                </div>
                {output && instrument && (
                  <ExpectedResult
                    key={index}
                    inLens={
                      currentAction?.device === instrument.id &&
                      ["display", "screen"].includes(currentAction.control!)
                    }
                    p={output}
                    s={panelState(instrument, d, index, actionIndex).s}
                    step={step}
                  />
                )}
                {currentAction?.device && (
                  <Lens
                    key={index + "-" + actionIndex}
                    d={d.devices.find((x) => x.id === currentAction.device)!}
                    {...panelState(d.devices.find((x) => x.id === currentAction.device)!, d, index, actionIndex)}
                    active={currentAction.control}
                    choose={(key) => inspect(currentAction.device!, key)}
                    full={currentAction.focus === "panel"}
                  />
                )}
                {step.hint && <p>{local(step.hint)}</p>}
                {currentAction && local(currentAction.instruction) !== local(step.instruction) && (
                  <p className="stepContext">{local(step.instruction)}</p>
                )}
                {step.meter && (
                  <strong>
                    {model(d.devices.find((x) => x.id === step.meter)!).name} ·{" "}
                    {ui(step.mode!)}
                  </strong>
                )}
                {step.command && <code>{step.command}</code>}
                {!step.actions?.length &&
                  d.devices
                    .filter(
                      (x) =>
                        model(x).panel &&
                        (x === device ||
                          (pin && target.startsWith(x.id + ":"))),
                    )
                    .map((x) => (
                      <Lens
                        key={x.id}
                        d={x}
                        {...panelState(x, d, index, 0)}
                        choose={(k) => inspect(x.id, k)}
                        active={
                          topic || (pin ? target.split(":")[1] : undefined)
                        }
                      />
                    ))}
                {safetyNotes.length > 0 && (
                  <details className="advisory safety">
                    <summary>
                      <TriangleAlert />
                      <b>
                        {ui("Warnings")} ({safetyNotes.length})
                      </b>
                      <span>{warningText(safetyNotes[0])}</span>
                    </summary>
                    {safetyNotes.map((w, i) => (
                      <p key={i}>{warningText(w)}</p>
                    ))}
                  </details>
                )}
                {warnings}
                {results}
                {(d.reviewRequired ||
                  resolveText(d.verification).startsWith("Edited")) && (
                  <div className="warn">
                    {ui(
                      "Check that the edited diagram still matches these instructions before use.",
                    )}
                  </div>
                )}
                {d.devices.some((x) => x.type === "post") && (
                  <div className="legend">
                    {ui(
                      "Hole IDs locate inserted jumper legs. Touch the exposed ends. Verify the proposed placement before power.",
                    )}
                  </div>
                )}
                <details className="wiringDetails">
                  <summary>{ui("Wiring details")}</summary>
                  {d.devices.some((x) => x.mount) && (
                    <details>
                      <summary>{ui("Physical placement")}</summary>
                      {d.devices
                        .filter((a) => a.mount)
                        .map((a) => {
                          const ps = footprint(a);
                          return (
                            <p key={a.id}>
                              {a.id} ·{" "}
                              {ps
                                .filter(
                                  (_, i) =>
                                    ps.length <= 2 ||
                                    [0, 14, 15, 29].includes(i),
                                )
                                .map(
                                  (p) =>
                                    p.id +
                                    " → " +
                                    (analysis.mounts.get(a.id + ":" + p.id) ||
                                      ui("open")),
                                )
                                .join(", ")}
                            </p>
                          );
                        })}
                      {rows(wires.filter((w) => w.kind === "circuit"))}
                    </details>
                  )}
                  <small>{ui("CONNECTIONS")}</small>
                  {rows(wires.filter((w) => w.kind === "lead"))}
                  {notes
                    .filter((w) => !d.warnings.includes(w))
                    .map((w, i) => (
                      <p key={i}>{warningText(w)}</p>
                    ))}
                </details>
                {context}
                {reference}
              </div>
              <div className="actions guideNav">
                <span className="marks">
                {(step.actions?.length || 0) > 1 && (
                  <label
                    className="done"
                    title={markRefused(!actionDone(step, actionIndex), actionIndex) ? ui("Only the agent marks this, from what an instrument shows") : ui(actionIndex === lastAction(index) ? "The last action also completes the step" : "Toggle action completion") + " (" + ui("Space") + ")"}
                  >
                    <input data-nav type="checkbox" name="actionDone" checked={actionDone(step, actionIndex)} disabled={!!markRefused(!actionDone(step, actionIndex), actionIndex)} onChange={(e) => setCompleted(e.target.checked, actionIndex)} />{" "}
                    {ui("Action done")}
                    {markedBy(step, actionIndex) === "agent" && <Bot aria-label={ui("Agent")} />}
                  </label>
                )}
                <label className="done" title={markRefused(!step.completed) ? ui(markedBy(step) === "agent" ? "Only the agent marks this, from what an instrument shows" : "An action that only the agent marks is still open") : ui("Toggle step completion") + ((step.actions?.length || 0) > 1 ? "" : " (" + ui("Space") + ")")}>
                  <input data-nav type="checkbox" name="done" checked={!!step.completed} disabled={!!markRefused(!step.completed)} onChange={(e) => setCompleted(e.target.checked)} />{" "}
                  {ui((step.actions?.length || 0) > 1 ? "Step done" : "Completed")}
                  {markedBy(step) === "agent" && <Bot aria-label={ui("Agent")} />}
                </label>
                </span>
                <button disabled={!index && !actionIndex} title={ui(actionIndex ? "Previous action" : "Previous step") + " (←)"} onClick={() => walk(-1)}>
                  <ChevronLeft />
                  {ui("Back")}
                </button>
                <button
                  className="primary"
                  disabled={index === d.steps.length - 1 && actionIndex >= lastAction(index)}
                  title={ui("Previous / next action across steps") + " (→)"}
                  onClick={() => walk(1)}
                >
                  {ui(actionIndex < lastAction(index) ? "Next action" : "Next step")}
                  <ChevronRight />
                </button>
              </div>
            </>
          ) : (
            <>
              {context}
              {differences}
              {warnings}
              {editing && (
                <ResultEditor
                  key={index}
                  d={d}
                  step={editing}
                  apply={(preview) => edit({}, { preview })}
                />
              )}
              {(device || wire) && (
                <div className={device ? "deviceEdit" : "wireEditAnchor"} />
              )}
              {d.devices
                .filter(
                  (a) => a === device || (pin && a.id === target.split(":")[0]),
                )
                .map((a) => (
                  <PanelEditor
                    key={a.id}
                    d={a}
                    active={
                      a.id === panelKey[0] && control(a.type, panelKey[1])
                        ? panelKey[1]
                        : undefined
                    }
                    choose={(k) => choose([a.id, k])}
                    change={(p) => changeDevice(a, p)}
                  />
                ))}
              <Translations
                selected={!editing ? (device || wire)?.id : undefined}
                key={
                  key + "-" + (editing ? index : "all") + (device || wire)?.id
                }
                stepIndex={editing ? index : undefined}
                d={base}
                edit={(patch) => commit(patch, true)}
              />
              {!wire && (device || editing) && base.steps.length > 0 && (
                <DevicePresence
                  key={JSON.stringify([device?.id, index, shared, base.steps.map(s => s.layout?.absent)])}
                  base={base}
                  index={editing ? index : undefined}
                  id={device?.id}
                  apply={(steps) => {
                    if (commit({ steps })) {
                      select(["", ""]);
                      end(null);
                    }
                  }}
                />
              )}
              {!wire && !device && (
                <>
                  {" "}
                  <div className="line">
                    <select
                      aria-label={ui("Wire kind")}
                      value={kind}
                      onChange={(e) => {
                        layer(e.target.value as Wire["kind"]);
                        select(["", ""]);
                      }}
                    >
                      <option value="circuit">
                        {ui(
                          editing || physicalView ? "Circuit" : "Circuit only",
                        )}
                      </option>
                      <option value="lead">
                        {ui(
                          editing || physicalView
                            ? "Test leads"
                            : "All test leads",
                        )}
                      </option>
                    </select>
                    <input
                      type="color"
                      value={color}
                      onChange={(e) => paint(e.target.value)}
                    />
                    <button
                      onClick={() =>
                        edit({
                          power:
                            d.power === "off"
                              ? "on"
                              : d.power === "on" && !editing
                                ? "unknown"
                                : "off",
                        })
                      }
                    >
                      <Power />
                      {ui(
                        d.power === "unknown"
                          ? "Unknown"
                          : d.power.toUpperCase(),
                      )}
                    </button>
                  </div>
                  {editing && (
                    <p>
                      {ui(
                        "Add components in shared wiring. Each step can override their placement.",
                      )}
                    </p>
                  )}
                </>
              )}
              {device && (
                <>
                  {device.type === "bb830" && !editing && (
                    <label className="physical">
                      {ui("BB830 markings · top to bottom")}
                      <select
                        aria-label={ui("BB830 markings · top to bottom")}
                        value={device.reversedMarkings ? "JA" : "AJ"}
                        onChange={() => {
                          commit(flipMarkings(base, device.id));
                          end(null);
                        }}
                      >
                        <option value="AJ">
                          {device.rotation === 180
                            ? "J → A · 63 → 1 · − +"
                            : "A → J · + −"}
                        </option>
                        <option value="JA">
                          {device.rotation === 180
                            ? "A → J · 63 → 1 · + −"
                            : "J → A · − +"}
                        </option>
                      </select>
                      <small>
                        {ui(
                          "Keeps hole positions. Review labels, instructions and rail polarity.",
                        )}
                      </small>
                    </label>
                  )}
                  {isBoard(device.type) && (
                    <label>
                      <input
                        type="checkbox"
                        checked={railsSplit(device)}
                        onChange={(e) =>
                          changeDevice(device, { splitRails: e.target.checked })
                        }
                      />
                      {ui("Split rails after contact 25")}
                    </label>
                  )}
                  {device.type !== "resistor" &&
                    footprint(device).length > 0 &&
                    // A module beside the board is complete as it is.
                    (device.mount || !(partOf(device.type)?.mount?.solderOnly && partOf(device.type)?.mount?.manual)) && (
                      <p>
                        {device.mount
                          ? ui("Mounted on") +
                            " " +
                            device.mount +
                            " · " +
                            (analysis.mounts.get(
                              device.id + ":" + footprint(device)[0].id,
                            ) ?? ui("open"))
                          : ui("Unseated · drag onto a compatible hole")}
                      </p>
                    )}
                  <strong>
                    {ui(model(device).name)} · {device.id}
                  </strong>
                  {editing && <small>{ui("Name and description apply to all steps.")}</small>}
                  <DeviceText
                    device={device}
                    change={(fields) => {
                      record(deviceText(base, device.id, fields));
                    }}
                  />
                  <p>
                    {device.label && <strong>{local(device.label)}</strong>}
                    {model(device).url && (
                      <a
                        href={model(device).url}
                        target="_blank"
                        rel="noreferrer"
                      >
                        {ui("Manufacturer reference ↗")}
                      </a>
                    )}
                  </p>
                  <PartProperties
                    key={"position-" + device.id}
                    device={device}
                    mounts={analysis.mounts}
                    resize={percent => changeDevice(device, resizeDevice(device, percent, d))}
                    move={(props) => {
                      const start =
                        (props.rotation === undefined &&
                          positionStart.current) ||
                        d;
                      const original = start.devices.find(
                        (x) => x.id === device.id,
                      )!;
                      edit(
                        place(
                          start,
                          { ...original, ...props },
                          false,
                          true,
                          wires,
                        ),
                      );
                    }}
                  />
                  {longLead && (
                    <div className="warn">
                      <TriangleAlert /> {ui(longLead)}
                    </div>
                  )}
                  {partOf(device.type)?.looseHeaders && (
                    <label className="physical">
                      <input type="checkbox" name="headers" checked={!!device.headers} onChange={(e) => changeDevice(device, { headers: e.target.checked || undefined })} />
                      {ui("Headers are soldered")}
                    </label>
                  )}
                  {!guide && (
                    <HousingPanel
                      key={"housing-" + device.id}
                      d={d}
                      x={device}
                      apply={(next, spare) =>
                        edit({
                          wires: next,
                          ...(!editing && spare.length && { devices: d.devices.filter((o) => !spare.includes(o.id)) }),
                        })
                      }
                    />
                  )}
                  {!guide && (
                    <CordPanel
                      key={"cord-" + device.id}
                      d={d}
                      x={device}
                      scoped={!!editing}
                      change={(props) => changeDevice(device, props)}
                      select={(id) => select(["device", id])}
                      cut={() => {
                        const r = cutDevice(base, device.id, editing ? index : undefined);
                        if (r && commit({ devices: r.next.devices, steps: r.next.steps })) select(["device", r.piece]);
                      }}
                      split={(k) => {
                        const r = splitConductor(base, device.id, k, editing ? index : undefined);
                        if (r && commit({ devices: r.next.devices, steps: r.next.steps })) select(["device", r.piece]);
                      }}
                      join={() => {
                        const next = joinPiece(base, device.id);
                        if (next && commit({ devices: next.devices, wires: next.wires, steps: next.steps })) select(["device", device.piece!]);
                      }}
                    />
                  )}
                  <SolderSeat
                    key={"solder-" + device.id}
                    d={{ ...d, wires }}
                    x={device}
                    change={(props) => changeDevice(device, props)}
                  />
                  <PhysicalPlacement
                    key={"mount-" + device.id}
                    moveToJ={
                      partOf(device.type)?.carrier === "breadboard" &&
                      analysis.mounts.get(device.id + ":VCC")?.includes(":i") &&
                      d.wires.some((w) =>
                        [w.from, w.to].some((k) =>
                          k.startsWith(device.id + ":"),
                        ),
                      )
                        ? moveToJ
                        : undefined
                    }
                    d={{ ...d, wires }}
                    x={device}
                    change={(p) => changeDevice(device, p)}
                  />
                  {!editing &&
                    Object.hasOwn(gravitySockets, device.type) &&
                    plugFor(device.type) &&
                    !d.devices.some(
                      (x) => isPlug(x) && x.mount === device.id,
                    ) && (
                      <button
                        type="button"
                        onClick={() => {
                          const occupied = gravitySockets[device.type].some(
                            (p) =>
                              d.wires.some((w) =>
                                [w.from, w.to].includes(device.id + ":" + p),
                              ),
                          );
                          if (occupied)
                            return alert(
                              device.id + " · " + ui("Occupied contact"),
                            );
                          const plug = plugFor(device.type)!;
                          const m = catalog[plug];
                          const seat = seatCable(
                            { id: "", type: plug, x: 0, y: 0 },
                            device,
                          );
                          addPart(plug, [
                            seat.x + m.w / 2,
                            seat.y + m.h / 2,
                          ], { ...seat });
                        }}
                      >
                        {ui(partOf(plugFor(device.type))!.cable!.action)}
                      </button>
                    )}
                  {device.type === "probe" && (
                    <select
                      value={device.ratio || 10}
                      onChange={(e) =>
                        changeDevice(device, {
                          ratio: Number(e.target.value) as 1 | 10,
                          settings: Object.fromEntries(
                            Object.entries(device.settings || {}).filter(
                              ([k]) => k !== "ratio",
                            ),
                          ),
                        })
                      }
                    >
                      <option value="1">1×</option>
                      <option value="10">10×</option>
                    </select>
                  )}
                  {device.type === "meter" && (
                    <select
                      aria-label={ui("Meter mode")}
                      value={
                        editing && editing.meter === device.id
                          ? editing.mode
                          : device.mode || "off"
                      }
                      onChange={(e) =>
                        changeDevice(device, {
                          mode: e.target.value as Device["mode"],
                          settings: Object.fromEntries(
                            Object.entries(device.settings || {}).filter(
                              ([k]) => k !== "dial",
                            ),
                          ),
                        })
                      }
                    >
                      {modes.map((m) => (
                        <option key={m} value={m}>
                          {ui(m)}
                        </option>
                      ))}
                    </select>
                  )}
                  {partOf(device.type)?.resistive && (
                    <label>
                      Ω
                      <LiveInput
                        type="number"
                        min="0"
                        required
                        step="any"
                        value={device.ohms ?? ""}
                        change={(v) =>
                          changeDevice(device, { ohms: Number(v) })
                        }
                      />
                    </label>
                  )}
                  {(partOf(device.type)?.choices ?? []).map((c) => (
                    <label key={c.key}>
                      {ui(c.label)}
                      {c.number ? (
                        <span className="line">
                          <LiveInput
                            type="number"
                            name={"variant." + c.key}
                            min={c.number.min}
                            max={c.number.max}
                            step={c.number.step ?? "any"}
                            placeholder={ui(c.absent ?? "Unknown")}
                            value={device.variant?.[c.key] ?? ""}
                            change={(text) => {
                              const { [c.key]: _, ...rest } = device.variant ?? {};
                              const variant = text === "" ? rest : { ...rest, [c.key]: Number(text) };
                              changeDevice(device, { variant: Object.keys(variant).length ? variant : undefined });
                            }}
                          />
                          <span style={{ whiteSpace: "nowrap" }}>{c.number.unit}</span>
                        </span>
                      ) : (
                      <select
                        name={"variant." + c.key}
                        value={device.variant?.[c.key] === undefined ? "" : String(device.variant[c.key])}
                        onChange={(e) => {
                          const { [c.key]: _, ...rest } = device.variant ?? {};
                          const v = c.values!.find((x) => String(x) === e.target.value);
                          const variant = v === undefined ? rest : { ...rest, [c.key]: v };
                          changeDevice(device, { variant: Object.keys(variant).length ? variant : undefined });
                        }}
                      >
                        <option value="">{ui(c.absent ?? "Unknown")}</option>
                        {c.values!.map((v, i) => (
                          <option key={String(v)} value={String(v)}>
                            {ui(c.labels?.[i] ?? String(v))}
                          </option>
                        ))}
                      </select>
                      )}
                    </label>
                  ))}
                  {hasVariants(device.type) && (
                    <button type="button" onClick={() => setPicking(device.id)}>
                      {ui("Choose variant")}
                    </button>
                  )}
                  {partOf(device.type)?.capacitive && (
                    <label>
                      µF
                      <LiveInput
                        type="number"
                        name="farads"
                        min="0.000001"
                        step="any"
                        placeholder={ui("Unknown")}
                        value={device.farads === undefined ? "" : +(device.farads * 1e6).toPrecision(9)}
                        change={(v) => changeDevice(device, { farads: v === "" ? undefined : +(Number(v) / 1e6).toPrecision(9) })}
                      />
                    </label>
                  )}
                  {sizeLimit(device.type) && (
                    <div className="rating" data-outline>
                      {[0, 1].map((i) => (
                        <label key={i}>
                          {ui(i ? "Board height" : "Board width")}
                          <LiveInput
                            type="number"
                            name={i ? "boardHeight" : "boardWidth"}
                            min={sizeLimit(device.type)!.min}
                            max={sizeLimit(device.type)!.max}
                            step="any"
                            required
                            value={(device.outline ?? sizeLimit(device.type)!.initial)[i]}
                            change={(v) => {
                              const size = [...(device.outline ?? sizeLimit(device.type)!.initial)] as [number, number];
                              size[i] = Number(v);
                              // An entered hole count belongs to the former size.
                              changeDevice(device, { outline: size, ...(device.holes && { holes: undefined }), ...(device.drills && { drills: undefined }), ...(device.cuts && { cuts: undefined }) });
                            }}
                          />
                          mm
                        </label>
                      ))}
                    </div>
                  )}
                  {partOf(device.type)?.solder?.size && (
                    <div className="rating" data-holes>
                      {[0, 1].map((i) => {
                        const now = [0, 1].map((n) => Math.floor((device.outline ?? sizeLimit(device.type)!.initial)[n] / 2.54 + 1e-9));
                        const holes = device.holes ?? now;
                        return (
                          <label key={i}>
                            {ui(i ? "Rows of holes" : "Columns of holes")}
                            <LiveInput
                              type="number"
                              name={i ? "holeRows" : "holeColumns"}
                              min="1"
                              max={now[i]}
                              step="1"
                              required
                              value={holes[i]}
                              change={(v) => changeDevice(device, { holes: holes.map((n, j) => (j === i ? Number(v) : n)) as [number, number] })}
                            />
                          </label>
                        );
                      })}
                    </div>
                  )}
                  {partOf(device.type)?.solder?.size && (
                    <CornerHoles key={device.id} x={device} change={(drills) => changeDevice(device, { drills })} />
                  )}
                  {partOf(device.type)?.ways && (
                    <label>
                      {ui("Contacts in the strip")}
                      <LiveInput
                        type="number"
                        name="ways"
                        min={partOf(device.type)!.ways!.min ?? 1}
                        max={partOf(device.type)!.ways!.max}
                        step="1"
                        required
                        value={device.ways ?? partOf(device.type)!.ways!.initial}
                        allowed={(v) => !v || !!withWays(d, device, Number(v))}
                        change={(v) => {
                          const { x, y, ways } = withWays(d, device, Number(v))!;
                          changeDevice(device, { x, y, ways });
                        }}
                      />
                    </label>
                  )}
                  <BusFields x={device} change={(props) => changeDevice(device, props)} />
                  {partOf(device.type)?.carrier === "pcb" && (
                    <p data-placed={device.carrier || ""}>
                      {device.carrier ? ui("Placed on") + " " + device.carrier : ui("Not on a PCB outline. Drag it onto one.")}
                    </p>
                  )}
                  {rated.includes(device.type) && (
                    <div className="rating" data-rating>
                      {(["volts", "amps"] as const).map((key) => (
                        <label key={key}>
                          {ui(key === "amps" ? "Rated current" : partOf(device.type)?.protection?.bidirectional ? "Stand-off voltage" : "Rated voltage")}
                          <LiveInput
                            type="number"
                            name={key}
                            min="0.001"
                            step="any"
                            placeholder={ui("Unknown")}
                            value={device.rating?.[key] ?? ""}
                            change={(v) => {
                              const { [key]: _, ...rest } = device.rating || {};
                              const rating = v === "" ? rest : { ...rest, [key]: Number(v) };
                              changeDevice(device, { rating: Object.keys(rating).length ? rating : undefined });
                            }}
                          />
                          {key === "volts" ? "V" : "A"}
                        </label>
                      ))}
                      {partOf(device.type)?.protection?.bidirectional && (
                        <label>
                          <input
                            type="checkbox"
                            checked={!!device.rating?.bidirectional}
                            onChange={(e) => {
                              const { bidirectional, ...rest } = device.rating || {};
                              const rating = e.target.checked ? { ...rest, bidirectional: true } : rest;
                              changeDevice(device, { rating: Object.keys(rating).length ? rating : undefined });
                            }}
                          />
                          {ui("Bidirectional")}
                        </label>
                      )}
                    </div>
                  )}
                  {model(device).ports && <Ports ports={model(device).ports!} />}
                </>
              )}
              {wire && (
                <div className="wireEdit">
                  {wire.label && <strong>{local(wire.label)}</strong>}
                  {role(wire) && <strong data-wire-role>{role(wire)}</strong>}
                  {[wire.from, wire.to].map((k) => {
                    const e = graph.pins.get(k)!;
                    const name = pinRole(e.device.type, e.pin);
                    return name ? (
                      <small key={k}>
                        {k.replace(":", " · ")} · {ui(name)}
                      </small>
                    ) : null;
                  })}
                  {hasDupontEnds(d.devices, wire) &&
                    (["from", "to"] as const).map((side) => {
                      const field =
                        side === "from" ? "fromConnector" : "toConnector";
                      const loose = d.devices.find(
                        (x) =>
                          x.type === "loose" && x.id + ":test" === wire[side],
                      );
                      return (
                        <label key={side}>
                          {ui(side === "from" ? "From" : "To")} ·{" "}
                          {label(wire[side])}
                          <select
                            data-connector={side}
                            value={
                              wire[field] ||
                              (loose?.connector === "pin" ||
                              loose?.connector === "socket"
                                ? loose.connector
                                : "")
                            }
                            onChange={(e) => {
                              const plug = (e.target.value ||
                                undefined) as Wire["fromConnector"];
                              edit({
                                wires: d.wires.map((a) =>
                                  a === wire
                                    ? {
                                        ...a,
                                        [field]: plug,
                                        placementConfirmed: undefined,
                                        evidence: "unverified",
                                      }
                                    : a,
                                ),
                                ...(loose &&
                                  !editing && {
                                    devices: d.devices.map((x) =>
                                      x === loose
                                        ? { ...x, connector: plug || "unknown" }
                                        : x,
                                    ),
                                  }),
                              });
                            }}
                          >
                            <option value="">{ui("Unknown")}</option>
                            <option value="pin">{ui("Dupont pin")}</option>
                            <option value="socket">
                              {ui("Dupont socket")}
                            </option>
                          </select>
                        </label>
                      );
                    })}
                  <div className="line">
                    <strong>{wire.id}</strong>
                    <label>
                      {ui("Wire color")}{" "}
                      <input
                        aria-label={ui("Wire color")}
                        type="color"
                        value={wire.color}
                        onChange={(e) =>
                          edit({
                            wires: d.wires.map((w) =>
                              w === wire ? { ...w, color: e.target.value } : w,
                            ),
                          })
                        }
                      />
                    </label>
                  </div>
                  <GaugeField
                    wire={wire}
                    change={(props) => edit({ wires: d.wires.map((w) => (w === wire ? { ...w, ...props } : w)) })}
                  />
                  {!editing && (
                    <label>
                      {ui("Wire kind")}
                      <select
                        value={wire.kind}
                        onChange={(e) => {
                          const next = e.target.value as Wire["kind"];
                          if (
                            !commit({
                              wires: d.wires.map((w) =>
                                w === wire ? { ...w, kind: next } : w,
                              ),
                              steps: d.steps.map((s) => {
                                if (next === "circuit")
                                  return {
                                    ...s,
                                    leads: s.leads.filter((k) => k !== wire.id),
                                  };
                                if (!s.layout?.removed?.includes(wire.id))
                                  return s;
                                return {
                                  ...s,
                                  layout: {
                                    ...s.layout,
                                    removed: s.layout.removed.filter(
                                      (k) => k !== wire.id,
                                    ),
                                  },
                                };
                              }),
                            })
                          )
                            return;
                          layer(next);
                        }}
                      >
                        <option value="circuit">{ui("Circuit")}</option>
                        <option value="lead">{ui("Test leads")}</option>
                      </select>
                    </label>
                  )}
                  <Endpoints
                    d={d}
                    wires={wires}
                    wire={wire}
                    change={reconnectWire}
                    pick={end}
                  />
                  <button
                    className={wire.placementConfirmed ? "personal" : ""}
                    aria-pressed={!!wire.placementConfirmed}
                    onClick={() =>
                      edit({
                        wires: d.wires.map((w) =>
                          w === wire
                            ? {
                                ...w,
                                placementConfirmed: wire.placementConfirmed
                                  ? undefined
                                  : true,
                              }
                            : w,
                        ),
                      })
                    }
                  >
                    <span aria-hidden="true">◆</span>{" "}
                    {ui(
                      wire.placementConfirmed
                        ? "Remove my confirmation"
                        : "Verified by me",
                    )}
                  </button>
                  {wire.placementConfirmed && (
                    <strong className="personal">
                      ◆ {ui("Verified by me")}
                    </strong>
                  )}
                  <small>
                    {ui(
                      "Physical placement only. Continuity requires a separate test.",
                    )}
                  </small>
                  <EvidenceField
                    state={stateView}
                    value={wire.evidence}
                    open={looseEnd(d, wire)}
                    change={(evidence) =>
                      edit({
                        wires: d.wires.map((w) =>
                          w === wire ? { ...w, evidence } : w,
                        ),
                      })
                    }
                  />
                  {!editing && wire.kind === "lead" && d.steps.length > 0 && (
                    <details>
                      <summary>{ui("Include in guide steps")}</summary>
                      {d.steps.map((s, i) => (
                        <label key={i}>
                          <input
                            type="checkbox"
                            checked={s.leads.includes(wire.id)}
                            onChange={() =>
                              edit({
                                steps: d.steps.map((a) =>
                                  a !== s
                                    ? a
                                    : {
                                        ...s,
                                        ...(s.actions &&
                                        s.leads.includes(wire.id)
                                          ? {
                                              actions: s.actions.filter(
                                                (a) => a.wire !== wire.id,
                                              ),
                                            }
                                          : {}),
                                        leads: s.leads.includes(wire.id)
                                          ? s.leads.filter((k) => k !== wire.id)
                                          : [...s.leads, wire.id],
                                      },
                                ),
                              })
                            }
                          />
                          {i + 1} · {local(s.title)}
                        </label>
                      ))}
                    </details>
                  )}
                  {!editing && (
                    <div className="line">
                      {(["from", "to"] as const).map((side) =>
                        fixedEnd(d.devices, wire, wire[side]) ||
                        d.devices.some(
                          (x) =>
                            x.type === "loose" && wire[side] === x.id + ":test",
                        ) ? null : (
                          <button key={side} onClick={() => detachEnd(side)}>
                            {ui(side === "from" ? "From" : "To")} →{" "}
                            {ui("Loose end")}
                          </button>
                        ),
                      )}
                    </div>
                  )}
                  <button
                    onClick={() =>
                      edit({
                        wires: d.wires.map((w) =>
                          w === wire ? { ...w, via: undefined } : w,
                        ),
                      })
                    }
                  >
                    {ui("Straighten")}
                  </button>
                </div>
              )}
              {((device && !editing) || wire) && (
                <button onClick={remove}>
                  <Trash2 />
                  {ui(type === "device" ? "Remove device" : "Remove wire")}
                </button>
              )}
              {pin && (
                <p>
                  {label(target)} · {technical(pin.signal)}{" "}
                  {ui(pin.domain || "")}
                </p>
              )}
              {path}
              <h3>
                {ui("Connections")} ({wires.length})
              </h3>
              {standing}
              {rows(wires)}
              {!device && !wire && !pin && results}
            </>
          )}
          {!step && reference}
        </aside>
      </main>
      <div
        className="controlHelp"
        id="controlHelp"
        hidden={!appearance.prefs.help}
        role="region"
        aria-label={ui("Control help")}
      >
        <BookOpenCheck aria-hidden="true" />
        <div
          className="helpText"
          aria-live="polite"
          aria-atomic="true"
          key={lang + "-" + target + "-" + topic + "-" + tool}
        >
          <div>
            <strong>
              {helpDevice
                ? ui(model(helpDevice).name)
                : wire
                  ? label(wire.from) + " → " + label(wire.to)
                  : ui("Control help")}
              {help ? " · " + help.heading : pin ? " · " + label(target) : ""}
            </strong>
            {about && <span data-summary>{about.summary} </span>}
            {about ? <small>{helpMessage()}</small> : helpMessage()}
          </div>
        </div>
        <div className="helpLinks">
          {about && (
            <button aria-expanded={explained} aria-controls="helpMore" onClick={() => explain(!explained)}>
              {ui(explained ? "Less" : "More")}
            </button>
          )}
          {helpSource && (
            <a href={helpSource} target="_blank" rel="noopener noreferrer">
              {ui("Documentation ↗")}
            </a>
          )}
        </div>
        {about && explained && <ComponentHelp key={helpDevice!.type} type={helpDevice!.type} text={about} />}
      </div>
    </>
  );
}
createRoot(document.getElementById("root")!).render(
  <Recovery>
    <App />
  </Recovery>,
);
