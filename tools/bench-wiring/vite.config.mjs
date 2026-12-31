import { createServer, defineConfig } from "vite";

// Standalone drawings of all parts, see src/pictures.tsx.
export async function renderPictures() {
  const vite = await createServer({ configFile: false, appType: "custom", logLevel: "error", server: { middlewareMode: true, ws: false, watch: null }, optimizeDeps: { noDiscovery: true } });
  try {
    return (await vite.ssrLoadModule("/src/pictures.tsx")).pictures();
  } finally {
    await vite.close();
  }
}

export default defineConfig({
  plugins: [{
    name: "part-pictures",
    apply: "build",
    async generateBundle() {
      for (const { type, svg } of await renderPictures()) this.emitFile({ type: "asset", fileName: `pictures/${type}.svg`, source: svg });
    },
  }],
  build: {
    rolldownOptions: {
      output: {
        // Libraries and translations change less often than the application.
        // A group takes its imports along, so its imports come first.
        codeSplitting: {
          groups: [
            { name: "vendor", test: /[\\/]node_modules[\\/]/ },
            { name: "overviews", test: /[\\/]hardware[\\/].*[\\/]overview\.ts$/ },
            { name: "hardware", test: /[\\/]src[\\/]components[\\/]hardware[\\/](?!faces\.ts).*\.ts$/ },
            { name: "texts", test: /[\\/]src[\\/]messages\.ts$/ },
            // Keep the eager drawing registry available offline and cache it separately.
            { name: "artwork", test: /[\\/]hardware[\\/]faces\.ts$/ },
          ],
        },
      },
      onLog(level, log, report) {
        // "use client" only matters to server rendering, which is not used here.
        if (log.code === "MODULE_LEVEL_DIRECTIVE" && /[\\/]node_modules[\\/]/.test(log.id ?? log.loc?.file ?? log.message)) return;
        report(level, log);
      },
    },
  },
});
