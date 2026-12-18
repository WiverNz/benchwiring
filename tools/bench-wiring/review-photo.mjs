import { readFileSync, writeFileSync } from "node:fs";
import { checked } from "./schema.mjs";
import { reviewLayout } from "./src/photo.ts";

const [file, png] = process.argv.slice(2);
if (!file || (png && !png.endsWith(".png")))
  throw Error("Usage: node review-photo.mjs diagram.json [review.png]");
const source = readFileSync(file, "utf8");
const diagram = checked(JSON.parse(source));
console.log(JSON.stringify(reviewLayout(diagram), null, 2));
if (png) {
  const { reviewInBrowser } = await import("./browser-review.mjs");
  const shot = await reviewInBrowser(diagram, { inspect: page => page.screenshot() });
  writeFileSync(png, shot, { flag: "wx" });
  console.log("Export and reimport match. Inspect " + png + " against each photo before publishing.");
}
