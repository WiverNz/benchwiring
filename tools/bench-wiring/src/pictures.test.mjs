// Standalone drawings of the parts. smoke.mjs measures them in Chromium.
import test from "node:test";
import assert from "node:assert/strict";
import { renderPictures } from "../vite.config.mjs";
import { catalog } from "./catalog.ts";
import { pathPoints, standalone } from "./picture.ts";

const view = (svg) => svg.match(/^<svg [^>]*viewBox="([^"]+)"/)[1].split(" ").map(Number);

test("Every part has a standalone picture in catalog coordinates", async () => {
  const list = await renderPictures();
  assert.deepEqual(list.map((p) => p.type), Object.keys(catalog));
  const ids = new Set();
  for (const { type, svg } of list) {
    const [x, y, w, h] = view(svg);
    assert.match(svg, new RegExp(`^<svg xmlns="http://www.w3.org/2000/svg" [^>]*width="${w}" height="${h}" `), type);
    for (const p of catalog[type].pins) assert.ok(p.x >= x && p.x <= x + w && p.y >= y && p.y <= y + h, type + ":" + p.id);
    assert.doesNotMatch(svg.replace("http://www.w3.org/2000/svg", ""), /https?:|<script|<style|<title|<image|<foreignObject|href|\son\w+=|data-| class=| style=|transparent|NaN|undefined/, type);
    const own = [...svg.matchAll(/ id="([^"]+)"/g)].map((m) => m[1]);
    for (const [, id] of svg.matchAll(/url\(#([^)]+)\)/g)) assert.ok(own.includes(id), type + " " + id);
    for (const id of own) {
      // Several pictures can stand in one page.
      assert.ok(!ids.has(id), id);
      ids.add(id);
    }
  }
  const of = (type) => list.find((p) => p.type === type).svg;
  // The board draws its holes, a mounted part draws no contact rings.
  assert.equal(of("bb830").split('width="7.2"').length - 1, catalog.bb830.pins.length);
  // Its cable reaches past the catalog box.
  assert.ok(view(of("sen0601"))[0] < -600);
});

test("The drawn area follows transforms, strokes and curves", () => {
  const area = (body) => view(standalone(`<svg>${body}</svg>`, "x", { w: 10, h: 10 }));
  assert.deepEqual(area(""), [0, 0, 10, 10]);
  assert.deepEqual(area('<g transform="translate(20 0) rotate(90)"><rect width="30" height="4"></rect></g>'), [0, 0, 20, 30]);
  assert.deepEqual(area('<g transform="scale(2)"><path d="M0 0H20" stroke="#fff" stroke-width="4"></path></g>'), [-4, -4, 48, 14]);
  // Click areas and definitions take no space.
  assert.deepEqual(area('<rect width="99" height="99" fill="transparent"></rect><defs><rect width="99" height="99"></rect></defs>'), [0, 0, 10, 10]);
  assert.deepEqual(pathPoints("m5 5l5 0v5z").at(-1), [10, 10]);
  assert.deepEqual(pathPoints("M0 0H4zl1 1").at(-1), [1, 1]);
  const arc = pathPoints("M0 0a5 5 0 0110 0");
  assert.deepEqual(arc.at(-1), [10, 0]);
  assert.ok(Math.min(...arc.map((p) => p[1])) <= -5);
  assert.throws(() => pathPoints("M0 0L1"));
  assert.throws(() => area("<polygon points=\"0 0\"></polygon>"));
});
