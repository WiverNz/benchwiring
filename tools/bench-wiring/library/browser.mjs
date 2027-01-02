import { chromium } from "playwright";
import { library } from "./store.mjs";
import { createLibraryServer } from "./server.mjs";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { empty } from "../src/model.ts";
const lib = library(":memory:");
const server = createLibraryServer(lib);
const browser = await chromium.launch();
try {
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const origin = "http://127.0.0.1:" + server.address().port;
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  const errors = [];
  page.on("pageerror", (e) => errors.push(String(e)));
  page.setDefaultTimeout(4500);
  const call = (type, data, version) => lib.command(type, data, { key: randomUUID(), actor: "person", version });
  const b = call("bench.create", { name: "EIC" });
  for (let i = 0; i < 120; i++)
    call("document.create", {
      bench: b.id,
      status: "published",
      content: { ...empty("Layout " + i), version: 2, kind: "state", scope: "whole" },
    });
  await page.goto(origin);
  const picker = page.locator("dialog.documents");
  await picker.locator("input").fill("Layout 117");
  await picker.getByText("Layout 117").click();
  await page.locator("header .diagrams").filter({ hasText: "Layout 117" }).waitFor();
  await page.keyboard.press("Control+k");
  await picker.locator(':scope > .line > select[aria-label="Bench"]').selectOption(b.id);
  await picker.getByRole("button", { name: "state", exact: true }).first().click();
  await page.locator("header .dirty").waitFor();
  await page.locator("header .primary").last().click();
  await page.waitForFunction(() => !document.querySelector("header .dirty"));
  assert.equal(lib.db.prepare("SELECT count(*) n FROM documents WHERE status='draft'").get().n, 1);
  const board = call("document.create",{bench:b.id,status:"published",content:{
    ...empty("Recorded"),version:2,kind:"state",scope:"whole",devices:[{type:"esp",id:"cpu",x:0,y:0}]}});
  call("bench.assign",{id:b.id,revision:board.head,confirmed:true,approved:true},b.version);
  const proc=call("document.create",{bench:b.id,content:{...empty("Equipment"),version:2,kind:"procedure",
    devices:[{type:"resistor",id:"r",ohms:10000,x:0,y:0}],
    steps:[{id:"s",title:"Test",instruction:"Check",stop:"Stop",expected:"Ready",power:"off",leads:[],
      actions:[{id:"inspect",instruction:"Inspect",targets:["r"]}]}]}});
  await page.goto(origin);
  await picker.locator("input").fill("Equipment");
  await picker.locator(".prepButton").click();
  const panel=page.locator("dialog.prep");
  await panel.getByRole("checkbox").check();
  assert.equal(lib.db.prepare("SELECT count(*) n FROM runs").get().n,0);
  await panel.getByText("New run").click();
  await page.waitForURL("**/runs/*");
  await page.locator("header .prepButton").click();
  assert.ok(await panel.getByRole("checkbox").isChecked({timeout:4000}));
  const id=page.url().split("/").pop();
  assert.equal(lib.execution(id).revision,proc.head);
  await panel.getByRole("checkbox").focus();
  await Promise.all([page.waitForResponse(r=>r.url().endsWith("/preparation")),page.keyboard.press("Space")]);
  assert.deepEqual(lib.execution(id).prepared,[]);
  assert.deepEqual(lib.execution(id).marks,{});
  await page.setViewportSize({width:375,height:720});
  assert.ok(await panel.evaluate(el=>el.scrollWidth<=el.clientWidth));
  const response=await fetch(origin+"/api/runs/"+id+"/preparation");
  assert.equal((await response.json()).rows[0].need,1);
  await panel.getByText("Current step").click();
  await panel.locator("summary").click();
  await panel.locator("details button").first().click();
  await page.setViewportSize({width:1280,height:720});
  for (const [lang,label] of [["ru","Подготовка"],["de","Vorbereitung"],["es","Preparación"],["en","Preparation"]]) {
    await page.locator("header .lang").selectOption(lang);
    await page.locator("header .prepButton").click();
    await panel.getByText(label,{exact:true}).waitFor();
    await panel.getByRole("checkbox").waitFor();
    await panel.locator(".prepBar").nth(1).locator("button").last().click();
    await panel.locator("summary").waitFor();
    await page.keyboard.press("ArrowRight");
    await page.keyboard.press("Escape");
  }
  assert.deepEqual(lib.execution(id).marks,{});
  const before=lib.execution(id);
  const updated=call("document.save",{id:proc.id,content:{...lib.revision(proc.head).content,title:"New title"}},proc.version);
  const successor=lib.execution(id).next;
  await page.waitForURL("**/runs/"+successor);
  await page.locator("header .diagrams").filter({hasText:"New title"}).waitFor();
  assert.equal(lib.execution(successor).revision,updated.head);
  const blank=call("document.create",{bench:b.id,status:"published",content:{
    ...empty("Empty"),version:2,kind:"state",scope:"whole"}});
  call("bench.assign",{id:b.id,revision:blank.head,confirmed:true,approved:true},lib.bench(b.id).version);
  await page.locator("header .prepButton").click();
  await panel.getByText("Compare latest").click();
  await panel.getByText(/Empty drawing/).waitFor();
  await panel.getByText("Run baseline").click();
  await panel.getByRole("checkbox").waitFor();
  assert.equal(lib.execution(successor).baseline,before.baseline);
  await page.keyboard.press("Escape");
  const other=call("bench.create",{name:"Other"});
  call("document.create",{content:{...lib.revision(proc.head).content,title:"Portable"}});
  await page.goto(origin);
  await picker.locator("input").fill("Portable");
  const benches=picker.locator(".line select").first();
  await benches.selectOption(b.id);
  await benches.selectOption(other.id);
  await picker.locator(".prepButton").click();
  await panel.getByText(/No bench record/).waitFor();
  await panel.getByText("New run").click();
  await page.waitForURL("**/runs/*");
  const unchecked=lib.execution(page.url().split("/").pop());
  assert.equal(unchecked.bench,other.id);
  assert.deepEqual(unchecked.prepared,[]);
  assert.deepEqual(errors, []);
  console.log("Library search, selection, keyboard and draft save passed");
} finally {
  await browser.close();
  server.close();
  lib.db.close();
}
