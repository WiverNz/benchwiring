import { mkdirSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";
import { createLibraryServer } from "./library/server.mjs";
import { library } from "./library/store.mjs";

const directory = process.env.LIBRARY_DIR || join(homedir(), ".local", "share", "bench-wiring", "library");
mkdirSync(directory, { recursive: true });
const lib = library(join(directory, "library.sqlite"));
lib.expire();
const cleanup = setInterval(() => lib.expire(), 60000);
const server = createLibraryServer(lib);
server.listen(Number(process.env.PORT || 8765), process.env.BIND || "127.0.0.1");
for (const signal of ["SIGINT", "SIGTERM"])
  process.once(signal, () => {
    clearInterval(cleanup);
    server.close(() => lib.db.close());
    server.closeAllConnections();
  });
