import { execFileSync } from "node:child_process";
import { join } from "node:path";
import { existsSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const cwd = fileURLToPath(new URL("../../", import.meta.url));
const git = (...args) => execFileSync("git", args, { cwd, encoding: "utf8", maxBuffer: 16 * 1024 * 1024 });
const staged = process.argv.includes("--staged");
const configFile = ".markdownlint.json";
const paths = (...args) => git(...args).split("\0").filter(Boolean);
const changed = staged && paths("diff", "--cached", "--name-only", "--diff-filter=ACMR", "-z", "--", "*.md", configFile);
const candidates = changed && !changed.includes(configFile)
  ? changed
  : paths("ls-files", "-z", ...(staged ? [] : ["--others", "--cached", "--exclude-standard"]), "--", "*.md");

const files = staged ? candidates : candidates.filter(name => existsSync(join(cwd, name)));

// Read the index for a commit, including the config. Partial staging must
// neither hide an error nor pull unrelated working tree edits into Git.
const read = name => staged ? git("show", ":" + name) : readFileSync(join(cwd, name), "utf8");
const { lint } = await import("markdownlint/sync").catch(error => {
  console.error("Install development dependencies with npm ci in tools/bench-wiring.");
  throw error;
});
const strings = Object.fromEntries(files.map(name => [name, read(name)]));
const config = staged && !git("ls-files", "--", configFile)
  ? readFileSync(join(cwd, configFile), "utf8")
  : read(configFile);
const results = lint({ strings, config: JSON.parse(config) });
let errors = 0;
for (const [file, issues] of Object.entries(results)) {
  for (const { lineNumber, errorRange, ruleNames, ruleDescription, errorDetail } of issues) {
    console.error(`${file}:${lineNumber}:${errorRange?.[0] ?? 1} ${ruleNames[0]} ${errorDetail || ruleDescription}`);
    errors++;
  }
}
if (errors) {
  if (staged) console.error("Fix the Markdown errors and stage the corrections before committing.");
  process.exitCode = 1;
} else {
  console.log(`Markdown checked in ${files.length} files.`);
}
