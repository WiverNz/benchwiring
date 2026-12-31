import { asProcedure } from "./src/model.ts";
import { applyProgress } from "./src/guide.ts";
import { isText } from "./src/language.ts";
import { dirname } from "node:path";
import {
  chownSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  renameSync,
  unlinkSync,
  writeFileSync,
  openSync,
  statSync,
  closeSync,
  constants,
} from "node:fs";
import { randomUUID, createHash } from "node:crypto";
import { checked } from "./fixtures/check.mjs";

export const ttl = 168 * 3600 * 1000;
export const limit = 2_000_000;
export const revision = (b) => createHash("sha256").update(b).digest("hex");
export const fail = (status, message) => {
  throw Object.assign(Error(message), { status });
};
export const read = (file) => readBytes(file).toString();
export function readBytes(file) {
  const fd = openSync(
    file,
    constants.O_RDONLY | constants.O_NOFOLLOW | constants.O_NONBLOCK,
  );
  try {
    return readFileSync(fd);
  } finally {
    closeSync(fd);
  }
}
// The container runs as root. On a bind mount its files would be unreadable for
// the person whose checkout it is, so they go to the owner of the folder.
function handOver(path) {
  if (process.getuid?.() !== 0) return;
  try {
    const { uid, gid } = statSync(dirname(path));
    if (uid) chownSync(path, uid, gid);
  } catch {
    // Some shared file systems have no owners. The file itself is complete.
  }
}
export function folder(dir) {
  try {
    mkdirSync(dir, { mode: 0o700 });
  } catch (e) {
    if (e.code === "EEXIST") return;
    if (e.code !== "ENOENT") throw e;
    folder(dirname(dir));
    return folder(dir);
  }
  handOver(dir);
}
export function atomic(file, body) {
  const tmp = file.slice(0, file.lastIndexOf("/") + 1) + "." + randomUUID();
  writeFileSync(tmp, body, { flag: "wx", mode: 0o600 });
  handOver(tmp);
  renameSync(tmp, file);
}
const iso = (v) => new Date(v).toISOString();
// The server owns both dates. Values in the submitted JSON never count.
export function stamped({ createdAt, updatedAt, ...diagram }, created, now) {
  return {
    ...diagram,
    ...(created !== undefined && { createdAt: iso(created) }),
    updatedAt: iso(now),
  };
}
// Files written before the dates existed fall back to their last write.
export const modified = (diagram, file) =>
  diagram.updatedAt ?? iso(statSync(file).mtimeMs);
// Arrays still replace the collection. Preserve language variants in corresponding
// fields of supplied items. Opaque imports, IDs and settings are never merged.
function patchDiagram(previous, patch) {
  const result = { ...previous, ...patch };
  function merge(old, next, key) {
    const base = old?.[key],
      update = next?.[key];
    if (!base || !update || !isText(base) || !isText(update)) return;
    if (typeof base === "string" && typeof update === "string") return;
    const values = typeof base === "string" ? { en: base } : { ...base };
    for (const [code, text] of Object.entries(
      typeof update === "string" ? { en: update } : update,
    )) {
      const k = Object.keys(values).find(
        (k) => k.toLowerCase() === code.toLowerCase(),
      );
      values[k || code] = text;
    }
    next[key] = values;
  }
  for (const key of ["title", "verification", "description"])
    if (Object.hasOwn(patch, key)) merge(previous, result, key);
  if (Array.isArray(patch.warnings))
    patch.warnings.forEach((_, i) =>
      merge(previous.warnings, result.warnings, i),
    );
  for (const key of ["devices", "wires"])
    if (Array.isArray(patch[key])) {
      const originals = new Map(previous[key].map((item) => [item.id, item]));
      for (const item of patch[key]) {
        const old = originals.get(item?.id);
        merge(old, item, "label");
        merge(old, item, "description");
      }
    }
  if (Array.isArray(patch.steps))
    patch.steps.forEach((step, i) => {
      const old = previous.steps[i];
      if (!old || !step) return;
      for (const key of ["title", "instruction", "expected", "stop", "hint"])
        merge(old, step, key);
      if (Array.isArray(step.actions))
        step.actions.forEach((a, j) => {
          const prior = old.actions?.[j];
          if (
            prior &&
            prior.device === a?.device &&
            prior.control === a.control
          )
            for (const key of ["title", "instruction", "expected", "stop"]) merge(prior, a, key);
          if (prior?.preview && a?.preview?.kind === prior.preview.kind) merge(prior.preview, a.preview, "note");
        });
      if (step.preview?.kind === old.preview?.kind) {
        merge(old.preview, step.preview, "note");
        if (Array.isArray(step.preview?.channels))
          for (const c of step.preview.channels)
            merge(
              old.preview?.channels?.find((v) => v.channel === c?.channel),
              c,
              "label",
            );
      }
    });
  return result;
}
export function previews(dir, now = Date.now) {
  folder(dir);
  function path(id) {
    if (!/^[a-f0-9]{32}$/.test(id)) fail(404, "Unknown preview");
    return dir + "/" + id + ".json";
  }
  function find(id) {
    const file = path(id);
    try {
      const record = JSON.parse(read(file));
      if (!Number.isSafeInteger(record.created))
        throw Error("Invalid preview timestamp");
      if (now() < record.created + ttl) return record;
      unlinkSync(file);
    } catch (e) {
      if (e.code !== "ENOENT") throw e;
    }
  }
  function get(id) {
    return find(id) ?? fail(404, "Preview expired, deleted or missing");
  }
  function list() {
    const records = [];
    for (const name of readdirSync(dir)) {
      if (!/^[a-f0-9]{32}\.json$/.test(name)) continue;
      try {
        const item = find(name.slice(0, -5));
        if (item)
          records.push({ ...item, updated: modified(item.diagram, dir + "/" + name) });
      } catch (e) {
        console.error("Could not read preview", name, e.code);
      }
    }
    return records.sort((a, b) => b.created - a.created);
  }
  function save(data, id, match, patch = false) {
    const old = id ? get(id) : null;
    if (old && !match) fail(428, "Supply If-Match with the current revision");
    if (old && match !== old.revision)
      fail(412, "Preview changed. Reload or save a permanent copy.");
    if (patch && (!data || typeof data !== "object" || Array.isArray(data)))
      fail(422, "PATCH requires an object of diagram fields");
    const time = now(),
      created = old?.created ?? time;
    const diagram = stamped(
      asProcedure(checked(patch ? patchDiagram(old.diagram, data) : data)),
      created,
      time,
    );
    if (diagram.kind) diagram.kind = "temporary";
    const body = JSON.stringify(diagram);
    if (Buffer.byteLength(body) > limit) fail(413, "Diagram too large");
    const record = {
      id: id || randomUUID().replaceAll("-", ""),
      created,
      revision: revision(body),
      diagram,
    };
    atomic(path(record.id), JSON.stringify(record));
    return record;
  }
  // One mark on the latest version. If-Match is optional, because a mark does not
  // depend on what else changed. Everything but the marks stays as it is.
  function progress(id, data, match, by) {
    const old = get(id);
    if (match && match !== old.revision)
      fail(412, "Preview changed. Reload or save a permanent copy.");
    return save(applyProgress(old.diagram, data, by), id, old.revision);
  }
  function remove(id, match) {
    const item = get(id);
    if (match && item.revision !== match)
      fail(412, "Preview changed. Refresh first.");
    unlinkSync(path(id));
  }
  return { get, list, save, progress, remove };
}
