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
  const call = (type, data) => lib.command(type, data, { key: randomUUID(), actor: "person" });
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
  await picker.locator("select").selectOption(b.id);
  await picker.getByRole("button", { name: "state", exact: true }).first().click();
  await page.locator("header .dirty").waitFor();
  await page.locator("header .primary").last().click();
  await page.waitForFunction(() => !document.querySelector("header .dirty"));
  assert.equal(lib.db.prepare("SELECT count(*) n FROM documents WHERE status='draft'").get().n, 1);
  assert.deepEqual(errors, []);
  console.log("Library search, selection, keyboard and draft save passed");
} finally {
  await browser.close();
  server.close();
  lib.db.close();
}
