import { empty, visible, type Diagram, type Step } from "./model.ts";
import { forStep } from "./stepLayout.ts";

export const currentSlug = "current-bench-state";
export const currentPath = "/diagrams/" + currentSlug;
export function emptyState(): Diagram {
  return {
    ...empty({
      en: "Current bench state",
      ru: "Текущее состояние стенда",
      de: "Aktueller Prüfstand",
      es: "Estado actual del banco",
    }),
    kind: "current-state",
    verification: {
      en: "Unverified · check on the bench",
      ru: "Не проверено · сверьте на стенде",
      de: "Ungeprüft · am Prüfstand kontrollieren",
      es: "Sin verificar · comprueba en el banco",
    },
  };
}

// Materialize the chosen step before dropping the procedure. Never replay actions
// or treat an expected reading as a measurement.
export function snapshot(
  source: Diagram,
  step: Step | undefined,
  includeLeads: boolean,
  derivedFrom?: string,
): Diagram {
  const view = forStep(source, step);
  const wires = visible(view, step).filter(
    (w) => includeLeads || w.kind === "circuit",
  );
  return {
    ...emptyState(),
    ...(source.kind === "current-state"
      ? { title: source.title, description: source.description }
      : {}),
    devices: view.devices,
    wires,
    power: view.power,
    warnings: view.warnings,
    requiredNets: view.requiredNets,
    derivedFrom: derivedFrom ?? source.derivedFrom,
  };
}
