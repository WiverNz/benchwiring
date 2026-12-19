// Attach an existing scope capture folder to a saved diagram.
//   node import-capture.mjs <folder> --diagram <slug> | --preview <id>
//     [--step <n>] [--capture <n>] [--at CH1=board:a56] [--power on|off] [--note "..."] [--by "..."] [--dry-run]
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { parseArgs } from "node:util";
import { readCapture } from "./src/capture.ts";

const { values: opt, positionals } = parseArgs({
  allowPositionals: true,
  options: {
    diagram: { type: "string" }, preview: { type: "string" }, step: { type: "string" },
    capture: { type: "string" },
    at: { type: "string", multiple: true }, power: { type: "string" }, note: { type: "string" },
    by: { type: "string" }, "dry-run": { type: "boolean" },
  },
});
const base = "http://localhost:8765";
async function api(path, options) {
  const r = await fetch(base + path, options);
  const body = await r.json();
  if (!r.ok) throw Error(body.error?.message || r.status);
  return body;
}
try {
  const [folder] = positionals;
  if (!folder || !opt.diagram === !opt.preview) throw Error("Name a capture folder and either --diagram or --preview");
  const capture = await readCapture(
    readdirSync(folder)
      .filter((name) => /^(metadata|capture-\d+.*)\.(json|u16le|csv)$/.test(name))
      // A PicoScope run keeps many captures in one folder.
      .filter((name) => !opt.capture || name === "metadata.json" || Number(name.match(/\d+/)[0]) === Number(opt.capture))
      .map((name) => {
        const path = join(folder, name);
        return {
          name, size: statSync(path).size,
          bytes: async () => {
            const b = readFileSync(path);
            return b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength);
          },
        };
      }),
  );
  for (const pair of opt.at || []) {
    const [name, contact] = pair.split("=");
    const channel = capture.channels.find((c) => c.name === name);
    if (!channel || !contact) throw Error("Use --at CHANNEL=device:contact with a captured channel");
    channel.at = contact;
  }
  for (const c of capture.channels)
    console.log(`${c.name}${c.at ? " at " + c.at : ""}: ${c.samples} samples, ${c.min.toFixed(4)} V to ${c.max.toFixed(4)} V`);
  if (opt["dry-run"]) console.log("Dry run. Nothing was stored.");
  else {
    const kind = opt.diagram ? "diagram" : "preview",
      id = opt.diagram || opt.preview;
    const item = (await api(kind === "diagram" ? "/api/files" : "/api/diagrams")).find((x) => (x.slug || x.id) === id);
    if (!item) throw Error("Unknown " + kind + " " + id);
    const saved = await api("/api/measurements", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        source: { kind, id, revision: item.revision }, capture, instrument: capture.instrument,
        step: opt.step && Number(opt.step), power: opt.power, note: opt.note, recordedBy: opt.by,
      }),
    });
    console.log("Stored " + base + "/api/measurements/" + saved.id);
  }
} catch (e) {
  console.error(e.message);
  process.exitCode = 1;
}
