import { DatabaseSync } from "node:sqlite";
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { createHash } from "node:crypto";
import assert from "node:assert/strict";
import { reviewElectrical } from "../src/electrical.ts";
import { migrate, convert } from "./import.mjs";

// No live API access. All outputs must be new paths in a rehearsal directory.
const [, , source, output, name] = process.argv;
const path = join(output, "rehearsal.sqlite");
const report = migrate(source, path, name);
const repeated = migrate(source, join(output, "repeat.sqlite"), name);
assert.deepEqual(report, repeated);
writeFileSync(path + ".manifest.json", JSON.stringify(report, null, 2), { flag: "wx" });
const db = new DatabaseSync(path);
const copy = join(output, "restored.sqlite");
db.prepare("VACUUM INTO ?").run(copy);
const restored = new DatabaseSync(copy, { readOnly: true });
assert.equal(restored.prepare("PRAGMA integrity_check").get().integrity_check, "ok");
assert.deepEqual(restored.prepare("PRAGMA foreign_key_check").all(), []);
for (const table of [
  "installation",
  "benches",
  "documents",
  "revisions",
  "runs",
  "series",
  "frames",
  "measurements",
  "assets",
  "events",
]) {
  const sql = "SELECT * FROM " + table + " ORDER BY rowid";
  assert.deepEqual(restored.prepare(sql).all(), db.prepare(sql).all());
}
db.close();
const stats = { steps: 0, marks: 0, frames: 0, photos: 0 };
for (const [file, hash] of Object.entries(report.checksums)) {
  const bytes = readFileSync(join(source, file));
  assert.equal(createHash("sha256").update(bytes).digest("hex"), hash);
  if (/^((archive|previews)\/)?[\w-]+\.json$/.test(file)) {
    const preview = file.startsWith("previews/");
    const key = (preview ? "preview/" : "") + file.split("/").pop().slice(0, -5);
    const raw = JSON.parse(bytes);
    const original = preview ? raw.diagram : raw;
    const { content, marks } = convert(original, key);
    const rev = report.revisions[key + ":" + (preview ? raw.revision : hash)];
    const row = restored.prepare("SELECT content FROM revisions WHERE id=?").get(rev);
    assert.deepEqual(JSON.parse(row.content), content);
    const context = original.kind === "current-state" ? "physical" : "design";
    assert.deepEqual(reviewElectrical({...content, analysisContext:context}), reviewElectrical(original), file);
    stats.steps += content.steps.length;
    stats.marks += Object.keys(marks).length;
    if (Object.keys(marks).length) {
      assert.deepEqual(
        JSON.parse(restored.prepare("SELECT marks FROM runs WHERE revision=?").get(rev).marks),
        marks,
      );
    }
  }
  if (/^measurements\/[a-f0-9]+\.json$/.test(file)) {
    const { source: old, ...data } = JSON.parse(bytes);
    const row = restored.prepare("SELECT * FROM measurements WHERE id=?").get(data.id);
    const { source: current, ...actual } = JSON.parse(row.record);
    assert.deepEqual(actual, data);
    assert.equal(
      row.revision,
      report.revisions[(old.kind === "preview" ? "preview/" : "") + old.id + ":" + old.revision],
    );
    assert.equal(current.revision, row.revision);
  }
  if (file.endsWith(".jsonl") || file.startsWith("measurements/files/")) {
    const row = restored.prepare("SELECT bytes FROM assets WHERE path=?").get(file);
    assert.deepEqual(Buffer.from(row.bytes), bytes);
    if (file.endsWith(".jsonl")) {
      for (const line of bytes.toString().split("\n").filter(Boolean)) {
        JSON.parse(line);
        stats.frames++;
      }
    } else {
      assert.equal(file.split("/").pop().split(".")[0], hash);
      stats.photos++;
    }
  }
}
assert.equal(restored.prepare("SELECT count(*) n FROM frames").get().n, stats.frames);
restored.close();
console.log({ counts: report.counts, stats, unresolved: report.unresolved });
if (report.unresolved.length) process.exitCode = 2;
