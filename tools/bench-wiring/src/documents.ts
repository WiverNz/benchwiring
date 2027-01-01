import type { Diagram } from "./model.ts";
import type { LocalText } from "./language.ts";
export type Bench = { id: string; name: string; current: string | null; version: number };
export type Entry = {
  id: string;
  head: string;
  title: LocalText;
  version: number;
  kind: string;
  scope?: string;
  bench: string | null;
  status: string;
  expires?: string;
};
export type Run = {
  baseline: string | null;
  id: string;
  document?: string;
  revision: string;
  bench: string | null;
  status: string;
  version: number;
  marks: Record<string, boolean>;
  prepared: string[];
  next?: string | null;
};
export async function request(path: string, data?: unknown, version?: number, key: string = crypto.randomUUID()) {
  const r = await fetch(
    "/api/" + path,
    data === undefined
      ? {}
      : {
          method: version && !path.endsWith("/marks") ? "PUT" : "POST",
          headers: {
            "Content-Type": "application/json",
            "Idempotency-Key": key,
            ...(version && { "If-Match": '"' + version + '"' }),
          },
          body: JSON.stringify(data),
        },
  );
  const result = await r.json();
  if (!r.ok) throw Object.assign(Error(result.error.message), {status:r.status});
  return result;
}
export function content(base: Diagram): Diagram {
  const { createdAt, updatedAt, derivedFrom, analysisContext, ...d } = structuredClone(base);
  d.version = 2;
  if (d.kind !== "state") {
    d.kind = "procedure";
    delete d.scope;
  }
  const ids = new Set<string>();
  for (const step of d.steps) {
    for (const item of [step, ...(step.actions ?? [])]) {
      if (!item.id || ids.has(item.id)) item.id = crypto.randomUUID();
      ids.add(item.id);
      delete item.completed;
    }
    for (const w of step.layout?.added ?? []) w.evidence ??= "planned";
  }
  for (const w of d.wires) w.evidence ??= "planned";
  for (const x of d.devices) {
    if (x.mount) x.evidence ??= "planned";
    for (const link of [...(x.joints ?? []), ...(x.cuts ?? [])]) link.evidence ??= "planned";
  }
  return d;
}
export function withMarks(base: Diagram, run: Run): Diagram {
  const d = structuredClone(base);
  for (const s of d.steps)
    for (const x of [s, ...(s.actions ?? [])]) {
      if (run.marks[x.id!]) x.completed = true;
      else delete x.completed;
    }
  return d;
}
