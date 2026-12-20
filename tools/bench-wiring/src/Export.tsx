import { useLayoutEffect, useMemo, useRef, useState } from "react";
import { Archive, ClipboardCopy, FileJson, X } from "lucide-react";
import Canvas from "./Canvas";
import Schematic from "./Schematic.tsx";
import { local, locale, ui } from "./i18n";
import { analyze, visible, type Diagram, type Step } from "./model";
import { forStep } from "./stepLayout";
import { SolderPicture } from "./SolderBoard";
import { solderBoards } from "./solder.ts";
import { checklistText, partsCsv } from "./workshop.ts";
import type { Measurement } from "./measurements.ts";

const backgrounds = { Dark: "#101c2a", Light: "#ffffff", Transparent: "none" };
type Background = keyof typeof backgrounds;
type Picture = { width: number; height: number; blob: Blob; url: string };

// Measure the world group in its own coordinates, including text, bends and free contacts.
function capture(svg: SVGSVGElement, background: Background): Picture {
  const world = svg.querySelector<SVGGElement>(":scope > g")!;
  const bounds = world.getBBox();
  const x = Math.floor(bounds.x) - 32,
    y = Math.floor(bounds.y) - 32;
  const width = Math.ceil(bounds.x + bounds.width) - x + 32;
  const height = Math.ceil(bounds.y + bounds.height) - y + 32;
  const output = svg.cloneNode(true) as SVGSVGElement;
  output.querySelector(":scope > g")!.removeAttribute("transform");
  output.setAttribute("viewBox", [x, y, width, height].join(" "));
  output.setAttribute("width", String(width));
  output.setAttribute("height", String(height));
  output.setAttribute("font-family", "Segoe UI, Arial, sans-serif");
  output.setAttribute("font-size", "14");
  output.setAttribute("stroke-linejoin", "round");
  output
    .querySelectorAll(
      'rect[fill="transparent"],path[stroke="transparent"],circle[fill="transparent"]:not([stroke])',
    )
    .forEach((el) => el.remove());
  output
    .querySelectorAll("[style]")
    .forEach((el) => el.removeAttribute("style"));
  if (background !== "Transparent") {
    const rect = document.createElementNS("http://www.w3.org/2000/svg", "rect");
    for (const [key, value] of Object.entries({
      x,
      y,
      width,
      height,
      fill: backgrounds[background],
    }))
      rect.setAttribute(key, String(value));
    output.prepend(rect);
  }
  const blob = new Blob([new XMLSerializer().serializeToString(output)], {
    type: "image/svg+xml;charset=utf-8",
  });
  return { width, height, blob, url: URL.createObjectURL(blob) };
}

async function png(pic: Picture, scale: number) {
  const image = new Image();
  image.src = pic.url;
  await image.decode();
  const canvas = document.createElement("canvas");
  canvas.width = pic.width * scale;
  canvas.height = pic.height * scale;
  const ctx = canvas.getContext("2d")!;
  ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
  return new Promise<Blob>((resolve, reject) =>
    canvas.toBlob((blob) => {
      canvas.width = canvas.height = 0;
      if (blob) resolve(blob);
      else reject();
    }, "image/png"),
  );
}
// Records with their images and the exact diagram revision each belongs to.
async function measured(url: string | undefined) {
  const files: Record<string, Uint8Array> = {};
  if (!url) return files;
  const load = async (path: string) => {
    const r = await fetch(path);
    if (!r.ok) throw Error(path);
    return new Uint8Array(await r.arrayBuffer());
  };
  const text = await load(url);
  const list: Measurement[] = JSON.parse(new TextDecoder().decode(text));
  if (!list.length) return files;
  files["measurements.json"] = new TextEncoder().encode(JSON.stringify(list, null, 2));
  for (const m of list) {
    const root = "/api/measurements/" + m.id;
    const copy = "measurements/diagrams/" + m.source.revision + ".json";
    files[copy] ??= await load(root + "/diagram");
    for (const a of m.attachments || []) files["measurements/" + m.id + "/" + a.name] = await load(root + "/attachments/" + a.name);
  }
  return files;
}
export function download(name: string, blob: Blob) {
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 10000);
}

export function ExportDialog({
  base,
  step,
  shown,
  actionIndex,
  revision,
  dirty,
  name,
  sheet,
  evidence,
  missing,
  close,
}: {
  base: Diagram;
  step?: Step;
  // The same step with the leads of the current action.
  shown?: Step;
  actionIndex: number;
  revision: string;
  dirty: boolean;
  name: string;
  // Start with the view the person looks at.
  sheet?: boolean;
  // List of the measurements that belong to this diagram.
  evidence?: string;
  missing?: string | null;
  close: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const scene = useRef<HTMLDivElement>(null);
  const plan = useRef<HTMLDivElement>(null);
  const sides = useRef<HTMLDivElement>(null);
  const [content, setContent] = useState<string>(sheet ? "Schematic" : "Wiring");
  const [background, setBackground] = useState<Background>("Dark");
  const [scale, setScale] = useState(2);
  const [pic, setPic] = useState<Picture>();
  const [busy, setBusy] = useState(false);
  const [status, message] = useState("");
  const drawing = useMemo(() => {
    const d = forStep(base, step);
    return (
      <Canvas
        d={d}
        wires={visible(d, shown)}
        step={step}
        actionIndex={actionIndex}
        analysis={analyze(base, shown)}
        guide={false}
        selected=""
        focus=""
        snapshot
        reconnect={false}
        canDetach={false}
        tool="select"
        color=""
        fitId={0}
        moveEndpoint={() => {}}
        add={() => {}}
        pick={() => {}}
        edit={() => {}}
        onControl={() => {}}
      />
    );
  }, [base, step, shown, actionIndex]);
  const schematic = useMemo(() => {
    const d = forStep(base, step);
    return base.devices.length > 0 && <Schematic d={d} wires={visible(d, shown)} paper={background === "Dark" ? "dark" : "light"} />;
  }, [base, step, shown, background]);
  useLayoutEffect(() => {
    dialog.current!.showModal();
  }, []);
  // Both sides of every soldered board, each as its own picture.
  const solder = useMemo(() => {
    const d = forStep(base, step);
    return solderBoards(d).flatMap((board, i, all) =>
      (["top", "bottom"] as const).map((side) => ({
        key: (all.length > 1 ? board.id + "-" : "") + (side === "top" ? "component-side" : "solder-side"),
        name: (all.length > 1 ? board.id + " · " : "") + ui(side === "top" ? "Component side" : "Solder side"),
        picture: <SolderPicture d={d} wires={visible(d, shown)} board={board} side={side} />,
      })),
    );
  }, [base, step, shown]);
  const boardSvg = (key: string) => sides.current?.querySelector<SVGSVGElement>(`[data-export="${key}"] svg`);
  useLayoutEffect(() => {
    const picture = capture(boardSvg(content) ?? (content === "Wiring" ? scene : plan).current!.querySelector("svg")!, background);
    setPic(picture);
    return () => URL.revokeObjectURL(picture.url);
  }, [background, content, base, step, shown, actionIndex]);
  const w = (pic?.width || 0) * scale,
    h = (pic?.height || 0) * scale;
  const large = w > 32767 || h > 32767 || w * h > 64000000;
  async function run(kind: "png" | "svg" | "json" | "zip" | "copy") {
    if (!pic || busy) return;
    if ((kind === "json" || kind === "zip") && missing) {
      message(ui(missing));
      return;
    }
    setBusy(true);
    message("");
    try {
      if (kind === "copy") {
        await navigator.clipboard.write([
          new ClipboardItem({ "image/png": png(pic, scale) }),
        ]);
        message(ui("Image copied"));
        return;
      }
      let blob: Blob;
      if (kind === "svg") blob = pic.blob;
      else if (kind === "json")
        blob = new Blob([JSON.stringify(base, null, 2)], {
          type: "application/json",
        });
      else if (kind === "png") blob = await png(pic, scale);
      else {
        const { zipSync, strToU8 } = await import("fflate");
        const results = await measured(evidence);
        // Reviewers always get the wiring, and the schematic beside it.
        const picture = async (svg?: SVGSVGElement | null) => {
          if (!svg) return;
          const shot = capture(svg, background);
          try {
            return new Uint8Array(await (await png(shot, scale)).arrayBuffer());
          } finally {
            URL.revokeObjectURL(shot.url);
          }
        };
        const extra = await picture(plan.current?.querySelector("svg"));
        const boards: Record<string, Uint8Array> = {};
        for (const { key } of solder) boards[key + ".png"] = (await picture(boardSvg(key)))!;
        if (solder.length) {
          boards["parts.csv"] = strToU8(partsCsv(forStep(base, step), locale));
          boards["checklist.md"] = strToU8(checklistText(forStep(base, step), locale));
        }
        const metadata = {
          title: base.title,
          revision: revision || null,
          unsavedChanges: dirty,
          verification: base.verification,
          reviewRequired: !!base.reviewRequired,
          exportedAt: new Date().toISOString(),
          step: step ? base.steps.indexOf(step) + 1 : null,
          action: step?.actions?.length ? actionIndex + 1 : null,
          expectedValues: "steps[].preview in diagram.json is an illustration, never a result.",
          measuredValues: results["measurements.json"] ? "measurements.json" : null,
          notice:
            "Visual observation and user-confirmed placement do not establish electrical continuity. The diagram is not proof of safe wiring.",
        };
        const archive = zipSync(
          {
            "diagram.png": (await picture(scene.current?.querySelector("svg")))!,
            ...boards,
            ...(extra && { "schematic.png": extra }),
            "diagram.json": strToU8(JSON.stringify(base, null, 2)),
            "metadata.json": strToU8(JSON.stringify(metadata, null, 2)),
            ...results,
          },
          { level: 0 },
        );
        blob = new Blob([archive], { type: "application/zip" });
      }
      const part = content === "Wiring" || (kind !== "svg" && kind !== "png") ? "" : "-" + content.toLowerCase();
      download(name + part + "." + kind, blob);
      dialog.current?.close();
    } catch {
      message(
        ui(
          kind === "copy"
            ? "Could not copy. Download PNG instead."
            : "Export failed. Try a smaller scale or SVG.",
        ),
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <dialog
      className="resultForm exportDialog"
      ref={dialog}
      onClose={close}
      aria-label={ui("Export")}
    >
      <div className="line">
        <strong>{ui("Export")}</strong>
        <span className="space" />
        <button
          aria-label={ui("Close")}
          onClick={() => dialog.current?.close()}
        >
          <X />
        </button>
      </div>
      <div ref={scene} className="exportScene" inert aria-hidden="true">
        {drawing}
      </div>
      <div ref={plan} className="exportScene" inert aria-hidden="true">
        {schematic}
      </div>
      <div ref={sides} className="exportScene" inert aria-hidden="true">
        {solder.map((s) => <div key={s.key} data-export={s.key}>{s.picture}</div>)}
      </div>
      {pic && (
        <img
          src={pic.url}
          alt={local(base.title)}
          style={{
            backgroundColor:
              background === "Transparent"
                ? "transparent"
                : backgrounds[background],
          }}
        />
      )}
      {step && (
        <small>
          {ui("Image shows this step. JSON includes all steps.")} ·{" "}
          {local(step.title)}
        </small>
      )}
      <label>
        {ui("Content")}
        <select
          name="content"
          value={content}
          onChange={(e) => {
            message("");
            setContent(e.target.value);
          }}
          disabled={busy || !base.devices.length}
        >
          <option value="Wiring">{ui("Wiring")}</option>
          <option value="Schematic">{ui("view.schematic")}</option>
          {solder.map((s) => <option key={s.key} value={s.key}>{s.name}</option>)}
        </select>
      </label>
      <label>
        {ui("Background")}
        <select
          value={background}
          onChange={(e) => {
            message("");
            setBackground(e.target.value as Background);
          }}
          disabled={busy}
        >
          {Object.keys(backgrounds).map((key) => (
            <option key={key} value={key}>
              {ui(key)}
            </option>
          ))}
        </select>
      </label>
      <label>
        PNG · {w} × {h} px
        <select
          value={scale}
          onChange={(e) => {
            message("");
            setScale(Number(e.target.value));
          }}
          disabled={busy}
        >
          {[1, 2, 3].map((n) => (
            <option value={n} key={n}>
              {n}×
            </option>
          ))}
        </select>
      </label>
      <div className="exportActions">
        <button disabled={busy} onClick={() => run("json")}>
          <FileJson />
          JSON
        </button>
        <button
          disabled={busy || large}
          className="primary"
          onClick={() => run("png")}
        >
          PNG
        </button>
        <button disabled={busy} onClick={() => run("svg")}>
          SVG
        </button>
        <button disabled={busy || large} onClick={() => run("copy")}>
          <ClipboardCopy />
          {ui("Copy diagram as image")}
        </button>
        <button disabled={busy || large} onClick={() => run("zip")}>
          <Archive />
          {ui("AI review")} · ZIP (PNG + JSON)
        </button>
        {solder.length > 0 && (
          <>
            <button name="parts" disabled={busy} onClick={() => download(name + "-parts.csv", new Blob([partsCsv(forStep(base, step), locale)], { type: "text/csv;charset=utf-8" }))}>
              {ui("Component list")} · CSV
            </button>
            <button name="checklist" disabled={busy} onClick={() => download(name + "-checklist.md", new Blob([checklistText(forStep(base, step), locale)], { type: "text/markdown;charset=utf-8" }))}>
              {ui("Soldering checklist")} · MD
            </button>
          </>
        )}
      </div>
      <small>
        {ui(
          "Photos and placement confirmations do not verify electrical continuity.",
        )}
      </small>
      <div role="status">
        {large ? ui("Image too large. Reduce scale or use SVG.") : status}
      </div>
    </dialog>
  );
}
