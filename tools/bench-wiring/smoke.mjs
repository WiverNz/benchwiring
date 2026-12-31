import { applyProgress, mark, markAction } from "./src/guide.ts";
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
import { chromium } from "playwright";
import { fileURLToPath } from "node:url";
import { reviewInBrowser } from "./browser-review.mjs";
import { clearanceFixture, usbFixture } from "./clearance-fixture.mjs";
import { empty } from "./src/model.ts";
import { contacts, footprint, position, snap, worldBox } from "./src/layout.ts";
import { catalog } from "./src/catalog.ts";
import { registry } from "./src/components/hardware/registry.ts";
import { overviewFor } from "./src/help.ts";
import { strFromU8, unzipSync } from "fflate";
import { captureFixture } from "./capture-fixture.mjs";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { measurements } from "./measurements.mjs";
import { assembly } from "./src/assembly.ts";
import { previews, ttl, revision as hashOf } from "./previews.mjs";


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
      if (pathname === "/api/measurements") return route.fulfill({ json: [] });
      // No meter on this bench: the panel stays hidden.
      if (pathname === "/api/instruments/p4390/current") return route.fulfill({ json: { state: "unknown" } });
      if (pathname === "/api/instruments/p4390/history") return route.fulfill({ json: [] });
      if (pathname === "/api/files") return route.fulfill({ json: [{
        slug: "smoke", title: { en: "Blank", ru: "Пусто" }, revision: "1", completed: false,
        createdAt: "2026-01-02T03:04:05.000Z", updatedAt: "2026-02-03T04:05:06.000Z",
      }] });
      if (pathname === "/api/files/smoke")
        return route.fulfill({ json: { revision: "1", diagram: empty({ en: "Blank", ru: "Пусто" }) } });
      if (req.url() === url || pathname === "/icon.png" || /^\/assets\/[\w.-]+\.(js|css)$/.test(pathname)) {
        const file = req.url() === url ? "/index.html" : pathname;
        return route.fulfill({ path: fileURLToPath(new URL("./dist" + file, import.meta.url)) });
      }
    }
    unexpected.push(req.method() + " " + req.url());
    return route.abort();
  });
}

// Exercise the real preview store in isolation. Never send a write to the bench.
async function checkTemporarySave() {
  const browser = await chromium.launch();
  const dir = mkdtempSync(tmpdir() + "/bw-preview-");
  try {
    const store = previews(dir);
    const page = await browser.newPage({ viewport: { width: 1600, height: 1000 } });
    await prepare(page);
    const permanent = "/api/files/frei-steckboard-3k5v";
    let saved, updates = 0;
    await page.route("**/*", route => {
      const req = route.request(), path = new URL(req.url()).pathname;
      if (path.startsWith("/preview/") || path === "/diagrams/frei-steckboard-3k5v")
        return route.fulfill({ path: fileURLToPath(new URL("./dist/index.html", import.meta.url)) });
      if (path === "/api" && saved) return route.fulfill({ json: { "frei-steckboard-3k5v": "2" } });
      if (path === permanent) {
        if (req.method() === "PUT") {
          assert.equal(req.headers()["if-match"], "new");
          saved = req.postDataJSON();
        }
        return route.fulfill({ json: { revision: "2", diagram: saved } });
      }
      if (!path.startsWith("/api/diagrams")) return route.fallback();
      const id = path.split("/")[3];
      const metadata = item => ({
        id: item.id, revision: item.revision, title: item.diagram.title,
        createdAt: item.diagram.createdAt, updatedAt: item.diagram.updatedAt,
        expiresAt: new Date(item.created + ttl).toISOString(),
      });
      if (req.method() === "GET") {
        if (!id) return route.fulfill({ json: store.list().map(metadata) });
        const item = store.get(id);
        const headers = { etag: '"' + item.revision + '"', expires: new Date(item.created + ttl).toUTCString() };
        return req.headers()["if-none-match"] === headers.etag
          ? route.fulfill({ status: 304, headers })
          : route.fulfill({ json: item.diagram, headers });
      }
      assert.equal(req.method(), id ? "PUT" : "POST");
      const item = store.save(req.postDataJSON(), id, req.headers()["if-match"]);
      if (id) updates++;
      return route.fulfill({ json: metadata(item), status: id ? 200 : 201 });
    });
    page.on("dialog", dialog => dialog.accept(dialog.type() === "prompt" ? "FREI-STECKBOARD-3K5V" : undefined));
    await page.goto(url);
    const picker = page.locator("header .diagrams");
    const save = page.getByRole("button", { name: "Save", exact: true });
    await page.locator("header .diagrams option[value=smoke]").waitFor({ state: "attached" });
    await picker.selectOption("!temporary");
    assert.equal(store.list().length, 0);
    await save.click();
    await page.waitForURL("**/preview/*");
    const id = new URL(page.url()).pathname.split("/")[2];
    const original = store.get(id);
    assert.equal(original.diagram.kind, "temporary");
    assert.equal(original.diagram.steps.length, 0);
    await page.getByLabel("Edit scope", { exact: true }).selectOption("new");
    await Promise.all([page.waitForResponse(r => r.request().method() === "PUT"), save.click()]);
    assert.equal(updates, 1);
    assert.equal(store.get(id).created, original.created);
    assert.equal(store.get(id).diagram.steps.length, 1);
    await page.reload();
    await page.locator(".guidePanel .instruction").waitFor();
    await page.getByRole("button", { name: "Save permanently" }).click();
    await page.waitForURL("**/diagrams/frei-steckboard-3k5v");
    assert.equal(saved.kind, "walkthrough");
    assert.deepEqual(saved.steps, store.get(id).diagram.steps);
    await page.locator("header .lang").selectOption("ru");
    await page.locator("header button[aria-haspopup=dialog]").filter({ hasText: "Схемы" }).first().click();
    await page.getByRole("button", { name: "Сохранить временную копию" }).click();
    await page.waitForURL("**/preview/*");
    assert.ok(!page.url().endsWith(id));
    assert.equal(store.list().length, 2);
    console.log("Temporary drafts, guide updates, reload, uppercase Save As and separate copies verified");
  } finally {
    await browser.close();
    rmSync(dir, { recursive: true, force: true });
  }
}
await checkTemporarySave();

// A controller can sit well away from the center of a multi-section board.
const captionFixture = { ...empty({ en: "Controller captions", ru: "Подписи" }),
  kind: "temporary", devices: [] };
for (const rotation of [0, 90, 180, 270]) {
  const board = { id: "board" + rotation, type: "steckboard3k5v", rotation,
    x: rotation % 180 ? 1800 : 0, y: rotation >= 180 ? 1800 : 0 };
  const pico = { id: "ctrl" + rotation, type: "rp2350w", x: 0, y: 0, rotation };
  const [dx, dy] = position(pico, footprint(pico)[0]);
  const [x, y] = position(board, catalog[board.type].pins.find(p => p.id === "bM5"));
  const mounted = snap({ ...pico, x: x - dx, y: y - dy }, [board]);
  assert.equal(contacts(mounted, board).size, 40);
  captionFixture.devices.push(board, mounted);
}
await reviewInBrowser(captionFixture, {
  url, prepare,
  async inspect(page, download) {
    const svg = (await download("SVG")).toString();
    for (const device of captionFixture.devices.filter(d => d.mount)) {
      const { l, r, t } = worldBox(device);
      const points = await page.evaluate(({ svg, id }) => {
        const exported = new DOMParser().parseFromString(svg, "image/svg+xml");
        return [document.querySelector(".workspace"), exported].map(root => {
          const label = root.querySelector(`[data-caption="${id}"]`);
          return [Number(label.getAttribute("x")), Number(label.getAttribute("y"))];
        });
      }, { svg, id: device.id });
      for (const point of points) assert.deepEqual(point, [(l + r) / 2, t - 12]);
    }
    console.log("Mounted controller captions verified at all four rotations in canvas and SVG");
  },
});

const dragFixture = {
  ...captionFixture,
  devices: captionFixture.devices.slice(0, 2),
  wires: [{ id: "occupied", kind: "circuit", color: "#29b783", from: "board0:bM50", to: "board0:D5+1" }],
};
await reviewInBrowser(dragFixture, {
  url, prepare,
  async inspect(page) {
    const body = page.locator('.canvas [data-t="device"][data-id="ctrl0"] > g').first();
    const box = await body.boundingBox();
    const x = box.x + box.width / 2, y = box.y + box.height / 2;
    const hole = page.locator('aside select[name="hole"]');
    const pin = body.locator('[data-id="ctrl0:1"] title');
    const row = async n => (await page.locator(`.canvas [data-id="board0:bM${n}"]`).boundingBox()).y;
    const dy = await row(24) - await row(5);
    await page.mouse.move(x, y);
    await page.mouse.down();
    assert.equal(await hole.inputValue(), "bM5");
    const options = await hole.locator("option").evaluateAll(list => list.map(o => o.value));
    assert.ok(options.includes("bM24"));
    assert.ok(!options.includes("bM31")); // The last pin would occupy bM50.
    assert.ok(!options.includes("bL46")); // Extends past row 64.
    await page.mouse.move(x, y + dy, { steps: 12 });
    await page.mouse.up();
    assert.equal(await hole.inputValue(), "bM24");
    assert.match(await pin.textContent(), /board0:bM24$/);
    await page.getByRole("button", { name: "Undo", exact: true }).click();
    assert.match(await pin.textContent(), /board0:bM5$/);
    console.log("Multi-section header choices, drag, contact descriptions and undo verified");
  },
});

async function checkAppearance(page) {
  await page.emulateMedia({ colorScheme: "light" });
  await page.goto(url);
  await page.waitForSelector("aside .scopeEdit");
  const icon = await page.locator('link[rel="icon"]').getAttribute("href");
  assert.equal(icon, "/icon.png");
  const logo = page.locator("header strong img");
  assert.equal(await logo.getAttribute("src"), icon);
  assert.equal(await logo.evaluate(async img => {
    await img.decode();
    return img.naturalWidth;
  }), 90);
  const canvas = page.locator(".workspace .canvas");
  const help = page.locator("#controlHelp");
  const toggle = page.locator('[aria-controls="controlHelp"]');
  const dialog = page.locator(".appearance");
  const open = page.getByRole("button", { name: "Appearance", exact: true });
  const theme = dialog.locator("select");
  const background = () => canvas.evaluate(el => getComputedStyle(el).backgroundColor);
  const grid = () => canvas.evaluate(el => getComputedStyle(el).backgroundImage);
  const size = () => canvas.evaluate(el => el.clientHeight);
  await help.waitFor();
  const light = await background();
  await page.emulateMedia({ colorScheme: "dark" });
  await page.waitForFunction(() => getComputedStyle(document.body).colorScheme === "dark");
  const dark = await background();
  assert.notEqual(light, dark);
  await open.click();
  const surfaces = () =>
    page.locator("header, nav, aside, #controlHelp, .appearance").evaluateAll(
      elements => elements.map(el => getComputedStyle(el).backgroundColor),
    );
  const darkSurfaces = await surfaces();
  assert.equal(darkSurfaces.length, 5);
  await theme.selectOption("Light");
  (await surfaces()).forEach((color, i) => {
    assert.match(color, /^rgb\(/);
    assert.match(darkSurfaces[i], /^rgb\(/);
    assert.notEqual(color, darkSurfaces[i]);
  });
  assert.equal(await background(), light);
  await dialog.locator(".swatches button").last().click();
  const darkGrid = await grid();
  await dialog.locator('input[type=color]').fill("#ffeecc");
  assert.notEqual(await grid(), darkGrid);
  await theme.selectOption("Dark");
  await page.emulateMedia({ colorScheme: "light" });
  await page.keyboard.press("Escape");
  const height = await size();
  await toggle.click();
  assert.ok(await help.isHidden());
  assert.ok(await size() > height);
  assert.equal(await page.locator("header .dirty").count(), 0);
  await page.reload();
  await page.waitForSelector("aside .scopeEdit");
  await toggle.waitFor();
  assert.ok(await help.isHidden());
  assert.equal(await background(), "rgb(255, 238, 204)");
  await toggle.click();
  assert.equal(await size(), height);
  await open.click();
  assert.equal(await theme.inputValue(), "Dark");
  await dialog.getByRole("button", { name: "Reset to default" }).click();
  assert.equal(await background(), dark);
  await theme.selectOption("System");
  assert.equal(await background(), light);
  await page.keyboard.press("Escape");
  for (const [width, height, lang] of [
    [1920, 1080, "ru"], [1280, 720, "de"], [800, 600, "es"], [390, 844, "en"],
  ]) {
    await page.setViewportSize({ width, height });
    await page.locator("header .lang").selectOption(lang);
    const header = page.locator("header");
    assert.ok(await header.evaluate(el => el.scrollWidth <= el.clientWidth), lang);
    await header.locator('button:has(.lucide-palette)').click();
    assert.ok(await dialog.evaluate(el => el.scrollWidth <= el.clientWidth), lang);
    await page.keyboard.press("Escape");
    await header.locator("button:has(.lucide-keyboard)").click();
    const helpKeys = page.locator(".shortcuts[open]");
    assert.ok(await helpKeys.evaluate(el => el.scrollWidth <= el.clientWidth), lang);
    await page.keyboard.press("Escape");
    assert.ok(await size() > 0);
  }
  await page.setViewportSize({ width: 1600, height: 1000 });
  console.log("Appearance, system changes, grid, help, reload and responsive controls verified");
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

async function dragToFreeHole(page, source, id) {
  const pin = page.locator(`[data-t="pin"][data-id="board:${id}"]`).first();
  await source.hover();
  await page.mouse.down();
  const box = await pin.boundingBox();
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2, { steps: 8 });
  await page.locator(`[data-snap="board:${id}"][data-blocked="false"]`).waitFor();
  await page.mouse.up();
  await page.locator(`.plug[data-id="board:${id}"]`).waitFor();
}

async function inspect(page, download, exported, fixture) {
  const type = fixture.devices[0].type;
  const spark = type === "prt12615";
  const board = page.locator('[data-board="' + type + '"]');
  const scale = (side) =>
    board.locator('[data-scale="' + side + '"] text').allTextContents();
  // Both SparkFun scales count from the right, the others from the left.
  const ticks = Array.from({ length: 13 }, (_, i) => String(i ? i * 5 : 1));
  if (spark) ticks.reverse();
  assert.deepEqual(await scale("top"), ticks);
  assert.deepEqual(await scale("bottom"), ticks);
  const letters = await board.locator("[data-letters] text").allTextContents();
  assert.equal(
    letters.join(""),
    spark || type === "mb102" ? "abcdefghijabcdefghij" : "ABCDEFGHIJ",
  );
  const rails = await board
    .locator("[data-rail] path")
    .evaluateAll((paths) =>
      paths.map((p) => p.getAttribute("d").split("M").length - 1),
    );
  // The rail lines run unbroken, also over the split of PRT-12615.
  assert.deepEqual(rails, Array(4).fill(1));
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
    const marks = page.locator("[data-esp-mark]");
    assert.equal((await marks.allTextContents()).join(" "),
      "GND 3V3 3V3 2 3 GND RST GND 0 1 10 GND 5V 5V GND " +
      "GND TX RX GND 9 8 GND 7 6 5 4 GND 18 19 GND");
    assert.ok(await marks.evaluateAll(nodes => nodes.every(node =>
      Math.abs(node.getScreenCTM().b) < 1e-5 && node.getScreenCTM().a > 0)));
    assert.equal(await page.locator('[data-region="usb"]').count(), 10);
    hole = "board:f59";
    await target().hover();
    await page.locator(".tooltip").filter({hasText:"USB plug"}).waitFor();
    await drag(page.locator('[data-t="leadTip"]').first());
    hole = "board:e59";
    await drag(page.locator('.plug[data-t="pin"][data-id="board:j53"]'));
    await exported();
    const accessible = ["a59", "b59", "d60", "d61", "d62", "d63", "g63", "g62", "g61", "g60"];
    const source = page.locator('[data-t="from"]');
    for (const id of accessible) {
      await dragToFreeHole(page, source, id);
    }
    assert.equal(JSON.parse(await download("JSON")).wires[0].from, "board:g60");
    const undo = page.getByRole("button", { name: "Undo", exact: true });
    for (let i = 0; i < accessible.length; i++) await undo.click();
    await exported();
    console.log("USB plug blocks e59/f59, accepts a59, b59 and d/g60-63, undo verified");
  }
  await checkImages(page, download, fixture);
}

const december = { ...empty({ en: "Gauge connection", ru: "Подключение индикатора" }),
  kind: "temporary", devices: [{ type: "max17048", id: "gauge", x: 0, y: 0 }] };
await reviewInBrowser(december, {
  url, prepare,
  async inspect(page, download) {
    await page.getByRole("button", { name: "Add component", exact: true }).click();
    const search = page.getByPlaceholder("Search components");
    for (const [sku, type] of [["Penglin", "penglin"], ["113991115", "esp32s3xiao"], ["5626", "pca9548"], ["4210", "qtCable"]]) {
      await search.fill(sku);
      const item = page.locator(`[data-part="${type}"]`);
      assert.match(await item.innerText(), /Ordered - not received/);
      if (sku === "113991115") assert.match(await item.innerText(), /backordered/);
    }
    await page.locator('[data-part="qtCable"]').click();
    const spot = await page.locator(".workspace .canvas").boundingBox();
    await page.mouse.click(spot.x + spot.width * 0.85, spot.y + spot.height / 2);
    await page.getByRole("button", { name: "Fit to view", exact: true }).click();
    const cable = page.locator('[data-t="device"]:not([data-id="gauge"])');
    const id = await cable.getAttribute("data-id");
    assert.equal(await cable.locator('[data-t="pin"]').count(), 8);
    await page.getByRole("button", { name: "Add wire", exact: true }).click();
    const ends = [id + ":A.3", "gauge:QT1.3"];
    for (const end of ends) {
      const box = await page.locator(`[data-t="device"] [data-t="pin"][data-id="${end}"]`).boundingBox();
      await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
    }
    const saved = JSON.parse(await download("JSON"));
    assert.deepEqual(saved.wires.map(w => [w.from, w.to]), [ends]);
    Object.assign(december, saved);
    console.log("Order search, QT placement and gauge connection verified");
  },
});

const multiBoard = { ...empty({ en: "Multi-section board", ru: "Секционная плата" }),
  kind: "temporary", devices: [{ type: "resistor", id: "R", x: 0, y: 0, ohms: 10000 }] };
await reviewInBrowser(multiBoard, {
  url, prepare,
  async inspect(page, download) {
    await page.getByRole("button", { name: "Add component", exact: true }).click();
    await page.getByPlaceholder("Search components").fill("STECKBOARD 3K5V");
    await page.locator('[data-part="steckboard3k5v"]').click();
    const spot = await page.locator(".workspace .canvas").boundingBox();
    await page.mouse.click(spot.x + spot.width * 0.75, spot.y + spot.height / 2);
    await page.getByRole("button", { name: "Fit to view", exact: true }).click();
    const board = page.locator('[data-t="device"]:has([data-board="steckboard3k5v"])');
    const id = await board.getAttribute("data-id");
    assert.equal(await board.locator('[data-t="pin"]').count(), 2424);
    await page.locator('[data-t="device"][data-id="R"]').click({ force: true });
    for (const [i, hole] of ["aM64", "fM64"].entries()) {
      const field = page.locator('aside input[list="holes"]').nth(i);
      await field.fill(hole);
      await field.press("Enter");
    }
    await page.getByRole("button", { name: "Add wire", exact: true }).click();
    for (const hole of ["D5+1", "eM64"]) {
      const box = await board.locator(`[data-t="pin"][data-id="${id}:${hole}"]`).boundingBox();
      await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
    }
    const saved = JSON.parse(await download("JSON"));
    assert.deepEqual(saved.devices.find(x => x.id === "R").leadHoles, ["aM64", "fM64"]);
    assert.deepEqual(saved.wires.map(w => [w.from, w.to]), [[id + ":D5+1", id + ":eM64"]]);
    // The review helper reopens and compares this edited diagram.
    Object.assign(multiBoard, saved);
    console.log("3K5V library, placement and jumper verified");
  },
});

for (const type of ["bb830", "prt12615", "mb102"]) {
  const fixture = type === "bb830" ? usbFixture() : clearanceFixture(type);
  console.log(type);
  await reviewInBrowser(fixture, {
    url,
    prepare,
    inspect: (...args) => inspect(...args, fixture),
  });
}
await reviewInBrowser(clearanceFixture(), {
  url, prepare,
  async inspect(page, download) {
    const source = page.locator('.plug[data-t="pin"][data-id="board:j53"]');
    await dragToFreeHole(page, source, "e59");
    assert.equal(JSON.parse(await download("JSON")).wires[0].from, "board:e59");
    await page.getByRole("button", { name: "Undo", exact: true }).click();
    console.log("Unplugged ESP accepts e59");
  },
});
const flow = JSON.parse(readFileSync(new URL("./fixtures/screw-terminal-flow.json", import.meta.url)));
await reviewInBrowser(flow, {
  url, prepare,
  async inspect(page, download) {
    for (const d of flow.devices) {
      const part = page.locator(`[data-t="device"][data-id="${d.id}"]`);
      assert.equal(await part.locator("[data-contact]").count(), catalog[d.type].pins.length, d.type);
      assert.ok(await part.locator("path, rect, circle").count() > 20, "Generic drawing " + d.type);
    }
    // A selected supply wire reaches the sensor through the two-pole adapter.
    const [x, y] = await page.locator('.workspace [data-t="wire"][data-id="plus"] path').first().evaluate(path => {
      const p = path.getPointAtLength(path.getTotalLength() * 0.4).matrixTransform(path.getScreenCTM());
      return [p.x, p.y];
    });
    await page.mouse.click(x, y);
    for (const id of ["plus", "mate", "brown"])
      await page.locator(`.workspace [data-t="wire"][data-id="${id}"] path[stroke="#44f5cc"]`).first().waitFor({ state: "attached" });
    await page.keyboard.press("Escape");
    // Move one stripped lead from the block to the free 5V screw, then undo.
    await page.locator('.plug[data-t="pin"][data-id="splice:4a"]').hover();
    await page.mouse.down();
    const box = await page.locator('[data-t="pin"][data-id="dongle:5V"]').first().boundingBox();
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2, { steps: 8 });
    await page.locator('[data-snap="dongle:5V"][data-blocked="false"]').waitFor();
    await page.mouse.up();
    await page.locator('.plug[data-id="dongle:5V"]').waitFor();
    assert.equal(JSON.parse(await download("JSON")).wires[1].to, "dongle:5V");
    await page.getByRole("button", { name: "Undo", exact: true }).click();
    await checkImages(page, download, flow);
    console.log("Screw-terminal flow, contacts and lead move verified");
  },
});
// The sensor's own cable ends go straight to terminals, at two orientations.
for (const rotation of [0, 90]) {
  const bare = structuredClone(flow);
  bare.devices = bare.devices.filter((x) => ["soil", "splice"].includes(x.id));
  Object.assign(bare.devices.find((x) => x.id === "soil"), { x: 300, y: 398, ...(rotation && { rotation }) });
  bare.wires = [];
  delete bare.requiredNets;
  await reviewInBrowser(bare, {
    url, prepare,
    async inspect(page, download, exported) {
      const json = async () => JSON.parse(await download("JSON"));
      const undo = page.getByRole("button", { name: "Undo", exact: true });
      const center = async (key) => {
        const b = await page.locator(`[data-t="pin"][data-id="${key}"]`).last().boundingBox();
        return [b.x + b.width / 2, b.y + b.height / 2];
      };
      const drag = async (from, to, snap) => {
        await page.mouse.move(...from);
        await page.mouse.down();
        await page.mouse.move(...to, { steps: 8 });
        if (snap) await page.locator(`[data-snap="${snap}"][data-blocked="false"]`).waitFor();
        await page.mouse.up();
      };
      const art = (id) => page.locator(`[data-conductor="${id}"]`);
      assert.equal(await page.locator('[data-conductor][data-wired="false"]').count(), 4);
      // Straight to a terminal: one wire, no extra part, no Dupont ends.
      await drag(await center("soil:A"), await center("splice:2a"), "splice:2a");
      let now = await json();
      assert.deepEqual(now.devices, bare.devices);
      const { id, ...wire } = now.wires[0];
      assert.equal(now.wires.length, 1);
      assert.deepEqual(wire, { from: "soil:A", to: "splice:2a", color: "#f2cf2c", kind: "circuit", evidence: "unverified" });
      assert.equal(await art("A").getAttribute("data-wired"), "true");
      assert.ok(await page.locator('select[data-end="from"]').isDisabled());
      // The other end moves to a free terminal, then off into open space.
      await drag(await center("splice:2a"), await center("splice:1a"), "splice:1a");
      now = await json();
      assert.deepEqual([now.wires[0].id, now.wires[0].from, now.wires[0].to], [id, "soil:A", "splice:1a"]);
      const [x, y] = await center("splice:1a");
      await drag([x, y], [x + 60, y + 190], "loose");
      now = await json();
      const end = now.devices.at(-1);
      assert.deepEqual([end.type, end.connector, now.wires[0].to], ["loose", "bare", end.id + ":test"]);
      await drag(await center(end.id + ":test"), await center("splice:2a"), "splice:2a");
      now = await json();
      assert.deepEqual([now.devices, now.wires[0].to], [bare.devices, "splice:2a"]);
      // An unused end can also be laid aside, still bare and in its own color.
      const [u, v] = await center("soil:B");
      await drag([u, v], rotation ? [u - 110, v - 20] : [u + 50, v + 120], "loose");
      now = await json();
      assert.deepEqual([now.devices.at(-1).connector, now.wires[1].from, now.wires[1].color], ["bare", "soil:B", "#2b6fd6"]);
      // Moving the cable end moves all four contacts. Destinations stay.
      const tail = page.locator('[data-t="tail"][data-id="soil"]');
      const before = now;
      const start = await center("soil:VCC");
      const b = await tail.boundingBox();
      const grip = [b.x + b.width / 2, b.y + b.height / 2];
      await drag(grip, [grip[0] + 30, grip[1] - 40]);
      now = await json();
      const part = now.devices.find((x) => x.id === "soil");
      assert.equal(part.cableEnd.length, 2);
      const after = await center("soil:VCC");
      assert.ok(Math.hypot(after[0] - start[0] - 30, after[1] - start[1] + 40) < 3, "Contacts follow the pointer");
      assert.deepEqual(now.wires.map((w) => [w.from, w.to]), before.wires.map((w) => [w.from, w.to]));
      if (process.env.SEN_SHOT) await page.screenshot({ path: process.env.SEN_SHOT + rotation + ".png" });
      // Save and load keeps the cable end and the wires.
      await page.locator("header input[type=file]").evaluate((e) => (e.value = ""));
      page.once("dialog", (d) => d.accept());
      await page.locator("header input[type=file]").setInputFiles({ name: "again.json", mimeType: "application/json", buffer: Buffer.from(JSON.stringify(now)) });
      await page.waitForFunction(() => !document.querySelector("aside select[data-end]"));
      assert.deepEqual(await json(), now);
      await page.locator('[data-t="tail"][data-id="soil"]').click();
      await page.getByRole("button", { name: "Reset cable position" }).click();
      assert.equal((await json()).devices.find((x) => x.id === "soil").cableEnd, undefined);
      page.once("dialog", (d) => d.accept());
      await page.locator("header input[type=file]").setInputFiles({ name: "start.json", mimeType: "application/json", buffer: Buffer.from(JSON.stringify(bare)) });
      await page.waitForFunction(() => document.querySelectorAll('[data-conductor][data-wired="false"]').length === 4);
      await exported();
      // Undo returns to the unconnected sensor.
      await drag(await center("soil:GND"), await center("splice:3a"), "splice:3a");
      now = await json();
      assert.equal(now.wires.length, 1);
      await checkImages(page, download, now);
      await undo.click();
      await exported();
      console.log("Sensor cable ends, cable end move, reload and undo verified at", rotation);
    },
  });
}
const gravity = JSON.parse(readFileSync(new URL("./fixtures/gravity-cable.json", import.meta.url)));
const named = structuredClone(gravity);
const unit = named.devices.find((x) => x.id === "iso");
unit.label = { en: "Interface", ru: "Интерфейс" };
unit.description = { en: "Original", ru: "Исходное описание", fr: "Original" };
named.devices.find((x) => x.id === "esp").name = "D01-N01 C3 Odin";
named.devices.find((x) => x.id === "cable").name = "Lead A";
const captionStep = { en: "Inspect the label", ru: "Проверьте подпись" };
named.steps = [{
  title: captionStep, instruction: captionStep, power: "off", leads: [], completed: true,
  expected: { en: "Interface", ru: "Интерфейс" }, stop: { en: "Missing label", ru: "Нет подписи" },
  layout: { devices: [{ id: "iso", x: 32 }, { id: "cable", x: 142 }] },
}];
await reviewInBrowser(named, {
  url, prepare,
  async inspect(page, download) {
    await page.getByRole("button", { name: "Edit wiring", exact: true }).first().click();
    await page.getByLabel("Edit scope").selectOption("0");
    const caption = (id) => page.locator(`.workspace [data-caption="${id}"]`);
    assert.equal(await caption("esp").textContent(), "D01-N01 C3 Odin");
    const boardName = await caption("esp").boundingBox();
    assert.ok(boardName.x >= (await page.locator(".workspace .canvas").boundingBox()).x);
    const board = await page.locator('.workspace [data-t="device"][data-id="board"] > g').first().boundingBox();
    assert.ok(boardName.y + boardName.height < board.y, "Keep the name above the USB plug and board");
    assert.equal(await caption("cable").textContent(), "Lead A");
    assert.equal(await caption("iso").textContent(), "Interface");
    await caption("iso").click();
    const name = page.locator('.deviceText input[name="name"]');
    const description = page.locator('.deviceText textarea[name="description"]');
    assert.equal(await description.inputValue(), "Original");
    await name.pressSequentially("Unit / 1");
    await description.fill("Shelf 4\nLeft side");
    assert.equal(await caption("iso").textContent(), "Unit / 1");
    const expected = structuredClone(named);
    const edited = expected.devices.find((x) => x.id === "iso");
    edited.name = "Unit / 1";
    edited.description.en = "Shelf 4\nLeft side";
    assert.deepEqual(JSON.parse(await download("JSON")), expected);
    assert.match((await download("SVG")).toString(), />Unit \/ 1<\/text>/);
    const schematic = page.getByRole("button", { name: "Schematic", exact: true });
    await schematic.click();
    assert.match(await page.locator('svg[data-schematic] [data-part="iso"]').first().textContent(), /Unit \/ 1/);
    await schematic.click();
    await name.fill("");
    assert.equal(await caption("iso").textContent(), "Interface");
    const undo = page.getByRole("button", { name: "Undo", exact: true });
    await undo.click();
    assert.equal(await caption("iso").textContent(), "Unit / 1");
    await undo.click();
    await undo.click();
    assert.equal(await caption("iso").textContent(), "Interface");
    console.log("Instance names, description translations, SVG, JSON and undo verified");
  },
});
// Panning keeps the highlighted chain. A plain click on empty space clears it.
for (const mode of ["edit", "guide"]) {
  const source = mode === "edit" ? gravity : JSON.parse(readFileSync(new URL("./fixtures/gpio5-boot-check.json", import.meta.url)));
  await reviewInBrowser(source, {
    url, prepare,
    async inspect(page, download, exported) {
      const id = source.wires.find((w) => w.kind === "circuit").id;
      const line = page.locator(`.workspace [data-t="wire"][data-id="${id}"] path`);
      const lit = () => page.locator('.workspace [data-t="wire"] path[stroke="#44f5cc"]').count();
      assert.equal(await lit(), 0);
      const [x, y] = await line.first().evaluate((e) => {
        const p = e.getPointAtLength(e.getTotalLength() * 0.4).matrixTransform(e.getScreenCTM());
        return [p.x, p.y];
      });
      await page.mouse.click(x, y);
      const before = await lit();
      assert.ok(before > 0, mode);
      const scene = page.locator(".workspace .canvas > svg > g").first();
      const transform = () => scene.evaluate(el => {
        const { a, e, f } = el.getCTM();
        return { zoom: a, x: e, y: f };
      });
      const place = await transform();
      const box = await page.locator(".workspace .canvas").boundingBox();
      const empty = await page.evaluate(({ x, y, width, height }) => {
        for (let v = y + 30; v < y + height - 80; v += 15)
          for (let u = x + 30; u < x + width - 80; u += 15)
            if (document.elementFromPoint(u, v)?.matches(".canvas > svg")) return [u, v];
      }, box);
      await page.mouse.move(...empty);
      await page.mouse.down();
      await page.mouse.move(empty[0] + 70, empty[1] + 40, { steps: 5 });
      assert.equal(await lit(), before, "Selection lost while panning");
      // Returning to the start is still a drag, not a click.
      await page.mouse.move(...empty, { steps: 5 });
      await page.mouse.move(empty[0] + 50, empty[1] + 30, { steps: 5 });
      await page.mouse.up();
      assert.equal(await lit(), before, "Selection lost after panning");
      const moved = await transform();
      assert.equal(moved.zoom, place.zoom);
      assert.ok(Math.abs(moved.x - place.x - 50) < 1);
      assert.ok(Math.abs(moved.y - place.y - 30) < 1);
      await page.mouse.click(empty[0] + 50, empty[1] + 30);
      assert.equal(await lit(), 0, "A click on empty space clears the selection");
      await exported();
      console.log("Panning keeps the selection in", mode);
    },
  });
}
// The schematic shares its selection with the wiring and changes nothing.
await reviewInBrowser(gravity, {
  url, prepare,
  async inspect(page, download, exported) {
    const toggle = page.getByRole("button", { name: "Schematic", exact: true });
    const sheet = page.locator("svg[data-schematic]").first();
    await toggle.click();
    await sheet.waitFor();
    assert.deepEqual(await sheet.locator("[data-part]").evaluateAll((l) => l.map((e) => e.dataset.part)), ["esp", "iso"]);
    // A bent line rarely runs through the middle of its box.
    const onLine = async (path, at = 0.4) => {
      const [x, y] = await path.evaluate((e, at) => {
        const p = e.getPointAtLength(e.getTotalLength() * at).matrixTransform(e.getScreenCTM());
        return [p.x, p.y];
      }, at);
      await page.mouse.click(x, y);
    };
    const look = () => sheet.locator("> g").evaluate((e) => e.innerHTML);
    const first = await look();
    // Part and net selection, both ways.
    await sheet.locator('[data-part="iso"] rect').first().click();
    assert.equal(await sheet.locator('[data-part="iso"]').getAttribute("data-selected"), "true");
    await page.keyboard.press("Delete");
    await exported();
    await toggle.click();
    assert.match(await page.locator("#inspector").textContent(), /DFR0845 · iso/);
    await onLine(page.locator('.workspace [data-t="wire"][data-id="' + gravity.wires[0].id + '"] path').first());
    await toggle.click();
    const net = sheet.locator('[data-net][data-selected="true"]');
    assert.equal(await net.count(), 1);
    assert.equal(await net.getAttribute("data-wires"), gravity.wires[0].id);
    assert.equal(await net.getAttribute("data-proven"), "false");
    const other = sheet.locator('[data-net][data-wires="' + gravity.wires[1].id + '"]');
    await onLine(other.locator("path").first(), 0.15);
    assert.equal(await other.getAttribute("data-selected"), "true");
    assert.equal(await net.count(), 1);
    await page.keyboard.press("Delete");
    await exported();
    if (process.env.SEN_SHOT) await page.screenshot({ path: process.env.SEN_SHOT + "-sheet.png" });
    await toggle.click();
    const lit = page.locator('.workspace [data-t="wire"][data-id="' + gravity.wires[1].id + '"] path[stroke="#44f5cc"]');
    assert.equal(await lit.count(), 1);
    // A part moved on the canvas stays where it is in the schematic.
    const box = await page.locator('[data-t="device"][data-id="iso"] rect').first().boundingBox();
    await page.mouse.move(box.x + 60, box.y + 60);
    await page.mouse.down();
    await page.mouse.move(box.x + 200, box.y + 20, { steps: 6 });
    await page.mouse.up();
    const moved = JSON.parse(await download("JSON"));
    assert.notDeepEqual(moved.devices, gravity.devices);
    await page.keyboard.press("Escape");
    await page.mouse.click(box.x - 60, box.y + 5);
    await toggle.click();
    assert.equal(await look(), first);
    // Files carry every label without page styles or outside references.
    const labels = await sheet.locator("text").allTextContents();
    assert.ok(labels.some((s) => s.includes("DFR0845")) && labels.includes("IO18"));
    const svg = (await download("SVG")).toString();
    assert.doesNotMatch(svg, /var\(|light-dark|foreignObject|href|<style|@import/);
    const png = (await download("PNG")).toString("base64");
    const offline = await page.context().browser().newContext({ offline: true });
    try {
      const alone = await offline.newPage();
      await alone.setContent(svg);
      assert.deepEqual(await alone.locator("svg text").allTextContents(), labels);
      const boxes = await alone.locator("svg").evaluate((e) => {
        const { x, y, width, height } = e.viewBox.baseVal;
        return [...e.querySelectorAll("text")].every((t) => {
          const b = t.getBBox();
          return b.width > 0 && b.x >= x && b.y >= y && b.x + b.width <= x + width && b.y + b.height <= y + height;
        });
      });
      assert.ok(boxes, "A label is cut off");
      const size = await alone.evaluate(async ([png, svg]) => {
        const image = new Image();
        image.src = "data:image/png;base64," + png;
        await image.decode();
        const { width, height } = new DOMParser().parseFromString(svg, "image/svg+xml").documentElement.viewBox.baseVal;
        return [image.width / width, image.height / height];
      }, [png, svg]);
      assert.deepEqual(size, [2, 2]);
    } finally {
      await offline.close();
    }
    await page.getByRole("button", { name: "Export", exact: true }).click();
    const [zip] = await Promise.all([page.waitForEvent("download"), page.getByRole("button", { name: /ZIP/ }).click()]);
    const names = Object.keys(unzipSync(new Uint8Array(readFileSync(await zip.path()))));
    assert.ok(["diagram.png", "schematic.png", "diagram.json"].every((n) => names.includes(n)));
    for (const lang of ["ru", "de", "es", "en"]) {
      await page.locator("header .lang").selectOption(lang);
      assert.equal((await sheet.textContent()).includes("Only drawn"), lang === "en", lang);
    }
    await toggle.click();
    for (let i = 0; i < 4 && JSON.stringify(JSON.parse(await download("JSON"))) !== JSON.stringify(gravity); i++)
      await page.getByRole("button", { name: "Undo", exact: true }).click();
    await exported();
    console.log("Schematic selection, stability, read-only keys, languages and offline files verified");
  },
});
// Two of each new connector and protection part, wired and edited separately.
const extras = ["pinHeader", "leverSplice", "hookLead", "cableGland", "diode", "tvs", "fuse"];
const kitOf = {
  ...empty({ en: "Accessories", ru: "Аксессуары" }), kind: "temporary",
  devices: [
    ...extras.flatMap((type, row) => [1, 2].map((n) => ({ id: type + n, type, x: (n - 1) * 800, y: row * 190 }))),
    { id: "supply", type: "dc12", x: 1700, y: 300 },
  ],
  wires: [
    ["supply:+", "fuse1:1"], ["fuse1:2", "leverSplice1:1"], ["leverSplice1:2", "diode1:K"], ["diode1:A", "supply:-"],
    ["leverSplice1:3", "diode2:A"], ["diode2:K", "supply:-"], ["pinHeader1:1b", "pinHeader2:1b"],
  ].map(([from, to], i) => ({ id: "k" + i, kind: "circuit", from, to, color: "#d73b3b" })),
};
await reviewInBrowser(kitOf, {
  url, prepare,
  async inspect(page, download, exported) {
    const json = async () => JSON.parse(await download("JSON"));
    const part = (id) => page.locator(`.workspace [data-t="device"][data-id="${id}"]`);
    for (const type of extras) for (const n of [1, 2]) {
      assert.ok(await part(type + n).locator("path, rect").count() > 1, type + n);
      const pins = part(type + n).locator('[data-t="pin"]');
      assert.deepEqual(await pins.evaluateAll((l) => l.map((e) => e.dataset.id)), catalog[type].pins.map((p) => type + n + ":" + p.id));
    }
    if (process.env.SEN_SHOT) await page.screenshot({ path: process.env.SEN_SHOT + "-kit.png" });
    // The second diode is the wrong way round, the first is not.
    const failure = page.locator('[data-failure="protection-reversed"]');
    assert.equal(await failure.count(), 1);
    assert.match(await failure.textContent(), /diode2:K/);
    // The name above belongs to the part too, so aim at the body.
    await part("diode1").locator("rect").nth(1).click();
    const rating = page.locator("[data-rating]");
    await rating.locator("[name=volts]").fill("40");
    await rating.locator("[name=amps]").fill("1");
    let now = await json();
    assert.deepEqual(now.devices.filter((x) => x.type === "diode").map((x) => x.rating), [{ volts: 40, amps: 1 }, undefined]);
    await page.locator("[data-erc] > summary").click();
    const unknown = page.locator('[data-finding="rating-unknown"]');
    assert.equal((await unknown.allTextContents()).some((t) => t.includes("diode1")), false);
    assert.equal((await unknown.allTextContents()).some((t) => t.includes("diode2")), true);
    await rating.locator("[name=volts]").fill("");
    await rating.locator("[name=amps]").fill("");
    assert.deepEqual((await json()).devices, kitOf.devices);
    // Documented facts with their source, and no guessed voltage for the lead.
    await part("hookLead2").locator("path").nth(5).click();
    const ports = page.locator("[data-ports]");
    await ports.locator("summary").click();
    assert.deepEqual(await ports.locator("[data-fact]").evaluateAll((l) => l.map((e) => e.dataset.fact)), ["gender", "maxAmps"]);
    assert.ok((await ports.locator("a").evaluateAll((l) => l.map((e) => e.href))).every((h) => h.startsWith("https://")));
    // Moving one instance leaves its twin alone.
    const box = await part("cableGland1").boundingBox();
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await page.mouse.down();
    await page.mouse.move(box.x + box.width / 2 + 40, box.y + box.height / 2 + 12, { steps: 5 });
    await page.mouse.up();
    now = await json();
    const at = (d, id) => { const x = d.devices.find((x) => x.id === id); return [x.x, x.y]; };
    assert.notDeepEqual(at(now, "cableGland1"), at(kitOf, "cableGland1"));
    assert.deepEqual(at(now, "cableGland2"), at(kitOf, "cableGland2"));
    const undo = page.getByRole("button", { name: "Undo", exact: true });
    for (let i = 0; i < 8 && JSON.stringify(await json()) !== JSON.stringify(kitOf); i++) await undo.click();
    await exported();
    await page.getByRole("button", { name: "Schematic", exact: true }).click();
    const sheet = page.locator("svg[data-schematic]").first();
    await sheet.waitFor();
    assert.deepEqual((await sheet.locator("[data-part]").evaluateAll((l) => l.map((e) => e.dataset.part))).sort(), ["diode1", "diode2", "fuse1", "fuse2", "supply", "tvs1", "tvs2"]);
    // The bar of a diode symbol stands on the side where K is printed.
    for (const id of ["diode1", "diode2", "tvs1"]) {
      const symbol = sheet.locator(`[data-part="${id}"]`);
      const [bar, k] = await Promise.all([
        symbol.locator("[data-cathode]").evaluate((e) => {
          const box = e.getBoundingClientRect(), m = e.getScreenCTM();
          const x = e.getPointAtLength(14).matrixTransform(m).x;
          return x < box.x + box.width / 2 ? "left" : "right";
        }),
        symbol.evaluate((e, id) => {
          const body = e.querySelector("rect").getBoundingClientRect();
          const text = e.querySelector(`[data-row="${id}:K"] text`).getBoundingClientRect();
          return text.x + text.width / 2 < body.x + body.width / 2 ? "left" : "right";
        }, id),
      ]);
      assert.equal(bar, k, id);
    }
    assert.deepEqual(await sheet.locator('[data-part^="diode"] [data-cathode]').evaluateAll((l) => l.map((e) => e.dataset.cathode)), ["right", "right"]);
    if (process.env.SEN_SHOT) await page.screenshot({ path: process.env.SEN_SHOT + "-kitsheet.png" });
    await page.getByRole("button", { name: "Schematic", exact: true }).click();
    console.log("Accessories twice, polarity, ratings, facts and schematic verified");
  },
});
// Compare a proposal with a recorded bench and turn the difference into a guide.
const bench = { ...structuredClone(gravity), kind: "current-state", requiredNets: undefined };
bench.wires[0].to = "rx:test";
bench.wires.push({ id: "extra", kind: "circuit", from: "board:a40", to: "board:a50", color: "#aa72ff" });
bench.devices.push({ id: "gone", type: "sen0601", x: -500, y: 900 });
const asked = [];
let recorded = bench;
await reviewInBrowser(gravity, {
  url,
  async prepare(page) {
    await prepare(page);
    await page.route("**/api/state/current", (r) => {
      asked.push(r.request().method());
      return r.fulfill({ json: recorded, headers: { ETag: '"' + "a".repeat(64) + '"' } });
    });
    await page.route("**/api/assembly", (r) => {
      const { diagram, step } = r.request().postDataJSON();
      assert.deepEqual([diagram, step], [gravity, undefined]);
      asked.push(assembly(bench, diagram).steps.length);
      return r.fulfill({ status: 201, json: { browserUrl: "http://localhost/preview/" + "b".repeat(32) } });
    });
  },
  async inspect(page, download, exported) {
    const open = page.getByRole("button", { name: "Compare with the bench" });
    await open.click();
    const panel = page.locator("[data-changes]");
    const rows = panel.locator("li");
    await rows.first().waitFor();
    assert.deepEqual((await rows.evaluateAll((l) => l.map((e) => e.dataset.kind + " " + e.dataset.change))).sort(), ["device removed", "wire removed", "wire rewired"]);
    const marks = page.locator("[data-mark]");
    assert.equal(await marks.count(), 3);
    for (let i = 0; i < 3; i++) {
      const button = rows.nth(i).locator("button");
      await button.click();
      assert.equal(await button.getAttribute("aria-pressed"), "true");
      assert.equal(await page.locator('[data-mark][data-on="true"]').count(), 1);
      const sign = await marks.nth(i).locator("text").textContent();
      assert.ok((await button.textContent()).startsWith(sign) && /^[+−≠]\d$/.test(sign));
      const [box, view] = [await marks.nth(i).boundingBox(), await page.locator(".workspace .canvas").boundingBox()];
      assert.ok(box.x + box.width > view.x && box.x < view.x + view.width && box.y + box.height > view.y && box.y < view.y + view.height, sign + " is off the canvas");
    }
    assert.deepEqual((await marks.evaluateAll((l) => l.map((e) => e.dataset.shape))).sort(), ["changed", "removed", "removed"]);
    if (process.env.SEN_SHOT) await page.screenshot({ path: process.env.SEN_SHOT + "-compare.png" });
    for (const lang of ["ru", "de", "es", "en"]) {
      await page.locator("header .lang").selectOption(lang);
      const text = await panel.textContent();
      assert.doesNotMatch(text, /change\./);
      assert.equal(/Changes from the bench/.test(text), lang === "en");
    }
    await exported();
    await panel.getByRole("button", { name: "Create assembly guide" }).click();
    assert.match(await panel.locator("[data-assembly]").getAttribute("href"), /\/preview\/b+$/);
    await panel.getByRole("button", { name: "Close" }).click();
    assert.equal(await marks.count(), 0);
    assert.equal(asked[0], "GET");
    assert.ok(asked.length === 2 && asked[1] > 3, "The bench state is only read");
    // Every part is new against an empty record. No number may cover another.
    recorded = { ...bench, devices: [], wires: [] };
    await open.click();
    await rows.first().waitFor();
    const boxes = await marks.locator("> g").evaluateAll((l) => l.map((e) => e.getBoundingClientRect().toJSON()));
    assert.equal(boxes.length, gravity.devices.length + gravity.wires.length);
    boxes.forEach((a, i) => boxes.slice(i + 1).forEach((b) =>
      assert.ok(a.right <= b.left || b.right <= a.left || a.bottom <= b.top || b.bottom <= a.top, "Change numbers overlap")));
    assert.match(await panel.textContent(), /real wiring is unknown/);
    await panel.getByRole("button", { name: "Close" }).click();
    console.log("Comparison list, marks, languages and assembly request verified");
  },
});
const guideOf = assembly(bench, gravity);
await reviewInBrowser(guideOf, {
  url, prepare,
  async inspect(page) {
    const steps = page.locator(".steps select");
    assert.equal(await steps.locator("option").count(), guideOf.steps.length);
    for (let i = 0; i < guideOf.steps.length; i++) {
      await steps.selectOption(String(i));
      assert.match(await page.locator(".steps .power").textContent(), /OFF/);
      assert.equal(await page.locator(".guideBody h1").textContent(), guideOf.steps[i].title.en);
      if (process.env.SEN_SHOT && [1, 2].includes(i)) await page.screenshot({ path: process.env.SEN_SHOT + "-asm" + i + ".png" });
    }
    console.log("Assembly guide opens with every step and power off");
  },
});
// Findings are visible, lead to their contacts and keep a reviewed reason in the file.
await reviewInBrowser(gravity, {
  url, prepare,
  async inspect(page, download, exported) {
    const json = async () => JSON.parse(await download("JSON"));
    const erc = page.locator("[data-erc]");
    assert.match(await erc.locator("> summary").textContent(), /Electrical check.*Risk 2.*Unknown 2.*Not checked 10/);
    await erc.locator("> summary").click();
    assert.match(await erc.locator("[data-coverage]").textContent(), /10 \/ 10/);
    const open = erc.locator('> ul > [data-finding="native-usb"]');
    assert.equal(await open.count(), 2);
    const row = open.first().locator("button").first();
    await row.click();
    assert.equal(await row.getAttribute("aria-pressed"), "true");
    const wire = (id) => page.locator(`[data-t="wire"][data-id="${id}"]`);
    const lit = (id) => wire(id).locator('path[stroke="#44f5cc"]').count();
    assert.deepEqual([await lit(gravity.wires[0].id), await lit(gravity.wires[3].id)], [1, 0]);
    if (process.env.SEN_SHOT) await page.screenshot({ path: process.env.SEN_SHOT + "-erc.png" });
    await row.click();
    assert.equal(await lit(gravity.wires[0].id), 0);
    await open.first().getByRole("button", { name: "Mark as reviewed" }).click();
    await erc.getByRole("textbox").fill("USB-JTAG is off in firmware");
    await erc.getByRole("button", { name: "Confirm" }).click();
    assert.equal(await open.count(), 1);
    const [x] = (await json()).exclusions;
    assert.deepEqual([x.code, x.contacts.sort(), x.reason], ["native-usb", ["esp:J3.13", "iso:T"], { en: "USB-JTAG is off in firmware" }]);
    await erc.locator("[data-reviewed] > summary").click();
    await erc.getByRole("button", { name: "Show again" }).click();
    assert.equal(await open.count(), 2);
    await exported();
    for (const lang of ["ru", "de", "es", "en"]) {
      await page.locator("header select").first().selectOption(lang);
      const text = await erc.textContent();
      assert.equal(/Electrical check|USB-JTAG uses this pin/.test(text), lang === "en", lang);
      assert.doesNotMatch(text, /severity\.|certainty\./);
    }
    console.log("Electrical findings, highlight, reviewed reason and languages verified");
  },
});
await reviewInBrowser(gravity, {
  url, prepare,
  async inspect(page, download, exported) {
    const json = async () => JSON.parse(await download("JSON"));
    const undo = page.getByRole("button", { name: "Undo", exact: true });
    const plug = page.locator('[data-t="device"][data-id="cable"] path').last();
    const pull = async (dx, dy) => {
      const b = await plug.boundingBox();
      const [x, y] = [b.x + b.width / 2, b.y + b.height / 2];
      await page.mouse.move(x, y);
      await page.mouse.down();
      await page.mouse.move(x + dx, y + dy, { steps: 8 });
      await page.mouse.up();
    };
    const cable = async () => (await json()).devices.find((x) => x.id === "cable");
    await pull(6, 5);
    assert.equal((await cable()).mount, "iso");
    await exported();
    await pull(0, 90);
    const out = await json();
    assert.equal(out.devices.find((x) => x.id === "cable").mount, undefined);
    // Only the bend beside the plug travels with it.
    for (const [i, w] of out.wires.entries()) {
      const { via, ...rest } = gravity.wires[i];
      assert.deepEqual({ ...w, via: undefined }, { ...rest, via: undefined });
      assert.deepEqual(w.via.slice(1), via.slice(1));
      assert.ok(w.via[0][1] > via[0][1]);
    }
    await pull(0, -88);
    assert.deepEqual(await cable(), gravity.devices.find((x) => x.id === "cable"));
    const socket = page.locator("select[name=socket]");
    await socket.selectOption("");
    assert.equal((await cable()).mount, undefined);
    await socket.selectOption("iso");
    assert.deepEqual(await json(), gravity);
    // Move the green end from its pin into open space. It stays a female end.
    await page.locator('.plug[data-t="pin"][data-id="tx:test"]').hover();
    await page.mouse.down();
    const b = await page.locator('[data-t="device"][data-id="iso"]').boundingBox();
    await page.mouse.move(b.x - 120, b.y + b.height / 2, { steps: 8 });
    await page.locator('[data-snap="loose"][data-blocked="false"]').waitFor();
    await page.mouse.up();
    const free = await json();
    const end = free.devices.at(-1);
    assert.deepEqual([end.type, end.connector], ["loose", "socket"]);
    assert.deepEqual([free.wires[0].from, free.wires[0].to], ["cable:green", end.id + ":test"]);
    assert.ok(await page.locator('select[data-end="from"]').isDisabled());
    await undo.click();
    for (let i = 0; i < 4 && JSON.stringify(await json()) !== JSON.stringify(gravity); i++) await undo.click();
    await checkImages(page, download, gravity);
    console.log("Gravity cable plug, unplug, selector and free end verified");
  },
});
await reviewInBrowser(gravity, {
  url, prepare,
  async inspect(page, download, exported) {
    const part = (id) => page.locator(`[data-t="device"][data-id="${id}"]`);
    const opacity = (id) => part(id).getAttribute("opacity").then(Number);
    assert.equal(await page.locator('[data-wire-label="cable-green"] text').textContent(), "UART TX · GPIO18");
    const bar = page.locator(".zoom");
    await bar.getByRole("button", { name: "Labels" }).click();
    assert.equal(await page.locator("[data-wire-label]").count(), 0);
    await bar.getByRole("button", { name: "Labels" }).click();
    await bar.getByRole("button", { name: "Focus" }).click();
    assert.equal(await opacity("board"), 1);
    await part("iso").locator("text", { hasText: "Gravity" }).first().click();
    assert.equal(await opacity("esp"), 1);
    assert.ok(await opacity("board") < 1);
    assert.match(await page.locator("[data-chain]").textContent(), /ESP32.*DFR0845/);
    assert.match(await page.locator("[data-proofs]").textContent(), /4 only drawn/);
    await bar.getByRole("button", { name: "Focus" }).click();
    await exported();
    // A preview changes nothing. Applying is a single undo.
    const tidy = page.getByRole("button", { name: "Tidy layout" });
    await tidy.click();
    await page.locator("[data-tidy]").waitFor();
    await page.getByLabel("Move parts outside the breadboard").uncheck();
    await page.getByRole("button", { name: "Cancel" }).click();
    await page.locator("[data-tidy]").waitFor({ state: "detached" });
    await exported();
    await tidy.click();
    await page.getByLabel("Also reroute jumpers on the breadboard").check();
    await page.getByRole("button", { name: "Apply", exact: true }).click();
    await page.locator("[data-tidy]").waitFor({ state: "detached" });
    const out = JSON.parse(await download("JSON"));
    const ends = (d) => d.wires.map((w) => [w.id, w.from, w.to]);
    assert.deepEqual(ends(out), ends(gravity));
    const undo = page.getByRole("button", { name: "Undo", exact: true });
    if (await undo.isEnabled()) await undo.click();
    await exported();
    console.log("Wire labels, focus, chain summary, tidy preview, apply and undo verified");
  },
});
const module = { ...empty({ en: "Module", ru: "Модуль" }), kind: "temporary", devices: [{ id: "iso", type: "dfr0845", x: 0, y: 0, rotation: 90 }] };
await reviewInBrowser(module, {
  url, prepare,
  async inspect(page, download) {
    await page.locator('[data-t="device"][data-id="iso"] text').first().click();
    await page.getByRole("button", { name: "Plug in the supplied 4-wire cable" }).click();
    let d = JSON.parse(await download("JSON"));
    assert.equal(d.wires.length, 4);
    assert.equal(d.devices.length, 6);
    assert.deepEqual([d.devices[1].mount, d.devices[1].rotation], ["iso", 90]);
    await page.getByRole("button", { name: "Remove device" }).click();
    d = JSON.parse(await download("JSON"));
    assert.deepEqual([d.devices.length, d.wires.length], [1, 0]);
    const undo = page.getByRole("button", { name: "Undo", exact: true });
    await undo.click();
    await undo.click();
    console.log("Supplied cable added and removed as one unit");
  },
});
await reviewInBrowser({ ...empty({ en: "Library", ru: "Каталог" }), kind: "temporary" }, {
  url, prepare,
  async inspect(page) {
    await page.locator("[data-part]").first().or(page.getByRole("button", { name: /Add component/ })).first().click();
    await page.locator('[data-part="dcJackScrew"]').waitFor();
    for (const [type, m] of Object.entries(catalog)) {
      const art = page.locator(`[data-part="${type}"] svg`);
      assert.ok(await art.locator("path, rect, text").count() > 1, "Empty library drawing " + type);
      if (!m.panel) assert.ok(await art.locator(":scope > g > circle").count() >= m.pins.length, type);
    }
    console.log("Library drawings verified", Object.keys(catalog).length);
    const found = () => page.locator("[data-part]").evaluateAll((l) => l.map((e) => e.dataset.part));
    for (const [type, words, chip] of [
      ["bq25185", ["#6091", "6091", "bq25185", "BQ25185", "adafruit 6091 bq25185"], "Adafruit #6091 · IC on the board: TI BQ25185"],
      ["tps63070", ["COM-15208", "15208", "TPS63070", "sparkfun tps63070"], "SparkFun COM-15208 · IC on the board: TI TPS63070"],
    ]) {
      for (const word of words) {
        await page.getByPlaceholder("Search components").fill(word);
        assert.deepEqual(await found(), [type], word);
      }
      const card = page.locator(`[data-part="${type}"]`);
      assert.ok((await card.textContent()).includes("Breakout board: " + chip));
      await card.click();
      const spot = await page.locator(".workspace .canvas").boundingBox();
      await page.mouse.click(spot.x + spot.width / 2, spot.y + spot.height / 2);
      const variant = page.locator(`dialog.variantPicker[data-type="${type}"]`);
      if (await variant.isVisible()) await variant.getByRole("button", { name: "Keep as placed" }).click();
      const placed = page.locator(`.workspace [data-t="device"][data-id="${type}1"]`);
      assert.ok((await placed.locator("title").first().textContent()).includes(chip));
      assert.ok((await page.locator("aside [data-ic]").textContent()).includes(chip));
      const [chipBox, sizeBox] = await Promise.all(["[data-ic]", "[data-size]"].map((s) => page.locator("aside " + s).boundingBox()));
      assert.ok(sizeBox.y >= chipBox.y + chipBox.height - 1, "The size starts on its own line");
      if (process.env.IC_SHOT) await page.screenshot({ path: process.env.IC_SHOT + type + ".png" });
      await page.getByRole("button", { name: "Undo", exact: true }).click();
      await page.getByRole("button", { name: "Add component", exact: true }).click();
    }
    // A family asks for its variant in a second step and draws it.
    const place = async (type) => {
      if (!(await page.getByPlaceholder("Search components").isVisible()))
        await page.getByRole("button", { name: "Add component", exact: true }).click();
      await page.getByPlaceholder("Search components").fill(type);
      await page.locator(`[data-part="${type}"]`).click();
      const spot = await page.locator(".workspace .canvas").boundingBox();
      await page.mouse.click(spot.x + spot.width / 2, spot.y + spot.height / 2);
      const picker = page.locator(`dialog.variantPicker[data-type="${type}"]`);
      await picker.waitFor();
      return picker;
    };
    let picker = await place("resistor");
    assert.equal(await picker.locator("[data-bands]").getAttribute("data-bands"), "brown black orange gold");
    await picker.locator('select[name="figures"]').selectOption("47");
    await picker.locator('select[name="decade"]').selectOption("1000");
    assert.equal(await picker.locator("[data-bands]").getAttribute("data-bands"), "yellow violet red gold");
    assert.equal(await picker.locator(".variantPreview [data-band]").count(), 4);
    await picker.getByRole("button", { name: "Apply" }).click();
    await picker.waitFor({ state: "hidden" });
    const bands = await page.locator('.workspace [data-t="device"][data-id="R1"] [data-band]').evaluateAll((l) => l.map((e) => e.dataset.band));
    assert.deepEqual(bands, ["yellow", "violet", "red", "gold"]);
    assert.equal(await page.locator('aside select[name="variant.tolerance"]').inputValue(), "5");
    // The choice is its own edit: one undo restores 10 kΩ, the next removes R1.
    await page.getByRole("button", { name: "Undo", exact: true }).click();
    assert.deepEqual(await page.locator('.workspace [data-t="device"][data-id="R1"] [data-band]').evaluateAll((l) => l.map((e) => e.dataset.band)), ["brown", "black", "orange", "gold"]);
    await page.getByRole("button", { name: "Undo", exact: true }).click();
    picker = await place("battery");
    await picker.locator('select[name="size"]').selectOption("AAA");
    await picker.getByRole("button", { name: "Apply" }).click();
    await picker.waitFor({ state: "hidden" });
    const cell = page.locator('.workspace [data-t="device"][data-id="BT1"]');
    assert.ok((await cell.textContent()).includes("AAA · 1.5 V"));
    await page.getByRole("button", { name: "Undo", exact: true }).click();
    await page.getByRole("button", { name: "Undo", exact: true }).click();
    console.log("Board numbers and chips found, shown and kept apart; variant step verified for resistor and battery");
  },
});
// A bare module on a board outline: geometry, planned nets, checks and dragging.
const productionBoard = JSON.parse(readFileSync("fixtures/production-esp32c3-mini.json"));
const recordedBench = { ...JSON.parse(readFileSync("fixtures/gravity-cable.json")), kind: "current-state" };
await reviewInBrowser(productionBoard, {
  url,
  async prepare(page) {
    await prepare(page);
    await page.route("**/api/state/current", (r) => r.request().method() === "GET" ? r.fulfill({ json: recordedBench, headers: { etag: '"' + "a".repeat(64) + '"' } }) : r.abort());
  },
  async inspect(page, download, exported) {
    const json = async () => JSON.parse(await download("JSON"));
    const part = (id) => page.locator(`.workspace [data-t="device"][data-id="${id}"]`);
    const wire = (id) => page.locator(`.workspace [data-t="wire"][data-id="${id}"]`);
    const center = async (l) => { const b = await l.boundingBox(); return [b.x + b.width / 2, b.y + b.height / 2]; };
    if (process.env.PCB_SHOT) await page.screenshot({ path: process.env.PCB_SHOT + "board.png" });
    // Rendered pads keep the pitch of the land pattern in proportion to the outline.
    const pads = part("U1").locator('[data-t="pin"]');
    assert.equal(await pads.count(), 53);
    const spot = async (id) => center(part("U1").locator(`[data-t="pin"][data-id="U1:${id}"] > circle`).last());
    const outline = await part("PCB1").locator("rect").first().evaluate((e) => e.getBoundingClientRect().toJSON());
    const perMm = outline.width / 64;
    assert.ok(Math.abs(outline.height / perMm - 44) < 0.1);
    const [a, b, c, e] = [await spot(1), await spot(2), await spot(35), await spot(12)];
    assert.ok(Math.abs((b[1] - a[1]) / perMm - 0.8) < 0.03, "Pad pitch");
    assert.ok(Math.abs((c[0] - a[0]) / perMm - 11.8) < 0.05, "Row distance");
    assert.ok(Math.abs((e[1] - a[1]) / perMm - 8.9) < 0.05, "Lower row");
    assert.ok(await part("U1").locator("[data-clearance]").count(), "Clearance on the outline");
    // Nets of the board are dashed and say what they are. Wires off the board are not.
    const planned = await page.locator('.workspace [data-t="wire"][data-planned]').evaluateAll((l) => l.map((x) => x.dataset.id));
    assert.equal(planned.length, productionBoard.wires.length - 2);
    assert.ok(await wire(planned[0]).locator("path[stroke-dasharray]").count());
    assert.match(await wire(planned[0]).locator("title").first().textContent(), /Same net, not a routed trace/);
    const outside = productionBoard.wires.find((w) => w.to === "iso:T").id;
    assert.equal(await wire(outside).getAttribute("data-planned"), null);
    assert.match(await page.locator("footer").textContent(), /Same net, not a routed trace/);
    // Requirements, then the comparison with the recorded development board.
    const check = page.locator("[data-production]");
    await check.locator("summary").first().click();
    const status = (id) => check.locator(`[data-need="${id}"]`).getAttribute("data-status");
    assert.deepEqual([await status("supply"), await status("delay"), await status("antenna")], ["drawn", "value", "drawn"]);
    assert.equal(await check.locator('[data-level="required"] [data-need]').count(), 9);
    assert.match(await check.textContent(), /not a verified circuit/);
    await check.getByRole("button", { name: "Compare pins with the recorded bench" }).click();
    await check.locator('[data-move="moved"]').first().waitFor();
    assert.deepEqual((await check.locator("[data-move]").allTextContents()).map((t) => t.replace(/ other pin$/, "")), ["DFRobot DFR0845 · T: GPIO18 ⇒ GPIO4", "DFRobot DFR0845 · R: GPIO19 ⇒ GPIO3"]);
    if (process.env.PCB_SHOT) await page.screenshot({ path: process.env.PCB_SHOT + "check.png" });
    for (const lang of ["ru", "de", "es", "en"]) {
      await page.locator("header .lang").selectOption(lang);
      assert.ok(await page.locator("aside").first().evaluate((x) => x.scrollWidth <= x.clientWidth), lang);
    }
    // Choosing the open value closes the gap. Undo brings the draft back.
    const pick = async (id) => { const [x, y] = await center(part(id).locator("rect").last()); await page.mouse.click(x, y); await page.locator("aside .deviceEdit").waitFor({ state: "attached" }); };
    await pick("C3");
    await page.locator("aside input[name=farads]").fill("1");
    await page.locator("aside input[name=farads]").press("Tab");
    assert.equal(await status("delay"), "drawn");
    assert.equal((await json()).devices.find((x) => x.id === "C3").farads, 1e-6);
    const undo = page.getByRole("button", { name: "Undo", exact: true });
    await undo.click();
    // Dragging a part off the outline and back changes only its place.
    const drag = async (id, dx, dy) => {
      const [x, y] = await center(part(id).locator("rect").last());
      await page.mouse.move(x, y); await page.mouse.down(); await page.mouse.move(x + dx / 2, y + dy / 2); await page.mouse.move(x + dx, y + dy); await page.mouse.up();
    };
    await drag("C3", 0, outline.height);
    assert.equal((await json()).devices.find((x) => x.id === "C3").carrier, undefined);
    assert.match(await page.locator("aside [data-placed]").textContent(), /Not on a PCB outline/);
    await undo.click();
    // Moving the outline carries its parts, the external module stays.
    const before = await json();
    const corner = [outline.x + outline.width * 0.6, outline.y + outline.height * 0.12];
    await page.mouse.move(...corner); await page.mouse.down(); await page.mouse.move(corner[0] + 30, corner[1] + 20); await page.mouse.move(corner[0] + 60, corner[1] + 40); await page.mouse.up();
    const after = await json();
    const delta = (id) => { const [p, q] = [before, after].map((d) => d.devices.find((x) => x.id === id)); return [q.x - p.x, q.y - p.y]; };
    assert.ok(delta("PCB1")[0] > 0);
    assert.deepEqual(delta("U1"), delta("PCB1"));
    assert.deepEqual(delta("iso"), [0, 0]);
    await undo.click();
    await page.mouse.click(...corner);
    await page.locator("aside input[name=boardWidth]").fill("80");
    await page.locator("aside input[name=boardWidth]").press("Tab");
    assert.deepEqual((await json()).devices[0].outline, [80, 44]);
    await undo.click();
    // The schematic draws the module and its capacitors from the same nets.
    await page.getByRole("button", { name: "Schematic", exact: true }).first().click();
    const sheet = page.locator("[data-part]");
    assert.ok((await sheet.evaluateAll((l) => l.map((x) => x.dataset.part))).includes("U1"));
    assert.equal(await page.locator("[data-capacitor]").count(), 4);
    if (process.env.PCB_SHOT) await page.screenshot({ path: process.env.PCB_SHOT + "sheet.png" });
    await page.getByRole("button", { name: "Schematic", exact: true }).first().click();
    await exported();
    console.log("Production module, board outline, planned nets, checks and pin comparison verified");
  },
});
// A module dropped on a BB830 stays loose, the development board next to it plugs in.
await reviewInBrowser({
  ...empty({ en: "No insertion", ru: "Без вставки" }), kind: "temporary",
  devices: [{ id: "bd", type: "bb830", x: 0, y: 400 }, { id: "U1", type: "esp32c3mini1", x: 300, y: 0 }, { id: "U2", type: "esp32c3wroom02", x: 700, y: 0 }],
}, {
  url, prepare,
  async inspect(page, download, exported) {
    for (const id of ["U1", "U2"]) {
      const g = page.locator(`.workspace [data-t="device"][data-id="${id}"] rect`).nth(1);
      const b = await g.boundingBox(), board = await page.locator('.workspace [data-t="device"][data-id="bd"]').boundingBox();
      const from = [b.x + b.width / 2, b.y + b.height * 0.2];
      await page.mouse.move(...from); await page.mouse.down(); await page.mouse.move(from[0], from[1] + 40); await page.mouse.move(from[0], board.y + board.height / 2); await page.mouse.up();
      const d = JSON.parse(await download("JSON")).devices.find((x) => x.id === id);
      assert.deepEqual([d.mount, d.carrier, d.evidence], [undefined, undefined, undefined]);
      assert.match(await page.locator("aside").first().textContent(), /Not on a PCB outline/);
    }
    for (let i = 0; i < 2; i++) await page.getByRole("button", { name: "Undo", exact: true }).click();
    await exported();
    console.log("Bare modules cannot be inserted into a breadboard");
  },
});
// Soldered boards: both sides, joints, links, seats, undo and exports.
const solderedPlan = JSON.parse(readFileSync("fixtures/soldered-gravity.json"));
const solderTool = (page, tool) => page.locator(`.solderTools [data-tool="${tool}"]`).click();
const solderHole = (page, hole) => page.locator(`.solderView [data-hole="${hole}"]`).click();
const solderPoint = (page, hole) => page.locator(`.solderView [data-hole="${hole}"] > circle`).last().evaluate((e) => [e.cx.baseVal.value, e.cy.baseVal.value]);
await reviewInBrowser(solderedPlan, {
  url, prepare,
  async inspect(page, download, exported) {
    const shot = async (name) => process.env.SOLDER_SHOT && page.screenshot({ path: process.env.SOLDER_SHOT + name + ".png" });
    const json = async () => JSON.parse(await download("JSON"));
    const joints = (d) => d.devices.find((x) => x.id === "PB1").joints.map((j) => j.hole);
    await shot("canvas");
    assert.equal(await page.locator('.workspace [data-link-side="bottom"]').count(), 2);
    await page.getByRole("button", { name: "Both sides", exact: true }).click();
    const picture = page.locator(".solderView svg");
    assert.equal(await picture.getAttribute("data-solder-side"), "top");
    assert.equal(await page.locator(".solderView [data-hole]").count(), 420);
    assert.equal(await page.locator(".solderView [data-joint]").count(), 42);
    assert.equal(await page.locator(".solderView [data-copper]").count(), 0);
    const top = Object.fromEntries(await Promise.all(["a1", "a30", "j14", "T+1", "B-30"].map(async (h) => [h, await solderPoint(page, h)])));
    await shot("top");
    await page.locator(".solderTools [name=bottom]").click();
    assert.equal(await picture.getAttribute("data-solder-side"), "bottom");
    // 512 units wide. Columns mirror, rows stay, names stay.
    for (const [hole, [x, y]] of Object.entries(top)) assert.deepEqual(await solderPoint(page, hole), [512 - x, y], hole);
    assert.equal(await page.locator(".solderView [data-copper]").count(), 1);
    const [left, right] = await Promise.all(["a30", "a1"].map((h) => page.locator(`.solderView [data-hole="${h}"]`).boundingBox()));
    assert.ok(left.x < right.x, "Column 30 is on the left from below");
    assert.equal(await page.locator('.solderView [data-link="plus"]').getAttribute("data-here"), "true");
    assert.equal(await page.locator('.solderView [data-link="rx"]').getAttribute("data-here"), "false");
    await shot("bottom");
    // A joint comes off and goes on again by clicks on the solder side.
    const before = await json();
    const undo = page.getByRole("button", { name: "Undo", exact: true });
    const redo = page.getByRole("button", { name: "Redo", exact: true });
    const panel = page.locator("[data-solder-panel]");
    assert.match(await panel.locator("summary").textContent(), /Open nets 0 · Not soldered 0/);
    await solderTool(page, "joint");
    await solderHole(page, "a3");
    assert.deepEqual(joints(await json()), joints(before).filter((h) => h !== "a3"));
    assert.match(await panel.locator("summary").textContent(), /Open nets 1 · Not soldered 1/);
    await undo.click();
    assert.deepEqual(await json(), before);
    await redo.click();
    await solderTool(page, "all");
    assert.deepEqual(joints(await json()).sort(), joints(before).sort());
    await undo.click();
    await undo.click();
    // A bridge joins neighbours only. Here it makes a wrong joint between two nets.
    await solderTool(page, "bridge");
    await solderHole(page, "c20");
    await solderHole(page, "c23");
    assert.match(await page.locator(".solderInfo").textContent(), /only reaches the next hole/);
    await solderHole(page, "c25");
    await solderHole(page, "c26");
    const bridged = (await json()).wires.at(-1);
    assert.deepEqual([bridged.from, bridged.to, bridged.side, bridged.link], ["PB1:c25", "PB1:c26", "bottom", "bridge"]);
    assert.match(await page.locator(".erc").last().textContent(), /Joined, but the intended nets keep them apart/);
    await panel.locator("summary").click();
    assert.equal(await panel.locator('[data-net="joined"]').count(), 1);
    await undo.click();
    // Wires remember side and kind. Selecting one allows removing it.
    await solderTool(page, "bare");
    await solderHole(page, "c17");
    await solderHole(page, "c19");
    await page.locator(".solderTools [name=top]").click();
    await solderTool(page, "insulated");
    await solderHole(page, "d17");
    await solderHole(page, "d19");
    const [one, two] = (await json()).wires.slice(-2);
    assert.deepEqual([one.side, one.link, two.side, two.link], ["bottom", "bare", "top", "insulated"]);
    await solderTool(page, "select");
    // Between two holes the wire itself is the target.
    const [p, q] = await Promise.all(["d17", "d18"].map((h) => page.locator(`.solderView [data-hole="${h}"] > circle`).last().boundingBox()));
    await page.mouse.click((p.x + q.x + q.width) / 2, p.y + p.height / 2);
    await page.locator("aside .wireEditAnchor").waitFor({ state: "attached" });
    await page.keyboard.press("Delete");
    assert.ok(!(await json()).wires.some((w) => w.id === two.id));
    await undo.click();
    await undo.click();
    await undo.click();
    // Evidence of one joint is set by a person and survives the file.
    await solderHole(page, "a3");
    assert.equal(await page.locator("[data-hole-info]").getAttribute("data-hole-info"), "a3");
    await page.locator(".solderInfo select").selectOption("verified");
    assert.equal((await json()).devices[0].joints.find((j) => j.hole === "a3").evidence, "verified");
    await undo.click();
    for (const lang of ["ru", "de", "es", "en"]) {
      await page.locator("header .lang").selectOption(lang);
      assert.ok(await page.locator("aside").first().evaluate((x) => x.scrollWidth <= x.clientWidth), lang);
      if (lang === "ru") await shot("ru");
    }
    // Back on the canvas a part takes another hole by name, without a joint.
    await page.getByRole("button", { name: "Both sides", exact: true }).click();
    const j1 = page.locator('.workspace [data-t="device"][data-id="J1"]');
    // Wires cross the header, so take a point where it is really on top.
    await page.mouse.click(...(await j1.evaluate((g) => {
      const { left, top, width, height } = g.getBoundingClientRect();
      for (let y = top; y < top + height; y += 2)
        for (let x = left; x < left + width; x += 2) {
          const hit = document.elementFromPoint(x, y)?.closest("[data-t]");
          if (hit === g) return [x, y];
        }
    })));
    const field = page.locator("[data-solder-seat] input[name=solderHole]");
    assert.equal(await field.inputValue(), "a25");
    await field.fill("c20");
    await field.press("Tab");
    assert.match(await panel.locator("summary").textContent(), /Open nets 4 · Not soldered 4/);
    await undo.click();
    assert.deepEqual(await json(), before);
    // Pictures of both sides, list and checklist.
    await page.getByRole("button", { name: "Export", exact: true }).click();
    const dialog = page.locator(".exportDialog");
    assert.deepEqual(await dialog.locator("[name=content] option").allTextContents(), ["Wiring", "Schematic", "Component side", "Solder side"]);
    const read = async (button) => {
      const [file] = await Promise.all([page.waitForEvent("download"), button.click()]);
      return [file.suggestedFilename(), readFileSync(await file.path(), "utf8")];
    };
    const [csvName, csv] = await read(dialog.locator("[name=parts]"));
    assert.match(csvName, /-parts\.csv$/);
    assert.match(csv, /Adafruit Perma-Proto half-size/);
    const [, list] = await read(dialog.locator("[name=checklist]"));
    assert.match(list, /- \[ \] .*Continuity: /);
    await dialog.locator("[name=content]").selectOption("solder-side");
    const [svgName, svg] = await read(dialog.getByRole("button", { name: "SVG", exact: true }));
    assert.match(svgName, /-solder-side\.svg$/);
    assert.match(svg, /data-side="bottom"/);
    assert.match(svg, /data-copper/);
    await page.getByRole("button", { name: "Export", exact: true }).click();
    await dialog.locator("[name=content]").selectOption("component-side");
    const [, front] = await read(dialog.getByRole("button", { name: "SVG", exact: true }));
    assert.match(front, /data-side="top"/);
    assert.ok(!front.includes("data-copper"));
    await exported();
    console.log("Soldered board sides, joints, links, seats, undo, languages and exports verified");
  },
});
// Stripboard: cuts on both sides, strip length, module seat, mounting holes.
await reviewInBrowser(JSON.parse(readFileSync("fixtures/soldered-strip.json")), {
  url,
  prepare,
  async inspect(page, download) {
    const shot = async (name) => process.env.SOLDER_SHOT && page.screenshot({ path: process.env.SOLDER_SHOT + name + ".png" });
    const json = async () => JSON.parse(await download("JSON"));
    const board = (d) => d.devices.find((x) => x.id === "PB1");
    const undo = page.getByRole("button", { name: "Undo", exact: true });
    const panel = page.locator("[data-solder-panel] summary");
    const before = await json();
    const both = page.getByRole("button", { name: "Both sides", exact: true });
    await shot("strip-canvas");
    await both.click();
    const cuts = () => page.locator(".solderView [data-cut]").evaluateAll((l) => l.map((g) => g.dataset.cut));
    assert.deepEqual(await cuts(), ["M16-M17", "L7"]);
    assert.equal(await page.locator(".solderView [data-drill]").count(), 4);
    await shot("strip-top");
    const spot = () => page.locator('.solderView [data-cut="L7"]').evaluate((g) => [g.transform.baseVal[0].matrix.e, g.transform.baseVal[0].matrix.f]);
    const [x, y] = await spot();
    await page.locator(".solderTools [name=bottom]").click();
    assert.deepEqual(await cuts(), ["M16-M17", "L7"]);
    const mirrored = await spot();
    assert.ok(Math.abs(mirrored[0] - (504 - x)) < 0.01 && mirrored[1] === y);
    await shot("strip-bottom");
    // A cut opens the net that ran over it. The same clicks take it back.
    await solderTool(page, "cut");
    await solderHole(page, "F14");
    await solderHole(page, "F16");
    assert.match(await page.locator(".solderInfo").textContent(), /between two neighbouring holes/);
    await solderHole(page, "F14");
    await solderHole(page, "F15");
    assert.deepEqual(board(await json()).cuts.at(-1), { between: ["F14", "F15"] });
    assert.match(await panel.textContent(), /Open nets 1/);
    await solderHole(page, "F15");
    await solderHole(page, "F14");
    assert.match(await panel.textContent(), /Open nets 0/);
    await solderHole(page, "G14");
    await solderHole(page, "G14");
    assert.deepEqual(board(await json()).cuts.at(-1), { hole: "G14" });
    await solderTool(page, "select");
    await solderHole(page, "G14");
    assert.match(await page.locator("[data-hole-info]").textContent(), /No pad left/);
    await page.locator("[data-cut-info] select").selectOption("observed");
    assert.equal(board(await json()).cuts.at(-1).evidence, "observed");
    for (let i = 0; i < 4; i++) await undo.click();
    assert.deepEqual(await json(), before);
    await both.click();
    // Select parts by their own spot on the canvas.
    const pickPart = async (id) => page.mouse.click(...(await page.locator(`.workspace [data-t="device"][data-id="${id}"]`).evaluate((g) => {
      const { left, top, width, height } = g.getBoundingClientRect();
      for (let y = top + 2; y < top + height; y += 2)
        for (let x = left + 2; x < left + width; x += 2) if (document.elementFromPoint(x, y)?.closest("[data-t]") === g) return [x, y];
    })));
    await pickPart("J1");
    const ways = page.locator("aside input[name=ways]");
    assert.equal(await ways.inputValue(), "5");
    await ways.fill("4");
    // Contact 5 belongs to a required net, so the strip keeps it.
    assert.equal(await ways.getAttribute("aria-invalid"), "true");
    await ways.fill("7");
    await ways.press("Tab");
    const longer = await json();
    assert.equal(longer.devices.find((x) => x.id === "J1").ways, 7);
    assert.match(await panel.textContent(), /Not soldered 2/);
    await undo.click();
    await pickPart("M1");
    const seat = page.locator("[data-solder-seat] input[name=solderHole]");
    assert.equal(await seat.inputValue(), "E18");
    await seat.fill("G18");
    await seat.press("Tab");
    assert.equal((await json()).devices.find((x) => x.id === "M1").mount, "PB1");
    assert.match(await panel.textContent(), /Open nets [1-9]/);
    await undo.click();
    assert.deepEqual(await json(), before);
    await pickPart("PB1");
    const diameter = page.locator("aside input[name=drillMm]");
    assert.equal(await diameter.inputValue(), "3.18");
    await diameter.fill("");
    await diameter.press("Tab");
    assert.equal(board(await json()).drills, undefined);
    await diameter.fill("3");
    await diameter.press("Tab");
    assert.deepEqual(board(await json()).drills, [[4, 4, 3], [76, 4, 3], [4, 46, 3], [76, 46, 3]]);
    await undo.click();
    await undo.click();
    assert.deepEqual(await json(), before);
    for (const lang of ["ru", "de", "es", "en"]) {
      await page.locator("header .lang").selectOption(lang);
      assert.ok(await page.locator("aside").first().evaluate((x) => x.scrollWidth <= x.clientWidth), lang);
      if (lang === "ru") await shot("strip-ru");
    }
    console.log("Cuts, strip length, module seat and mounting holes verified");
  },
});
// From the breadboard to an empty plan, then back to back with the original.
const acceptDialog = (d) => d.accept();
await reviewInBrowser(JSON.parse(readFileSync("fixtures/gravity-cable.json")), {
  url,
  async prepare(page) {
    await prepare(page);
    page.on("dialog", acceptDialog);
    await page.route("**/api/state/current", (r) => r.request().method() === "GET" ? r.fulfill({ json: recordedBench, headers: { etag: '"' + "a".repeat(64) + '"' } }) : r.abort());
  },
  async inspect(page, download) {
    const panel = page.locator("[data-solder-panel]");
    await panel.locator("summary").click();
    await panel.locator("[name=solderType]").selectOption("perfboard");
    await panel.locator("[name=solderW]").fill("100");
    await panel.locator("[name=solderH]").fill("60");
    await panel.getByRole("button", { name: "Plan a soldered board" }).click();
    await page.locator('.workspace [data-t="device"][data-id="PB1"]').waitFor();
    const plan = JSON.parse(await download("JSON"));
    assert.deepEqual([plan.devices[0].outline, plan.wires.length, plan.devices.some((x) => x.joints || x.type === "bb830")], [[100, 60], 0, false]);
    assert.match(await panel.locator("summary").textContent(), /Open nets 4/);
    if (!(await panel.locator("[data-unplaced]").isVisible())) await panel.locator("summary").click();
    assert.match(await panel.locator("[data-unplaced]").textContent(), /esp/);
    // Dragging the controller over the holes inserts it and joins nothing.
    const esp = await page.locator('.workspace [data-t="device"][data-id="esp"]').boundingBox();
    const pb = await page.locator('.workspace [data-t="device"][data-id="PB1"]').boundingBox();
    const grab = [esp.x + esp.width / 2, esp.y + esp.height * 0.55];
    await page.mouse.move(...grab);
    await page.mouse.down();
    await page.mouse.move(grab[0], grab[1] - 30);
    await page.mouse.move(pb.x + pb.width / 2, pb.y + pb.height / 2 + 3, { steps: 6 });
    await page.mouse.up();
    const placed = JSON.parse(await download("JSON"));
    assert.equal(placed.devices.find((x) => x.id === "esp").mount, "PB1");
    assert.equal(placed.devices[0].joints, undefined);
    assert.match(await panel.locator("summary").textContent(), /Open nets 4 · Not soldered 30/);
    await panel.getByRole("button", { name: "Compare with the recorded breadboard" }).click();
    const dialog = page.locator(".solderCompare");
    await dialog.waitFor();
    assert.equal(await dialog.locator(".still svg").count(), 2 + (await dialog.locator(".still .zoom svg").count()));
    assert.match(await dialog.locator("[data-report]").textContent(), /open: 4/);
    if (process.env.SOLDER_SHOT) await page.screenshot({ path: process.env.SOLDER_SHOT + "compare.png" });
    await dialog.getByRole("button", { name: "Close" }).click();
    // The review ends with the diagram it started from.
    await page.locator("header input[type=file]").setInputFiles({ name: "start.json", mimeType: "application/json", buffer: readFileSync("fixtures/gravity-cable.json") });
    await page.locator('.workspace [data-t="device"][data-id="PB1"]').waitFor({ state: "detached" });
    page.off("dialog", acceptDialog);
    console.log("Soldered plan from a breadboard, placement and comparison verified");
  },
});
// Selecting a whole part explains it. Selecting a contact still explains the contact.
const everyPart = {
  ...empty({ en: "Every part", ru: "Все детали" }), kind: "temporary",
  devices: registry.map(({ type }, i) => ({ id: "p" + i, type, x: (i % 6) * 1500, y: Math.floor(i / 6) * 1300, ...(type === "loose" && { connector: "socket" }) })),
};
await reviewInBrowser(everyPart, {
  url, prepare,
  async inspect(page) {
    const panel = page.locator("#controlHelp"), more = panel.getByRole("button", { name: "More", exact: true }), details = page.locator("#helpMore");
    const body = (id) => page.locator(`.workspace [data-t="device"][data-id="${id}"]`);
    const select = (id) => body(id).first().evaluate((g) => {
      const part = [...g.querySelectorAll("path, rect, circle")].find((e) => e.closest("[data-t]") === g && !e.dataset.control && !e.closest("[data-usb-power]")) || g;
      for (const name of ["pointerdown", "pointerup"]) part.dispatchEvent(new PointerEvent(name, { bubbles: true, button: 0, pointerId: 1 }));
    });
    const canvas = page.locator(".workspace .canvas svg").first();
    const size = async () => [await canvas.boundingBox(), await panel.boundingBox()];
    await select("p0");
    await more.waitFor();
    const before = await size();
    await more.click();
    await details.waitFor();
    assert.deepEqual(await size(), before, "Details must not move the canvas or the panel");
    for (const [i, lang] of ["en", "ru", "de", "es"].entries()) {
      await page.locator("header .lang").selectOption(lang);
      for (const [n, { type, overview }] of registry.entries()) {
        await select("p" + n);
        assert.equal((await panel.locator("[data-summary]").textContent()).trim(), overview.summary[i], type + " " + lang);
        assert.deepEqual(await details.locator("section p").allTextContents(), [overview.works[i], overview.uses[i], overview.care[i]], type + " " + lang);
        const link = panel.locator(".helpLinks a");
        const source = overviewFor({ type }, lang).source;
        assert.equal(await link.count(), source ? 1 : 0, type);
        if (source) assert.equal(await link.getAttribute("href"), source);
        assert.ok(await details.evaluate((e) => e.scrollWidth <= e.clientWidth && e.getBoundingClientRect().top >= 0), type + " " + lang);
      }
    }
    await page.locator("header .lang").selectOption("en");
    // Editing hints of the two parts that had one stay visible.
    await select("p" + registry.findIndex((p) => p.type === "resistor"));
    assert.match(await panel.textContent(), /Drag numbered tips/);
    await select("p" + registry.findIndex((p) => p.type === "probe"));
    assert.match(await panel.textContent(), /Drag the ground clip/);
    // A contact keeps its own help and closes the explanation of the part.
    const sensor = "p" + registry.findIndex((p) => p.type === "dfr0845");
    await select(sensor);
    if (process.env.HELP_SHOT) await page.screenshot({ path: process.env.HELP_SHOT + "open.png" });
    await page.locator(`.workspace [data-t="pin"][data-id="${sensor}:T"]`).first().dispatchEvent("pointerdown", { button: 0, pointerId: 1 });
    assert.match(await panel.locator(".helpText").textContent(), /UART T · from controller TX/);
    assert.equal(await panel.locator("[data-summary]").count() + await details.count(), 0);
    await select(sensor);
    await panel.getByRole("button", { name: "Less", exact: true }).click();
    assert.equal(await details.count(), 0);
    if (process.env.HELP_SHOT) await page.screenshot({ path: process.env.HELP_SHOT + "compact.png" });
    for (const [width, height, lang] of [[1280, 720, "de"], [800, 600, "ru"], [390, 844, "es"]]) {
      await page.setViewportSize({ width, height });
      await page.locator("header .lang").selectOption(lang);
      await panel.locator(".helpLinks button").click();
      const fits = await details.evaluate((e) => { const r = e.getBoundingClientRect(); return e.scrollWidth <= e.clientWidth && r.top >= 0 && r.left >= 0 && r.right <= innerWidth; });
      assert.ok(fits && await panel.evaluate((e) => e.scrollWidth <= e.clientWidth), width + " " + lang);
      if (process.env.HELP_SHOT) await page.screenshot({ path: process.env.HELP_SHOT + width + ".png" });
      // Phones scroll the longest texts, every other size shows the summary at once.
      if (width > 650)
        for (const [n, { type }] of registry.entries()) {
          await select("p" + n);
          assert.ok(await panel.evaluate((e) => e.querySelector("[data-summary]").getBoundingClientRect().bottom <= e.getBoundingClientRect().bottom), type + " summary is cut at " + width);
        }
      await select(sensor);
      await panel.locator(".helpLinks button").click();
    }
    await page.setViewportSize({ width: 1600, height: 1000 });
    await page.locator("header .lang").selectOption("en");
    console.log("Component explanations verified", registry.length, "parts in four languages");
  },
});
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
  url,
  async prepare(page) {
    await prepare(page);
    await checkAppearance(page);
  },
  async inspect(page, download) {
    await page.getByRole("button", { name: "Appearance" }).click();
    await page.locator(".appearance select").selectOption("Dark");
    await page.locator('.appearance input[type=color]').fill("#fff6df");
    await page.keyboard.press("Escape");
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
    const signal = page.locator('[data-t="wire"][data-id="signal"]');
    for (const key of ["Delete", "Backspace"]) {
      await signal.locator("> path").first().click({ force: true });
      await page.keyboard.press(key);
      assert.equal(await signal.count(), 0);
      await page.keyboard.press("Control+z");
      await signal.first().waitFor();
      await page.keyboard.press("Control+y");
      assert.equal(await signal.count(), 0);
      await page.keyboard.press("Control+z");
    }
    const add = page.getByRole("button", { name: "Add wire", exact: true });
    await add.click();
    await page.keyboard.press("Escape");
    assert.equal(await add.getAttribute("aria-pressed"), "false");
    assert.deepEqual(JSON.parse(await download("JSON")).wires, jumper.wires);
    console.log("Probe jumper connectors, cancel, deletion and undo/redo verified");
  },
});
// Intercept both reads and saves. No requests reach the real preview store.
// A save takes time. Changes made meanwhile stay in the document, unsaved.
async function checkEditDuringSave(fixture) {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1600, height: 1000 } });
  await prepare(page);
  let decline = false, declined = false, writes = 0;
  page.on("dialog", (dialog) => {
    if (!decline) return dialog.accept();
    assert.match(dialog.message(), /Replace current state/);
    declined = true;
    return dialog.dismiss();
  });
  const stamps = { createdAt: "2026-01-02T03:04:05.000Z", updatedAt: "2026-03-04T05:06:07.000Z" };
  const state = { ...structuredClone(fixture), kind: "current-state", steps: [], reviewRequired: undefined };
  const server = { "/api/files/race": { revision: "1", diagram: fixture }, "/api/files/current-bench-state": { revision: "a".repeat(64), diagram: state } };
  let started, release;
  await page.route(/\/(diagrams|api|api\/files|api\/state)\/?(race|current|current-bench-state)?$/, async (route) => {
    const request = route.request(), { pathname } = new URL(request.url());
    if (pathname.startsWith("/diagrams/"))
      return route.fulfill({ path: fileURLToPath(new URL("./dist/index.html", import.meta.url)) });
    if (pathname === "/api")
      return route.fulfill({ json: { race: server["/api/files/race"].revision, "current-bench-state": server["/api/files/current-bench-state"].revision } });
    const current = pathname === "/api/state/current";
    const file = server[current ? "/api/files/current-bench-state" : pathname];
    if (!file) return route.fallback();
    if (request.method() === "GET") return route.fulfill({ json: file });
    assert.equal(request.headers()["if-match"].replaceAll('"', ""), file.revision);
    writes++;
    const sent = request.postDataJSON();
    const gate = new Promise((resolve) => (release = resolve));
    started();
    await gate;
    file.diagram = { ...sent, ...stamps };
    file.revision = file.revision[0] === "a" ? "b".repeat(64) : String(Number(file.revision) + 1);
    return route.fulfill(current
      ? { json: file.diagram, headers: { etag: '"' + file.revision + '"' } }
      : { json: { revision: file.revision, ...stamps } });
  });
  for (const slug of ["race", "current-bench-state"]) {
    const file = server["/api/files/" + slug];
    await page.goto("http://localhost/diagrams/" + slug);
    await page.waitForSelector(".canvas [data-t=device]");
    const edit = page.getByRole("button", { name: "Edit wiring", exact: true });
    if (await edit.count()) await edit.first().click();
    await page.locator("aside .translations summary").click();
    const name = page.locator('aside .translations textarea[data-lang="en"]');
    const write = async (text) => { await name.fill(text); await name.press("Tab"); };
    await name.fill("");
    await name.pressSequentially("wasd");
    assert.equal(await name.inputValue(), "wasd");
    await name.fill("abc");
    await name.press("End");
    await name.press("ArrowLeft");
    await name.press("Backspace");
    await name.press("?");
    await name.press("Space");
    await name.press("Control+s");
    assert.equal(await name.inputValue(), "a? c");
    await write("draft one");
    await page.locator("header .dirty").waitFor();
    const begun = new Promise((resolve) => (started = resolve));
    await page.locator(".workspace [data-viewport]").focus();
    if (slug === "current-bench-state") {
      const count = writes;
      decline = true;
      await page.keyboard.press("Control+s");
      await page.locator("header .dirty").waitFor();
      assert.ok(declined);
      assert.equal(writes, count);
      decline = false;
    }
    await page.keyboard.press("Control+s");
    await begun;
    await write("draft two");
    const answered = page.waitForResponse((r) => r.request().method() === "PUT");
    release();
    await (await answered).finished();
    await page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))));
    assert.equal(await name.inputValue(), "draft two", slug);
    await page.locator("header .dirty").waitFor();
    assert.match(JSON.stringify(file.diagram), /draft one/);
    // The next save has the new revision and leaves nothing unsaved.
    const again = new Promise((resolve) => (started = resolve));
    await page.getByRole("button", { name: "Save", exact: true }).click();
    await again;
    release();
    await page.locator("header .dirty").waitFor({ state: "detached" });
    assert.match(JSON.stringify(file.diagram), /draft two/);
    if (slug === "race") {
      await write("conflicting edit");
      await page.route("http://localhost/api/files/race", r => r.request().method() === "PUT"
        ? r.fulfill({ status: 412, json: { error: { message: "Test conflict" } } })
        : r.fallback());
      await page.locator(".workspace [data-viewport]").focus();
      await page.keyboard.press("Meta+s");
      await page.locator(".error").waitFor();
      await page.locator("header .dirty").waitFor();
      assert.equal(await name.inputValue(), "conflicting edit");
    }
  }
  await browser.close();
  console.log("Edits during a running save verified");
}
// A failed render must not take the document with it.
async function checkRecovery(fixture) {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  await prepare(page);
  const broken = structuredClone(fixture);
  broken.devices[0].type = "does-not-exist";
  await page.route("http://localhost/api/files/smoke", (route) => route.fulfill({ json: { revision: "1", diagram: broken } }));
  await page.goto(url);
  const screen = page.locator(".recovery");
  await screen.waitFor();
  // Plain reading order, not the columns of the workspace.
  assert.equal(await screen.evaluate((el) => getComputedStyle(el).display), "block");
  const [file] = await Promise.all([
    page.waitForEvent("download"),
    screen.getByRole("button", { name: "Download JSON" }).click(),
  ]);
  assert.equal(file.suggestedFilename(), "smoke.json");
  assert.deepEqual(JSON.parse(readFileSync(await file.path())), broken);
  await page.route("http://localhost/api/files/smoke", (route) => route.fulfill({ json: { revision: "1", diagram: fixture } }));
  await screen.getByRole("button", { name: "Reload page" }).click();
  await page.waitForSelector(".canvas [data-t=device]");
  assert.equal(await screen.count(), 0);
  await browser.close();
  console.log("Error screen keeps the diagram");
}
async function checkKeys(page, fixture) {
  const keys = page.keyboard;
  const canvas = page.locator(".workspace [data-viewport]");
  const steps = page.locator(".steps select");
  const done = page.locator(".guideNav input[name=done]");
  const scene = canvas.locator("> g").first();
  const view = () => scene.evaluate(el => {
    const { e, f, a } = el.getCTM();
    return [e, f, a];
  });
  const action = async (s, n) => {
    assert.equal(await steps.inputValue(), String(s));
    assert.equal(await page.locator(".guidePanel .instruction").textContent(),
      fixture.steps[s].actions[n].instruction.en);
    assert.equal(await done.isChecked(), false);
  };
  await steps.waitFor();
  // This fixture starts larger than the viewport. Wait for ResizeObserver
  // to fit it before comparing transforms across keyboard focus changes.
  await page.waitForFunction(() => {
    const matrix = document.querySelector(".workspace [data-viewport] > g")?.getCTM();
    return matrix && (matrix.e !== 0 || matrix.f !== 0 || matrix.a !== 1);
  });
  const dimensions = await canvas.boundingBox();
  const original = await view();
  await canvas.click({ position: { x: 8, y: 8 } });
  assert.equal(await canvas.evaluate(el => getComputedStyle(el).outlineStyle), "none");
  await keys.press("Tab");
  await keys.press("Shift+Tab");
  assert.ok(await canvas.evaluate(el => el === document.activeElement));
  assert.equal(await canvas.evaluate(el => getComputedStyle(el).outlineStyle), "solid");
  assert.ok(await canvas.evaluate(el => parseFloat(getComputedStyle(el).outlineWidth) <= 1));
  assert.deepEqual(await canvas.boundingBox(), dimensions);
  assert.deepEqual(await view(), original);
  await keys.press("w");
  assert.ok((await view())[1] > original[1]);
  await keys.press("s");
  await keys.press("ArrowLeft");
  await action(0, 0);
  await keys.press("ArrowRight");
  await action(0, 1);
  await keys.press("ArrowRight");
  await action(1, 0);
  await keys.press("ArrowLeft");
  await action(0, 1);
  await keys.press("Home");
  await action(0, 0);
  await keys.press("End");
  await action(0, 1);
  const end = fixture.steps.length - 1;
  await steps.selectOption(String(end));
  await canvas.focus();
  await keys.press("End");
  await keys.press("ArrowRight");
  await action(end, fixture.steps[end].actions.length - 1);
  await keys.press("Space");
  assert.ok(await done.isChecked());
  // Space again only goes on. Shift+Space takes the mark away.
  await keys.press("Space");
  assert.ok(await done.isChecked());
  await keys.press("Shift+Space");
  assert.ok(!await done.isChecked());
  await steps.focus();
  await keys.press("?");
  assert.equal(await page.locator("dialog[open]").count(), 0);
  await canvas.focus();
  await keys.press("?");
  const help = page.locator("dialog.shortcuts[open]");
  await help.waitFor();
  const modalView = await view();
  await keys.press("a");
  assert.deepEqual(await view(), modalView);
  assert.equal(await help.locator("section").count(), 4);
  await keys.press("Home");
  await keys.press("ArrowLeft");
  await keys.press("Control+s");
  await keys.press("Escape");
  await help.waitFor({ state: "hidden" });
  await action(end, fixture.steps[end].actions.length - 1);
  const { x, y, width, height } = await canvas.boundingBox();
  await page.mouse.move(x + width / 2, y + height / 2);
  for (const button of ["middle", "left"]) {
    const [a,b,z] = await view();
    if (button === "left") await keys.down("Space");
    await page.mouse.down({ button });
    await page.mouse.move(x + width / 2 + 36, y + height / 2 + 28, { steps: 4 });
    await page.mouse.up({ button });
    if (button === "left") await keys.up("Space");
    const moved = await view();
    assert.ok(Math.abs(moved[0] - a - 36) < 1 && Math.abs(moved[1] - b - 28) < 1);
    assert.equal(moved[2], z);
    assert.ok(!await done.isChecked());
    await page.mouse.move(x + width / 2, y + height / 2);
  }
  await steps.selectOption("0");
  assert.equal(await page.locator("header .dirty").count(), 0);
  await page.getByRole("button", { name: "Edit wiring", exact: true }).first().click();
  await canvas.focus();
  const start = await view();
  for (const [key, axis, sign] of [["w", 1, 1], ["a", 0, 1], ["s", 1, -1], ["d", 0, -1]]) {
    const prev = await view();
    await keys.press(key);
    const normal = await view();
    const distance = (normal[axis] - prev[axis]) * sign;
    assert.ok(distance > 0);
    await keys.press("Shift+" + key);
    const fast = await view();
    assert.ok((fast[axis] - normal[axis]) * sign > distance);
    assert.equal(fast[1 - axis], prev[1 - axis]);
    assert.equal(fast[2], prev[2]);
  }
  await keys.press("ArrowRight");
  const normal = await view();
  assert.ok(normal[0] < start[0]);
  await keys.press("Shift+ArrowLeft");
  assert.ok((await view())[0] > start[0]);
  await keys.press("Control+=");
  assert.ok((await view())[2] > start[2]);
  await keys.press("Control+-");
  assert.ok(Math.abs((await view())[2] - start[2]) < 0.001);
  await keys.press("Control+0");
  const fit = await view();
  const box = await canvas.boundingBox();
  await page.mouse.move(box.x + 105, box.y + 80);
  for (const [dy, ctrl] of [[-100, false], [75, false], [-100, true]]) {
    const before = await view();
    if (ctrl) await keys.down("Control");
    await page.mouse.wheel(0, dy);
    if (ctrl) await keys.up("Control");
    await page.waitForFunction(z => document.querySelector("[data-viewport] > g").getCTM().a !== z, before[2]);
    const after = await view();
    assert.ok(Math.abs(after[2] / before[2] - Math.exp(-dy * (ctrl ? 0.002 : 0.00052))) < 0.001);
    for (const [i, cursor] of [105, 80].entries())
      assert.ok(Math.abs(cursor - after[i] - (cursor - before[i]) * after[2] / before[2]) < 2);
  }
  const outside = await view();
  await page.locator("header").hover();
  const scrolled = page.evaluate(() => new Promise(resolve =>
    window.addEventListener("wheel", e => resolve(!e.defaultPrevented), { once: true })));
  await page.mouse.wheel(0, 90);
  assert.ok(await scrolled);
  assert.deepEqual(await view(), outside);
  await keys.press("Control+0");
  assert.deepEqual(await view(), fit);
  assert.equal(await page.locator("header .dirty").count(), 0);
  console.log("Guide and canvas shortcuts checked");
}

async function checkSavedProgress(page, fixture) {
  const preview = "http://localhost/preview/progress";
  let saved = structuredClone(fixture);
  let revision = 1;
  await page.route(preview, route => route.fulfill({
    path: fileURLToPath(new URL("./dist/index.html", import.meta.url)),
  }));
  await page.route("http://localhost/api/diagrams/progress", route => {
    const request = route.request();
    if (request.method() === "PUT") {
      assert.equal(request.headers()["if-match"], String(revision));
      saved = request.postDataJSON();
      saved.createdAt = "2026-01-02T03:04:05.000Z";
      saved.updatedAt = new Date(Date.UTC(2026, 2, revision)).toISOString();
      return route.fulfill({ json: {
        revision: String(++revision), createdAt: saved.createdAt, updatedAt: saved.updatedAt,
      } });
    }
    assert.equal(request.method(), "GET");
    const headers = { etag: '"' + revision + '"', expires: new Date(Date.now() + 60000).toUTCString() };
    if (request.headers()["if-none-match"] === headers.etag)
      return route.fulfill({ status: 304, headers });
    return route.fulfill({ json: saved, headers });
  });
  // A mark of a clean preview goes to its own route at once.
  const posts = [];
  await page.route("http://localhost/api/diagrams/progress/progress", route => {
    const request = route.request();
    assert.equal(request.method(), "POST");
    posts.push(request.postDataJSON());
    saved = { ...applyProgress(saved, request.postDataJSON()), updatedAt: new Date(Date.UTC(2026, 2, revision)).toISOString() };
    return route.fulfill({ json: { revision: String(++revision), diagram: saved }, headers: { etag: '"' + revision + '"' } });
  });
  const posted = async (n) => {
    for (let i = 0; posts.length < n && i < 200; i++) await page.waitForTimeout(20);
    assert.equal(posts.length, n);
  };
  // What an agent marks appears without a reload.
  const remote = async (p) => {
    saved = { ...applyProgress(saved, p), updatedAt: new Date(Date.UTC(2026, 3, revision)).toISOString() };
    revision++;
  };
  const shows = (text) => page.waitForFunction(t => document.querySelector(".guidePanel .instruction")?.textContent === t, text, { timeout: 5000 });
  await page.goto(preview);
  await checkKeys(page, fixture);
  // Space on the last action marked the step, then opened that action again.
  await posted(2);
  const last = fixture.steps.length;
  assert.deepEqual(posts.splice(0), [true, false].map((completed) => ({ step: last, action: fixture.steps[last - 1].actions.length, completed })));
  assert.ok(!saved.steps[last - 1].completed && saved.steps[last - 1].actions.slice(0, -1).every((a) => a.completed));
  saved = structuredClone(fixture);
  revision++;
  await page.reload();
  const done = page.locator(".guideNav input[name=done]");
  const steps = page.locator(".steps select");
  const save = page.getByRole("button", { name: "Save", exact: true });
  const selected = page.locator("header .diagrams option:checked");
  async function checkMarker(dirty) {
    await page.waitForFunction(flag => document.title.startsWith("*") === flag, dirty);
    assert.equal((await selected.textContent()).startsWith("*"), dirty);
  }
  for (const value of [true, false]) {
    await steps.selectOption("2");
    await page.locator(".guideNav .primary").click();
    const before = await page.locator(".guidePanel .instruction").textContent();
    await checkMarker(false);
    const scene = page.locator(".workspace [data-viewport] > g").first();
    const position = await scene.getAttribute("transform");
    await done.setChecked(value);
    await posted(1);
    posts.length = 0;
    // Stored at once, never an unsaved edit, and the view stays.
    assert.equal(await page.locator("header .dirty").count(), 0);
    await checkMarker(false);
    assert.equal(await page.locator(".guidePanel .instruction").textContent(), before);
    assert.equal(await scene.getAttribute("transform"), position);
    const expected = structuredClone(fixture);
    if (value) expected.steps[2] = mark(expected.steps[2], true);
    const { createdAt, updatedAt, ...content } = saved;
    assert.deepEqual(content, expected);
    await page.reload();
    assert.equal(await steps.inputValue(), "0");
    await steps.selectOption("2");
    await checkMarker(false);
    // The mark is the same during every action of the step.
    assert.equal(await done.isChecked(), value);
    await page.locator(".guideNav .primary").click();
    assert.equal(await done.isChecked(), value);
    assert.equal((await steps.locator("option:checked").textContent()).includes("✓"), value);
  }
  // Steps 1 and 3 are complete. Resume at the gap, regardless of the last selection.
  await done.check();
  await steps.selectOption("0");
  await done.check();
  assert.equal(await steps.inputValue(), "0");
  await posted(2);
  posts.length = 0;
  await page.reload();
  assert.equal(await steps.inputValue(), "1");
  assert.equal(await done.isChecked(), false);
  assert.equal(await page.locator(".guidePanel .instruction").textContent(),
    fixture.steps[1].actions[0].instruction.en);
  await checkMarker(false);

  // Complete step 2 and reopen step 3 so only steps 1 and 2 are done.
  await done.check();
  await steps.selectOption("2");
  await done.uncheck();
  await posted(2);
  posts.length = 0;
  await steps.selectOption("0");
  await page.reload();
  assert.equal(await steps.inputValue(), "2");
  assert.equal(await done.isChecked(), false);
  assert.equal(await page.locator(".guidePanel .instruction").textContent(),
    fixture.steps[2].actions[0].instruction.en);
  await checkMarker(false);

  // An agent marks the first action. The page follows to the next open one,
  // shows the count and stays clean. Opening it again leads back.
  const actionDone = page.locator(".guideNav input[name=actionDone]");
  await remote({ step: 3, action: 1, completed: true });
  await shows(fixture.steps[2].actions[1].instruction.en);
  assert.equal(await steps.inputValue(), "2");
  assert.match(await steps.locator("option:checked").textContent(), new RegExp(" · 1/" + fixture.steps[2].actions.length + "$"));
  assert.equal(await actionDone.isChecked(), false);
  await checkMarker(false);
  await remote({ step: 3, action: 1, completed: false });
  await shows(fixture.steps[2].actions[0].instruction.en);
  // On this page the action mark goes to the server too. The last action closes the step.
  await actionDone.check();
  await posted(1);
  assert.deepEqual(posts.splice(0), [{ step: 3, action: 1, completed: true }]);
  assert.equal(await done.isChecked(), false);
  await page.locator(".guideNav .primary").click();
  while (await page.locator(".guidePanel select").inputValue() !== String(fixture.steps[2].actions.length - 1))
    await page.locator(".guideNav .primary").click();
  await actionDone.check();
  await posted(1);
  posts.length = 0;
  assert.ok(await done.isChecked());
  assert.equal(saved.steps[2].completed, true);
  await done.uncheck();
  await posted(1);
  posts.length = 0;
  assert.ok(!saved.steps[2].completed && !saved.steps[2].actions.some((a) => a.completed));
  // A step only the agent marks: locked here, with a robot, and the mark of the agent still appears.
  saved = { ...saved, steps: saved.steps.map((x, i) => (i === 2 ? { ...x, completableBy: "agent" } : x)) };
  revision++;
  await page.reload();
  await steps.selectOption("2");
  assert.ok(await done.isDisabled() && await actionDone.isDisabled());
  assert.equal(await page.locator(".guideNav .lucide-bot").count(), 2);
  await page.locator(".workspace [data-viewport]").focus();
  await page.keyboard.press("Space");
  await page.waitForTimeout(100);
  assert.equal(posts.length, 0);
  await remote({ step: 3, completed: true });
  // The page follows to the next open step.
  await page.waitForFunction(() => document.querySelector(".steps select")?.value === "3", null, { timeout: 5000 });
  assert.ok((await steps.locator("option").nth(2).textContent()).startsWith("✓ "));
  await steps.selectOption("2");
  // The person may always take it away again.
  assert.ok(await done.isChecked() && await done.isEnabled());
  await done.uncheck();
  await posted(1);
  assert.deepEqual(posts.splice(0), [{ step: 3, completed: false }]);
  assert.ok(await done.isDisabled());
  await checkMarker(false);
  saved = structuredClone(fixture);
  revision++;
  await steps.selectOption("0");
  await page.reload();

  assert.ok(!(await selected.textContent()).includes("✓"));
  for (const step of saved.steps) step.completed = true;
  revision++;
  await page.reload();
  assert.equal(await steps.inputValue(), "0");
  assert.ok(await done.isChecked());
  assert.ok((await selected.textContent()).startsWith("✓ "));
  await done.uncheck();
  assert.ok(!(await selected.textContent()).includes("✓"));
  await done.check();
  assert.ok((await selected.textContent()).startsWith("✓ "));
  await page.locator("header button:has(.lucide-clock)").click();
  const row = page.locator('[data-diagram="smoke"]');
  assert.match(await row.locator('[data-date="created"]').textContent(), /Created .*2026/);
  assert.match(await row.locator('[data-date="updated"]').textContent(), /Modified .*2026.* ago/);
  await page.keyboard.press("Escape");
  console.log("Preview progress persists and resumes at the first incomplete step");
}

// Exercise a long guide without touching the preview store or any bench files.
const guide = JSON.parse(readFileSync(new URL("./fixtures/peaktech-gpio5.json", import.meta.url)));
guide.steps = [...guide.steps, ...structuredClone(guide.steps)];
guide.steps[8].instruction.en = guide.steps[8].instruction.en.repeat(8);
guide.warnings.push({ en: "Test warning", ru: "Тестовое предупреждение" });
await checkEditDuringSave(guide);
await checkRecovery(guide);
await reviewInBrowser(guide, {
  url,
  async prepare(page) {
    await prepare(page);
    await checkSavedProgress(page, guide);
  },
  async inspect(page, download) {
    const body = page.locator(".guideBody");
    const steps = page.locator(".steps select");
    const footer = page.locator(".guideNav");
    const done = page.locator(".guideNav input[name=done]");
    const next = footer.locator("button.primary");
    const action = body.locator(".guidePanel");
    await page.setViewportSize({width:1280, height:720});
    assert.equal(await steps.locator("option:checked").textContent(), "Step 1 of 10");
    await body.locator(".lens").getByRole("button", {name:"Enlarge"}).click();
    await page.locator(".instrumentZoom[open] svg").first().waitFor();
    await page.keyboard.press("Escape");
    await done.check();
    const marked = structuredClone(guide);
    marked.steps[0] = mark(marked.steps[0], true);
    assert.deepEqual(JSON.parse(await download("JSON")), marked);
    await page.locator("header .panelToggle").click();
    assert.ok(await body.isHidden());
    await page.locator("header .panelToggle").click();
    assert.ok(await done.isChecked());
    await page.setViewportSize({width:640, height:360});
    for (const [i, step] of guide.steps.entries()) {
      assert.equal(await steps.inputValue(), String(i));
      assert.match(await body.locator(".safety summary").textContent(), /Warnings \(\d+\)/);
      assert.ok(await body.locator(".safety summary").isVisible());
      assert.equal(await body.locator(".stop div").textContent(), step.stop.en);
      for (const [j, item] of step.actions.entries()) {
        assert.equal(await action.locator(".instruction").textContent(), item.instruction.en);
        const mark = action.locator('.instruction [data-mark="continuity"]');
        const selecting = step.mode === "continuity" && item.control === "select";
        assert.equal(await mark.isVisible(), selecting);
        if (selecting) {
          assert.equal(await mark.locator("path").count(), 3);
          assert.ok(await body.locator('.expect [data-mark="continuity"]').isVisible());
        }
        if (j + 1 < step.actions.length)
          await next.click();
      }
      if (step.preview) assert.ok(await body.locator(".result").isVisible());
      await body.locator(".wiringDetails summary").first().click();
      const bounds = await footer.boundingBox();
      await body.evaluate(el => el.scrollTop = el.scrollHeight);
      assert.deepEqual(await footer.boundingBox(), bounds);
      assert.ok(bounds.y + bounds.height <= 360 && bounds.x + bounds.width <= 640);
      assert.ok(await body.evaluate(el => el.clientWidth >= el.scrollWidth));
      if (i < 9) await next.click();
    }
    assert.ok(await next.isDisabled());
    await steps.selectOption("0");
    assert.ok(await done.isChecked());
    await done.uncheck();
    await page.setViewportSize({width:1600,height:1000});
    console.log("Guide actions, preview enlargement, safety, completion and pinned footer verified");
  },
});
// One operation per action: prominence, navigation, marks, leads and highlight.
const manual = JSON.parse(readFileSync(new URL("./fixtures/guide-actions.json", import.meta.url)));
await reviewInBrowser(manual, {
  url,
  prepare,
  async inspect(page, download) {
    const shot = async (name) => process.env.SOLDER_SHOT && page.screenshot({ path: process.env.SOLDER_SHOT + "guide-" + name + ".png" });
    const card = page.locator(".guidePanel"), done = page.locator(".guideNav input[name=done]"), light = page.locator(".guide > .highlight input");
    const steps = page.locator(".steps select"), next = page.locator(".guideNav .primary"), jump = card.locator("select");
    const json = async () => JSON.parse(await download("JSON"));
    const leads = () => page.locator('.workspace [data-t="wire"]').evaluateAll((l) => l.map((x) => x.dataset.id).filter((id) => /^(com|red)-/.test(id)));
    for (const [width, height] of [[1440, 900], [1280, 720]]) {
      await page.setViewportSize({ width, height });
      for (const lang of ["ru", "de", "es", "en"]) {
        await page.locator("header .lang").selectOption(lang);
        for (const [s, step] of manual.steps.entries()) {
          await steps.selectOption(String(s));
          for (let n = 0; n < Math.max(1, step.actions?.length ?? 0); n++) {
            if (n) await next.click();
            // What to do, the result and the mark need no scrolling.
            const visible = await page.locator(".guideBody").evaluate((body) => {
              const b = body.getBoundingClientRect();
              return [".instruction", ".expect"].every((q) => {
                const r = body.querySelector(".guidePanel " + q).getBoundingClientRect();
                return r.height > 0 && r.top >= b.top && r.bottom <= b.bottom;
              });
            });
            assert.ok(visible, [width, lang, s, n].join());
            assert.ok(await page.locator(".guideBody").evaluate((x) => x.scrollWidth <= x.clientWidth), lang);
            assert.ok(await page.locator(".guideNav").evaluate((x) => x.scrollWidth <= x.clientWidth), lang + " footer");
            assert.ok(await done.isVisible() && await light.isVisible());
          }
        }
      }
    }
    await page.setViewportSize({ width: 1440, height: 900 });
    await steps.selectOption("0");
    const size = (q) => page.locator(q).first().evaluate((x) => parseFloat(getComputedStyle(x).fontSize));
    assert.ok((await size(".guidePanel h2")) > (await size(".guideBody h1")));
    // Next walks through the actions, then to the next step, and says so.
    const order = [];
    for (let i = 0; i < 8; i++) {
      order.push((await steps.inputValue()) + "." + (await card.getAttribute("data-action")) + " " + (await next.textContent()).trim());
      if (i < 7) await next.click();
    }
    assert.deepEqual(order, ["0.0 Next action", "0.1 Next action", "0.2 Next step", "1.0 Next action", "1.1 Next action", "1.2 Next action", "1.3 Next step", "2.0 Next step"]);
    assert.ok(await next.isDisabled());
    await page.locator(".guideNav button").first().click();
    assert.equal(await card.getAttribute("data-action"), "3");
    // Each pair has its own leads. The number of the action opens the others.
    assert.deepEqual(await leads(), ["com-gnd", "red-tx"]);
    assert.deepEqual(await jump.locator("option").allTextContents(), ["Action 1 of 4 · Selector to continuity and diode", "Action 2 of 4 · SELECT until the sound symbol shows", "Action 3 of 4 · 3V3 to GND", "Action 4 of 4"]);
    await jump.selectOption("2");
    assert.equal(await card.getAttribute("data-action"), "2");
    assert.deepEqual(await leads(), ["com-gnd", "red-3v3"]);
    await page.locator(".workspace [data-viewport]").focus();
    await page.keyboard.press("Home");
    assert.deepEqual(await leads(), []);
    assert.ok(await page.locator('.guideBody .lens [data-control="select"]').evaluate((r) => {
      const [a, b] = [r.getBoundingClientRect(), r.closest("svg").getBoundingClientRect()];
      return a.top >= b.top && a.bottom <= b.bottom && a.left >= b.left && a.right <= b.right;
    }), "SELECT is part of the close-up of the shared detent");
    await shot("dial");
    // Space marks the first action only and goes to the next. The step stays open.
    await page.keyboard.press("Space");
    assert.equal(await jump.inputValue(), "1");
    await page.keyboard.press("ArrowRight");
    assert.equal(await jump.inputValue(), "2");
    const marked = structuredClone(manual);
    marked.steps[1] = markAction(marked.steps[1], 0, true);
    assert.deepEqual(await json(), marked);
    assert.ok((await jump.locator("option").first().textContent()).startsWith("✓ "));
    assert.ok(!(await done.isChecked()));
    // Whatever has the focus, Space marks and the arrows move: a focused Next
    // is not pressed, a focused selector does not change.
    for (const focus of [next, steps, done]) {
      await focus.focus();
      await page.keyboard.press("Space");
      assert.equal(await jump.inputValue(), "3", "Space with focus on " + await focus.getAttribute("name"));
      assert.equal(await steps.inputValue(), "1");
      await page.keyboard.press("ArrowLeft");
      assert.equal(await jump.inputValue(), "2");
      await page.keyboard.press("Shift+Space");
    }
    assert.deepEqual(await json(), marked);
    // The highlight dims, hides nothing, follows the action and stays out of the file.
    const opacity = (id) => page.locator(`.workspace [data-id="${id}"]`).first().evaluate((x) => Number(x.getAttribute("opacity") ?? 1));
    assert.equal(await page.locator("[data-spot]").count(), 0);
    assert.equal(await opacity("iso"), 1);
    await light.check();
    const items = await page.locator('.workspace [data-t="device"], .workspace [data-t="wire"]').count();
    assert.deepEqual(await page.locator("[data-probe]").evaluateAll((l) => l.map((x) => [x.dataset.spot, x.dataset.probe, x.textContent])),
      [["gnd:test", "black", "black · COM"], ["v33:test", "red", "red · VΩ"]]);
    assert.deepEqual([await opacity("DMM"), await opacity("red-3v3")], [1, 1]);
    for (const id of ["iso", "esp", "cable-green"]) assert.ok((await opacity(id)) > 0.1 && (await opacity(id)) < 0.5, id);
    await shot("probes");
    await page.keyboard.press("ArrowRight");
    assert.equal(await page.locator('[data-probe="red"]').getAttribute("data-spot"), "tx:test");
    await steps.selectOption("0");
    for (const n of [0, 1]) await next.click();
    assert.deepEqual([await opacity("cable-green"), await opacity("cable-blue") < 0.5, await opacity("cable")], [1, true, 1]);
    // Bare metal of the jumper stays between its housing and the female end.
    const metal = await page.locator('.workspace [data-id="cable-green"] [data-bare-end]').boundingBox();
    assert.ok(Math.max(metal.width, metal.height) >= 7, JSON.stringify(metal));
    assert.match(await page.locator('.workspace [data-t="device"][data-id="tx"] > title').textContent(), /^Male-to-male jumper, inserted in j\d+/);
    // One switch for the whole guide: it stays on while steps and actions change.
    assert.ok(await light.isChecked());
    await shot("wiring");
    assert.equal(await page.locator('.workspace [data-t="device"], .workspace [data-t="wire"]').count(), items - 2, "only the two leads of the other action are gone");
    assert.deepEqual(await json(), marked);
    await page.locator("header .lang").selectOption("ru");
    await shot("ru");
    await page.locator("header .lang").selectOption("en");
    await light.uncheck();
    assert.deepEqual([await opacity("iso"), await page.locator("[data-spot]").count()], [1, 0]);
    await steps.selectOption("1");
    await page.locator(".guideNav input[name=actionDone]").uncheck();
    assert.deepEqual(await json(), manual);
    // The step mark covers every action and goes with them.
    await done.check();
    assert.deepEqual(await json(), { ...manual, steps: manual.steps.map((x, i) => (i === 1 ? mark(x, true) : x)) });
    await done.uncheck();
    assert.deepEqual(await json(), manual);
    await page.setViewportSize({ width: 1600, height: 1000 });
    console.log("Actions as single operations, action and step marks, leads, highlight and jumper verified");
  },
});
// Real results use the actual store in a temporary folder.
const results = mkdtempSync(tmpdir() + "/bw-smoke-");
try {
  const store = measurements(results);
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1600, height: 1000 } });
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("dialog", (dialog) => dialog.accept());
  await prepare(page);
  let shown = JSON.parse(readFileSync(new URL("./fixtures/peaktech-gpio5.json", import.meta.url)));
  const load = () => ({ diagram: shown, text: JSON.stringify(shown), revision: hashOf(JSON.stringify(shown)) });
  await page.context().route("**/api", (r) => r.fulfill({ json: { smoke: load().revision } }));
  await page.context().route("**/api/files/smoke", (r) => r.fulfill({ json: { diagram: shown, revision: load().revision } }));
  await page.context().route("**/api/measurements**", (r) => {
    const { pathname, searchParams } = new URL(r.request().url());
    const id = pathname.split("/")[3], method = r.request().method();
    if (method === "POST" && pathname.endsWith("/attachments"))
      return r.fulfill({ status: 201, json: store.attach(id, r.request().postDataBuffer(), r.request().headers()["content-type"]) });
    if (method === "POST")
      try {
        return r.fulfill({ status: 201, json: store.create(r.request().postDataJSON(), load) });
      } catch (e) {
        return r.fulfill({ status: e.status, json: { error: { message: e.message } } });
      }
    if (pathname.endsWith("/diagram")) return r.fulfill({ json: store.diagram(id) });
    if (pathname.includes("/attachments/")) {
      // Like the server, answer 404 for an image whose record was just deleted.
      try {
        const { type, bytes } = store.image(id, pathname.split("/")[5]);
        return r.fulfill({ contentType: type, body: bytes });
      } catch (e) {
        return r.fulfill({ status: e.status });
      }
    }
    if (method === "DELETE") { store.remove(id); return r.fulfill({ status: 204 }); }
    return r.fulfill({ json: store.list({ kind: searchParams.get("kind"), id: searchParams.get("id") }) });
  });
  await page.goto(url);
  const steps = page.locator(".steps select");
  await steps.selectOption("2");
  const panel = page.locator("[data-measurements]");
  // A series an agent records: every page says so and offers no second one.
  const meter = (latest) => ({ state: "live", reason: null, port: "COM5", ageMs: 100, reading: null, lastReading: null, qualifiers: [], usable: false, unpoweredOnly: false,
    recording: latest && !latest.stoppedAt ? [latest.id] : [], latest, bridge: { running: true, pid: 1, version: "1" } });
  let latest = { id: "a".repeat(32), label: "B2 float", by: "agent", step: 3, status: "recording", stoppedAt: null, stoppedMsAgo: null, savedAs: null, frames: 12, valid: 11 };
  await page.context().route("**/api/instruments/p4390/current", (r) => r.fulfill({ json: meter(latest) }));
  const dmm = panel.locator(".dmm");
  await dmm.locator('[data-recording-by="agent"]').waitFor();
  assert.match(await dmm.textContent(), /Recording by an agent.*B2 float · Step 3 · 11\/12 frames/);
  assert.equal(await dmm.getByRole("button", { name: "Record a series" }).count(), 0);
  latest = { ...latest, status: "complete", stoppedAt: "2026-06-01T00:00:00.000Z", stoppedMsAgo: 1000, savedAs: "b".repeat(32) };
  await dmm.locator('[data-saved-by="agent"]').waitFor();
  assert.match(await dmm.locator('[data-saved-by="agent"]').textContent(), /Saved as result of step 3 · B2 float/);
  await dmm.getByRole("button", { name: "Record a series" }).waitFor();
  // A series the agent stopped without saving shows nothing of its own.
  latest = { ...latest, savedAs: null };
  await dmm.locator('[data-saved-by]').waitFor({ state: "detached" });
  await page.context().route("**/api/instruments/p4390/current", (r) => r.fulfill({ json: { state: "unknown" } }));
  await dmm.waitFor({ state: "detached" });
  console.log("Meter panel shows a series of an agent and what became of it");
  await panel.getByText("Nothing has been measured here yet.").waitFor();
  await panel.getByRole("button", { name: "Record a result" }).click();
  const field = (name) => panel.locator(`[name="${name}"]`);
  // The expected 9.6 kΩ is on screen but must never reach the form.
  assert.equal(await field("quantity").inputValue(), "");
  await field("quantity").selectOption("resistance");
  assert.deepEqual([await field("value").inputValue(), await field("unit").inputValue(), await field("verdict").inputValue()], ["", "", ""]);
  assert.ok((await field("from").inputValue()) && (await field("to").inputValue()));
  await panel.getByRole("button", { name: "Save result" }).click();
  assert.equal(store.list().length, 0, "An empty reading cannot be saved");
  await field("value").fill("9,91");
  await field("unit").selectOption("kΩ");
  await field("power").selectOption("off");
  await field("note").fill("R1 in circuit");
  await panel.getByRole("button", { name: "Save result" }).click();
  const record = panel.locator("[data-measurement]");
  await record.waitFor();
  assert.match(await record.textContent(), /MEASURED.*9\.91 kΩ.*Power OFF/);
  assert.equal(await record.locator("[data-stale], [data-verdict]").count(), 0);
  assert.match(await record.locator('[data-compare="inside"]').textContent(), /expected/);
  assert.equal(store.list()[0].verdict, undefined, "A comparison is never stored");
  assert.equal(store.list()[0].value, 9.91);
  assert.equal(await page.locator("header .dirty").count(), 0, "Recording leaves the diagram clean");
  await steps.selectOption("3");
  assert.equal(await record.count(), 0);
  await steps.selectOption("2");
  const photo = await page.screenshot({ clip: { x: 0, y: 0, width: 80, height: 60 } });
  await record.locator('[name="addImages"]').setInputFiles({ name: "bench.png", mimeType: "image/png", buffer: photo });
  await record.locator(".pictures img").waitFor();
  // Images load lazily, so bring this one into view.
  await record.locator(".pictures img").scrollIntoViewIfNeeded();
  await page.waitForFunction(() => document.querySelector(".pictures img").naturalWidth === 80);
  // A real capture folder, read in the browser. Its channel limits are shown, nothing is judged.
  const folder = Object.entries(captureFixture()).map(([name, buffer]) => ({ name, mimeType: "application/octet-stream", buffer }));
  const picker = panel.locator('[name="capture"]');
  await picker.setInputFiles(folder.filter((f) => f.name === "metadata.json"));
  await panel.locator('[role="alert"]', { hasText: "Also select capture-0001-CH1" }).waitFor();
  await picker.setInputFiles(folder.filter((f) => !f.name.endsWith(".csv")));
  await panel.locator("form [data-trace]").waitFor();
  assert.equal(await panel.locator('[name="verdict"]').inputValue(), "");
  await panel.locator('[name="at-CH1"]').fill("board:j30");
  await panel.getByRole("button", { name: "Save result" }).click();
  const wave = panel.locator("[data-measurement]").filter({ has: page.locator("[data-trace]") });
  await wave.waitFor();
  assert.equal(await wave.locator("[data-recorded]").count(), 2);
  assert.match(await wave.locator('[data-channel-result="CH1"]').textContent(), /board · j30.* 5 V/);
  const stored = store.list().find((m) => m.capture);
  assert.equal(stored.origin, "capture");
  assert.doesNotMatch(JSON.stringify(stored), /secret/i);
  await wave.getByRole("button", { name: "Delete" }).click();
  await wave.waitFor({ state: "detached" });
  // A completed step is the same wiring. A removed jumper is not.
  shown = structuredClone(shown);
  shown.steps[2].completed = true;
  await page.reload();
  await steps.selectOption("2");
  await record.waitFor();
  assert.equal(await record.locator("[data-stale]").count(), 0);
  shown = structuredClone(shown);
  shown.wires.splice(shown.wires.findIndex((w) => w.kind === "circuit"), 1);
  await page.reload();
  await steps.selectOption("2");
  await record.locator("[data-stale]").waitFor();
  // A mark of a saved file is stored at once, so results can still be recorded.
  await page.context().route("**/api/files/smoke/progress", (r) => {
    shown = applyProgress(shown, r.request().postDataJSON());
    return r.fulfill({ json: { revision: load().revision, diagram: shown } });
  });
  const arrives = (on) => page.waitForResponse((r) => r.url().endsWith("/api/files/smoke/progress")).then(() => assert.equal(!!shown.steps[2].completed, on));
  // The step was marked above, so the first click opens it.
  let sent = arrives(false);
  await page.locator(".guideNav input[name=done]").click();
  await sent;
  await page.waitForFunction(() => !document.title.startsWith("*"));
  assert.ok(await panel.getByRole("button", { name: "Record a result" }).isEnabled());
  sent = arrives(true);
  await page.locator(".guideNav input[name=done]").click();
  await sent;
  await page.waitForFunction(() => !document.title.startsWith("*"));
  for (const [lang, text] of [["ru", "ИЗМЕРЕНО"], ["de", "GEMESSEN"], ["es", "MEDIDO"], ["en", "MEASURED"]]) {
    await page.locator("header .lang").selectOption(lang);
    assert.match(await record.textContent(), new RegExp(text));
    assert.ok(await page.locator(".guideBody").evaluate((el) => el.clientWidth >= el.scrollWidth), lang);
  }
  // The ZIP carries the record, its photo and the revision it belongs to.
  const [item] = store.list();
  await page.getByRole("button", { name: "Export", exact: true }).click();
  const [zip] = await Promise.all([page.waitForEvent("download"), page.getByRole("button", { name: /ZIP/ }).click()]);
  const archive = unzipSync(new Uint8Array(readFileSync(await zip.path())));
  const text = (name) => JSON.parse(strFromU8(archive[name]));
  assert.deepEqual(text("measurements.json"), store.list());
  assert.deepEqual(text("measurements/diagrams/" + item.source.revision + ".json"), store.diagram(item.id));
  assert.equal(hashOf(Buffer.from(archive["measurements/" + item.id + "/" + item.attachments[0].name])), item.attachments[0].sha256);
  assert.deepEqual(text("diagram.json"), shown);
  // A removed step keeps its result in the history, with the old diagram.
  shown = structuredClone(shown);
  shown.steps.splice(2, 1);
  await page.reload();
  await steps.selectOption("0");
  await panel.getByRole("button", { name: "All results of this diagram" }).click();
  const past = panel.locator("[data-history]");
  await past.locator("[data-removed-step]").waitFor();
  assert.match(await panel.locator("[data-thread]").textContent(), /resistance.*9\.91 kΩ/);
  await past.getByRole("button", { name: "Open the diagram of that time" }).click();
  await page.locator("header .dirty").waitFor();
  assert.equal(await steps.locator("option").count(), store.diagram(item.id).steps.length);
  assert.equal(await panel.count(), 0, "An unsaved copy cannot receive results");
  store.remove(item.id);
  await page.goto(url);
  assert.equal(store.list().length, 0);
  assert.deepEqual(errors, []);
  await browser.close();
  console.log("Measurement form, persistence, photo, capture import, changed wiring, languages and deletion verified");
} finally {
  rmSync(results, { recursive: true, force: true });
}
// The build calculates the area of each part picture without a browser. Nothing
// drawn may lie outside of it.
{
  const browser = await chromium.launch();
  const page = await browser.newPage();
  const dir = fileURLToPath(new URL("./dist/pictures/", import.meta.url));
  const pictures = Object.keys(catalog).map((type) => [type, readFileSync(dir + type + ".svg", "utf8")]);
  const cut = await page.evaluate((list) => list.flatMap(([type, text]) => {
    const parsed = new DOMParser().parseFromString(text, "image/svg+xml");
    if (parsed.querySelector("parsererror")) return [type + " is not valid XML"];
    const svg = document.importNode(parsed.documentElement, true);
    document.body.append(svg);
    const view = svg.viewBox.baseVal, back = svg.getScreenCTM().inverse();
    const area = [Infinity, Infinity, -Infinity, -Infinity];
    for (const el of svg.querySelectorAll("rect,circle,ellipse,path,text")) {
      if (el.closest("defs")) continue;
      const b = el.getBBox(), m = back.multiply(el.getScreenCTM()), style = getComputedStyle(el);
      const wide = style.stroke === "none" ? 0 : (parseFloat(style.strokeWidth) / 2) * Math.max(Math.hypot(m.a, m.b), Math.hypot(m.c, m.d));
      for (const x of [b.x, b.x + b.width]) for (const y of [b.y, b.y + b.height]) {
        const u = m.a * x + m.c * y + m.e, v = m.b * x + m.d * y + m.f;
        area[0] = Math.min(area[0], u - wide);
        area[1] = Math.min(area[1], v - wide);
        area[2] = Math.max(area[2], u + wide);
        area[3] = Math.max(area[3], v + wide);
      }
    }
    svg.remove();
    const room = [area[0] - view.x, area[1] - view.y, view.x + view.width - area[2], view.y + view.height - area[3]];
    return Math.min(...room) < -0.5 ? [type + " " + room.map(Math.round)] : [];
  }), pictures);
  assert.deepEqual(cut, []);
  await browser.close();
  console.log(pictures.length + " part pictures lie inside their view boxes");
}
assert.deepEqual(unexpected, []);
console.log("JSON export, reimport and second export match");
