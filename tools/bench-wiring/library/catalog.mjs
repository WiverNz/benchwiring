import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { componentDetail, componentList, responseSchema, filters } from "../src/componentApi.ts";
import { languages } from "../src/language.ts";
import { devices, discovery } from "../schema.mjs";
import { partOf } from "../src/components/hardware/registry.ts";
import { schema as contentSchema } from "../schema.mjs";
import { requireThat } from "./store.mjs";

export function catalog(lib, req, send, res) {
  const base = "http://" + req.headers.host;
  const { pathname: path, searchParams: q } = new URL(req.url, base);
  requireThat(req.method === "GET", "Read only", 405);
  if (path === "/api/catalog")
    return send(200, { devices, equipment: discovery, endpoint: "deviceId:pinId" });
  if (path === "/api/catalog/response-schema") return send(200, responseSchema);
  const match = path.match(/^\/api\/catalog\/components(?:\/([\w-]+)(\/picture)?)?$/);
  requireThat(match, "Unknown route. See /api/catalog/components", 404);
  const [, type, picture] = match;
  const lang = q.get("lang") || "en";
  requireThat(Object.hasOwn(languages, lang), "Unknown language");
  const allowed = picture ? [] : type ? ["lang", "pins"] : filters;
  for (const key of q.keys()) requireThat(allowed.includes(key), "Unknown parameter " + key);
  if (!type) return send(200, componentList(base, q, lang));
  requireThat(partOf(type), "Unknown component. See /api/catalog/components", 404);
  if (picture) {
    let svg;
    try {
      svg = readFileSync("dist/pictures/" + type + ".svg");
    } catch {
      requireThat(false, "Pictures unavailable", 503);
    }
    const etag = '"' + createHash("sha256").update(svg).digest("hex") + '"';
    res.setHeader("ETag", etag);
    return req.headers["if-none-match"] === etag ? send(304) : send(200, svg, "image/svg+xml");
  }
  requireThat(!q.has("pins") || q.get("pins") === "all", "Use pins=all");
  const result = componentDetail(type, base, q, lang, {
    schema: contentSchema,
    guides: () => [],
    saved: () =>
      lib.db
        .prepare(
          `SELECT DISTINCT d.id,json_quote(json_extract(content,'$.title')) title
      FROM documents d JOIN revisions r ON r.id=d.head,json_each(content,'$.devices') device
      WHERE d.status='published' AND json_extract(device.value,'$.type')=?`,
        )
        .all(type)
        .map((row) => ({ ...row, title: JSON.parse(row.title) })),
  });
  for (const { diagram: d } of result.wiring.examples) {
    d.version = 2;
    d.kind = "state";
    d.scope = "partial";
    for (const x of d.devices) if (x.mount) x.evidence ??= "planned";
    for (const w of d.wires) w.evidence ??= "planned";
  }
  send(200, result);
}
