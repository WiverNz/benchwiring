import { createHash } from "node:crypto";
import { instruments, registry, toCsv } from "../instruments.mjs";
import { images, imageLimit } from "./images.mjs";
import { requireThat } from "./store.mjs";

export function seriesStorage(lib) {
  const { db } = lib;
  const frames = db.prepare("INSERT INTO frames VALUES (?,?)");
  return {
    persist(meta) {
      lib.transaction(() => {
        db.prepare(
          `INSERT INTO series VALUES(?,?,?,?) ON CONFLICT(id) DO UPDATE SET
        measurement=excluded.measurement, record=excluded.record`,
        ).run(meta.id, meta.source?.revision ?? null, meta.savedAs, JSON.stringify(meta));
        lib.record(meta.by ?? "system", "series." + meta.status, meta.id, {
          revision: meta.source?.revision,
          measurement: meta.savedAs,
        });
      });
    },
    append(id, entry) {
      frames.run(id, JSON.stringify(entry));
    },
    names() {
      return db
        .prepare("SELECT id FROM series")
        .all()
        .map((row) => row.id);
    },
    load(name) {
      return JSON.parse(db.prepare("SELECT record FROM series WHERE id=?").get(name).record);
    },
    frames(id) {
      return db
        .prepare("SELECT data FROM frames WHERE id=? ORDER BY rowid")
        .all(id)
        .map((row) => row.data)
        .join("\n");
    },
  };
}

export function labRoutes(lib) {
  const { db } = lib;
  const asset = db.prepare("SELECT bytes FROM assets WHERE path=?");
  const lab = instruments(Date.now, seriesStorage(lib));
  return async function handle(path, req, send, body) {
    const get = req.method === "GET";
    const actor = req.headers.origin ? "person" : "agent";
    const key = req.headers["idempotency-key"];
    const album = path.match(
      /^\/api\/measurements\/([a-f0-9-]+)\/attachments(?:\/([a-f0-9]{64}\.(?:png|webp|jpg)))?$/,
    );
    if (album) {
      const [, id, file] = album;
      const prefix = "measurements/files/" + id + "/";
      if (file && get) {
        const row = asset.get(prefix + file);
        requireThat(row, "Missing attachment", 404);
        return send(200, Buffer.from(row.bytes), images[file.slice(65)].type);
      }
      requireThat(!file && req.method === "POST", "Only POST", 405);
      const chunks = [];
      let n = 0;
      for await (const chunk of req) {
        n += chunk.length;
        requireThat(n <= imageLimit, "Image too large", 413);
        chunks.push(chunk);
      }
      const bytes = Buffer.concat(chunks);
      const kind = Object.keys(images).find((k) => images[k].test(bytes));
      requireThat(kind && images[kind].type === req.headers["content-type"], "Invalid image", 415);
      const name = createHash("sha256").update(bytes).digest("hex") + "." + kind;
      const m = measurement(db, id);
      requireThat(m.attachments.length < 20 || asset.get(prefix + name), "Attachment limit", 422);
      lib.transaction(() => {
        const added = db.prepare("INSERT OR IGNORE INTO assets VALUES(?,?)").run(prefix + name, bytes);
        if (added.changes) lib.record(actor, "measurement.attachment", id, { name });
      });
      return send(200, measurement(db, id));
    }
    requireThat(get || req.method === "POST", "Method not allowed", 405);
    if (path === "/api/instruments" && get) return send(200, registry);
    const route = path.match(
      /^\/api\/instruments\/p4390\/(current|history|readings|series)(?:\/([a-f0-9]{32})(?:\/(stop|measurement))?)?$/,
    );
    requireThat(route, "Unknown instrument path", 404);
    const [, op, id, action] = route;
    const q = new URL(req.url, "http://localhost").searchParams;
    if (op === "current" && get && !id) return send(200, lab.current());
    if (op === "history" && get && !id) return send(200, lab.history(Number(q.get("seconds")) || 60));
    if (op === "readings" && !get && !id) return send(200, lab.ingest(await body(req)));
    requireThat(op === "series", "Unsupported operation", 405);
    if (get && !action) {
      if (!id) return send(200, lab.list());
      if (q.get("format") === "csv") return send(200, toCsv(lab.entries(id)), "text/csv");
      return send(200, lab.get(id, true));
    }
    requireThat(!get, "Use POST", 405);
    const input = await body(req);
    if (!id) {
      if (input.source) {
        const r = lib.revision(input.source.revision);
        if (input.source.run)
          requireThat(lib.execution(input.source.run).revision === r.id, "Run revision mismatch");
        if (input.source.step) {
          input.step = r.content.steps.findIndex((s) => s.id === input.source.step) + 1;
          requireThat(input.step > 0, "Unknown step");
        }
      }
      return send(201, lab.start(input, actor));
    }
    if (action === "stop") return send(200, lab.stop(id));
    requireThat(action === "measurement", "Use stop or measurement", 405);
    const series = lab.get(id);
    if (series.savedAs) {
      const receipt = db.prepare("SELECT response FROM receipts WHERE key=?").get(key ?? null);
      requireThat(receipt && JSON.parse(receipt.response).id === series.savedAs, "Series already saved", 409);
      return send(200, JSON.parse(receipt.response));
    }
    const { step, ...data } = lab.asMeasurement(id, input);
    const saved = lib.command("measurement.create", data, { key, actor });
    lab.saved(id, saved.id);
    send(201, saved);
  };
}

export function measurement(db, id) {
  const item = db.prepare("SELECT record FROM measurements WHERE id=?").get(id);
  requireThat(item, "Unknown measurement", 404);
  const attachments = db
    .prepare("SELECT path,length(bytes) size FROM assets WHERE path GLOB ?")
    .all("measurements/files/" + id + "/*")
    .map(({ path, size }) => {
      const name = path.split("/").pop();
      return { name, size, type: images[name.slice(65)]?.type, sha256: name.slice(0, 64) };
    });
  return { ...JSON.parse(item.record), attachments };
}
