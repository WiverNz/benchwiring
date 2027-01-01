import { connectivity } from "../src/solderPlan.ts";
import { checked as checkContent, schema as contentSchema } from "../schema.mjs";
import { compare, physicalView } from "../src/compare.ts";
import { assembly } from "../src/assembly.ts";
import { content } from "../src/documents.ts";
import { preparation } from "../src/preparation.ts";
import { reviewLayout } from "../src/photo.ts";
import { measurement } from "./lab.mjs";
import { setTimeout as delay } from "node:timers/promises";
import { requireThat } from "./store.mjs";
import { analyze } from "../src/model.ts";
import { reviewElectrical } from "../src/electrical.ts";

const commands = [
  ["POST", /^benches$/, "bench.create"],
  ["PUT", /^benches\/([\w-]+)\/current$/, "bench.assign"],
  ["PUT", /^benches\/([\w-]+)$/, "bench.save"],
  ["POST", /^documents$/, "document.create"],
  ["PUT", /^documents\/([\w-]+)$/, "document.save"],
  ["POST", /^runs$/, "run.start"],
  ["PUT", /^runs\/([\w-]+)\/preparation$/, "run.preparation"],
  ["POST", /^runs\/([\w-]+)\/marks$/, "run.mark"],
  ["POST", /^measurements$/, "measurement.create"],
];

export async function dispatch(lib, req, res, body) {
  const url = new URL(req.url, "http://localhost");
  const path = url.pathname.slice(5);
  const q = (key) => url.searchParams.get(key);
  const { db } = lib;
  const rows = (sql, ...args) => db.prepare(sql).all(...args);
  function versioned(value) {
    res.setHeader("ETag", '"' + value.version + '"');
    return value;
  }
  if (req.method === "POST" && ["connectivity", "diagnostics", "assembly", "proposals"].includes(path)) {
    const input = await body(req);
    const d = checkContent(input?.diagram);
    const step = input.step == null ? undefined : d.steps.find((s) => s.id === input.step);
    requireThat(input.step == null || step, "Unknown step");
    if (path === "connectivity") return connectivity(d, step);
    const report = { electrical: reviewElectrical(d), layout: reviewLayout(d) };
    if (path === "diagnostics" && !input.bench) return report;
    const bench = lib.bench(input.bench);
    requireThat(bench.current && bench.current === input.baseline, "Missing or changed bench baseline", 412);
    const original = lib.revision(bench.current).content;
    const changes = compare(physicalView(original).view, physicalView(d, step).view);
    if (path === "diagnostics") return { ...report, changes };
    let plan = d, assemblyMap;
    if (path === "assembly") {
      const generated = assembly(original, d, step, map => { assemblyMap = map; });
      generated.steps.forEach((s, i) => {
        s.id = "step-" + (i + 1);
        s.actions?.forEach((a, j) => (a.id = s.id + "-action-" + (j + 1)));
      });
      plan = content(generated);
    }
    const saved = lib.command(
      "document.create",
      {
        content: plan,
        bench: bench.id,
        source: bench.current,
        status: "draft",
        expires: input.expires ?? null,
      },
      { key: req.headers["idempotency-key"], actor: req.headers.origin ? "person" : "agent", assemblyMap },
    );
    return {
      ...report,
      changes,
      baseline: bench.current,
      document: saved,
      browserUrl: "http://" + req.headers.host + "/documents/" + saved.id,
    };
  }
  if (req.method !== "GET") {
    for (const [method, pattern, type] of commands) {
      const match = path.match(pattern);
      if (method !== req.method || !match) continue;
      const data = await body(req);
      requireThat(data && typeof data === "object" && !Array.isArray(data), "Object required");
      if (type === "measurement.create") requireThat(!data.series, "Save a series through the instrument");
      const expected = req.headers["if-match"]?.match(/^"(\d+)"$/);
      const value = lib.command(type, match[1] ? { ...data, id: match[1] } : data, {
        actor: req.headers.origin ? "person" : "agent",
        key: req.headers["idempotency-key"],
        version: expected ? Number(expected[1]) : undefined,
      });
      return value.version ? versioned(value) : value;
    }
    requireThat(false, "Unsupported operation", 405);
  }
  if (path === "schema") return contentSchema;
  if (path === "info")
    return {
      version: 2,
      componentsUrl: "http://" + req.headers.host + "/api/catalog/components",
      componentUrlTemplate: "http://" + req.headers.host + "/api/catalog/components/{type}",
      pictureUrlTemplate: "http://" + req.headers.host + "/api/catalog/components/{type}/picture",
      installation: lib.installation,
      cursor: lib.cursor(),
      resources: [
        "benches",
        "documents",
        "revisions",
        "runs",
        "events",
        "measurements",
        "schema",
        "instruments",
        "diagnostics",
        "assembly",
        "proposals",
        "connectivity",
      ],
      agentGuide: "/api/docs/agent-guide",
      authoringGuide: "/api/docs/json-authoring-guide",
      writes: "Use Idempotency-Key and the object's quoted ETag in If-Match for updates.",
    };
  if (path === "events") {
    requireThat(q("after") !== null && /^\d+$/.test(q("after")), "Supply cursor");
    const after = Number(q("after"));
    const end = Date.now() + 1000 * Math.min(30, Number(q("wait")));
    for (;;) {
      const page = lib.events(after, q("entity"));
      if (page.items.length || res.destroyed || Date.now() >= end || !Number.isFinite(end)) return page;
      await delay(200);
    }
  }
  if (path === "benches") return rows("SELECT * FROM benches ORDER BY name");
  if (path === "documents")
    return rows(`SELECT d.*, r.created, json_extract(content,'$.kind') kind,
    json_quote(json_extract(content,'$.title')) title, json_extract(content,'$.scope') scope
    FROM documents d JOIN revisions r ON r.id=d.head ORDER BY r.created DESC`).map((row) => ({
      ...row,
      title: JSON.parse(row.title),
      browserUrl: "/documents/" + row.id,
    }));
  if (path === "runs")
    return rows(
      "SELECT runs.*,revisions.document FROM runs JOIN revisions ON runs.revision=revisions.id ORDER BY runs.rowid DESC",
    ).map((r) => ({ ...r, marks: JSON.parse(r.marks), prepared: JSON.parse(r.prepared) }));
  if (path === "measurements")
    return rows(
      `SELECT m.id FROM measurements m JOIN revisions r ON r.id=m.revision
    WHERE (? IS NULL OR r.document=?) AND (? IS NULL OR m.execution=?) ORDER BY m.rowid DESC`,
      q("document"),
      q("document"),
      q("run"),
      q("run"),
    ).map((r) => measurement(db, r.id));
  const [resource, id, part, extra] = path.split("/");
  requireThat(id && extra === undefined, "Not found", 404);
  if (resource === "benches") {
    const b = versioned(lib.bench(id));
    if (!part) return b;
    if (part === "current") return { ...b, record: b.current ? lib.revision(b.current) : null };
  }
  if (resource === "documents") {
    if (!part) return versioned(lib.document(id));
    if (part === "revisions")
      return rows(
        "SELECT id,created,source,sourceStep FROM revisions WHERE document=? ORDER BY (id=(SELECT head FROM documents WHERE id=revisions.document)) DESC,datetime(created) DESC,rowid DESC",
        id,
      );
  }
  if (resource === "runs" && part === "preparation") {
    const run = lib.execution(id);
    const r = lib.revision(run.revision);
    const baseline = run.baseline ? lib.revision(run.baseline).content : undefined;
    const rows = preparation(r.content,baseline,r.assembly?.baseline===run.baseline ? r.assembly : undefined);
    return versioned({...run,rows});
  }
  if (resource === "runs" && !part) return versioned({ ...lib.execution(id), cursor: lib.cursor() });
  if (resource === "revisions") {
    const r = lib.revision(id);
    if (!part) return r;
    if (part === "connectivity") {
      const context = q("context");
      requireThat(["design", "physical"].includes(context), "Choose design or physical context");
      const d = { ...r.content, analysisContext: context };
      const step = q("step") && d.steps.find((s) => s.id === q("step"));
      requireThat(!q("step") || step, "Unknown step");
      const { net, pins, warnings } = analyze(d, step || undefined);
      return {
        context,
        revision: r.id,
        contacts: Object.fromEntries([...pins.keys()].map((k) => [k, net(k)])),
        warnings,
      };
    }
    if (part === "electrical") return reviewElectrical(r.content);
  }
  if (resource === "measurements") {
    const m = db.prepare("SELECT * FROM measurements WHERE id=?").get(id);
    requireThat(m, "Unknown measurement", 404);
    if (!part) return measurement(db, id);
    if (part === "diagram") return lib.revision(m.revision).content;
  }
  requireThat(false, "Not found", 404);
}
