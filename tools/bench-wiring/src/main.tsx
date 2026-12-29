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
import { forStep, editLayout } from "./stepLayout";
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
import { actionDone, actionStep, applyProgress, guideWires, markedBy, progress, sameButMarks, spotlight, targetExists, unmark, type Progress } from "./guide.ts";
import { ActionCard } from "./GuidePanel";
import { useFlag } from "./prefs.ts";
import { ExpectedResult } from "./Expected";
import { activeOutput, outputDevice, checkOutput } from "./outputs.ts";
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
import { cableEnds, cableKit, conductor, crimped, crimpEnd, fixedEnd, fixedText, ownConductor, seatCable } from "./cable.ts";
import { catalog, isBoard, isHoled, rated, boardDefaults, railsSplit, gravitySockets, plugFor } from "./catalog.ts";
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
  footprint,
  position,
  oledRoute,
  flipMarkings,
  snap,
  followCables,
} from "./layout.ts";
import { Undo2, Redo2, RotateCw, Bot } from "lucide-react";
import { typing } from "./Shortcuts";
import Canvas from "./Canvas";
import { isDevBoard, partOf, typesWith } from "./components/hardware/registry.ts";
import { Recovery, openDocument } from "./Recovery";
import "./style.css";
import { currentSlug, currentPath, snapshot } from "./current.ts";
async function currentRequest(data?: Diagram, match = "") {
  const r = await fetch(
    "/api/state/current",
    data
      ? {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            "If-Match": '"' + match + '"',
          },
          body: JSON.stringify(data),
        }
      : undefined,
  );
  const body = await r.json();
  if (!r.ok) throw Error(body.error?.message || body);
  return {
    diagram: body as Diagram,
    revision: r.headers.get("ETag")!.replaceAll('"', ""),
  };
}
async function api(path: string, opts?: RequestInit) {
  const r = await fetch("/api" + path, opts);
  if (r.status === 204) return;
  const body = await r.json();
  if (!r.ok) throw Error(body.error?.message || body);
  return body;
}
const initial = location.pathname.split("/")[2] || currentSlug;
const uid = () => "w" + crypto.randomUUID().slice(0, 8);
type Preview = {
  id: string;
  title: LocalText;
  revision: string;
  createdAt: string;
  updatedAt?: string;
  completed?: boolean;
  expiresAt: string;
  browserUrl: string;
  apiUrl: string;
};
type Saved = {
  slug: string;
  title: LocalText;
  createdAt?: string;
  updatedAt?: string;
  completed?: boolean;
};
function ago(v: string) {
  const days = Math.round((Date.parse(v) - Date.now()) / 86400000);
  return new Intl.RelativeTimeFormat(locale, { numeric: "auto" }).format(
    days,
    "day",
  );
}
function Dates({ created, updated }: { created?: string; updated?: string }) {
  return (
    <>
      <div data-date="created">
        {ui("Created")} {created ? date(created) : ui("Unknown")}
      </div>
      {updated && (
        <div data-date="updated">
          {ui("Modified")} {date(updated)} · {ago(updated)}
        </div>
      )}
    </>
  );
}
const date = (v: string) =>
  new Date(v).toLocaleString(locale, {
    dateStyle: "medium",
    timeStyle: "short",
  });
setLanguage(localStorage.getItem("bw-language") || "en");
const appTitle = document.title;
const compactQuery = "(width < 710px), (width < 1060px) and (height < 710px)";
function App() {
  const appearance = useAppearance();
  const [lang, changeLang] = useState(locale);
  const [temporary, setTemporary] = useState(
    location.pathname.startsWith("/preview/"),
  );
  const [expires, expire] = useState("");
  const [previews, setPreviews] = useState<Preview[]>([]);
  const [savedFiles, setSavedFiles] = useState<Saved[]>([]);
  const savedList = async () =>
    ((await api("/files")) as Saved[]).sort((a, b) =>
      (b.updatedAt || "").localeCompare(a.updatedAt || ""),
    );
  const [exporting, setExporting] = useState(false);
  const manager = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    let live = true;
    async function refreshPreviews() {
      if (document.hidden || manager.current?.open) return;
      try {
        const [items, saved]: [Preview[], Saved[]] = await Promise.all([
          api("/diagrams"),
          savedList(),
        ]);
        const keep =
          <T,>(next: T) =>
          (prev: T) =>
            JSON.stringify(prev) === JSON.stringify(next) ? prev : next;
        if (live) {
          setPreviews(keep(items));
          setSavedFiles(keep(saved));
        }
      } catch {
        // Keep the last list on transient failures. Manage reports errors explicitly.
      }
    }
    refreshPreviews();
    const timer = setInterval(refreshPreviews, 5000);
    document.addEventListener("visibilitychange", refreshPreviews);
    return () => {
      live = false;
      clearInterval(timer);
      document.removeEventListener("visibilitychange", refreshPreviews);
    };
  }, []);
  async function manage() {
    try {
      const [items, saved] = await Promise.all([api("/diagrams"), savedList()]);
      setPreviews(items);
      setSavedFiles(saved);
      manager.current?.showModal();
    } catch (e) {
      alert(String(e));
    }
  }
  async function removePreview(p: Preview) {
    const current = temporary && p.id === id;
    if (
      !confirm(
        ui("Delete temporary diagram \"{0}\"?", local(p.title)) +
          " " +
          (current && dirty
            ? ui("Unsaved changes will also be lost.") + " "
            : "") +
          ui("This cannot be undone."),
      )
    )
      return;
    try {
      await api("/diagrams/" + p.id, {
        method: "DELETE",
        headers: { "If-Match": p.revision },
      });
      if (current) {
        skip.current = true;
        location.replace("/");
        return;
      }
      setPreviews((items) => items.filter((item) => item.id !== p.id));
    } catch (e) {
      manager.current?.close();
      alert(String(e));
    }
  }
  const [actionIndex, actionGo] = useState(0);
  const [highlight, setHighlight] = useFlag("bw-highlight", false);
  const [panelKey, choose] = useState(["", ""]);
  const [files, list] = useState<Record<string, string>>({}),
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
  const isCurrent = !temporary && id === currentSlug;
  // The latest render, for marks that arrive while the page polls.
  const latest = useRef({ base, index, action: actionIndex });
  // Marks on their way to the server. Only the answer to the last one counts.
  const marking = useRef({ sent: 0, open: 0 });
  latest.current = { base, index, action: actionIndex };
  const stateView = base.kind === "current-state";
  const promote = useRef<HTMLDialogElement>(null);
  const [prior, setPrior] =
    useState<Awaited<ReturnType<typeof currentRequest>>>();
  const [leads, include] = useState(false);
  const [published, setPublished] = useState(false);
  async function confirmPromotion() {
    try {
      setPrior(await currentRequest());
      include(!!active || !base.steps.length);
      setPublished(false);
      promote.current?.showModal();
    } catch (e) {
      alert(String(e));
    }
  }
  async function publish() {
    try {
      const source = id
        ? (temporary ? "/preview/" : "/diagrams/") + id
        : undefined;
      await currentRequest(
        snapshot(base, active, leads, source),
        prior!.revision,
      );
      setPublished(true);
    } catch (e) {
      promote.current?.close();
      alert(String(e));
    }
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
      partOf(type)?.cable &&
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
  function install(data: Diagram, r = "new", slug = "", preview = false) {
    installs.current++;
    collapse(undefined);
    startTool();
    fresh.current = false;
    setTemporary(preview);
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
    actionGo(0);
    choose(["", ""]);
    select(["", ""]);
    alert("");
    reset((n) => n + 1);
  }
  useEffect(() => {
    let live = true;
    async function refresh() {
      if (promote.current?.open || marking.current.open) return;
      try {
        const f = await api("");
        if (!live) return;
        list((prev) => (JSON.stringify(prev) === JSON.stringify(f) ? prev : f));
        if (temporary) {
          const response = await fetch("/api/diagrams/" + id, {
            headers: { "If-None-Match": '"' + rev + '"' },
          });
          if (!live || response.status === 304) return;
          if (!response.ok) {
            alert(
              "Preview unavailable or expired. Export any edits or save permanently.",
            );
            return;
          }
          if (dirty) {
            alert("Preview changed. Save permanently or reload.");
            return;
          }
          const data = await response.json();
          if (live) {
            expire(response.headers.get("Expires")!);
            const etag = response.headers.get("ETag")!.replaceAll('"', "");
            if (sameButMarks(data, latest.current.base)) progressed(data, etag);
            else install(data, etag, id, true);
          }
          return;
        }
        if (!id || rev === (id === currentSlug ? (f[id] ?? "new") : f[id]))
          return;
        if (dirty) {
          alert("File changed on disk. Save a copy or reload.");
          return;
        }
        if (id !== currentSlug && !Object.hasOwn(f, id)) {
          alert("Diagram unavailable. Waiting for " + id + ".json");
          return;
        }
        const r = await api("/files/" + id);
        if (!live) return;
        if (sameButMarks(r.diagram, latest.current.base)) progressed(r.diagram, r.revision);
        else install(r.diagram, r.revision, id);
      } catch (e) {
        if (live) alert(String(e));
      }
    }
    refresh();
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
  }, [id, rev, dirty, temporary]);
  async function save(copy = false) {
    const missing = translationError(base, fresh.current);
    if (missing) return alert(missing);
    const slug =
      copy || !id
        ? prompt(
            ui("Filename without .json"),
            resolveText(d.title)
              .toLowerCase()
              .replace(/[^a-z0-9]+/g, "-"),
          )
        : id;
    if (!slug) return;
    const opened = installs.current;
    if (!/^[a-z0-9][a-z0-9_-]{0,80}$/.test(slug))
      return alert("Use lowercase letters, numbers, underscores and hyphens.");
    try {
      if (isCurrent && !copy) {
        if (!confirm(ui("Replace current state? A backup will be kept.")))
          return;
        const { diagram, revision } = await currentRequest(base, rev);
        if (installs.current !== opened) return;
        const { createdAt, updatedAt } = diagram;
        // Keep changes made while the request was running. They stay unsaved.
        update((now) => (now === base ? diagram : { ...now, createdAt, updatedAt }));
        stamp(revision);
        baselineSet(JSON.stringify(diagram));
        notify("Saved");
        alert("");
        return;
      }
      if (slug === currentSlug)
        return alert("Reserved name. Use Set as current state.");
      const keepTemporary = temporary && !copy;
      const prepare = (data: Diagram): Diagram =>
        !keepTemporary && data.kind && data.kind !== "walkthrough"
          ? {
              ...asProcedure(data),
              kind: "walkthrough",
              createdAt: undefined,
              updatedAt: undefined,
              derivedFrom: undefined,
            }
          : data;
      if (
        temporary &&
        copy &&
        !confirm(
          ui(
            "Create permanent file {0}.json? The temporary preview will remain until expiry or deletion.",
            slug,
          ),
        )
      )
        return;
      const r = await api((keepTemporary ? "/diagrams/" : "/files/") + slug, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          "If-Match": copy || !id ? "new" : rev,
        },
        body: JSON.stringify(prepare(base)),
      });
      if (installs.current !== opened) return;
      name(slug);
      stamp(r.revision);
      setTemporary(keepTemporary);
      const stored = (data: Diagram): Diagram => {
        const { createdAt, updatedAt, ...content } = prepare(data);
        return {
          ...content,
          ...(r.createdAt && { createdAt: r.createdAt }),
          ...(r.updatedAt && { updatedAt: r.updatedAt }),
        };
      };
      // Keep changes made while the request was running. They stay unsaved.
      update(stored);
      baselineSet(JSON.stringify(stored(base)));
      notify("Saved");
      alert("");
      history.replaceState(
        null,
        "",
        (keepTemporary ? "/preview/" : "/diagrams/") + slug,
      );
    } catch (e) {
      alert(String(e));
    }
  }
  function edit(p: Partial<Diagram>, stepChanges?: Partial<Step>) {
    if (!editing) {
      commit(p);
      return;
    }
    const view = { ...d, ...p };
    const changed = editLayout(base, view, { ...editing, ...stepChanges });
    commit({ steps: base.steps.map((s, i) => (i === index ? changed : s)) });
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
    walk(1);
  }
  async function setCompleted(checked: boolean, action?: number) {
    const p: Progress = { step: index + 1, ...(action !== undefined && { action: action + 1 }), completed: checked };
    const refused = markRefused(checked, action);
    if (refused) return notify(refused);
    // A saved procedure without other edits keeps the mark on the server at
    // once. Agents read it there, and their marks appear here the same way.
    const next = applyProgress(base, p, "person");
    if (!dirty && id && rev && rev !== "new" && !isCurrent) {
      const opened = installs.current;
      const [prior, priorBaseline] = [base, baseline];
      const sent = ++marking.current.sent;
      marking.current.open++;
      // Shown at once, and taken back if the server refuses it.
      update(next);
      baselineSet(JSON.stringify(next));
      try {
        const r = await api((temporary ? "/diagrams/" : "/files/") + id + "/progress", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(p),
        }).finally(() => marking.current.open--);
        if (installs.current !== opened || sent !== marking.current.sent) return;
        if (sameButMarks(r.diagram, base)) progressed(r.diagram, r.revision);
        else install(r.diagram, r.revision, id, temporary);
      } catch (e) {
        if (installs.current === opened && sent === marking.current.sent) {
          update(prior);
          baselineSet(priorBaseline);
        }
        alert(String(e));
      }
      return;
    }
    // Otherwise record progress like other document edits without changing the
    // action, revalidating instrument settings or marking the wiring for review.
    record(next);
  }
  function commit(p: Partial<Diagram>, textOnly = false) {
    const next = { ...base, ...p };
    if (JSON.stringify(next) === JSON.stringify(base)) return false;
    if (!textOnly && (p.wires || p.steps || p.devices)) {
      try {
        next.steps = next.steps.map((s, i) => {
          const resolved = forStep(next, s);
          if (s.actions && (p.wires || p.devices || s !== base.steps[i]))
            s = {
              ...s,
              actions: s.actions.map((a) => {
                // References to something that is gone go with it.
                const kept = (key: "targets" | "leads", list: string[]) => list.length !== a[key]!.length && { [key]: list };
                a = {
                  ...a,
                  ...(a.targets && kept("targets", a.targets.filter((t) => targetExists(resolved, t)))),
                  ...(a.leads && kept("leads", a.leads.filter((l) => resolved.wires.some((w) => w.id === l)))),
                };
                if (
                  !a.wire ||
                  resolved.wires.some(
                    (w) =>
                      w.id === a.wire &&
                      [w.from, w.to].some((k) => k.startsWith(a.device + ":")),
                  )
                )
                  return a;
                const { wire, ...rest } = a;
                return rest;
              }),
            };
          if (s.preview)
            try {
              checkOutput(resolved, s);
            } catch (e) {
              if (
                !confirm(
                  errorText(String(e)).replace(
                    resolveText(s.title),
                    local(s.title),
                  ) +
                    " " +
                    ui("Remove incompatible preview?"),
                )
              )
                throw e;
              const { preview, ...rest } = s;
              return rest;
            }
          return s;
        });
        validate(next);
      } catch (e) {
        alert(String(e));
        return false;
      }
    }
    if (
      !textOnly &&
      next.steps.length &&
      (p.wires || p.devices || p.steps || p.power)
    )
      next.reviewRequired = true;
    // A changed procedure invalidates the previous checklist.
    next.steps = next.steps.map(unmark);
    record(next);
    actionGo(0);
    return true;
  }
  function record(next: Diagram) {
    // A continuous typing session in one inspector field is one undo operation.
    const activeField = document.activeElement;
    const field =
      ((activeField instanceof HTMLInputElement && ["text", "number"].includes(activeField.type)) ||
        (activeField instanceof HTMLTextAreaElement && activeField.name === "description")) &&
      activeField.closest("#inspector")
        ? activeField
        : null;
    if (!field || fieldHistory.current !== field)
      back([...past.slice(-59), base]);
    fieldHistory.current = field;
    forward([]);
    update(next);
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
  const recorded = files[currentSlug];
  useEffect(() => {
    if (against && recorded && recorded !== against.revision)
      currentRequest().then(setAgainst, (e) => alert(String(e)));
  }, [recorded, against]);
  // A picked finding lasts until something else is selected.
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
      source={id && rev && rev !== "new" ? { kind: temporary ? "preview" : "diagram", id, revision: rev } : undefined}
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
    d.kind !== "current-state" && keys.some((k) => isSolderBoard(d.devices.find((x) => x.id === k.split(":")[0])?.type));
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
      const remaining = forStep({ ...d, wires }, s).wires;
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
    const stack = redo ? future : past;
    if (!stack.length) return;
    notify(redo ? "Redo" : "Undo");
    if (redo) {
      forward(stack.slice(0, -1));
      back([...past, base]);
    } else {
      back(stack.slice(0, -1));
      forward([...future, base]);
    }
    const next = stack.at(-1)!;
    update(next);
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
      {base.updatedAt && (
        <small className="dates">
          <Dates created={base.createdAt} updated={base.updatedAt} />
        </small>
      )}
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
          await api("/assembly", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ diagram: base, ...(active && { step: index + 1 }) }),
          })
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
  const previewLabel = temporary
    ? [
        ui("Temporary preview"),
        expires && ui("Expires") + " " + date(expires),
        ui("Manage"),
      ]
        .filter(Boolean)
        .join(" · ")
    : ui("All diagrams");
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
      {!isCurrent && !!base.devices.length && (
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
        <select
          className="diagrams"
          aria-label={ui("Diagram")}
          title={guide || temporary ? local(d.title) : id || local(d.title)}
          value={temporary ? "@" + id : id}
          onChange={(e) => {
            if (e.target.value === "!") {
              if (discard()) {
                install({
                  ...empty({ en: "New diagram", ru: "Новая схема" }),
                  kind: "walkthrough",
                });
                fresh.current = true;
              }
            } else if (discard()) {
              skip.current = true;
              const value = e.target.value;
              location.href = value.startsWith("@")
                ? "/preview/" + value.slice(1)
                : "/diagrams/" + value;
            }
          }}
        >
          {!id && <option value="">{marker}{done}{ui("Unsaved")}</option>}
          <optgroup label={ui("Current state")}>
            <option value={currentSlug}>{isCurrent && marker}◉ {ui("Current bench state")}</option>
          </optgroup>
          <optgroup label={ui("Permanent walkthroughs")}>
            {Object.keys(files)
              .filter((k) => k !== currentSlug)
              .map((k) => (
                <option
                  key={k}
                  value={k}
                  title={local(savedFiles.find((f) => f.slug === k)?.title) || k}
                >
                  {!temporary && k === id
                    ? marker + done
                    : tick(savedFiles.find((f) => f.slug === k)?.completed)}
                  {k}
                </option>
              ))}
          </optgroup>
          <option value="!">{ui("＋ New diagram")}</option>

          <optgroup label={ui("Temporary diagrams")}>
            {!temporary && !previews.length && (
              <option disabled>{ui("No active previews.")}</option>
            )}
            {temporary && !previews.some((p) => p.id === id) && (
              <option value={"@" + id}>{marker}{done}{local(d.title)}</option>
            )}
            {previews.map((p) => {
              const title = local(temporary && p.id === id ? d.title : p.title);
              return (
                <option key={p.id} value={"@" + p.id} title={title}>
                  {temporary && p.id === id ? marker + done : tick(p.completed)}{title}
                </option>
              );
            })}
          </optgroup>
        </select>
        <button
          className={temporary ? "temporary" : undefined}
          title={previewLabel}
          aria-label={previewLabel}
          aria-haspopup="dialog"
          onClick={manage}
        >
          <Clock />
          {temporary ? ui("Temporary") : ui("Diagrams")}
        </button>
        {guide && <nav>{modeControls}</nav>}
        <span className="space docTitle" title={local(d.title)}>
          {(!guide || !temporary) && done + local(d.title)}
        </span>
        {(dirty || !temporary || feedback) && (
          <small role="status" className={dirty ? "dirty" : "saved"}>
            {dirty
              ? ui("Unsaved changes")
              : ui(feedback || (isCurrent ? "Current state" : "Permanent"))}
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
                install(importFile(JSON.parse(await f.text())));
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
          title={ui(temporary ? "Save permanently" : "Save as")}
          aria-label={ui(temporary ? "Save permanently" : "Save as")}
          onClick={() => save(true)}
        >
          <SaveAll />
          {temporary ? ui("Save permanently") : ui("Save as")}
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
            pick={(c) => changeDevice(d.devices.find((x) => x.id === picking)!, c)}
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
          base={base}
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
          evidence={id && "/api/measurements?kind=" + (temporary ? "preview" : "diagram") + "&id=" + id}
          missing={translationError(base, fresh.current)}
          close={() => setExporting(false)}
        />
      )}
      <dialog
        ref={promote}
        className="previews promotion"
        aria-label={ui("Set as current state")}
      >
        <h1>
          {ui(published ? "Current state saved" : "Set as current state")}
        </h1>
        {published ? (
          <p>
            <a href={currentPath} target="_blank" rel="noopener noreferrer">
              {ui("Open current state")} ↗
            </a>
          </p>
        ) : (
          <>
            <p>
              {ui(
                "Replace the permanent wiring? Steps and expected readings will be omitted. Verify the wiring on the bench.",
              )}
            </p>
            {prior && (
              <p>
                {ui("Current state")} · {local(prior.diagram.title)} ·{" "}
                {prior.diagram.devices.length} {ui("devices")}
                {prior.diagram.updatedAt &&
                  " · " + date(prior.diagram.updatedAt)}
              </p>
            )}
            <div className="scopeEdit">
              <strong>{local(d.title)}</strong>
              <span>
                {active
                  ? ui("Step") + " " + (index + 1) + " · " + local(active.title)
                  : ui("Shared wiring")}
              </span>
              <span>
                {d.devices.length} {ui("devices")} · {ui("Power")}{" "}
                {ui(d.power === "unknown" ? "Unknown" : d.power.toUpperCase())}
              </span>
              {(!base.steps.length || active) &&
                visible(d, active).some((w) => w.kind === "lead") && (
                  <label>
                    <span>
                      <input
                        type="checkbox"
                        checked={leads}
                        onChange={(e) => include(e.target.checked)}
                      />{" "}
                      {ui("Include test leads")}
                      <small>
                        {visible(d, active)
                          .filter((w) => w.kind === "lead")
                          .map((w) => w.id)
                          .join(", ")}
                      </small>
                    </span>
                  </label>
                )}
            </div>
          </>
        )}
        <div className="line">
          <button onClick={() => promote.current?.close()}>
            {ui("Close")}
          </button>
          {!published && (
            <button className="primary" onClick={publish}>
              {ui("Replace current state")}
            </button>
          )}
        </div>
      </dialog>
      <dialog
        ref={manager}
        className="previews"
        aria-label={ui("All diagrams")}
      >
        <div className="line">
          <h1>{ui("All diagrams")}</h1>
          <button onClick={() => manager.current?.close()}>
            {ui("Close")}
          </button>
        </div>
        <h2>{ui("Permanent diagrams")}</h2>
        {savedFiles.map((f) => {
          const open = !temporary && f.slug === id;
          return (
            <article key={f.slug} data-diagram={f.slug}>
              <div>
                <strong>
                  {tick(f.completed)}
                  {local(f.title)}
                </strong>
                <small>
                  {f.slug}
                  {open ? " · " + ui("Current") : ""}
                </small>
                <Dates created={f.createdAt} updated={f.updatedAt} />
              </div>
              <button
                onClick={() => {
                  if (open) {
                    manager.current?.close();
                    return;
                  }
                  if (discard()) {
                    skip.current = true;
                    location.href = "/diagrams/" + f.slug;
                  }
                }}
              >
                {ui("Open")}
              </button>
            </article>
          );
        })}
        <h2>{ui("Temporary diagrams")}</h2>
        <p>
          {ui(
            "Previews expire seven days after creation. Open one to edit, export or save permanently.",
          )}
        </p>
        {!previews.length && <p>{ui("No active previews.")}</p>}
        {previews.map((p) => (
          <article key={p.id} data-diagram={p.id}>
            <div>
              <strong>
                {tick(p.completed)}
                {local(p.title)}
              </strong>
              <small>
                {p.id.slice(0, 8)}
                {temporary && id === p.id ? " · " + ui("Current") : ""}
              </small>
              <Dates created={p.createdAt} updated={p.updatedAt} />
              <div>
                {ui("Expires")} {date(p.expiresAt)}
              </div>
            </div>
            <button
              onClick={() => {
                if (temporary && id === p.id) {
                  manager.current?.close();
                  return;
                }
                if (discard()) {
                  skip.current = true;
                  location.href = p.browserUrl;
                }
              }}
            >
              {ui("Open")}
            </button>
            <button className="remove" onClick={() => removePreview(p)}>
              <Trash2 />
              {ui("Delete")}
            </button>
          </article>
        ))}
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
                  disabled={!device || !!editing || device.type === "unknown"}
                  title={ui("Duplicate")}
                  onClick={() => {
                    if (device)
                      addPart(
                        device.type,
                        [
                          device.x + model(device).w / 2 + 40,
                          device.y + model(device).h / 2 + 40,
                        ],
                        device,
                      );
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
                    if (device)
                      edit(
                        place(
                          d,
                          {
                            ...device,
                            rotation:
                              ((device.rotation || 0) +
                                (device.mount && partOf(device.type)?.mount?.across
                                  ? 180
                                  : 90)) %
                              360,
                          },
                          false,
                          false,
                          wires,
                        ),
                      );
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
              d={proposal || d}
              wires={
                proposal
                  ? wires.map((w) => proposal.wires.find((a) => a.id === w.id)!)
                  : wires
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
            />}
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
              <strong>◉ {ui("Current state")}</strong>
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
                      // Edit only shared text, never copy resolved step geometry or reset progress.
                      const devices = base.devices.map((x) => x.id === device.id ? { ...x, ...fields } : x);
                      record({ ...base, devices });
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
