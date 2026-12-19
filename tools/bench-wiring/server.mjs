import { reviewLayout } from "./src/photo.ts";
import { reviewElectrical } from "./src/electrical.ts";
import { compare, physicalView, withoutLeads } from "./src/compare.ts";
import { assembly } from "./src/assembly.ts";
import { currentSlug, currentPath, emptyState } from "./src/current.ts";
import { technical } from "./src/i18n.ts";
import { languages } from "./src/language.ts";
import http from "node:http";
import { readFileSync, readdirSync } from "node:fs";
import { homedir } from "node:os";
import { validate, finished } from "./src/model.ts";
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
const version = JSON.parse(readFileSync("package.json")).version;
const isSlug = /^[a-z0-9][a-z0-9_-]{0,80}$/;
const guide = "../../docs/JSON_AUTHORING_GUIDE.md";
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
  "/api/assembly": ["POST"],
  "/api/schema": ["GET"],
  "/api/catalog": ["GET"],
  "/api/docs/json-authoring-guide": ["GET"],
  "/api/diagrams": ["GET", "POST"],
  "/api/diagrams/{id}": ["GET", "PUT", "PATCH", "DELETE"],
  "/api/measurements": ["GET", "POST"],
  "/api/measurements/{id}": ["GET", "DELETE"],
  "/api/measurements/{id}/diagram": ["GET"],
  "/api/measurements/{id}/attachments": ["POST"],
  "/api/measurements/{id}/attachments/{name}": ["GET"],
  "/preview/{id}": ["GET"],
  "/diagrams/{slug}": ["GET"],
  "/api": ["GET"],
  "/api/files": ["GET"],
  "/api/files/{slug}": ["GET", "PUT"],
};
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
    equipment: discovery,
    authoringGuideUrl: base + "/api/docs/json-authoring-guide",
    browserUrlTemplate: base + "/preview/{id}",
    temporaryTtlHours: ttl / 3600000,
    maxBytes: limit,
    operations: {
      editor:
        "Manual v1 editing with searchable catalog, drop or click placement, duplication, mounting, independent leads, wire routing, endpoint snapping, open ends, evidence, independent physical placement confirmation (placementConfirmed), undo/redo and explicit saves. New manual connections are unverified.",
      layout:
        "POST native JSON to /api/diagnostics/layout for non-mutating geometry warnings. Review a screenshot before publishing.",
      electrical:
        "POST native JSON to /api/diagnostics/electrical for non-mutating electrical findings per step with code, severity (error, risk, unknown, note), certainty (certain, drawn, unknown), contacts and wires, plus coverage of what could not be checked. An empty list is not proof of safe wiring.",
      compare:
        "POST {diagram, step?, against?, layout?} to /api/diagnostics/compare. Lists added, removed, remounted, rewired and reconfigured items against the recorded bench state, or against a supplied diagram. Read-only.",
      assembly:
        "POST {diagram, step?} to /api/assembly. Creates a temporary preview with ordered power-off steps from the recorded bench state to the proposal. It never changes the bench state.",
      create:
        "POST a native diagram as application/json to /api/diagrams. Use browserUrl and apiUrl from the response.",
      read: "GET apiUrl returns native JSON with ETag. GET /api/diagrams lists metadata.",
      update:
        "PUT replaces, PATCH replaces supplied top-level fields including whole arrays. Send If-Match with revision or ETag. Expiration stays fixed.",
      delete: "DELETE apiUrl removes a preview. Optional If-Match.",
      measurements:
        "POST an actual result to /api/measurements with source {kind, id, revision}, an optional one-based step, quantity, value and unit or state, from and to. Only record what a person or instrument really read. GET filters with kind and id. POST PNG, JPEG or WebP bytes to {id}/attachments to add an image. import-capture.mjs attaches a saved DHO814 capture folder. Records are immutable and keep the diagram revision. They never change evidence, completion or the bench state.",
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
http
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
      if (!["localhost:8765", "127.0.0.1:8765"].includes(host))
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
      if (path === "/api/docs/json-authoring-guide")
        return send(
          200,
          readFileSync(process.env.GUIDE_PATH || guide),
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
  .listen(8765, process.env.BIND || "127.0.0.1");
