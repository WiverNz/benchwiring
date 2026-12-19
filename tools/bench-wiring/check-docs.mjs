// Run the existing generator in check mode, including all standalone examples.
import "./authoring-guide.mjs";
import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { messages } from "./src/messages.ts";
import { schema, devices, checked } from "./schema.mjs";
import { ttl, limit } from "./previews.mjs";

const app = new URL("./", import.meta.url);
const root = new URL("../../", app);
const read = (url) => readFileSync(url, "utf8");
const { scripts } = JSON.parse(read(new URL("package.json", app)));
const docs = [
  "README.md",
  "AGENTS.md",
  "CLAUDE.md",
  ...readdirSync(new URL("docs/", root))
    .filter((name) => name.endsWith(".md"))
    .map((name) => "docs/" + name),
  ...readdirSync(new URL("docs/issues/", root), { recursive: true })
    .filter((name) => name.endsWith(".md"))
    .map((name) => "docs/issues/" + name.replaceAll("\\", "/")),
];
// Enforce the repository punctuation rule without scanning user diagrams.
// Neither an em dash nor an en dash, also not in ranges.
const longDash = /[\u2013\u2014]/;
for (const [dir, pattern, recursive] of [
  [app, /\.(mjs|html)$/],
  [new URL("src/", app), /\.(tsx?|css|mjs)$/, true],
  [new URL("fixtures/", app), /\.json$/],
  [app, /^(Dockerfile.*|compose\.yml)$/],
  [root, /^compose.*\.yml$/],
  [new URL("scripts/", root), /\.(sh|ps1)$/],
  [new URL(".github/", root), /\.(yml|sh)$/, true],
]) {
  for (const file of readdirSync(dir, { recursive }).filter(name => pattern.test(name)))
    assert(!longDash.test(read(new URL(file, dir))), file + ": use an ASCII hyphen");
}
for (const name of docs) {
  const file = new URL(name, root);
  const text = read(file);
  assert(!longDash.test(text), name + ": use an ASCII hyphen");
  for (const [, script] of text.matchAll(/\bnpm run ([\w:-]+)/g))
    assert(Object.hasOwn(scripts, script), name + " missing npm script " + script);
  for (const [, path] of text.matchAll(/\]\(([^)\s]+)\)/g)) {
    if (/^[a-z]+:/i.test(path)) continue;
    const target = new URL(path, file);
    assert(existsSync(target), name + " missing link " + path);
    if (target.hash && target.pathname.endsWith(".md")) {
      const headings = [...read(target).matchAll(/^#+ (.+)$/gm)].map(([, h]) =>
        h
          .toLowerCase()
          .replace(/[^\p{L}\p{N} _-]/gu, "")
          .replaceAll(" ", "-"),
      );
      assert(
        headings.includes(target.hash.slice(1)),
        name + " missing heading " + path,
      );
    }
  }
  // An open task names files it is going to create.
  if (name.startsWith("docs/issues/") && !text.includes("**Status:** done")) continue;
  for (const [, path] of text.matchAll(
    /`((?:src\/(?:[\w-]+\/)*[\w.-]+\.(?:tsx?|css|mjs)|[\w-]+\.mjs|index\.html|Dockerfile|compose\.yml))`/g,
  ))
    assert(existsSync(new URL(path, app)), name + " missing module " + path);
}
// The roadmap table and each issue must tell the same story.
const roadmap = read(new URL("docs/ROADMAP_IMPROVEMENTS.md", root));
const tasks = [
  ...roadmap.matchAll(
    /^\| \[(BW\d-\d{3})\]\(([^)]+)\) \| ([^|]+) \| ([^|]+) \| (todo|in progress|done) \|$/gm,
  ),
].map(([, id, path, title, deps, status]) => ({
  id, path, title, status, deps: deps.match(/BW\d-\d{3}/g) || [],
}));
const issueFiles = docs.filter((name) => name.startsWith("docs/issues/"));
assert.deepEqual(tasks.map((t) => "docs/" + t.path).sort(), issueFiles.sort(), "Roadmap and issue files differ");
for (const t of tasks) {
  const issue = read(new URL("docs/" + t.path, root));
  const [, status, , , depends] = issue.match(/^\*\*Status:\*\* (todo|in progress|done) (·) \*\*Milestone:\*\* (.+) · \*\*Depends on:\*\* (.+)$/m) || [];
  assert(issue.startsWith("# " + t.id + " · " + t.title + "\n"), t.id + " title differs from the roadmap");
  assert.equal(status, t.status, t.id + " status differs from the roadmap");
  assert.deepEqual(depends.match(/BW\d-\d{3}/g) || [], t.deps, t.id + " dependencies differ");
  const open = issue.match(/^- \[ \]/gm)?.length || 0;
  if (status === "done") assert.equal(open, 0, t.id + " is done with open criteria");
  if (status !== "todo")
    for (const id of t.deps)
      assert.equal(tasks.find((o) => o.id === id)?.status, "done", t.id + " started before " + id);
}
assert(tasks.filter((t) => t.status === "in progress").length < 2, "More than one task in progress");
const nextTask =
  tasks.find((t) => t.status === "in progress") ||
  tasks.find(
    (t) => t.status === "todo" && t.deps.every((id) => tasks.find((o) => o.id === id).status === "done"),
  );
assert(read(new URL("CLAUDE.md", root)).includes("@AGENTS.md"));
for (const [, json] of read(new URL("README.md", root)).matchAll(
  /^```json\n([\s\S]*?)\n```$/gm,
))
  checked(JSON.parse(json));

for (const [key, values] of Object.entries(messages))
  assert(
    values.length === 3 && values.every((value) => value.trim()),
    "Incomplete UI translations for " + key,
  );
const src = new URL("src/", app);
for (const file of readdirSync(src, { recursive: true }).filter((f) => f.endsWith(".tsx"))) {
  const code = read(new URL(file, src));
  for (const [, key] of code.matchAll(/\bui\(\s*"([^"\\]+)"\s*[,)]/g))
    assert(Object.hasOwn(messages, key), file + " missing UI key " + key);
}
console.log(
  "Checked npm scripts, local links, module paths, README JSON and literal UI keys.",
);

console.log(nextTask ? `Next task: ${nextTask.id} · ${nextTask.title} (docs/${nextTask.path})` : "Roadmap complete.");

if (process.argv.includes("--live")) {
  async function get(path) {
    const res = await fetch("http://localhost:8765/api/" + path, {
      redirect: "error",
      signal: AbortSignal.timeout(5000),
    });
    assert.equal(res.status, 200, path);
    return res;
  }
  const info = await (await get("info")).json();
  const architecture = read(new URL("docs/ARCHITECTURE.md", root));
  const routes = Object.fromEntries(
    [...architecture.matchAll(/^\| `(\/[^\s`]+)` \| ([A-Z, ]+) \|/gm)].map(
      ([, path, methods]) => [path, methods.split(", ")],
    ),
  );
  assert.deepEqual(
    info.endpoints,
    routes,
    "Review advertised routes and architecture table",
  );
  assert.equal(info.temporaryTtlHours, ttl / 3600000);
  assert.equal(info.maxBytes, limit);
  assert.equal(info.schemaVersion, schema.properties.version.const);
  assert.deepEqual(
    await (await get("schema")).json(),
    JSON.parse(JSON.stringify(schema)),
  );
  assert.deepEqual(
    (await (await get("catalog")).json()).devices,
    JSON.parse(JSON.stringify(devices)),
  );
  assert.equal(
    await (await get("docs/json-authoring-guide")).text(),
    read(new URL("docs/JSON_AUTHORING_GUIDE.md", root)),
  );
  assert.equal(
    await (await get("docs/agent-guide")).text(),
    read(new URL("docs/AGENT_GUIDE.md", root)),
  );
  console.log("Live discovery, schema, devices and guides match.");
}
