import assert from "node:assert/strict";
import { fileURLToPath } from "node:url";
import { reviewInBrowser } from "./browser-review.mjs";
import { clearanceFixture } from "./clearance-fixture.mjs";
import { empty } from "./src/model.ts";

const fixture = clearanceFixture();
const url = "http://localhost/diagrams/smoke";
const unexpected = [];

// Supply a blank startup document so a failed import cannot pass by coincidence.
async function prepare(page) {
  page.setDefaultTimeout(8000);
  console.log("Chromium", page.context().browser().version());
  await page.context().route("**/*", route => {
    const req = route.request();
    const { origin, pathname } = new URL(req.url());
    if (origin === new URL(url).origin && req.method() === "GET") {
      if (pathname === "/api") return route.fulfill({ json: { smoke: "1" } });
      if (pathname === "/api/diagrams") return route.fulfill({ json: [] });
      if (pathname === "/api/files/smoke")
        return route.fulfill({ json: { revision: "1", diagram: empty({ en: "Blank", ru: "Пусто" }) } });
      if (req.url() === url || /^\/assets\/[\w.-]+\.(js|css)$/.test(pathname)) {
        const file = req.url() === url ? "/index.html" : pathname;
        return route.fulfill({ path: fileURLToPath(new URL("./dist" + file, import.meta.url)) });
      }
    }
    unexpected.push(req.method() + " " + req.url());
    return route.abort();
  });
}

async function checkImages(page, download) {
  const svg = (await download("SVG")).toString();
  const png = await download("PNG");
  assert.deepEqual([...png.subarray(0, 8)], [137, 80, 78, 71, 13, 10, 26, 10]);
  const result = await page.evaluate(async ({ svg, png }) => {
    const doc = new DOMParser().parseFromString(svg, "image/svg+xml");
    if (doc.querySelector("parsererror")) throw Error("Invalid SVG");
    const { width, height } = doc.documentElement.viewBox.baseVal;
    const image = new Image();
    image.src = "data:image/png;base64," + png;
    await image.decode();
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 64;
    const ctx = canvas.getContext("2d");
    ctx.drawImage(image, 0, 0, 64, 64);
    const pixels = ctx.getImageData(0, 0, 64, 64).data;
    const wire = doc.querySelector('[data-t="wire"]');
    return {
      devices: [...doc.querySelectorAll('[data-t="device"]')].map(el => el.dataset.id),
      wire: wire?.dataset.id,
      strokes: [...wire.querySelectorAll(":scope > path")].map(path => path.getAttribute("stroke")),
      handles: doc.querySelectorAll('[data-t="leadTip"],[data-t="bend"],[data-snap]').length,
      width, height, pngWidth: image.width, pngHeight: image.height,
      colors: new Set(new Uint32Array(pixels.buffer)).size,
    };
  }, { svg, png: png.toString("base64") });
  assert.deepEqual(result.devices.sort(), fixture.devices.map(d => d.id).sort());
  assert.equal(result.wire, fixture.wires[0].id);
  assert.ok(result.strokes.includes(fixture.wires[0].color));
  assert.equal(result.handles, 0);
  assert.equal(result.pngWidth, result.width * 2);
  assert.equal(result.pngHeight, result.height * 2);
  assert.ok(result.colors > 2, "Blank PNG");
  console.log("SVG scene and 2× PNG", result.pngWidth, result.pngHeight);
}

async function inspect(page, download, exported) {
  const markers = page.locator('[data-t="blocked"]');
  const ids = await markers.evaluateAll(nodes => nodes.map(n => n.dataset.id));
  const expected = [..."defg"].flatMap(row => [41, 42, 43].map(col => "board:" + row + col));
  assert.deepEqual(ids.sort(), expected);
  const target = page.locator('[data-t="blocked"][data-id="board:e42"]');
  async function drag(source) {
    await source.hover();
    await page.mouse.down();
    const { x, y, width, height } = await target.boundingBox();
    await page.mouse.move(x + width / 2, y + height / 2, { steps: 10 });
    const blocked = page.locator('[data-snap="board:e42"][data-blocked="true"]');
    await blocked.waitFor();
    await page.mouse.up();
    await blocked.waitFor({ state: "detached" });
  }
  await drag(page.locator('.plug[data-t="pin"][data-id="board:j53"]'));
  await exported();
  console.log("Blocked wire drop preserved JSON");
  await page.locator('[data-t="device"][data-id="R1"] rect').first().click();
  await drag(page.locator('[data-t="leadTip"]').first());
  await exported();
  console.log("Blocked resistor drop preserved JSON");
  await checkImages(page, download);
}

await reviewInBrowser(fixture, { url, prepare, inspect });
assert.deepEqual(unexpected, []);
console.log("JSON export, reimport and second export match");
