import {
  mkdirSync,
  readFileSync,
  readdirSync,
  renameSync,
  unlinkSync,
  writeFileSync,
  openSync,
  closeSync,
  constants,
} from "node:fs";
import { randomUUID, createHash } from "node:crypto";
import { checked } from "./schema.mjs";

export const ttl = 168 * 3600 * 1000;
export const limit = 2_000_000;
export const revision = (b) => createHash("sha256").update(b).digest("hex");
export const fail = (status, message) => {
  throw Object.assign(Error(message), { status });
};
export function read(file) {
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
export function atomic(file, body) {
  const tmp = file.slice(0, file.lastIndexOf("/") + 1) + "." + randomUUID();
  writeFileSync(tmp, body, { flag: "wx", mode: 0o600 });
  renameSync(tmp, file);
}
export function previews(dir, now = Date.now) {
  mkdirSync(dir, { recursive: true, mode: 0o700 });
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
        if (item) records.push(item);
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
    const diagram = checked(patch ? { ...old.diagram, ...data } : data);
    const body = JSON.stringify(diagram);
    if (Buffer.byteLength(body) > limit) fail(413, "Diagram too large");
    const record = {
      id: id || randomUUID().replaceAll("-", ""),
      created: old?.created ?? now(),
      revision: revision(body),
      diagram,
    };
    atomic(path(record.id), JSON.stringify(record));
    return record;
  }
  function remove(id, match) {
    const item = get(id);
    if (match && item.revision !== match)
      fail(412, "Preview changed. Refresh first.");
    unlinkSync(path(id));
  }
  return { get, list, save, remove };
}
