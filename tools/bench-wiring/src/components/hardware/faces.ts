import type { FC } from "react";
import type { FaceProps } from "./shared/drawing";
import type { PanelProps } from "./shared/panelDrawing";
import type { Device } from "../../model.ts";

// Resolved by Vite while building. The folder name is the type.
const byFolder = <T>(files: Record<string, T>) =>
  Object.fromEntries(Object.entries(files).map(([path, value]) => [path.split("/")[1], value]));
export const faces = byFolder(import.meta.glob<FC<FaceProps>>("./*/Face.tsx", { eager: true, import: "default" }));
export const panelFaces = byFolder(import.meta.glob<FC<PanelProps>>("./*/Panel.tsx", { eager: true, import: "default" }));
// Extra fields of the variant step, see `choices` in the contract.
export type ChooserProps = { draft: Device; set: (patch: Partial<Device>) => void };
export const choosers = byFolder(import.meta.glob<FC<ChooserProps>>("./*/Chooser.tsx", { eager: true, import: "default" }));
