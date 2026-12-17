import { readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import assert from "node:assert/strict";
import { checked } from "./schema.mjs";
import { reviewLayout } from "./src/photo.ts";

const [file, png] = process.argv.slice(2);
if (!file || (png && !png.endsWith(".png")))
  throw Error("Usage: node review-photo.mjs diagram.json [review.png]");
const source = readFileSync(file, "utf8");
const diagram = checked(JSON.parse(source));
console.log(JSON.stringify(reviewLayout(diagram), null, 2));
if (png) {
  const { chromium } = createRequire(import.meta.url)("playwright");
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage({
      viewport: { width: 1600, height: 1000 },
    });
    const errors = [];
    page.on("pageerror", (error) => errors.push(error.message));
    async function load(json) {
      await page.goto("http://localhost:8765/");
      await page.waitForSelector(".steps,aside .scopeEdit");
      await page.locator("input[type=file]").setInputFiles({
        name: "photo.json",
        mimeType: "application/json",
        buffer: Buffer.from(json),
      });
      await page.waitForSelector("header .dirty");
      await page
        .locator(".zoom")
        .getByTitle("Fit to view", { exact: true })
        .click();
      await page.evaluate(() =>
        document.fonts.ready.then(
          () =>
            new Promise((resolve) =>
              requestAnimationFrame(() =>
                requestAnimationFrame(() => resolve(true)),
              ),
            ),
        ),
      );
    }
    async function exported() {
      await page.getByRole("button", { name: "Export", exact: true }).click();
      const [download] = await Promise.all([
        page.waitForEvent("download"),
        page.getByRole("button", { name: "JSON", exact: true }).click(),
      ]);
      const out = readFileSync(await download.path(), "utf8");
      assert.deepEqual(
        JSON.parse(out),
        diagram,
        "Export differs from the submitted diagram",
      );
      return out;
    }
    await load(source);
    const shot = await page.screenshot();
    const json = await exported();
    page.once("dialog", (dialog) => dialog.accept());
    await load(json);
    await exported();
    assert.deepEqual(errors, []);
    writeFileSync(png, shot, { flag: "wx" });
    console.log(
      "Export and reimport match. Inspect " +
        png +
        " against each photo before publishing.",
    );
  } finally {
    await browser.close();
  }
}
