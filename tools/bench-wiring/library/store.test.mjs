import test from "node:test";
import assert from "node:assert/strict";
import { library } from "./store.mjs";
import { createLibraryServer } from "./server.mjs";
import { empty, analyze } from "../src/model.ts";
import { randomUUID } from "node:crypto";
import { mkdtempSync, rmdirSync, unlinkSync, statSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { preparation } from "../src/preparation.ts";

const state = { ...empty("Test"), version: 2, kind: "state", scope: "whole" };
const { scope, ...layout } = state;
const procedure = {
  ...layout,
  kind: "procedure",
  steps: [{ id: "one", instruction: "a", title: "b", stop: "c", expected: "d", leads: [], power: "off" }],
};
test("Pinned bench and runs, conflict, isolation, replay and atomic failure", (t) => {
  const l = library(":memory:");
  t.after(() => l.db.close());
  const call = (type, data, version, key = randomUUID()) =>
    l.command(type, data, { key, actor: "person", version });
  const a = call("bench.create", { name: "a" }),
    b = call("bench.create", { name: "b" });
  const d = call("document.create", { bench: a.id, content: state });
  const assign = { id: a.id, revision: d.head, confirmed: true, approved: true };
  assert.throws(() => call("bench.assign", assign, 1), /published/);
  call("document.save", { id: d.id, status: "published" }, 1);
  call("bench.assign", assign, 1);
  assert.throws(() => call("bench.assign", { ...assign, id: b.id }, 1), /published/);
  assert.throws(() => call("bench.assign", assign, 1), /concurrent/);
  call("document.save", { id: d.id, content: { ...state, title: "v2" } }, 2);
  assert.equal(l.bench(a.id).current, d.head);
  assert.throws(() => call("document.save", { id: d.id, status: "archived" }, 3), /protected/);
  const before = l.cursor();
  assert.throws(() => call("document.create", { content: procedure, bench: "no" }));
  assert.equal(l.cursor(), before);
  const p = call("document.create", { content: procedure });
  const runs = [a, b].map((x) => call("run.start", { revision: p.head, bench: x.id }));
  const mark = { id: runs[0].id, step: "one", completed: true };
  const done = call("run.mark", mark, 1, "once");
  assert.equal(done.status, "completed");
  assert.deepEqual(call("run.mark", mark, 1, "once"), done);
  assert.equal(l.execution(runs[1].id).status, "active");
  assert.equal(l.events(before, runs[0].id).items.length, 2);
  assert.throws(
    () => call("measurement.create", { source: { run: done.id, revision: d.head }, note: "test" }),
    /Wrong run/,
  );
  assert.equal(
    call("measurement.create", { source: { run: done.id, revision: p.head, step: "one" }, note: "test" }).step
      .index,
    1,
  );
});
test("Preparation migrates old runs with no checks and preserves existing marks", t => {
  const folder = mkdtempSync(join(tmpdir(), "bw-prep-"));
  const file = join(folder, "old.sqlite");
  let lib = library(file);
  t.after(() => {
    lib.db.close();
    t.diagnostic("Removed disposable library of " + statSync(file).size + " bytes");
    unlinkSync(file);
    rmdirSync(folder);
  });
  const call = (type, input, version) =>
    lib.command(type, input, {actor:"person", key:randomUUID(), version});
  const doc = call("document.create", {content:procedure});
  const first = call("run.start", {revision:doc.head});
  const done = call("run.mark", {id:first.id, step:"one", completed:true}, first.version);
  lib.db.exec("ALTER TABLE runs DROP COLUMN prepared");
  lib.db.close();
  lib = library(file);
  assert.deepEqual(lib.execution(first.id), done);
});

test("Preparation validates preview atomically and carries unchanged rows only", t=>{
  const lib=library(":memory:");
  t.after(()=>lib.db.close());
  const call=(type,data,version,key=randomUUID())=>lib.command(type,data,{actor:"person",key,version});
  const b=call("bench.create",{name:"First"});
  const current={...state,devices:[{type:"esp",id:"u",x:0,y:0}]};
  const source=call("document.create",{bench:b.id,status:"published",content:current});
  const active=call("bench.assign",{id:b.id,confirmed:true,approved:true,revision:source.head},1);
  const content={...procedure,devices:[{type:"resistor",id:"r",ohms:1000,x:0,y:0}]};
  const d=call("document.create",{content});
  const row=preparation(content,current)[0].key;
  const preview={head:d.head,bench:b.id,baseline:source.head,version:active.version,checked:[row]};
  const input={revision:d.head,bench:b.id,preparation:preview};
  assert.throws(()=>call("run.start",{...input,preparation:{...preview,version:1}}),{status:412});
  assert.equal(lib.db.prepare("SELECT count(*) n FROM runs").get().n,0);
  const first=call("run.start",input,undefined,"retry");
  assert.deepEqual(call("run.start",input,undefined,"retry"),first);
  const second=call("run.start",{revision:d.head,bench:b.id});
  assert.deepEqual(second.prepared,[]);
  const change={id:second.id,row,checked:true};
  assert.throws(()=>call("run.preparation",{...change,row:"invalid"},1),{status:422});
  assert.deepEqual(call("run.preparation",change,1).marks,{});
  assert.throws(()=>call("run.mark",{id:second.id,step:"one",completed:true},1),{status:412});
  const next=call("document.save",{id:d.id,content:{...content,title:"Renamed"}},1);
  const successor=lib.execution(lib.execution(first.id).next);
  assert.deepEqual(successor.prepared,[row]);
  assert.throws(()=>call("run.preparation",{...change,id:first.id},2),{status:409});
  call("document.save",{id:d.id,content:{...content,devices:[{...content.devices[0],ohms:330}]}},next.version);
  assert.deepEqual(lib.execution(lib.execution(successor.id).next).prepared,[]);
  assert.deepEqual(lib.bench(b.id),active);
  const fresh=call("document.create",{bench:b.id,status:"published",content:state});
  call("bench.assign",{id:b.id,confirmed:true,approved:true,revision:fresh.head},active.version);
  assert.throws(()=>call("run.start",input),{status:412});
  assert.equal(lib.execution(first.id).baseline,source.head);
  const draft=lib.command("document.create",{bench:b.id,content,source:source.head,expires:"2099-01-01"},
    {key:randomUUID(),actor:"person",assemblyMap:{removed:["r"]}});
  assert.deepEqual(lib.revision(draft.head).assembly.removed,["r"]);
  lib.expire("2100-01-01");
  assert.equal(lib.db.prepare("SELECT count(*) n FROM assembly_maps").get().n,0);
});

test("HTTP guards and conditional writes", async (t) => {
  const l = library(":memory:");
  const s = createLibraryServer(l);
  await new Promise((resolve) => s.listen(0, "127.0.0.1", resolve));
  t.after(() => {
    s.close();
    l.db.close();
  });
  const url = "http://127.0.0.1:" + s.address().port + "/api/";
  const request = {
    method: "POST",
    headers: { "Content-Type": "application/json", "Idempotency-Key": "k" },
    body: JSON.stringify({ name: "test" }),
  };
  assert.equal(
    (
      await fetch(url + "benches", {
        ...request,
        headers: { ...request.headers, Origin: "https://example.org" },
      })
    ).status,
    403,
  );
  const b = await (await fetch(url + "benches", request)).json();
  assert.equal((await fetch(url + "benches/" + b.id + "/current")).headers.get("etag"), '"1"');
  assert.equal((await (await fetch(url + "events?after=0")).json()).items[0].entity, b.id);
});
test("Only disposable unreferenced drafts expire", (t) => {
  const l = library(":memory:");
  t.after(() => l.db.close());
  const call = (op, data) => l.command(op, data, { key: randomUUID(), actor: "person" });
  const create = () =>
    call("document.create", { content: procedure, expires: new Date(Date.now() + 60000).toISOString() });
  const drop = create(),
    keep = create(),
    source = create();
  call("document.create", { content: procedure, source: source.head });
  call("run.start", { revision: keep.head });
  l.expire(new Date(Date.now() + 120000).toISOString());
  assert.throws(() => l.document(drop.id), /Unknown/);
  assert.equal(l.document(keep.id).expires, null);
  assert.equal(l.document(source.id).expires, null);
  assert.deepEqual(l.db.prepare("PRAGMA foreign_key_check").all(), []);
});

test("Physical continuity, cross-bench copying and restoring an older assignment", (t) => {
  const lib = library(":memory:");
  t.after(() => lib.db.close());
  const call = (op, input, version) =>
    lib.command(op, input, { actor: "person", key: randomUUID(), version });
  const a = call("bench.create", { name: "A" });
  const b = call("bench.create", { name: "B" });
  const drawing = {
    ...state,
    devices: [{ id: "board", type: "bb830", x: 0, y: 0 }],
    wires: [{
      id: "w", from: "board:a1", to: "board:a2", color: "#cc0000",
      kind: "circuit", evidence: "planned", placementConfirmed: true
    }],
  };
  const joined = (diagram, analysisContext) => {
    const { net } = analyze({ ...diagram, analysisContext });
    return net("board:a1") === net("board:a2");
  };
  const create = (content) => call("document.create", { bench: a.id, content, status: "published" });
  const assign = (revision, version) => call("bench.assign", {
    id: a.id, revision, approved: true, confirmed: true
  }, version);
  assert.throws(() => create({ ...drawing, version: 1 }));
  assert.throws(() => assign(create({ ...drawing, scope: "partial" }).head, 1));
  const d = create(drawing);
  assign(d.head, 1);
  const recorded = lib.revision(lib.bench(a.id).current).content;
  assert.ok(joined(recorded, "design"));
  assert.ok(!joined(recorded, "physical"));
  drawing.wires[0].evidence = "verified";
  const updated = call("document.save", { id: d.id, content: drawing }, 1);
  assert.equal(lib.bench(a.id).current, d.head);
  assign(updated.head, 2);
  assert.ok(joined(lib.revision(updated.head).content, "physical"));
  const duplicate = call("document.create", { bench: b.id, source: updated.head, content: drawing });
  const copied = lib.revision(duplicate.head).content;
  assert.ok(!joined(copied, "physical"));
  assert.equal(copied.wires[0].placementConfirmed, undefined);
  assert.equal(drawing.wires[0].placementConfirmed, true);
  assign(d.head, 3);
  assert.equal(lib.events(0, a.id).items.at(-1).payload.previous, updated.head);
  assert.equal(lib.bench(b.id).current, null);
});
test("Short names lead to the recorded state and to documents", async (t) => {
  const l = library(":memory:");
  const s = createLibraryServer(l);
  await new Promise((resolve) => s.listen(0, "127.0.0.1", resolve));
  t.after(() => {
    s.close();
    l.db.close();
  });
  const call = (type, data, version) => l.command(type, data, { key: randomUUID(), actor: "agent", version });
  const a = call("bench.create", { name: "A", slug: "3k5v" });
  assert.throws(() => call("bench.create", { name: "B", slug: "3k5v" }), /in use/);
  assert.throws(() => call("bench.create", { name: "B", slug: "api" }), /Invalid/);
  assert.throws(() => call("bench.create", { name: "B", slug: "Bad name" }), /Invalid/);
  const b = call("bench.create", { name: "B" });
  assert.equal(call("bench.save", { id: b.id, slug: "other" }, 1).slug, "other");
  assert.throws(() => call("bench.save", { id: b.id, slug: "x" }, 1), /concurrent/);
  const d = call("document.create", { bench: a.id, content: state, status: "published", slug: "now" });
  const p = call("document.create", { content: procedure, slug: "m11" });
  assert.equal(call("document.save", { id: p.id, status: "published" }, 1).slug, "m11");
  const go = async (path) => {
    const r = await fetch("http://127.0.0.1:" + s.address().port + path, { redirect: "manual" });
    return r.status === 302 ? r.headers.get("location") : r.status;
  };
  assert.equal(await go("/3k5v"), 404);
  call("bench.assign", { id: a.id, revision: d.head, confirmed: true, approved: true }, 1);
  assert.equal(await go("/3k5v"), "/revisions/" + d.head);
  assert.equal(await go("/3k5v/now"), "/documents/" + d.id);
  assert.equal(await go("/3k5v/m11"), "/documents/" + p.id);
  assert.equal(await go("/other/m11"), "/documents/" + p.id);
  assert.equal(await go("/other/now"), 404);
  assert.equal(await go("/missing"), 404);
  assert.equal(call("document.save", { id: p.id, slug: null }, 2).slug, null);
  assert.equal(await go("/3k5v/m11"), 404);
});
test("A bench that follows its state document takes each published revision", (t) => {
  const l = library(":memory:");
  t.after(() => l.db.close());
  const call = (type, data, version, actor = "agent") =>
    l.command(type, data, { key: randomUUID(), actor, version });
  const a = call("bench.create", { name: "a" }),
    b = call("bench.create", { name: "b" });
  const d = call("document.create", { bench: a.id, content: state });
  assert.throws(() => call("bench.save", { id: a.id, follows: d.id }, 1), /published/);
  call("document.save", { id: d.id, status: "published" }, 1);
  const other = call("document.create", { bench: b.id, content: state, status: "published" });
  assert.throws(() => call("bench.save", { id: a.id, follows: other.id }, 1), /published/);
  const p = call("document.create", { bench: a.id, content: procedure, status: "published" });
  assert.throws(() => call("bench.save", { id: a.id, follows: p.id }, 1), /published/);
  call("bench.save", { id: a.id, follows: d.id }, 1);
  assert.deepEqual([l.bench(a.id).follows, l.bench(a.id).current], [d.id, l.document(d.id).head]);
  const saved = call("document.save", { id: d.id, content: { ...state, title: "v2" } }, 2, "person");
  assert.equal(l.bench(a.id).current, saved.head);
  const log = l.events(0, a.id).items.filter((e) => e.type === "bench.assign");
  assert.deepEqual(
    log.map((e) => [e.actor, e.payload.revision, e.payload.automatic]),
    [
      ["agent", l.revision(saved.head).source, true],
      ["person", saved.head, true],
    ],
  );
  call("document.save", { id: p.id, content: { ...procedure, title: "p2" } }, 1);
  assert.equal(l.bench(a.id).current, saved.head);
  const version = l.bench(a.id).version;
  call("bench.save", { id: a.id, follows: null }, version);
  call("document.save", { id: d.id, content: { ...state, title: "v3" } }, 3);
  assert.equal(l.bench(a.id).current, saved.head);
});
test("An active run continues on each saved revision with marks of unchanged steps", (t) => {
  const l = library(":memory:");
  t.after(() => l.db.close());
  const call = (type, data, version, actor = "agent") =>
    l.command(type, data, { key: randomUUID(), actor, version });
  const step = (id, title, actions = []) => ({ ...procedure.steps[0], id, title, actions });
  const act = (id, title) => ({ id, title, instruction: "i", expected: "e", leads: [] });
  const content = {
    ...procedure,
    steps: [step("one", "One", [act("a1", "A1"), act("a2", "A2")]), step("two", "Two"), step("three", "Three")],
  };
  const d = call("document.create", { content, status: "published" });
  const first = call("run.start", { revision: d.head });
  const done = call("run.start", { revision: d.head });
  let r = call("run.mark", { id: first.id, step: "one", action: "a1", completed: true }, 1, "person");
  r = call("run.mark", { id: first.id, step: "two", completed: true }, r.version, "person");
  r = call("run.mark", { id: first.id, step: "three", completed: true }, r.version, "person");
  let f = done.version;
  for (const s of ["one", "two", "three"]) f = call("run.mark", { id: done.id, step: s, completed: true }, f, "person").version;
  assert.equal(l.execution(done.id).status, "completed");
  const changed = { ...content, steps: [content.steps[0], { ...content.steps[1], title: "Two, revised" }, content.steps[2]] };
  const saved = call("document.save", { id: d.id, content: changed }, 1);
  const old = l.execution(first.id);
  assert.deepEqual([old.status, old.revision], ["superseded", d.head]);
  const next = l.execution(old.next);
  assert.deepEqual([next.revision, next.baseline, next.status], [saved.head, old.baseline, "active"]);
  assert.deepEqual(next.marks, { a1: true, three: true });
  assert.equal(l.execution(done.id).status, "completed");
  const log = l.events(0, old.next).items;
  assert.deepEqual([log[0].type, log[0].payload.previous, log[0].payload.dropped], ["run.start", first.id, ["two"]]);
  assert.throws(() => call("run.mark", { id: first.id, step: "two", completed: true }, old.version, "person"), /Continued/);
  call("run.mark", { id: next.id, step: "two", completed: true }, next.version, "person");
  call("document.save", { id: d.id, content: { ...changed, title: "Renamed" } }, 2);
  const third = l.execution(l.execution(next.id).next);
  assert.deepEqual(third.marks, { a1: true, two: true, three: true });
});
