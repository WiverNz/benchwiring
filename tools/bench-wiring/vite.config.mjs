import { defineConfig } from "vite";

export default defineConfig({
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
