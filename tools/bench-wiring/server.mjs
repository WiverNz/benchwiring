import { reviewLayout } from "./src/photo.ts";
import { guideHints, applyProgress, markedBy, progress as counted } from "./src/guide.ts";
import { reviewElectrical } from "./src/electrical.ts";
import { compare, physicalView, withoutLeads } from "./src/compare.ts";
import { assembly } from "./src/assembly.ts";
import { production } from "./src/production.ts";
import { netReport, openWork, solderProposal } from "./src/solderPlan.ts";
import { checklist, partList } from "./src/workshop.ts";
import { currentSlug, currentPath, emptyState } from "./src/current.ts";
import { technical } from "./src/i18n.ts";
import { languages } from "./src/language.ts";
import { forStep } from "./src/stepLayout.ts";
import http from "node:http";
import { readFileSync, readdirSync } from "node:fs";
import { homedir } from "node:os";
import { validate, finished, asProcedure } from "./src/model.ts";
import { schema, devices, checked, discovery } from "./schema.mjs";
import {
  previews,
  ttl,
  limit,
  read,
  atomic,
  fail,
  revision,
  stamped,
  modified,
} from "./previews.mjs";
import { measurements, imageLimit } from "./measurements.mjs";
import { instruments, registry as instrumentList, toCsv } from "./instruments.mjs";
import { partOf } from "./src/components/hardware/registry.ts";
import { componentDetail, componentList, filters, responseSchema } from "./src/componentApi.ts";
function localizedCatalog(url) {
  const lang = new URLSearchParams(url.split("?")[1]).get("lang");
  if (!lang || lang === "en" || !Object.hasOwn(languages, lang)) return devices;
  const copy = structuredClone(devices);
  for (const model of Object.values(copy)) {
    model.name = technical(model.name, lang);
    model.description = technical(model.description, lang);
    if (model.note) model.note = technical(model.note, lang);
    for (const pin of model.pins) pin.signal = technical(pin.signal, lang);
    for (const control of Object.values(model.panel?.controls || {}))
      control.label = technical(control.label, lang);
  }
  return copy;
}
const store = previews(
  process.env.PREVIEW_DIR || homedir() + "/.local/share/bench-wiring/previews",
);
const evidence = measurements(process.env.MEASUREMENTS_DIR || "diagrams/measurements");
const lab = instruments(Date.now, (process.env.MEASUREMENTS_DIR || "diagrams/measurements") + "/series");
const version = JSON.parse(readFileSync("package.json")).version;
const isSlug = /^[a-z0-9][a-z0-9_-]{0,80}$/;
const guides = {
  "json-authoring-guide": process.env.GUIDE_PATH || "../../docs/JSON_AUTHORING_GUIDE.md",
  "agent-guide": process.env.AGENT_GUIDE_PATH || "../../docs/AGENT_GUIDE.md",
};
// Another port is for isolated test servers beside the running application.
const port = Number(process.env.PORT) || 8765;
const stateFile = "diagrams/" + currentSlug + ".json";
function readState() {
  let data;
  try {
    data = read(stateFile);
  } catch (e) {
    if (e.code === "ENOENT") return { diagram: emptyState(), revision: "new" };
    throw e;
  }
  const diagram = checked(JSON.parse(data));
  if (diagram.kind !== "current-state")
    fail(422, "Expected current-state diagram");
  return { diagram, revision: revision(data), bytes: data };
}
const routes = {
  "/api/state/current": ["GET", "PUT"],
  "/api/info": ["GET"],
  "/api/diagnostics/layout": ["POST"],
  "/api/diagnostics/electrical": ["POST"],
  "/api/diagnostics/compare": ["POST"],
  "/api/diagnostics/production": ["POST"],
  "/api/diagnostics/solder": ["POST"],
  "/api/solder-plan": ["POST"],
  "/api/assembly": ["POST"],
  "/api/proposals": ["POST"],
  "/api/schema": ["GET"],
  "/api/catalog": ["GET"],
  "/api/catalog/components": ["GET"],
  "/api/catalog/components/{type}": ["GET"],
  "/api/catalog/components/{type}/picture": ["GET"],
  "/api/catalog/response-schema": ["GET"],
  "/api/docs/json-authoring-guide": ["GET"],
  "/api/docs/agent-guide": ["GET"],
  "/api/diagrams": ["GET", "POST"],
  "/api/diagrams/{id}": ["GET", "PUT", "PATCH", "DELETE"],
  "/api/diagrams/{id}/progress": ["POST"],
  "/api/files/{slug}/progress": ["POST"],
  "/api/diagrams/{id}/progress/wait": ["GET"],
  "/api/files/{slug}/progress/wait": ["GET"],
  "/api/measurements": ["GET", "POST"],
  "/api/measurements/{id}": ["GET", "DELETE"],
  "/api/measurements/{id}/diagram": ["GET"],
  "/api/measurements/{id}/attachments": ["POST"],
  "/api/measurements/{id}/attachments/{name}": ["GET"],
  "/api/instruments": ["GET"],
  "/api/instruments/p4390/readings": ["POST"],
  "/api/instruments/p4390/current": ["GET"],
  "/api/instruments/p4390/history": ["GET"],
  "/api/instruments/p4390/series": ["GET", "POST"],
  "/api/instruments/p4390/series/{id}": ["GET"],
  "/api/instruments/p4390/series/{id}/stop": ["POST"],
  "/api/instruments/p4390/series/{id}/measurement": ["POST"],
  "/preview/{id}": ["GET"],
  "/diagrams/{slug}": ["GET"],
  "/api": ["GET"],
  "/api/files": ["GET"],
  "/api/files/{slug}": ["GET", "PUT"],
};
// Repeated in docs/AGENT_GUIDE.md. A test keeps both lists equal.
const never = [
  "Never switch a supply, relay, pump or instrument.",
  "Never replace the current bench state unless the user confirmed the real wiring and explicitly approved the replacement.",
  "Never send an expected, calculated or remembered value as a measurement.",
  "Never set evidence to verified or confirm a placement on behalf of a person. Mark an action or step done only after the person reported it or an instrument showed it.",
  "Never call a diagram, an empty check or a finished guide proof of safe wiring.",
  "Never invent a pin, rating or connector.",
  "Never exclude a finding without the reason the user gave.",
];
const workflow = [
  { step: "inspect", requests: ["GET /api/state/current", "GET /api/catalog/components", "GET /api/catalog/components/{type}", "GET /api/schema"], result: "Recorded wiring, its ETag, matching parts and their valid pins. An empty state means the wiring is unknown." },
  { step: "propose", requests: ["POST /api/proposals"], result: "Preview link, changes from the bench and findings in one response." },
  { step: "check", requests: ["POST /api/diagnostics/electrical", "POST /api/diagnostics/compare", "POST /api/diagnostics/layout"], result: "The same checks alone, without saving, while a draft changes." },
  { step: "guide", requests: ["POST /api/assembly", "PUT /api/diagrams/{id}"], result: "Ordered steps with power off for the person at the bench." },
  { step: "measure", requests: ["POST /api/measurements", "POST /api/measurements/{id}/attachments"], result: "A value a person or instrument really read, with its source." },
  { step: "progress", requests: ["POST /api/diagrams/{id}/progress", "POST /api/files/{slug}/progress", "GET /api/diagrams/{id}/progress/wait", "GET /api/files/{slug}/progress/wait"], result: "A mark on an action or step the person reported or an instrument showed, or the next mark of the person when you wait for it. Open pages follow it." },
  { step: "report", requests: [], result: "Links, changes, findings, what was not checked and measured results." },
];
// Complete diagrams of the authoring guide, for the parts they use.
let guideExamples;
function examplesInGuide(type) {
  guideExamples ??= readFileSync(guides["json-authoring-guide"], "utf8")
    .split(/^### (?=Example \d)/m)
    .slice(1)
    .flatMap((part) => {
      const section = part.split(/\r?\n/, 1)[0];
      const json = part.match(/^```json\r?\n([\s\S]*?)^```/m)?.[1];
      try {
        const { devices } = JSON.parse(json);
        return [{ title: section.replace(/^Example \d+ · /, ""), section, types: devices.map((x) => x.type) }];
      } catch {
        return [];
      }
    });
  return guideExamples.filter((e) => e.types.includes(type)).map(({ title, section }) => ({ title, section }));
}
// Permanent diagrams that hold the part. An unreadable file is left out.
function savedWith(type) {
  return slugs().flatMap((slug) => {
    try {
      const { title, devices } = JSON.parse(read("diagrams/" + slug + ".json"));
      return devices.some((x) => x.type === type) ? [{ slug, title }] : [];
    } catch {
      return [];
    }
  });
}
// Written by the build. The type comes from the catalog, never from the URL.
function partPicture(type, url, base) {
  const part = partOf(type) ?? fail(404, noType);
  if (new URL(url, base).search) fail(422, "The picture takes no parameters");
  try {
    return readFileSync("dist/pictures/" + part.type + ".svg");
  } catch (e) {
    if (e.code !== "ENOENT") throw e;
    fail(503, "Pictures are not built. Run npm run build");
  }
}
const noType = "Unknown component type. GET /api/catalog/components lists all types";
// Component routes. A misspelled filter must not look like an empty catalog.
function components(path, url, base) {
  const query = new URL(url, base).searchParams;
  const known = path === "/api/catalog/components" ? filters : ["lang", "pins"];
  for (const key of query.keys()) if (!known.includes(key)) fail(422, "Unknown parameter " + key + ". Use " + known.join(", "));
  const lang = query.get("lang") || "en";
  if (!Object.hasOwn(languages, lang)) fail(422, "Unknown language. Use " + Object.keys(languages).join(", "));
  if (query.has("pins") && query.get("pins") !== "all") fail(422, "Use pins=all or leave it out");
  if (path === "/api/catalog/components") return componentList(base, query, lang);
  const found = componentDetail(path.slice("/api/catalog/components/".length), base, query, lang, { schema, guides: examplesInGuide, saved: savedWith });
  return found ?? fail(404, noType);
}
function info(base) {
  return {
    name: "Bench Wiring",
    version,
    apiVersion: 1,
    localization: {
      catalogUrl: base + "/api/catalog?lang={language}",
      interfaceLanguages: Object.keys(languages),
      authoringLanguages: ["en", "ru"],
      optional: "Additional BCP 47 language tags",
      fallback: ["selected", "en", "original"],
      legacyStrings: true,
      patch:
        "Language maps merge by language. Supply full arrays in original order for nested updates.",
    },
    format: "Bench Wiring JSON",
    schemaVersion: schema.properties.version.const,
    endpoints: routes,
    currentState: {
      apiUrl: base + "/api/state/current",
      browserUrl: base + currentPath,
      slug: currentSlug,
      permanent: true,
      previousVersion:
        "Before replacing an existing state the server saves diagrams/.current-bench-state.previous.json. Import it to review and promote it to restore.",
      usage:
        "GET first and use as the starting point. PUT a complete step-free replacement with If-Match from GET only after confirming the intended final wiring. Never infer physical verification.",
    },
    schemaUrl: base + "/api/schema",
    catalogUrl: base + "/api/catalog",
    componentsUrl: base + "/api/catalog/components",
    componentUrlTemplate: base + "/api/catalog/components/{type}",
    pictureUrlTemplate: base + "/api/catalog/components/{type}/picture",
    componentSchemaUrl: base + "/api/catalog/response-schema",
    equipment: discovery,
    authoringGuideUrl: base + "/api/docs/json-authoring-guide",
    agentGuideUrl: base + "/api/docs/agent-guide",
    agentWorkflow: workflow,
    agentLimits: never,
    browserUrlTemplate: base + "/preview/{id}",
    temporaryTtlHours: ttl / 3600000,
    maxBytes: limit,
    operations: {
      components:
        "GET /api/catalog/components lists every supported part with maker, order number and interfaces. Filter with category, manufacturer, interface and q. GET /api/catalog/components/{type} returns contacts, limits, protocols, wiring rules, examples, documents and what is unverified. GET /api/catalog/components/{type}/picture returns its drawing as a standalone SVG in the coordinates of pins.list[].position, with an ETag. Prefer it to /api/catalog, which holds all drawings and contacts in one large answer.",
      editor:
        "Manual v1 editing with searchable catalog, drop or click placement, duplication, mounting, independent leads, wire routing, endpoint snapping, open ends, evidence, independent physical placement confirmation (placementConfirmed), undo/redo and explicit saves. New manual connections are unverified.",
      layout:
        "POST native JSON to /api/diagnostics/layout for non-mutating geometry warnings. Review a screenshot before publishing.",
      electrical:
        "POST native JSON to /api/diagnostics/electrical for non-mutating electrical findings per step with code, severity (error, risk, unknown, note), certainty (certain, drawn, unknown), contacts and wires, plus coverage of what could not be checked. An empty list is not proof of safe wiring.",
      compare:
        "POST {diagram, step?, against?, layout?} to /api/diagnostics/compare. Lists added, removed, remounted, rewired and reconfigured items against the recorded bench state, or against a supplied diagram. Read-only.",
      production:
        "POST {diagram, step?, against?} to /api/diagnostics/production. For an ESP32-C3 module on a custom PCB it lists required, optional and design-dependent supporting parts with their state in the drawing, and which GPIO each external contact uses compared with the recorded bench or a supplied prototype. Read-only. A drawn part is not a verified circuit and a connection is not a routed trace.",
      solder:
        "POST {diagram, step?, against?} to /api/diagnostics/solder. For a soldered board it lists open joints, unplaced parts, every intended net as open, drawn or verified, joined nets that belong apart, a component list and a checklist in four languages. With against (true for the recorded bench, or a diagram) the nets of that breadboard are compared. Read-only.",
      solderPlan:
        "POST {board: {type, outline?, holes?}, diagram?, step?} to /api/solder-plan. Returns a new diagram with an empty soldered board, unplaced parts and the nets of the breadboard as requiredNets. Default source is the recorded bench. Nothing is stored, placed, routed or soldered.",
      assembly:
        "POST {diagram, step?} to /api/assembly. Creates a temporary preview with ordered power-off steps from the recorded bench state to the proposal. It never changes the bench state.",
      proposal:
        "POST {diagram, step?, assembly?} to /api/proposals. Saves a preview and returns it with changes from the bench record, electrical findings per step, coverage, layout warnings and guideHints about actions. assembly: true adds a second preview with power-off steps. The bench state stays as it is.",
      create:
        "POST a native diagram as application/json to /api/diagrams. Use browserUrl and apiUrl from the response.",
      read: "GET apiUrl returns native JSON with ETag. GET /api/diagrams lists metadata.",
      update:
        "PUT replaces, PATCH replaces supplied top-level fields including whole arrays. Send If-Match with revision or ETag. Expiration stays fixed.",
      delete: "DELETE apiUrl removes a preview. Optional If-Match.",
      progress:
        "POST {step, action?, completed} to /api/diagrams/{id}/progress or /api/files/{slug}/progress, counted from 1, after the person reported it or an instrument showed it. Without action the whole step and its actions. The last action, or the last open one, marks the step. Optional If-Match. Only marks change. completableBy on a step or action (any, person, agent) says who may set its mark: the editor counts as person, every other client as agent. A refused request answers 403. The person may always remove a mark. The last action closes its step whoever may mark the step. Returns revision, the marks and completableBy per step and action, and the diagram. Open pages show it within two seconds. To wait for the person, GET /api/diagrams/{id}/progress/wait or /api/files/{slug}/progress/wait with since (the revision you know) and timeout (seconds, at most 60, default 30). It answers at once if the revision differs, else when the next mark lands or the file changes, and 204 with the ETag on timeout. 200 holds revision, since, marksOnly, the latest mark as step, action, completed, by (person or agent) and at, and marks, every logged mark since then. marksOnly false means another change or a restart: read the diagram again. Skip marks with by agent that you set yourself. A mark is never evidence, verification or a measurement.",
      measurements:
        "POST an actual result to /api/measurements with source {kind, id, revision}, an optional one-based step, quantity, value and unit or state, from and to. Only record what a person or instrument really read. GET filters with kind and id. POST PNG, JPEG or WebP bytes to {id}/attachments to add an image. import-capture.mjs attaches a saved DHO814 capture folder. Records are immutable and keep the diagram revision. They never change evidence, completion or the bench state.",
      instruments:
        "GET /api/instruments lists lab instruments. The PeakTech P 4390 is live while the Rhizo Edge bench-dmm bridge posts frames: GET /api/instruments/p4390/current (state live, stale or disconnected; a stale value is never current), /history?seconds=60. POST /api/instruments/p4390/series with label, source, step, from, to (only contacts the person confirmed), power and criterion; the series and its record carry by (person from the editor, agent otherwise), and /current names the newest series in latest (id, label, by, step, status, frames, savedAs), so the open panel shows that an agent records; POST {id}/stop; GET {id} or {id}?format=csv; POST {id}/measurement saves an immutable record with statistics and raw frames. Starting a series keeps a copy of its source revision, so progress marks meanwhile do not block saving it. HOLD, REL, MIN, MAX, low battery, invalid frames, gaps or missing contacts leave the record without a value. No resistance, continuity or diode series with power on. Never treat a series as a pass.",
      preview:
        "Optional steps[].preview shows expected scope or meter output, never live data. See schema definitions.step.properties.preview.",
      permanent:
        "Use files on disk or Save permanently in the editor. /api/files writes require same-origin editor requests and If-Match.",
    },
    limitations: [
      "Local only. No CORS or hardware control.",
      "References are checked after schema validation. Valid diagrams cannot verify physical wiring.",
      "Previews expire seven days after creation.",
    ],
  };
}
// {diagram, step?} plus the fields a route allows. Steps count from 1.
function proposal(data, extra = []) {
  if (!data || typeof data !== "object" || Array.isArray(data)) fail(422, "Send {diagram, step}");
  for (const key of Object.keys(data))
    if (!["diagram", "step", ...extra].includes(key)) fail(422, "Unknown field " + key);
  const diagram = checked(data.diagram);
  if (data.step !== undefined && !(Number.isInteger(data.step) && diagram.steps[data.step - 1]))
    fail(422, "Unknown step");
  return { diagram, step: data.step && diagram.steps[data.step - 1] };
}
async function body(req) {
  if (!/^application\/json(?:\s*;|$)/i.test(req.headers["content-type"] || ""))
    fail(415, "Use application/json");
  const data = await bytes(req, limit, "Diagram too large");
  try {
    return JSON.parse(data.toString());
  } catch {
    fail(400, "Malformed JSON");
  }
}
async function bytes(req, limit, message) {
  if (Number(req.headers["content-length"]) > limit) fail(413, message);
  const chunks = [];
  let size = 0;
  for await (const chunk of req.iterator({ destroyOnReturn: false })) {
    size += chunk.length;
    if (size > limit) {
      req.resume();
      fail(413, message);
    }
    chunks.push(chunk);
  }
  return Buffer.concat(chunks);
}
function metadata(base, item) {
  const { id, created, diagram, revision } = item;
  return {
    id,
    kind: "temporary",
    title: diagram.title,
    revision,
    createdAt: new Date(created),
    updatedAt: diagram.updatedAt ?? item.updated,
    completed: finished(diagram),
    expiresAt: new Date(created + ttl),
    browserUrl: base + "/preview/" + id,
    apiUrl: base + "/api/diagrams/" + id,
  };
}
// What a mark changed, for the reply. Steps and actions count from 1.
function marked(diagram, revision) {
  return {
    revision,
    updatedAt: diagram.updatedAt,
    completed: finished(diagram),
    steps: diagram.steps.map((s, i) => ({
      step: i + 1,
      completed: !!s.completed,
      completableBy: markedBy(s),
      ...counted(s),
      ...(s.actions && { actions: s.actions.map((a, j) => ({ action: j + 1, completed: !!(s.completed || a.completed), completableBy: markedBy(s, j) })) }),
    })),
    diagram,
  };
}
// Marks set through the progress routes since the start, newest last, so an
// agent can wait for the person. Kept in memory only: a restart forgets them.
const markLog = new Map();
const waiters = new Map();
const wakeAll = () => [...waiters.values()].forEach((set) => [...set].forEach((wake) => wake()));
function logMark(key, before, revision, p, by) {
  const list = markLog.get(key) ?? [];
  list.push({ before, revision, step: p.step, action: p.action ?? null, completed: p.completed, by, at: new Date().toISOString() });
  markLog.set(key, list.slice(-200));
  for (const wake of [...(waiters.get(key) ?? [])]) wake();
}
// The current revision of a preview or a permanent file with steps.
function revisionOf(where, id) {
  if (where === "diagrams") return store.get(id).revision;
  if (!isSlug.test(id)) fail(404, "Unknown diagram");
  if (id === currentSlug) fail(422, "The bench state has no steps");
  try {
    return revision(read("diagrams/" + id + ".json"));
  } catch (e) {
    if (e.code === "ENOENT") fail(404, "Unknown diagram");
    throw e;
  }
}
// What happened since a revision. marksOnly is true only if an unbroken chain
// of logged marks leads from it to now. Otherwise something else changed, or
// the server restarted, and the diagram must be read again.
function changesSince(key, since, now) {
  const list = markLog.get(key) ?? [];
  const i = list.findLastIndex((m) => m.before === since);
  const after = i < 0 ? [] : list.slice(i);
  const last = after.at(-1);
  return {
    revision: now,
    since,
    marksOnly: !!last && last.revision === now && after.every((m, j) => !j || after[j - 1].revision === m.before),
    step: last?.step ?? null,
    action: last?.action ?? null,
    completed: last?.completed ?? null,
    by: last?.by ?? null,
    at: last?.at ?? null,
    marks: after.map(({ before, ...m }) => m),
  };
}
// One mark in a permanent file. Everything else in it stays byte for byte.
function fileProgress(slug, data, match, by) {
  if (slug === currentSlug) fail(422, "The bench state has no steps");
  const target = "diagrams/" + slug + ".json";
  let previous;
  try {
    previous = read(target);
  } catch (e) {
    if (e.code === "ENOENT") fail(404, "Unknown diagram");
    throw e;
  }
  if (match && match !== revision(previous)) fail(412, "File changed. Reload first.");
  const old = JSON.parse(previous);
  const diagram = stamped(checked(applyProgress(validate(old), data, by)), old.createdAt ?? Date.now(), Date.now());
  const output = JSON.stringify(diagram, null, 2) + "\n";
  if (Buffer.byteLength(output) > limit) fail(413, "Diagram too large");
  atomic(target, output);
  return marked(diagram, revision(output));
}
const slugs = () =>
  readdirSync("diagrams", { withFileTypes: true })
    .filter(
      (f) =>
        f.isFile() &&
        f.name.endsWith(".json") &&
        isSlug.test(f.name.slice(0, -5)),
    )
    .map((f) => f.name.slice(0, -5));
// The exact stored text of a saved diagram, for measurement snapshots.
function loadSource({ kind, id }) {
  if (kind === "preview") {
    const { diagram, revision } = store.get(id);
    return { diagram, revision, text: JSON.stringify(diagram) };
  }
  if (!isSlug.test(id)) fail(404, "Unknown diagram");
  const bytes = read("diagrams/" + id + ".json");
  return { diagram: validate(JSON.parse(bytes)), revision: revision(bytes), text: bytes };
}
// One unreadable file must not hide the others.
function describe(slug) {
  const file = "diagrams/" + slug + ".json";
  try {
    const data = read(file),
      diagram = validate(JSON.parse(data));
    return {
      slug,
      title: diagram.title,
      revision: revision(data),
      createdAt: diagram.createdAt,
      updatedAt: modified(diagram, file),
      completed: finished(diagram),
    };
  } catch {
    return { slug, title: slug, completed: false };
  }
}
function clean() {
  try {
    store.list();
  } catch (e) {
    console.error("Preview cleanup failed", e.code);
  }
}
clean();
setInterval(clean, 60000).unref();
// The page polls, so the same failure is written at most once a minute.
const reported = new Map();
function report(request, error) {
  const line = request + " · " + error.message;
  const now = Date.now();
  for (const [key, time] of reported) if (now - time >= 60000) reported.delete(key);
  if (reported.has(line)) return;
  reported.set(line, now);
  console.error(request, error);
}
const server = http
  .createServer(async (req, res) => {
    const send = (status, value, mime = "application/json") => {
      res.writeHead(status, {
        "Content-Type": mime,
        "Cache-Control": "no-store",
        "X-Content-Type-Options": "nosniff",
        "Content-Security-Policy":
          "default-src 'self'; img-src 'self' blob:; style-src 'self' 'unsafe-inline'; frame-ancestors 'none'",
      });
      res.end(mime === "application/json" ? JSON.stringify(value) : value);
    };
    const path = req.url.split("?")[0],
      { host, origin } = req.headers,
      base = "http://" + host,
      method = req.method,
      get = method === "GET";
    const match = req.headers["if-match"]?.replace(
      /^"([a-f0-9]{64}|new)"$/,
      "$1",
    );
    const html = () => send(200, readFileSync("dist/index.html"), "text/html");
    try {
      if (!["localhost:" + port, "127.0.0.1:" + port].includes(host))
        fail(403, "Local requests only");
      if (
        !get &&
        ((origin !== undefined && origin !== base) ||
          !["same-origin", "none", undefined].includes(
            req.headers["sec-fetch-site"],
          ))
      )
        fail(403, "Cross-origin write denied");
      if (path === "/api/diagnostics/layout") {
        if (method !== "POST") fail(405, "Use POST");
        return send(200, reviewLayout(checked(await body(req))));
      }
      if (path === "/api/diagnostics/electrical") {
        if (method !== "POST") fail(405, "Use POST");
        return send(200, reviewElectrical(checked(await body(req))));
      }
      if (path === "/api/diagnostics/compare") {
        if (method !== "POST") fail(405, "Use POST");
        const data = await body(req);
        const { diagram, step } = proposal(data, ["against", "layout"]);
        const state = data.against === undefined && readState();
        const before = physicalView(state ? state.diagram : checked(data.against)).view;
        const { view, shared } = physicalView(diagram, step);
        return send(200, {
          against: state ? { kind: "current-state", revision: state.revision } : { kind: "supplied" },
          leadsCompared: !shared,
          ...compare(shared ? withoutLeads(before) : before, view, { layout: data.layout === true }),
        });
      }
      if (path === "/api/diagnostics/production") {
        if (method !== "POST") fail(405, "Use POST");
        const data = await body(req);
        const { diagram, step } = proposal(data, ["against"]);
        const state = data.against === undefined && readState();
        return send(200, {
          against: state ? { kind: "current-state", revision: state.revision } : { kind: "supplied" },
          ...production(diagram, step, state ? state.diagram : checked(data.against)),
        });
      }
      if (path === "/api/diagnostics/solder") {
        if (method !== "POST") fail(405, "Use POST");
        const data = await body(req);
        const { diagram, step } = proposal(data, ["against"]);
        const state = data.against === true && readState();
        const original = state ? state.diagram : data.against === undefined ? undefined : checked(data.against);
        const view = forStep(diagram, step);
        const each = (make) => Object.fromEntries(Object.keys(languages).map((l) => [l, make(l)]));
        return send(200, {
          ...openWork(diagram, step),
          parts: each((l) => partList(view, l)),
          checklist: each((l) => checklist(view, l)),
          comparison: original
            ? { against: state ? { kind: "current-state", revision: state.revision } : { kind: "supplied" }, ...netReport(diagram, original, step) }
            : null,
        });
      }
      if (path === "/api/solder-plan") {
        if (method !== "POST") fail(405, "Use POST");
        const data = await body(req);
        const own = data?.diagram === undefined;
        const { diagram, step } = proposal(own ? { ...data, diagram: readState().diagram } : data, ["board"]);
        const { type, outline, holes, ...other } = data.board ?? {};
        if (Object.keys(other).length) fail(422, "Unknown field " + Object.keys(other)[0]);
        return send(200, { diagram: checked(solderProposal(diagram, { type, outline, holes }, step, own ? currentSlug : undefined)) });
      }
      if (path === "/api/proposals") {
        if (method !== "POST") fail(405, "Use POST");
        const data = await body(req);
        const { diagram: sent, step } = proposal(data, ["assembly"]);
        if (![undefined, true, false].includes(data.assembly)) fail(422, "assembly is true or false");
        // The stored preview marks recorded links as unverified. Check the same.
        const diagram = asProcedure(sent);
        const state = readState();
        const before = physicalView(state.diagram).view;
        const { view, shared } = physicalView(diagram, step);
        const difference = compare(shared ? withoutLeads(before) : before, view);
        const electrical = reviewElectrical(diagram);
        const hints = guideHints(diagram);
        const layout = reviewLayout(diagram);
        let guide = null;
        if (data.assembly)
          try {
            guide = assembly(state.diagram, diagram, step);
          } catch (e) {
            // Nothing to assemble is an answer, not a failure of the proposal.
            if (e.status !== 422) throw e;
          }
        // Everything is computed, so a refused proposal leaves no preview behind.
        const item = store.save(diagram);
        let steps = null;
        if (guide)
          try {
            steps = store.save(guide);
          } catch (e) {
            store.remove(item.id);
            throw e;
          }
        const preview = metadata(base, item);
        const found = new Map(
          electrical.steps.flatMap((s) => s.findings).map((f) => [f.code + JSON.stringify(f.message), f]),
        );
        const count = (severity) =>
          [...found.values()].filter((f) => f.severity === severity && !f.excluded).length;
        res.setHeader("Location", preview.apiUrl);
        res.setHeader("ETag", '"' + item.revision + '"');
        return send(201, {
          preview,
          against: { kind: "current-state", revision: state.revision, recorded: state.diagram.devices.length > 0 },
          leadsCompared: !shared,
          ...difference,
          electrical,
          layout,
          guideHints: hints,
          assembly: steps && metadata(base, steps),
          summary: {
            changes: difference.changes.length,
            errors: count("error"),
            risks: count("risk"),
            unknowns: count("unknown"),
            untestedLinks: Math.max(...electrical.steps.map((s) => s.coverage.unverifiedLinks)),
            layoutWarnings: layout.warnings.length,
          },
          promotion:
            "Not part of this request. Replace the bench state only after the user confirmed the real wiring and approved it, with PUT /api/state/current and If-Match.",
          agentGuideUrl: base + "/api/docs/agent-guide",
        });
      }
      if (path === "/api/assembly") {
        if (method !== "POST") fail(405, "Use POST");
        const { diagram, step } = proposal(await body(req));
        const state = readState();
        const item = store.save(assembly(state.diagram, diagram, step)),
          result = metadata(base, item);
        res.setHeader("Location", result.apiUrl);
        res.setHeader("ETag", '"' + item.revision + '"');
        return send(201, { ...result, against: { kind: "current-state", revision: state.revision } });
      }
      if (path === "/api/state/current") {
        if (!get && method !== "PUT") fail(405, "Use GET or PUT");
        if (get) {
          const state = readState();
          res.setHeader("ETag", '"' + state.revision + '"');
          return send(200, state.diagram);
        }
        if (!match) fail(428, "Supply If-Match with the current revision");
        const data = checked(await body(req));
        const previous = readState();
        const now = Date.now();
        const diagram = checked(
          stamped(
            { ...data, kind: "current-state" },
            previous.bytes ? previous.diagram.createdAt : now,
            now,
          ),
        );
        const output = JSON.stringify(diagram, null, 2) + "\n";
        if (Buffer.byteLength(output) > limit) fail(413, "Diagram too large");
        if (match !== previous.revision)
          fail(
            412,
            "Current state changed. Reload and review before replacing.",
          );
        if (previous.bytes)
          atomic("diagrams/.current-bench-state.previous.json", previous.bytes);
        atomic(stateFile, output);
        res.setHeader("ETag", '"' + revision(output) + '"');
        return send(200, diagram);
      }
      if (path === "/api/diagrams") {
        if (get)
          return send(
            200,
            store.list().map((r) => metadata(base, r)),
          );
        if (method !== "POST") fail(405, "Use GET or POST");
        const item = store.save(await body(req)),
          result = metadata(base, item);
        res.setHeader("Location", result.apiUrl);
        res.setHeader("ETag", '"' + item.revision + '"');
        return send(201, result);
      }
      const wait = path.match(/^\/api\/(diagrams|files)\/([^/]+)\/progress\/wait$/);
      if (wait) {
        if (!get) fail(405, "Use GET");
        const [, where, id] = wait;
        const query = new URLSearchParams(req.url.split("?")[1]);
        for (const key of query.keys()) if (!["since", "timeout"].includes(key)) fail(422, "Unknown parameter " + key);
        const since = query.get("since");
        if (!since || since.length > 100) fail(422, "Give since, the revision you know");
        const seconds = query.has("timeout") ? Number(query.get("timeout")) : 30;
        if (!Number.isFinite(seconds) || seconds < 0) fail(422, "timeout is a number of seconds");
        const key = where + ":" + id;
        let now = revisionOf(where, id);
        if (now === since) {
          // Until a mark lands, the file changes otherwise, the time is up or the client leaves.
          await new Promise((resolve) => {
            const set = waiters.get(key) ?? new Set();
            waiters.set(key, set);
            const done = () => {
              clearTimeout(timer);
              clearInterval(tick);
              set.delete(done);
              if (!set.size) waiters.delete(key);
              resolve();
            };
            const timer = setTimeout(done, Math.min(seconds, 60) * 1000);
            const tick = setInterval(() => {
              try {
                if (revisionOf(where, id) !== since) done();
              } catch {
                done();
              }
            }, 1000);
            set.add(done);
            res.on("close", done);
          });
          if (res.destroyed) return;
          now = revisionOf(where, id);
        }
        res.setHeader("ETag", '"' + now + '"');
        if (now === since) return send(204);
        return send(200, changesSince(key, since, now));
      }
      const mark = path.match(/^\/api\/(diagrams|files)\/([^/]+)\/progress$/);
      if (mark) {
        if (method !== "POST") fail(405, "Use POST");
        const [, where, id] = mark;
        if (where === "files" && !isSlug.test(id)) fail(404, "Unknown diagram");
        // The editor is the person. Every other client is an agent. This keeps
        // honest clients apart and is no protection against a forged Origin.
        const by = origin === base ? "person" : "agent";
        const data = await body(req);
        const before = revisionOf(where, id);
        const result =
          where === "files"
            ? fileProgress(id, data, match, by)
            : (({ revision, diagram }) => marked(diagram, revision))(store.progress(id, data, match, by));
        logMark(where + ":" + id, before, result.revision, data, by);
        res.setHeader("ETag", '"' + result.revision + '"');
        return send(200, result);
      }
      const route = path.match(/^\/(api\/diagrams|preview)\/([^/]+)$/);
      if (route) {
        const id = route[2];
        if (route[1] === "preview") {
          if (!get) fail(405, "Use GET");
          store.get(id);
          return html();
        }
        if (method === "DELETE") {
          store.remove(id, match);
          return send(204);
        }
        if (!["GET", "PUT", "PATCH"].includes(method))
          fail(405, "Use GET, PUT, PATCH or DELETE");
        const item = get
          ? store.get(id)
          : store.save(await body(req), id, match, method === "PATCH");
        res.setHeader("ETag", '"' + item.revision + '"');
        if (get) {
          res.setHeader("Expires", new Date(item.created + ttl).toUTCString());
          if (req.headers["if-none-match"] === res.getHeader("ETag"))
            return send(304);
        }
        return send(200, get ? item.diagram : metadata(base, item));
      }
      const picture = path.match(/^\/api\/measurements\/([^/]+)\/attachments(?:\/([^/]+))?$/);
      if (picture) {
        const [, id, name] = picture;
        if (name) {
          if (!get) fail(405, "Use GET");
          const { type, bytes } = evidence.image(id, name);
          return send(200, bytes, type);
        }
        if (method !== "POST") fail(405, "Use POST");
        evidence.get(id);
        const type = (req.headers["content-type"] || "").split(";")[0].trim().toLowerCase();
        if (!/^image\/(png|jpeg|webp)$/.test(type)) fail(415, "Use a PNG, JPEG or WebP image");
        return send(201, evidence.attach(id, await bytes(req, imageLimit, "Images may have up to 10 MB"), type));
      }
      if (path === "/api/instruments") {
        if (!get) fail(405, "Use GET");
        const meter = lab.current();
        return send(200, Object.values(instrumentList).map((x) => (x.id === "p4390" ? { ...x, state: meter.state, port: meter.port, bridge: meter.bridge } : x)));
      }
      const lab4390 = path.match(/^\/api\/instruments\/p4390\/(readings|current|history|series)(?:\/([a-f0-9]{32})(?:\/(stop|measurement))?)?$/);
      if (lab4390) {
        const [, what, id, action] = lab4390;
        const query = new URLSearchParams(req.url.split("?")[1]);
        if (what === "readings" && !id) {
          if (method !== "POST") fail(405, "Use POST");
          return send(200, lab.ingest(await body(req)));
        }
        if (what === "current" && !id) {
          if (!get) fail(405, "Use GET");
          return send(200, lab.current());
        }
        if (what === "history" && !id) {
          if (!get) fail(405, "Use GET");
          return send(200, lab.history(Number(query.get("seconds")) || 60));
        }
        if (what === "series" && !id) {
          if (get) return send(200, lab.list());
          if (method !== "POST") fail(405, "Use GET or POST");
          const input = await body(req);
          // Keep the exact revision first, so a mark during the series cannot lose it.
          if (input && typeof input === "object") evidence.remember(input.source, loadSource);
          // Who starts it, by the same rule as marks: the editor is the person.
          return send(201, lab.start(input, origin === base ? "person" : "agent"));
        }
        if (what === "series" && !action) {
          if (!get) fail(405, "Use GET");
          if (query.get("format") === "csv") {
            res.setHeader("Content-Disposition", `attachment; filename="p4390-${id}.csv"`);
            return send(200, toCsv(lab.entries(id)), "text/csv; charset=utf-8");
          }
          return send(200, lab.get(id, true));
        }
        if (method !== "POST") fail(405, "Use POST");
        if (action === "stop") return send(200, lab.stop(id));
        const extra = await body(req);
        const saved = evidence.create(lab.asMeasurement(id, extra || {}), loadSource);
        lab.saved(id, saved.id);
        res.setHeader("Location", base + "/api/measurements/" + saved.id);
        return send(201, saved);
      }
      const result = path.match(/^\/api\/measurements(?:\/([^/]+)(\/diagram)?)?$/);
      if (result) {
        const [, id, copy] = result;
        if (!id) {
          if (get) {
            const query = new URLSearchParams(req.url.split("?")[1]);
            return send(200, evidence.list({ kind: query.get("kind"), id: query.get("id") }));
          }
          if (method !== "POST") fail(405, "Use GET or POST");
          const saved = evidence.create(await body(req), loadSource);
          res.setHeader("Location", base + "/api/measurements/" + saved.id);
          return send(201, saved);
        }
        if (copy) {
          if (!get) fail(405, "Use GET");
          return send(200, evidence.diagram(id));
        }
        if (method === "DELETE") {
          evidence.remove(id);
          return send(204);
        }
        if (!get) fail(405, "Use GET or DELETE");
        return send(200, evidence.get(id));
      }
      if (Object.hasOwn(routes, path) && !get) fail(405, "Read-only endpoint");
      if (path === "/api/info") return send(200, info(base));
      if (path === "/api/schema") return send(200, schema);
      if (path === "/api/catalog")
        return send(200, {
          devices: localizedCatalog(req.url),
          equipment: discovery,
          endpoint: "deviceId:pinId",
          connectors:
            "Connector IDs are pins[].id. Physical controls use panel.controls keys.",
          placeholder: {
            type: "unknown",
            required: ["part", "ports"],
            verified: false,
          },
        });
      if (path === "/api/catalog/response-schema") return send(200, responseSchema);
      if (/^\/api\/catalog\/components(\/[^/]+)?$/.test(path)) {
        if (!get) fail(405, "Read-only endpoint");
        return send(200, components(path, req.url, base));
      }
      const drawn = path.match(/^\/api\/catalog\/components\/([^/]+)\/picture$/)?.[1];
      if (drawn) {
        if (!get) fail(405, "Read-only endpoint");
        const svg = partPicture(drawn, req.url, base);
        res.setHeader("ETag", '"' + revision(svg) + '"');
        return req.headers["if-none-match"] === res.getHeader("ETag") ? send(304) : send(200, svg, "image/svg+xml");
      }
      const page = path.match(/^\/api\/docs\/([a-z-]+)$/)?.[1];
      if (page && Object.hasOwn(guides, page))
        return send(
          200,
          readFileSync(guides[page]),
          "text/markdown; charset=utf-8",
        );
      if (path === "/api")
        return send(
          200,
          Object.fromEntries(
            slugs().map((slug) => [
              slug,
              revision(read("diagrams/" + slug + ".json")),
            ]),
          ),
        );
      if (path === "/api/files") return send(200, slugs().map(describe));
      // Keep legacy reads, with a separate namespace for files named info, schema, etc.
      const file = path.match(/^\/api\/(files\/)?([a-z0-9_-]+)$/);
      if (file && isSlug.test(file[2])) {
        if (file[2] === currentSlug) {
          if (get) {
            const { diagram, revision } = readState();
            return send(200, { diagram, revision });
          }
          fail(405, "Use PUT /api/state/current");
        }
        const target = "diagrams/" + file[2] + ".json";
        if (get) {
          const b = read(target);
          return send(200, {
            diagram: validate(JSON.parse(b)),
            revision: revision(b),
          });
        }
        if (method !== "PUT" || !file[1] || origin !== base)
          fail(403, "Same-origin file editor only");
        const data = checked(await body(req));
        if (data.kind && data.kind !== "walkthrough")
          fail(422, "Use walkthrough for permanent copies");
        let current = "new",
          previous;
        try {
          previous = read(target);
          current = revision(previous);
        } catch (e) {
          if (e.code !== "ENOENT") throw e;
        }
        if (match !== current)
          fail(
            409,
            "File changed or name already used. Reload or save a copy.",
          );
        const now = Date.now();
        const diagram = stamped(
          data,
          previous ? JSON.parse(previous).createdAt : now,
          now,
        );
        const output = JSON.stringify(diagram, null, 2) + "\n";
        if (Buffer.byteLength(output) > limit) fail(413, "Diagram too large");
        atomic(target, output);
        const { createdAt, updatedAt } = diagram;
        return send(200, { revision: revision(output), createdAt, updatedAt });
      }
      if (get && path === "/icon.png")
        return send(200, readFileSync("dist/icon.png"), "image/png");
      if (get && /^\/assets\/[\w.-]+\.(js|css)$/.test(path))
        return send(
          200,
          readFileSync("dist" + path),
          path.endsWith("css") ? "text/css" : "text/javascript",
        );
      if (get && (path === "/" || /^\/diagrams\/[\w-]+$/.test(path)))
        return html();
      fail(404, "Not found");
    } catch (e) {
      const status = e.status || (e.code === "ENOENT" ? 404 : 500);
      if (status >= 500) report(method + " " + path, e);
      const message = e.status
        ? e.message
        : status === 404
          ? "Not found"
          : "Cannot access diagram";
      if (path.startsWith("/preview/"))
        return send(status, message, "text/plain; charset=utf-8");
      return send(status, { error: { status, message, issue: e.issue } });
    }
  })
  .listen(port, process.env.BIND || "127.0.0.1");
// As the first process of a container Node ignores these signals by default.
for (const signal of ["SIGTERM", "SIGINT"])
  process.once(signal, () => {
    server.close(() => process.exit(0));
    // Waiting agents get their answer now, so their connections can end.
    wakeAll();
    setTimeout(() => process.exit(0), 2000).unref();
  });
