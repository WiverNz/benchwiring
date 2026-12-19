import { defineConfig } from "vite";

export default defineConfig({
  build: {
    rolldownOptions: {
      output: {
        // Libraries and translations change less often than the application.
        codeSplitting: {
          groups: [
            { name: "vendor", test: /[\\/]node_modules[\\/]/ },
            { name: "texts", test: /[\\/]src[\\/](messages|components[\\/]hardware[\\/].*[\\/](part|help|overview|contract|esp32c3|pcb|panel|board|boardHelp)|components[\\/]hardware[\\/]registry)\.ts$/ },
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
