import { DatabaseSync } from "node:sqlite";
import { createHash, randomUUID } from "node:crypto";
import { applyProgress } from "../src/guide.ts";
import { preparation } from "../src/preparation.ts";
import { checked as checkContent } from "../schema.mjs";
import { checkMeasurement, wiringKey } from "../src/measurements.ts";

export function requireThat(ok, message, status = 422) {
  if (!ok) throw Object.assign(new Error(message), { status });
}

// A short name for links such as /3k5v/m11-first-dose. Optional, chosen by a person.
const SHORT = /^[a-z0-9](?:[a-z0-9-]{0,62}[a-z0-9])?$/;
const RESERVED = ["api", "assets", "documents", "runs", "revisions"];
export const isShortName = (value) => SHORT.test(value) && !RESERVED.includes(value);

export function library(path) {
  const db = new DatabaseSync(path);
  const get = (sql, ...args) => db.prepare(sql).get(...args);
  const run = (sql, ...args) => db.prepare(sql).run(...args);
  const all = (sql, ...args) => db.prepare(sql).all(...args);
  db.exec(`
    PRAGMA foreign_keys=ON;
    CREATE TABLE IF NOT EXISTS installation(id TEXT PRIMARY KEY);
    CREATE TABLE IF NOT EXISTS benches(
      id TEXT PRIMARY KEY, name TEXT NOT NULL, version INTEGER DEFAULT 1,
      current TEXT REFERENCES revisions(id));
    CREATE TABLE IF NOT EXISTS documents(
      id TEXT PRIMARY KEY, bench TEXT REFERENCES benches(id), version INTEGER DEFAULT 1,
      status TEXT NOT NULL CHECK(status IN ('draft','published','archived')),
      expires TEXT, head TEXT NOT NULL REFERENCES revisions(id) DEFERRABLE INITIALLY DEFERRED);
    CREATE TABLE IF NOT EXISTS revisions(
      id TEXT PRIMARY KEY, document TEXT NOT NULL REFERENCES documents(id),
      content TEXT NOT NULL CHECK(json_valid(content)), created TEXT NOT NULL,
      source TEXT REFERENCES revisions(id), sourceStep TEXT);
    CREATE INDEX IF NOT EXISTS versions ON revisions(document);
    CREATE TABLE IF NOT EXISTS runs(
      id TEXT PRIMARY KEY, revision TEXT NOT NULL REFERENCES revisions(id),
      bench TEXT REFERENCES benches(id), baseline TEXT REFERENCES revisions(id),
      version INTEGER DEFAULT 1, marks TEXT NOT NULL, status TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS assembly_maps(
      revision TEXT PRIMARY KEY REFERENCES revisions(id) ON DELETE CASCADE, data TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS events(
      cursor INTEGER PRIMARY KEY AUTOINCREMENT, id TEXT UNIQUE NOT NULL, at TEXT NOT NULL,
      actor TEXT NOT NULL, type TEXT NOT NULL, entity TEXT NOT NULL, payload TEXT NOT NULL);
    CREATE INDEX IF NOT EXISTS by_entity ON events(entity,cursor);
    CREATE TABLE IF NOT EXISTS receipts(key TEXT PRIMARY KEY, request TEXT, response TEXT);
    CREATE TABLE IF NOT EXISTS measurements(id TEXT PRIMARY KEY, revision TEXT NOT NULL REFERENCES revisions(id),
      execution TEXT REFERENCES runs(id), record TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS series(id TEXT PRIMARY KEY, revision TEXT REFERENCES revisions(id),
      measurement TEXT UNIQUE REFERENCES measurements(id), record TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS frames(id TEXT NOT NULL REFERENCES series(id), data TEXT NOT NULL);
    CREATE INDEX IF NOT EXISTS by_series ON frames(id);
    CREATE TABLE IF NOT EXISTS assets(path TEXT PRIMARY KEY, bytes BLOB NOT NULL);
  `);
  for (const table of ["benches", "documents"]) {
    if (!all("PRAGMA table_info(" + table + ")").some((c) => c.name === "slug"))
      db.exec("ALTER TABLE " + table + " ADD COLUMN slug TEXT");
    db.exec("CREATE UNIQUE INDEX IF NOT EXISTS " + table + "_slug ON " + table + "(slug)");
  }
  // A bench that follows a state document takes each published revision of it as its record.
  if (!all("PRAGMA table_info(benches)").some((c) => c.name === "follows"))
    db.exec("ALTER TABLE benches ADD COLUMN follows TEXT");
  // A run closed because its procedure was saved names the run that continues it.
  if (!all("PRAGMA table_info(runs)").some((c) => c.name === "next"))
    db.exec("ALTER TABLE runs ADD COLUMN next TEXT");
  if (!all("PRAGMA table_info(runs)").some(c => c.name === "prepared"))
    db.exec("ALTER TABLE runs ADD COLUMN prepared TEXT NOT NULL DEFAULT '[]'");
  // undefined keeps the old name, null removes it.
  function shortName(table, id, value, old) {
    if (value === undefined) return old ?? null;
    if (value === null) return null;
    requireThat(typeof value === "string" && isShortName(value), "Invalid short name");
    requireThat(!get("SELECT 1 FROM " + table + " WHERE slug=? AND id<>?", value, id), "Short name in use", 409);
    return value;
  }
  // Where a short link points. Null when nothing matches.
  function link(benchName, documentName) {
    const b = get("SELECT * FROM benches WHERE slug=?", benchName);
    if (!b) return null;
    if (documentName === undefined) return b.current ? "/revisions/" + b.current : null;
    const d = get("SELECT * FROM documents WHERE slug=?", documentName);
    return d && (d.bench === null || d.bench === b.id) ? "/documents/" + d.id : null;
  }
  if (!get("SELECT id FROM installation")) run("INSERT INTO installation VALUES(?)", randomUUID());
  const installation = get("SELECT id FROM installation").id;
  function transaction(fn) {
    db.exec("BEGIN IMMEDIATE");
    try {
      const result = fn();
      db.exec("COMMIT");
      return result;
    } catch (e) {
      db.exec("ROLLBACK");
      throw e;
    }
  }
  function lookup(table, id) {
    requireThat(typeof id === "string", "Missing ID");
    const row = get("SELECT * FROM " + table + " WHERE id=?", id);
    requireThat(row, "Unknown " + table + " ID", 404);
    return row;
  }
  const bench = (id) => lookup("benches", id);
  const document = (id) => lookup("documents", id);
  function revision(id) {
    const row = lookup("revisions", id);
    const map = get("SELECT data FROM assembly_maps WHERE revision=?",id);
    return { ...row, content: JSON.parse(row.content), ...(map && {assembly: JSON.parse(map.data)}) };
  }
  function actionable(head, baseline) {
    const r = revision(head);
    return new Set(preparation(r.content, baseline ? revision(baseline).content : undefined,
      r.assembly?.baseline === baseline ? r.assembly : undefined).filter(x=>x.need).map(x=>x.key));
  }
  function execution(id) {
    const row = lookup("runs", id);
    return { ...row, marks: JSON.parse(row.marks), prepared: JSON.parse(row.prepared) };
  }
  const cursor = () => get("SELECT coalesce(max(cursor),0) AS n FROM events").n;
  function events(after = 0, entity = null) {
    requireThat(Number.isSafeInteger(after) && after >= 0, "Invalid cursor");
    const items = all(
      "SELECT * FROM events WHERE cursor>? AND (? IS NULL OR entity=?) ORDER BY cursor LIMIT 100",
      after,
      entity,
      entity,
    ).map((e) => ({ ...e, payload: JSON.parse(e.payload) }));
    return { installation, cursor: items.at(-1)?.cursor ?? cursor(), items };
  }
  // A referenced draft becomes durable. Keep an audit trail even after disposal.
  function expire(now = new Date().toISOString()) {
    return transaction(() => {
      for (const { id } of all("SELECT id FROM documents WHERE status='draft' AND expires<=?", now)) {
        const keep = !!get(
          `SELECT 1 FROM revisions r WHERE r.document=? AND (
          EXISTS (SELECT 1 FROM runs WHERE revision=r.id OR baseline=r.id)
          OR EXISTS (SELECT 1 FROM measurements WHERE revision=r.id)
          OR EXISTS (SELECT 1 FROM series WHERE revision=r.id)
          OR EXISTS (SELECT 1 FROM benches WHERE current=r.id)
          OR EXISTS (SELECT 1 FROM revisions WHERE source=r.id AND document<>r.document))`,
          id,
        );
        if (keep) run("UPDATE documents SET expires=NULL,version=version+1 WHERE id=?", id);
        else {
          run("DELETE FROM revisions WHERE document=?", id);
          run("DELETE FROM documents WHERE id=?", id);
        }
        record("system", keep ? "draft.retained" : "draft.expired", id, { referenced: keep }, now);
      }
    });
  }
  function record(actor, type, entity, payload, at = new Date().toISOString()) {
    run(
      "INSERT INTO events(id,at,actor,type,entity,payload) VALUES(?,?,?,?,?,?)",
      randomUUID(),
      at,
      actor,
      type,
      entity,
      JSON.stringify(payload),
    );
  }
  function command(type, input, { actor, key, version, assemblyMap } = {}) {
    requireThat(
      ["person", "agent"].includes(actor) && typeof key === "string" && key.length > 0 && key.length <= 128,
      "Actor and idempotency key required",
    );
    return transaction(() => {
      const request = createHash("sha256")
        .update(JSON.stringify([type, actor, input, version, ...(assemblyMap ? [assemblyMap] : [])]))
        .digest("hex");
      const prior = get("SELECT * FROM receipts WHERE key=?", key);
      if (prior) {
        requireThat(prior.request === request, "Key already used", 409);
        return JSON.parse(prior.response);
      }
      input = structuredClone(input);
      const id = input.id ?? randomUUID();
      const at = new Date().toISOString();
      const check = (row) => {
        requireThat(version != null, "Supply If-Match", 428);
        requireThat(row.version === version, "Review concurrent changes", 412);
      };
      let payload = {};
      let result;
      const assignable = (benchId, d, r) =>
        d.status === "published" && d.bench === benchId && r.content.kind === "state" && r.content.scope === "whole";
      // Assignment that the owner delegated by letting the bench follow the document.
      const follow = (b, d) => {
        if (b.current === d.head) return;
        run("UPDATE benches SET current=?,version=version+1 WHERE id=?", d.head, b.id);
        record(actor, "bench.assign", b.id, { previous: b.current, revision: d.head, automatic: true }, at);
      };
      // Active runs continue on the new revision of their procedure. Each run stays
      // pinned to one revision: the old run is closed and names its successor.
      // Marks carry over only for steps that did not change at all.
      const carryRuns = (documentId, head, by, when) => {
        const steps = revision(head).content.steps ?? [];
        for (const old of all(
          "SELECT runs.id FROM runs JOIN revisions ON runs.revision=revisions.id WHERE revisions.document=? AND runs.status='active' AND runs.revision<>?",
          documentId,
          head,
        )) {
          const prior = execution(old.id);
          const before = new Map((revision(prior.revision).content.steps ?? []).map((s) => [s.id, JSON.stringify(s)]));
          const marks = {};
          const dropped = [];
          for (const s of steps) {
            const ids = [s.id, ...(s.actions ?? []).map((a) => a.id)].filter((x) => prior.marks[x]);
            if (before.get(s.id) === JSON.stringify(s)) for (const x of ids) marks[x] = true;
            else dropped.push(...ids);
          }
          const next = randomUUID();
          const status = steps.length && steps.every((s) => marks[s.id]) ? "completed" : "active";
          run(
            "INSERT INTO runs(id,revision,bench,baseline,marks,status) VALUES(?,?,?,?,?,?)",
            next,
            head,
            prior.bench,
            prior.baseline,
            JSON.stringify(marks),
            status,
          );
          if (prior.prepared.length) {
            const allowed = actionable(head,prior.baseline);
            const kept = prior.prepared.filter(k => allowed.has(k));
            run("UPDATE runs SET prepared=? WHERE id=?", JSON.stringify(kept), next);
            record(by,"run.preparation",next,{ dropped: prior.prepared.filter(k=>!allowed.has(k)) },when);
          }
          run("UPDATE runs SET status='superseded',next=?,version=version+1 WHERE id=?", next, prior.id);
          record(by, "run.supersede", prior.id, { next, revision: head }, when);
          record(by, "run.start", next, { ...execution(next), previous: prior.id, dropped }, when);
        }
      };
      if (type === "bench.create") {
        requireThat(!input.id && typeof input.name === "string" && input.name.trim(), "Name required");
        run("INSERT INTO benches(id,name,slug) VALUES(?,?,?)", id, input.name.trim(), shortName("benches", id, input.slug));
        result = bench(id);
      } else if (type === "bench.save") {
        const b = bench(id);
        check(b);
        const name = input.name === undefined ? b.name : input.name;
        requireThat(typeof name === "string" && name.trim(), "Name required");
        const follows = input.follows === undefined ? b.follows : input.follows;
        if (follows !== null) {
          const d = document(follows);
          requireThat(assignable(id, d, revision(d.head)), "Choose a published whole state of this bench");
        }
        run(
          "UPDATE benches SET name=?,slug=?,follows=?,version=version+1 WHERE id=?",
          name.trim(),
          shortName("benches", id, input.slug, b.slug),
          follows,
          id,
        );
        if (follows !== null && follows !== b.follows) follow(bench(id), document(follows));
        result = bench(id);
        payload = { name: result.name, slug: result.slug, follows: result.follows };
      } else if (type === "bench.assign") {
        const b = bench(id);
        check(b);
        const r = revision(input.revision);
        const d = document(r.document);
        requireThat(
          input.approved === true && input.confirmed === true,
          "Confirm physical wiring and approve replacement",
        );
        requireThat(assignable(id, d, r), "Choose a published whole state of this bench");
        run("UPDATE benches SET current=?,version=version+1 WHERE id=?", r.id, id);
        payload = { previous: b.current, revision: r.id };
        result = bench(id);
      } else if (type === "document.create" || type === "document.save") {
        const old = type === "document.save" ? document(id) : null;
        if (old) check(old);
        else requireThat(!input.id, "IDs are generated");
        const status = input.status ?? old?.status ?? "draft";
        const owner = input.bench === undefined ? (old?.bench ?? null) : input.bench;
        if (owner !== null) bench(owner);
        requireThat(
          !old ||
            owner === old.bench ||
            revision(old.head).content.kind === "procedure" ||
            (!old.bench && owner),
          "Copy to another physical bench instead",
        );
        requireThat(["draft", "published", "archived"].includes(status), "Invalid status");
        requireThat(!old || old.status === "draft" || status !== "draft", "Duplicate as draft instead");
        let expires =
          status === "draft" ? (input.expires === undefined ? (old?.expires ?? null) : input.expires) : null;
        requireThat(expires === null || Date.parse(expires) > Date.now(), "Invalid expiry");
        if (expires) expires = new Date(expires).toISOString();
        const slug = shortName("documents", id, input.slug, old?.slug);
        const head = input.content ? randomUUID() : old?.head;
        requireThat(head, "Missing content");
        if (old) {
          requireThat(
            (old.bench === owner && status === "published") ||
              !get("SELECT 1 FROM benches JOIN revisions ON current=revisions.id WHERE document=?", id),
            "Current state is protected",
            409,
          );
          run(
            "UPDATE documents SET head=?,bench=?,status=?,expires=?,slug=?,version=version+1 WHERE id=?",
            head,
            owner,
            status,
            expires,
            slug,
            id,
          );
        } else
          run(
            "INSERT INTO documents(id,head,bench,status,expires,slug) VALUES(?,?,?,?,?,?)",
            id,
            head,
            owner,
            status,
            expires,
            slug,
          );
        if (input.content) {
          checkContent(input.content);
          if (!old && input.source && owner !== document(revision(input.source).document).bench) {
            const clear = (link) => {
              delete link.placementConfirmed;
              if (link.evidence && link.evidence !== "planned") link.evidence = "unverified";
            };
            const reset = (device) => {
              clear(device);
              device.joints?.forEach(clear);
              device.cuts?.forEach(clear);
            };
            input.content.devices.forEach(reset);
            input.content.wires.forEach(clear);
            for (const step of input.content.steps) {
              step.layout?.added?.forEach(clear);
              step.layout?.wires?.forEach(clear);
              step.layout?.devices?.forEach(reset);
            }
            input.content.verification = { en: "Unverified", ru: "Не проверено" };
            checkContent(input.content);
          }
          if (old)
            requireThat(
              revision(old.head).content.kind === input.content.kind,
              "Create a separate document to change type",
            );
          if (input.sourceStep != null)
            requireThat(
              input.source && revision(input.source).content.steps.some((s) => s.id === input.sourceStep),
              "Unknown source step",
            );
          if (input.source) revision(input.source);
          run(
            "INSERT INTO revisions VALUES(?,?,?,?,?,?)",
            head,
            id,
            JSON.stringify(input.content),
            at,
            input.source ?? old?.head ?? null,
            input.sourceStep ?? null,
          );
          // Edits to prose preserve the original assembly roles. Revision.source
          // now points to the preceding edit, so keep the generation baseline too.
          let roles = assemblyMap && {...assemblyMap,baseline:input.source};
          if (!roles && old && old.bench===owner) {
            const previous=revision(old.head);
            const geometry=d=>JSON.stringify([d.devices,d.wires,d.steps.map(s=>s.layout)]);
            if (previous.assembly && geometry(previous.content)===geometry(input.content))
              roles=previous.assembly;
          }
          if (roles) run("INSERT INTO assembly_maps VALUES(?,?)",head,JSON.stringify(roles));
        }
        result = document(id);
        payload = result;
        if (input.content && old) carryRuns(id, result.head, actor, at);
        const follower = get("SELECT * FROM benches WHERE follows=?", id);
        if (follower && assignable(follower.id, result, revision(result.head))) follow(follower, result);
      } else if (type === "run.start") {
        const r = revision(input.revision);
        const owner = document(r.document);
        const b = input.bench ? bench(input.bench) : null;
        requireThat(
          !input.id &&
            r.content.kind === "procedure" &&
            r.content.steps.length &&
            owner.status !== "archived",
          "Choose a procedure with steps",
        );
        requireThat(!owner.bench || b?.id === owner.bench, "Wrong bench");
        const preview = input.preparation;
        if (preview) {
          requireThat(r.id === owner.head && preview.head === r.id && preview.bench === (b?.id ?? null)
            && preview.version === (b?.version ?? null) && preview.baseline === (b?.current ?? null),
            "Review changed preparation",412);
          const allowed = actionable(r.id,b?.current);
          requireThat(Array.isArray(preview.checked) && preview.checked.every(k=>allowed.has(k)),
            "Review changed equipment",412);
        }
        run(
          "INSERT INTO runs(id,revision,bench,baseline,marks,status) VALUES(?,?,?,?,?,?)",
          id,
          r.id,
          b?.id ?? null,
          b?.current ?? null,
          "{}",
          "active",
        );
        if (preview) run("UPDATE runs SET prepared=? WHERE id=?",JSON.stringify([...new Set(preview.checked)]),id);
        result = execution(id);
        payload = result;
      } else if (type === "run.preparation") {
        const current = execution(id);
        check(current);
        requireThat(current.status === "active","Inactive run",409);
        requireThat(typeof input.checked === "boolean" && actionable(current.revision,current.baseline).has(input.row),
          "Unknown equipment row");
        const keys = new Set(current.prepared);
        if (keys.has(input.row) === input.checked) {
          run("INSERT INTO receipts VALUES(?,?,?)",key,request,JSON.stringify(current));
          return current;
        }
        if (input.checked) keys.add(input.row);
        else keys.delete(input.row);
        run("UPDATE runs SET prepared=?,version=version+1 WHERE id=?",JSON.stringify([...keys]),id);
        result = execution(id);
        payload = {row:input.row,checked:input.checked};
      } else if (type === "run.mark") {
        const current = execution(id);
        check(current);
        requireThat(current.status !== "superseded", "Continued as run " + current.next, 409);
        const d = revision(current.revision).content;
        const restore = (x) => ({ ...x, completed: !!current.marks[x.id] });
        d.steps = d.steps.map((s) => ({ ...restore(s), actions: s.actions?.map(restore) }));
        const i = d.steps.findIndex((s) => s.id === input.step);
        const j = d.steps[i]?.actions?.findIndex((a) => a.id === input.action) ?? -1;
        requireThat(i >= 0 && (input.action == null || j >= 0), "Unknown step or action");
        requireThat(typeof input.completed === "boolean", "Boolean mark required");
        const next = applyProgress(
          d,
          { step: i + 1, action: j < 0 ? undefined : j + 1, completed: input.completed },
          actor,
        );
        const marks = Object.fromEntries(
          next.steps
            .flatMap((s) => [s, ...(s.actions ?? [])])
            .filter((x) => x.completed)
            .map((x) => [x.id, true]),
        );
        if (JSON.stringify(marks) === JSON.stringify(current.marks)) {
          run("INSERT INTO receipts VALUES(?,?,?)", key, request, JSON.stringify(current));
          return current;
        }
        const status = next.steps.every((s) => s.completed) ? "completed" : "active";
        run(
          "UPDATE runs SET version=version+1,marks=?,status=? WHERE id=?",
          JSON.stringify(marks),
          status,
          id,
        );
        result = execution(id);
        payload = {
          revision: current.revision,
          step: input.step,
          action: input.action ?? null,
          completed: input.completed,
          status,
        };
      } else if (type === "measurement.create") {
        const { source, ...data } = input;
        const r = revision(source?.revision);
        const runId = source.run ?? null;
        if (runId !== null) requireThat(execution(runId).revision === r.id, "Wrong run revision");
        const step =
          source.step == null ? undefined : r.content.steps.findIndex((s) => s.id === source.step) + 1;
        requireThat(!Object.hasOwn(data, "step") && !input.id, "Use source.step");
        const item = r.content.steps[step - 1];
        if (source.action != null)
          requireThat(
            item?.actions?.some((a) => a.id === source.action),
            "Unknown action",
          );
        try {
          checkMeasurement({ ...data, step }, r.content);
        } catch (e) {
          throw Object.assign(e, { status: 422 });
        }
        result = {
          ...input,
          id,
          createdAt: at,
          power: data.power ?? "unknown",
          origin: data.capture ? "capture" : data.series ? "instrument" : "manual",
          diagramTitle: r.content.title,
          wiring: wiringKey(r.content, item),
          ...(item && { step: { index: step, title: item.title } }),
        };
        run("INSERT INTO measurements VALUES(?,?,?,?)", id, r.id, runId, JSON.stringify(result));
        if (data.series) {
          const saved = run(
            "UPDATE series SET measurement=?,record=json_set(record,'$.savedAs',?) WHERE id=? AND revision=? AND measurement IS NULL",
            id,
            id,
            data.series.id,
            r.id,
          );
          requireThat(saved.changes === 1, "Series unavailable or already saved", 409);
        }
        payload = { revision: r.id, run: runId };
      } else requireThat(false, "Unknown command");
      record(actor, type, id, payload, at);
      run("INSERT INTO receipts VALUES(?,?,?)", key, request, JSON.stringify(result));
      return result;
    });
  }
  return {
    db,
    transaction,
    record,
    expire,
    command,
    document,
    revision,
    bench,
    execution,
    events,
    cursor,
    installation,
    link,
  };
}
