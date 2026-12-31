// Offline importer. Only read an isolated snapshot, never a live store.
import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { createHash } from "node:crypto";
import assert from "node:assert/strict";
import { library } from "../library/store.mjs";
import { checked as checkContent } from "../schema.mjs";
import { analyze } from "../src/model.ts";
import { wiringKey } from "../src/measurements.ts";

const digest = (value) => createHash("sha256").update(value).digest("hex");
const id = (...keys) => digest(JSON.stringify(keys)).slice(0, 32);
export function convert(input, key) {
  const { createdAt, updatedAt, derivedFrom, ...content } = structuredClone(input);
  assert.equal(content.version, 1);
  const physical = content.kind === "current-state";
  content.version = 2;
  content.kind = physical || !content.steps.length ? "state" : "procedure";
  if (content.kind === "state") content.scope = physical ? "whole" : "partial";
  const evidence = (link) => {
    link.evidence ??= physical ? "unverified" : "planned";
  };
  function device(x) {
    if (x.mount) evidence(x);
    x.joints?.forEach(evidence);
    x.cuts?.forEach(evidence);
  }
  content.devices.forEach(device);
  content.wires.forEach(evidence);
  const marks = {};
  for (const [i, s] of content.steps.entries()) {
    s.layout?.added?.forEach(evidence);
    for (const [j, item] of [s, ...(s.actions ?? [])].entries()) {
      item.id = id(key, i, j);
      if (item.completed) marks[item.id] = true;
      delete item.completed;
    }
  }
  checkContent(content);
  for (let i = -1; i < content.steps.length; i++) {
    function compare(d) {
      const step = d.steps[i];
      const { net, pins, warnings } = analyze(d, step);
      return [wiringKey(d, step), [...pins.keys()].map((k) => [k, net(k)]), warnings];
    }
    assert.deepEqual(
      compare(content),
      compare(input),
      key + " layout or electrical change at step " + (i + 1),
    );
  }
  return { content, marks };
}

export function migrate(root, target, benchName) {
  assert(benchName?.trim(), "Specify a physical bench name");
  const files = readdirSync(root, { recursive: true, withFileTypes: true });
  assert(!files.some((f) => f.isSymbolicLink()), "Refusing linked inputs");
  const entries = new Map();
  for (const f of files.filter((f) => f.isFile())) {
    const path = join(f.parentPath, f.name);
    const name = path.slice(join(root, ".").length + 1).replaceAll("\\", "/");
    entries.set(name, readFileSync(path));
  }
  const parse = (file) => JSON.parse(entries.get(file).toString("utf8"));
  const bench = id("bench", benchName);
  const report = {
    bench,
    documents: {},
    revisions: {},
    runs: {},
    checksums: {},
    unresolved: [],
    retained: [],
    counts: {},
  };
  const names = [...entries.keys()].sort();
  const records = names.filter((n) => /^measurements\/[a-f0-9]+\.json$/.test(n)).map(parse);
  const series = names.filter((n) => /^measurements\/series\/[a-f0-9]+\.json$/.test(n)).map(parse);
  const sources = [...records, ...series].map((x) => x.source).filter(Boolean);
  const live = "current-bench-state.json";
  assert(entries.has(live), "Missing recorded bench in snapshot");
  writeFileSync(target, "", { flag: "wx" });
  const lib = library(target);
  const db = lib.db;
  const insert = (sql, ...args) => db.prepare(sql).run(...args);
  try {
    lib.transaction(() => {
      insert("INSERT INTO benches(id,name) VALUES(?,?)", bench, benchName);
      function add(key, raw, hash, status, expires = null, head = true) {
        const { content, marks } = convert(raw, key);
        const doc = id("document", key);
        const rev = id("revision", key, hash);
        if (!Object.hasOwn(report.documents, key)) {
          insert(
            "INSERT INTO documents(id,bench,status,head,expires) VALUES(?,?,?,?,?)",
            doc,
            key === "current-bench-state" ? bench : null,
            status,
            rev,
            expires,
          );
          Object.defineProperty(report.documents, key, { value: doc, enumerable: true });
        } else if (head) throw Error("Duplicate source " + key);
        if (!report.revisions[key + ":" + hash]) {
          insert(
            "INSERT INTO revisions VALUES(?,?,?,?,NULL,NULL)",
            rev,
            doc,
            JSON.stringify(content),
            raw.updatedAt ?? raw.createdAt ?? "unknown",
          );
          report.revisions[key + ":" + hash] = rev;
        }
        if (head && Object.keys(marks).length) {
          const run = id("run", key, hash);
          insert(
            "INSERT INTO runs(id,revision,marks,status) VALUES(?,?,?,?)",
            run,
            rev,
            JSON.stringify(marks),
            raw.steps.every((s) => s.completed) ? "completed" : "active",
          );
          report.runs[key] = run;
        }
        return rev;
      }
      for (const name of names) {
        const bytes = entries.get(name);
        const hash = (report.checksums[name] = digest(bytes));
        if (/^(archive\/)?[\w-]+\.json$/.test(name)) {
          const rev = add(
            name.split("/").pop().slice(0, -5),
            parse(name),
            hash,
            name.includes("/") ? "archived" : "published",
          );
          if (name === live) insert("UPDATE benches SET current=? WHERE id=?", rev, bench);
        } else if (/^previews\/[a-f0-9]+\.json$/.test(name)) {
          const p = parse(name);
          add(
            "preview/" + p.id,
            p.diagram,
            p.revision,
            "draft",
            new Date(p.created + 168 * 3600000).toISOString(),
          );
        } else if (/^measurements\/(files\/|series\/.*\.jsonl$)/.test(name)) {
          insert("INSERT INTO assets VALUES(?,?)", name, bytes);
        } else if (!/^measurements\/(series\/)?[a-f0-9]+\.json$/.test(name)) {
          report.retained.push(name);
          insert("INSERT INTO assets VALUES(?,?)", name, bytes);
        }
      }
      // Restore exact historical content without advancing heads or creating
      // executions from snapshots. Preserve the original bytes with their marks.
      for (const name of report.retained) {
        const match = name.match(/^history\/([\w-]+)\/([a-f0-9]{64})\.json$/);
        const backup = name.startsWith("backups/") || name === ".current-bench-state.previous.json";
        if (!match && !(backup && name.endsWith(".json"))) continue;
        const raw = parse(name);
        const hash = report.checksums[name];
        if (match) assert.equal(match[2], hash, "Wrong historical revision " + name);
        const key =
          match?.[1] ??
          (raw.kind === "current-state" ? "current-bench-state" : name.split("/").pop().slice(0, -5));
        if (!Object.hasOwn(report.documents, key) && !match) continue;
        add(key, raw, hash, "archived", null, false);
      }
      const sourceKey = (s) => (s.kind === "preview" ? "preview/" : "") + s.id;
      const reference = (s) => report.revisions[sourceKey(s) + ":" + s.revision];
      for (const s of sources) {
        if (reference(s)) continue;
        const path = "measurements/snapshots/" + s.revision + ".json";
        assert.equal(report.checksums[path], s.revision, "Missing or damaged snapshot " + path);
        add(sourceKey(s), parse(path), s.revision, "archived", null, false);
      }
      for (const m of records) {
        const revision = reference(m.source);
        const step = m.step && lib.revision(revision).content.steps[m.step.index - 1];
        assert(!m.step || step, "Missing measurement step");
        const record = { ...m, source: { revision, step: step?.id } };
        insert("INSERT INTO measurements VALUES(?,?,NULL,?)", m.id, revision, JSON.stringify(record));
      }
      for (const s of series) {
        const measurement = records.find((m) => m.id === s.savedAs);
        if (s.savedAs && !measurement) report.unresolved.push({ series: s.id, savedAs: s.savedAs });
        if (measurement) assert.equal(measurement.series.id, s.id);
        const revision = s.source ? reference(s.source) : null;
        const step = s.step && revision ? lib.revision(revision).content.steps[s.step - 1] : undefined;
        assert(!s.step || !revision || step, "Missing instrument step");
        const source = revision ? { revision, step: step?.id } : null;
        insert(
          "INSERT INTO series VALUES(?,?,?,?)",
          s.id,
          revision,
          measurement?.id ?? null,
          JSON.stringify({ ...s, source }),
        );
        const raw = entries.get("measurements/series/" + s.id + ".frames.jsonl");
        for (const line of raw?.toString("utf8").split("\n").filter(Boolean) ?? []) {
          JSON.parse(line);
          insert("INSERT INTO frames VALUES (?,?)", s.id, line);
        }
      }
      assert.deepEqual(db.prepare("PRAGMA foreign_key_check").all(), []);
      for (const table of ["documents", "revisions", "runs", "measurements", "series", "assets"]) {
        report.counts[table] = db.prepare("SELECT count(*) AS n FROM " + table).get().n;
      }
    });
    assert.equal(db.prepare("PRAGMA integrity_check").get().integrity_check, "ok");
    return report;
  } finally {
    db.close();
  }
}

if (import.meta.main) {
  const [, , root, target, name] = process.argv;
  const report = migrate(root, target, name);
  writeFileSync(target + ".manifest.json", JSON.stringify(report, null, 2), { flag: "wx" });
  console.log(report.counts, report.unresolved);
  if (report.unresolved.length) process.exitCode = 2;
}
