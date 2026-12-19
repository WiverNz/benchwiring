import { mkdirSync, readdirSync, rmSync, statSync, unlinkSync, writeFileSync, renameSync } from "node:fs";
import { createHash, randomUUID } from "node:crypto";
import { atomic, fail, read, readBytes } from "./previews.mjs";
import { checkMeasurement, wiringKey } from "./src/measurements.ts";

export const imageLimit = 10_000_000;
const images = {
  png: { type: "image/png", test: (b) => b.subarray(0, 8).equals(Buffer.from("89504e470d0a1a0a", "hex")) },
  jpg: { type: "image/jpeg", test: (b) => b.subarray(0, 3).equals(Buffer.from("ffd8ff", "hex")) },
  webp: { type: "image/webp", test: (b) => b.toString("latin1", 0, 4) === "RIFF" && b.toString("latin1", 8, 12) === "WEBP" },
};
// Records are written once. A correction is a new record or a deletion by the
// user. Each refers to a stored copy of the exact diagram revision.
export function measurements(dir, now = Date.now) {
  const snapshots = dir + "/snapshots";
  const path = (id) => {
    if (!/^[a-f0-9]{32}$/.test(id)) fail(404, "Unknown measurement");
    return dir + "/" + id + ".json";
  };
  const open = (file, message) => {
    try {
      return JSON.parse(read(file));
    } catch (e) {
      if (e.code === "ENOENT") fail(404, message);
      throw e;
    }
  };
  // Images lie beside the immutable record. Their name is their content hash.
  const folder = (id) => dir + "/files/" + id;
  function files(id) {
    let names = [];
    try {
      names = readdirSync(folder(id));
    } catch (e) {
      if (e.code !== "ENOENT") throw e;
    }
    return names
      .filter((name) => /^[a-f0-9]{64}\.(png|jpg|webp)$/.test(name))
      .map((name) => ({ name, type: images[name.slice(65)].type, size: statSync(folder(id) + "/" + name).size, sha256: name.slice(0, 64) }));
  }
  function get(id) {
    const record = open(path(id), "Unknown measurement");
    const attachments = files(id);
    return attachments.length ? { ...record, attachments } : record;
  }
  function attach(id, bytes, type) {
    const { attachments = [] } = get(id);
    if (!bytes.length || bytes.length > imageLimit) fail(413, "Images may have up to 10 MB");
    const kind = Object.keys(images).find((k) => images[k].test(bytes));
    if (!kind || images[kind].type !== type) fail(415, "Use a PNG, JPEG or WebP image");
    const sha256 = createHash("sha256").update(bytes).digest("hex"),
      name = sha256 + "." + kind;
    if (!attachments.some((a) => a.name === name)) {
      if (attachments.length >= 20) fail(422, "A measurement can have up to 20 images");
      mkdirSync(folder(id), { recursive: true, mode: 0o700 });
      const tmp = folder(id) + "/." + randomUUID();
      writeFileSync(tmp, bytes, { flag: "wx", mode: 0o600 });
      renameSync(tmp, folder(id) + "/" + name);
    }
    return get(id);
  }
  function image(id, name) {
    const item = files(get(id).id).find((a) => a.name === name) ?? fail(404, "Unknown image");
    return { type: item.type, bytes: readBytes(folder(id) + "/" + name) };
  }
  function list({ kind, id } = {}) {
    let names = [];
    try {
      names = readdirSync(dir);
    } catch (e) {
      if (e.code !== "ENOENT") throw e;
    }
    const records = [];
    for (const name of names) {
      if (!/^[a-f0-9]{32}\.json$/.test(name)) continue;
      try {
        const m = get(name.slice(0, -5));
        if ((!kind || m.source.kind === kind) && (!id || m.source.id === id)) records.push(m);
      } catch (e) {
        console.error("Could not read measurement", name, e.code);
      }
    }
    const at = (m) => m.measuredAt || m.createdAt;
    return records.sort((a, b) => at(b).localeCompare(at(a)));
  }
  // `load` returns the stored diagram with its revision and exact text.
  function create(input, load) {
    const source = input?.source;
    if (
      !source ||
      !["diagram", "preview"].includes(source.kind) ||
      typeof source.id !== "string" ||
      typeof source.revision !== "string" ||
      Object.keys(source).length !== 3
    )
      fail(422, "Name the diagram and its revision in source");
    const { diagram, revision, text } = load(source);
    if (revision !== source.revision)
      fail(412, "The diagram changed. Reload it before recording a measurement.");
    const time = now();
    let step;
    try {
      step = checkMeasurement(input, diagram, time);
    } catch (e) {
      fail(422, e.message);
    }
    const { step: number, power = "unknown", measuredAt, ...data } = input;
    const record = {
      id: randomUUID().replaceAll("-", ""),
      schemaVersion: 1,
      origin: input.capture ? "capture" : "manual",
      createdAt: new Date(time).toISOString(),
      ...((measuredAt || input.capture?.capturedAt) && {
        measuredAt: new Date(measuredAt || input.capture.capturedAt).toISOString(),
      }),
      ...data,
      power,
      diagramTitle: diagram.title,
      ...(step && { step: { index: number, title: step.title } }),
      wiring: wiringKey(diagram, step),
    };
    mkdirSync(snapshots, { recursive: true, mode: 0o700 });
    atomic(snapshots + "/" + revision + ".json", text);
    atomic(path(record.id), JSON.stringify(record, null, 2) + "\n");
    return record;
  }
  const diagram = (id) =>
    open(snapshots + "/" + get(id).source.revision + ".json", "The stored diagram is missing");
  function remove(id) {
    get(id);
    unlinkSync(path(id));
    rmSync(folder(id), { recursive: true, force: true });
  }
  return { list, get, create, diagram, attach, image, remove };
}
