import assert from "node:assert/strict";
import { fileURLToPath } from "node:url";
import { reviewInBrowser } from "./browser-review.mjs";
import { clearanceFixture, usbFixture } from "./clearance-fixture.mjs";
import { empty } from "./src/model.ts";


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

async function checkImages(page, download, fixture) {
  const svg = (await download("SVG")).toString();
  const png = await download("PNG");
  assert.deepEqual([...png.subarray(0, 8)], [137, 80, 78, 71, 13, 10, 26, 10]);
  const result = await page.evaluate(
    async ({ svg, png }) => {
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
        devices: [...doc.querySelectorAll('[data-t="device"]')].map(
          (el) => el.dataset.id,
        ),
        wire: wire?.dataset.id,
        strokes: [...wire.querySelectorAll(":scope > path")].map((path) =>
          path.getAttribute("stroke"),
        ),
        handles: doc.querySelectorAll(
          '[data-t="leadTip"],[data-t="bend"],[data-snap]',
        ).length,
        width,
        height,
        pngWidth: image.width,
        pngHeight: image.height,
        colors: new Set(new Uint32Array(pixels.buffer)).size,
      };
    },
    { svg, png: png.toString("base64") },
  );
  assert.deepEqual(
    result.devices.sort(),
    fixture.devices.map((d) => d.id).sort(),
  );
  assert.equal(result.wire, fixture.wires[0].id);
  assert.ok(result.strokes.includes(fixture.wires[0].color));
  assert.equal(result.handles, 0);
  assert.equal(result.pngWidth, result.width * 2);
  assert.equal(result.pngHeight, result.height * 2);
  assert.ok(result.colors > 2, "Blank PNG");
  console.log("SVG scene and 2× PNG", result.pngWidth, result.pngHeight);
}

async function inspect(page, download, exported, fixture) {
  const type = fixture.devices[0].type;
  const spark = type === "prt12615";
  const board = page.locator('[data-board="' + type + '"]');
  const scale = (side) =>
    board.locator('[data-scale="' + side + '"] text').allTextContents();
  const ticks = Array.from({ length: 13 }, (_, i) =>
    String(i ? i * 5 : spark ? 0 : 1),
  );
  assert.deepEqual(await scale("top"), ticks);
  assert.deepEqual(await scale("bottom"), spark ? [...ticks].reverse() : ticks);
  const letters = await board.locator("[data-letters] text").allTextContents();
  assert.equal(
    letters.join(""),
    spark
      ? "ABCDEFGHIJJIHGFEDCBA"
      : type === "mb102"
        ? "abcdefghijabcdefghij"
        : "ABCDEFGHIJ",
  );
  const rails = await board
    .locator("[data-rail] path")
    .evaluateAll((paths) =>
      paths.map((p) => p.getAttribute("d").split("M").length - 1),
    );
  assert.deepEqual(rails, Array(4).fill(spark ? 2 : 1));
  const first = await page
    .locator('[data-t="pin"][data-id="board:a1"]')
    .boundingBox();
  const last = await page
    .locator('[data-t="pin"][data-id="board:a63"]')
    .boundingBox();
  assert.equal(first.x < last.x, spark);
  const body = await board.boundingBox();
  await page.mouse.click(body.x + body.width * 0.85, body.y + body.height / 2);
  const rotate = page.getByRole("button", { name: "Rotate", exact: true });
  await rotate.click();
  const rotated = JSON.parse(await download("JSON"));
  assert.equal(rotated.devices[0].rotation, type === "bb830" ? 270 : 90);
  assert.deepEqual(rotated.devices[2].leadHoles, fixture.devices[2].leadHoles);
  assert.equal(rotated.wires[0].from, fixture.wires[0].from);
  assert.equal(rotated.wires[0].to, fixture.wires[0].to);
  await page.getByRole("button", { name: "Undo", exact: true }).click();
  await exported();
  const markers = page.locator('[data-region="antenna"]');
  const ids = await markers.evaluateAll((nodes) =>
    nodes.map((n) => n.dataset.id),
  );
  const expected = [..."defg"].flatMap((row) =>
    (spark ? [21, 22, 23] : [41, 42, 43]).map((col) => "board:" + row + col),
  );
  assert.deepEqual(ids.sort(), expected);
  let hole = spark ? "board:e22" : "board:e42";
  const target = () => page.locator(`[data-t="blocked"][data-id="${hole}"]`);
  async function drag(source) {
    await source.hover();
    await page.mouse.down();
    const { x, y, width, height } = await target().boundingBox();
    await page.mouse.move(x + width / 2, y + height / 2, { steps: 10 });
    const blocked = page.locator(`[data-snap="${hole}"][data-blocked="true"]`);
    await blocked.waitFor();
    await page.mouse.up();
    await blocked.waitFor({ state: "detached" });
  }
  await drag(
    page.locator(`.plug[data-t="pin"][data-id="${fixture.wires[0].from}"]`),
  );
  await exported();
  console.log("Blocked wire drop preserved JSON");
  await page.locator('[data-t="device"][data-id="R1"] rect').first().click();
  await drag(page.locator('[data-t="leadTip"]').first());
  await exported();
  console.log("Blocked resistor drop preserved JSON");
  if (type === "bb830") {
    assert.equal(await page.locator('[data-region="usb"]').count(), 9);
    hole = "board:f59";
    await target().hover();
    await page.locator(".tooltip").filter({hasText:"Micro-USB"}).waitFor();
    await drag(page.locator('[data-t="leadTip"]').first());
    await drag(page.locator('.plug[data-t="pin"][data-id="board:j53"]'));
    await exported();
    const accessible = ["a59", "b59", "d60", "d61", "d62", "d63", "g63", "g62", "g61", "g60"];
    const source = page.locator('[data-t="from"]');
    for (const id of accessible) {
      const pin = page.locator(`[data-t="pin"][data-id="board:${id}"]`).first();
      await source.hover();
      await page.mouse.down();
      const box = await pin.boundingBox();
      await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2, { steps: 8 });
      await page.locator(`[data-snap="board:${id}"][data-blocked="false"]`).waitFor();
      await page.mouse.up();
      await page.locator(`.plug[data-id="board:${id}"]`).waitFor();
    }
    assert.equal(JSON.parse(await download("JSON")).wires[0].from, "board:g60");
    const undo = page.getByRole("button", { name: "Undo", exact: true });
    for (let i = 0; i < accessible.length; i++) await undo.click();
    await exported();
    console.log("USB plug blocks f59, accepts a59, b59 and d/g60–63, undo verified");
  }
  await checkImages(page, download, fixture);
}

for (const type of ["bb830", "prt12615", "mb102"]) {
  const fixture = type === "bb830" ? usbFixture() : clearanceFixture(type);
  console.log(type);
  await reviewInBrowser(fixture, {
    url,
    prepare,
    inspect: (...args) => inspect(...args, fixture),
  });
}
const jumper = {
  ...empty({ en: "Probe grip", ru: "Захват щупом" }),
  devices: [
    { id: "board", type: "bb830", x: 0, y: 0 },
    { id: "probe", type: "probe", x: -420, y: 4 },
  ],
  wires: [{
    id: "signal", kind: "circuit", color: "#8b5cf6",
    from: "board:a1", to: "probe:tip", fromConnector: "pin", toConnector: "pin",
  }],
};
await reviewInBrowser(jumper, {
  url, prepare,
  async inspect(page, download) {
    await page.locator('[data-t="wire"][data-id="signal"] > path').first().click({ force: true });
    const from = page.locator('[data-connector="from"]');
    const to = page.locator('[data-connector="to"]');
    assert.equal(await from.inputValue(), "pin");
    assert.equal(await to.inputValue(), "pin");
    await to.selectOption("socket");
    const [wire] = JSON.parse(await download("JSON")).wires;
    assert.equal(wire.fromConnector, "pin");
    assert.equal(wire.toConnector, "socket");
    assert.equal(wire.to, "probe:tip");
    await page.getByRole("button", { name: "Undo", exact: true }).click();
    console.log("Probe jumper connectors and undo verified");
  },
});
assert.deepEqual(unexpected, []);
console.log("JSON export, reimport and second export match");
