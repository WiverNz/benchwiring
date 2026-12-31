import { catalog } from "./catalog.mjs";
import { labRoutes } from "./lab.mjs";
import { createServer } from "node:http";
import { readFileSync } from "node:fs";
import { requireThat } from "./store.mjs";
import { dispatch } from "./http.mjs";

async function body(req) {
  requireThat(
    /^application\/json(?:;|$)/i.test(req.headers["content-type"] ?? ""),
    "Use application/json",
    415,
  );
  const bytes = [];
  let length = 0;
  for await (const chunk of req) {
    length += chunk.length;
    requireThat(length <= 2000000, "Payload too large", 413);
    bytes.push(chunk);
  }
  try {
    return JSON.parse(Buffer.concat(bytes));
  } catch {
    requireThat(false, "Malformed JSON", 400);
  }
}

export function createLibraryServer(lib) {
  const lab = labRoutes(lib);
  return createServer(async (req, res) => {
    const send = (status, value, mime = "application/json") => {
      res.writeHead(status, {
        "Content-Type": mime,
        "Cache-Control": "no-store",
        "X-Content-Type-Options": "nosniff",
        "Content-Security-Policy":
          "default-src 'self'; img-src 'self' blob:; style-src 'self' 'unsafe-inline'; frame-ancestors 'none'",
      });
      res.end(mime === "application/json" ? JSON.stringify(value) : value);
    };
    try {
      const { host, origin } = req.headers;
      requireThat(
        ["localhost", "127.0.0.1"].some((h) => host === h + ":" + req.socket.localPort),
        "Local access only",
        403,
      );
      requireThat(
        (!origin || origin === "http://" + host) &&
          [undefined, "none", "same-origin"].includes(req.headers["sec-fetch-site"]),
        "Cross-origin access denied",
        403,
      );
      const path = req.url.split("?")[0];
      if (req.method === "GET" && path === "/api/docs/json-authoring-guide")
        return send(
          200,
          readFileSync(process.env.GUIDE_PATH || "../../docs/JSON_AUTHORING_GUIDE.md"),
          "text/markdown; charset=utf-8",
        );
      if (req.method === "GET" && path === "/api/docs/agent-guide")
        return send(
          200,
          readFileSync(process.env.AGENT_GUIDE_PATH || "../../docs/AGENT_GUIDE.md"),
          "text/markdown; charset=utf-8",
        );
      if (path.startsWith("/api/catalog")) return catalog(lib, req, send, res);
      if (path.startsWith("/api/instruments") || path.includes("/attachments"))
        return await lab(path, req, send, body);
      if (path.startsWith("/api/")) return send(200, await dispatch(lib, req, res, body));
      requireThat(req.method === "GET", "Read only", 405);
      if (/^\/assets\/[\w.-]+\.(js|css)$/.test(path))
        return send(200, readFileSync("dist" + path), path.endsWith("css") ? "text/css" : "text/javascript");
      if (path === "/icon.png") return send(200, readFileSync("dist/icon.png"), "image/png");
      // Short links: /bench for its recorded state, /bench/document for a document.
      const short = path.match(/^\/([a-z0-9-]+)(?:\/([a-z0-9-]+))?$/);
      if (short && !["documents", "runs", "revisions"].includes(short[1])) {
        const target = lib.link(short[1], short[2]);
        requireThat(target, "Not found", 404);
        res.writeHead(302, { Location: target, "Cache-Control": "no-store" });
        return res.end();
      }
      requireThat(path === "/" || /^\/(documents|runs|revisions)\/[\w-]+$/.test(path), "Not found", 404);
      send(200, readFileSync("dist/index.html"), "text/html; charset=utf-8");
    } catch (e) {
      if (!e.status) console.error(e);
      send(e.status || 500, { error: { message: e.status ? e.message : "Library request failed" } });
    }
  });
}
