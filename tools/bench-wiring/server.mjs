import http from "node:http";
import {
  readFileSync,
  readdirSync,
  writeFileSync,
  renameSync,
  openSync,
  closeSync,
  constants,
} from "node:fs";
import { randomUUID, createHash } from "node:crypto";
import { validate } from "./src/model.ts";
const name = /^[a-z0-9][a-z0-9_-]{0,80}$/;
const hash = (b) => createHash("sha256").update(b).digest("hex");
const read = (id) => {
  const fd = openSync(
    "diagrams/" + id + ".json",
    constants.O_RDONLY | constants.O_NOFOLLOW | constants.O_NONBLOCK,
  );
  try {
    return readFileSync(fd);
  } finally {
    closeSync(fd);
  }
};
http
  .createServer(async (req, res) => {
    const send = (code, v, mime = "application/json") => {
      res.writeHead(code, {
        "Content-Type": mime,
        "Cache-Control": "no-store",
        "X-Content-Type-Options": "nosniff",
        "Content-Security-Policy":
          "default-src 'self'; style-src 'self' 'unsafe-inline'; frame-ancestors 'none'",
      });
      res.end(mime === "application/json" ? JSON.stringify(v) : v);
    };
    const path = req.url.split("?")[0],
      host = req.headers.host;
    if (!["localhost:8765", "127.0.0.1:8765"].includes(host))
      return send(403, "Local requests only");
    try {
      if (req.method === "GET" && path === "/api")
        return send(
          200,
          Object.fromEntries(
            readdirSync("diagrams", { withFileTypes: true })
              .filter(
                (f) =>
                  f.isFile() &&
                  f.name.endsWith(".json") &&
                  name.test(f.name.slice(0, -5)),
              )
              .map((f) => {
                const id = f.name.slice(0, -5);
                return [id, hash(read(id))];
              }),
          ),
        );
      if (path.startsWith("/api/")) {
        const id = path.slice(5);
        if (!name.test(id)) return send(400, "Invalid diagram name");
        if (req.method === "GET") {
          const b = read(id);
          return send(200, {
            diagram: validate(JSON.parse(b)),
            revision: hash(b),
          });
        }
        if (
          req.method === "PUT" &&
          req.headers.origin === "http://" + host &&
          req.headers["content-type"] === "application/json"
        ) {
          let data = "";
          req.setEncoding("utf8");
          for await (const chunk of req) {
            data += chunk;
            if (data.length > 2000000) return send(413, "Diagram too large");
          }
          const d = validate(JSON.parse(data));
          let revision = "new";
          try {
            revision = hash(read(id));
          } catch (e) {
            if (e.code !== "ENOENT") throw e;
          }
          if (req.headers["if-match"] !== revision)
            return send(
              409,
              "File changed or name already used. Reload or save a copy.",
            );
          const tmp = "diagrams/." + randomUUID(),
            body = JSON.stringify(d, null, 2) + "\n";
          writeFileSync(tmp, body, { flag: "wx" });
          renameSync(tmp, "diagrams/" + id + ".json");
          return send(200, hash(body));
        }
        return send(403, "Local JSON PUT only");
      }
      if (req.method === "GET") {
        if (/^\/assets\/[\w.-]+\.(js|css)$/.test(path))
          return send(
            200,
            readFileSync("dist" + path),
            path.endsWith("css") ? "text/css" : "text/javascript",
          );
        if (path === "/" || /^\/diagrams\/[\w-]+$/.test(path))
          return send(200, readFileSync("dist/index.html"), "text/html");
      }
      send(404, "Not found");
    } catch (e) {
      send(
        e.code === "ENOENT" ? 404 : 400,
        e.code ? "Cannot access diagram" : e.message,
      );
    }
  })
  .listen(8765, process.env.BIND || "127.0.0.1");
