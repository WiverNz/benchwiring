import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { chromium } from "playwright";

export async function reviewInBrowser(diagram, {
  url = "http://localhost:8765/",
  prepare,
  inspect,
} = {}) {
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage({
      viewport: { width: 1600, height: 1000 },
      serviceWorkers: "block",
    });
    const errors = [];
    page.on("pageerror", (error) => errors.push(error.message));
    await prepare?.(page);
    async function load(json) {
      await page.goto(url);
      await page.locator("header input[type=file]").waitFor({state:"attached"});
      if(await page.locator("dialog.documents[open]").count()) await page.keyboard.press("Escape");
      await page.locator("header input[type=file]").setInputFiles({
        name: "draft.json",
        mimeType: "application/json",
        buffer: Buffer.from(json),
      });
      await page.waitForSelector("header .dirty");
      await page.locator(".zoom").getByRole("button", { name: "Fit to view", exact: true }).click();
      await page.evaluate(async () => {
        await document.fonts.ready;
        await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
      });
    }
    async function download(format) {
      await page.getByRole("button", { name: "Export", exact: true }).click();
      const [file] = await Promise.all([
        page.waitForEvent("download"),
        page.getByRole("button", { name: format, exact: true }).click(),
      ]);
      await page.locator(".exportDialog").waitFor({ state: "detached" });
      return readFileSync(await file.path());
    }
    async function exported() {
      const out = await download("JSON");
      assert.deepEqual(JSON.parse(out), diagram, "Export differs from the submitted diagram");
      return out;
    }
    await load(JSON.stringify(diagram));
    const result = await inspect?.(page, download, exported);
    const json = await exported();
    page.once("dialog", (dialog) => dialog.accept());
    await load(json);
    await exported();
    assert.deepEqual(errors, []);
    return result;
  } finally {
    await browser.close();
  }
}
