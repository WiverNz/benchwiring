// Contact IDs that saved diagrams may contain. Run with --write after adding a
// part or a contact. Nothing is ever dropped, because a saved wire would break.
import { readFileSync, writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { registry } from "./registry.ts";

const file = new URL("published.json", import.meta.url);
export const published = () => JSON.parse(readFileSync(file, "utf8"));
export const current = () => Object.fromEntries(registry.map((p) => [p.type, p.model.pins.map((pin) => pin.id)]));
export function missing(before, now) {
  return Object.entries(before).flatMap(([type, ids]) =>
    now[type] ? ids.filter((id) => !now[type].includes(id)).map((id) => type + ":" + id) : [type],
  );
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href && process.argv.includes("--write")) {
  let before = {};
  try {
    before = published();
  } catch (e) {
    if (e.code !== "ENOENT") throw e;
  }
  const gone = missing(before, current());
  if (gone.length) {
    console.error("Saved diagrams use these contacts. Restore them: " + gone.join(", "));
    process.exit(1);
  }
  const lines = Object.entries(current()).map(([type, ids]) => `  ${JSON.stringify(type)}: ${JSON.stringify(ids)}`);
  writeFileSync(file, "{\n" + lines.join(",\n") + "\n}\n");
}
