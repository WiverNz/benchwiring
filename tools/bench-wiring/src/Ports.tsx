import { num, ui } from "./i18n";
import type { Fact, Port } from "./catalog.ts";

const mm = (v: number) => num(v) + " mm";
// Only documented values appear. Each one links to its source.
const rows: [keyof Port, string, (v: never) => string][] = [
  ["kind", "Kind", (v: string) => v],
  ["gender", "Gender", (v: string) => ui("gender." + v)],
  ["contacts", "Contact count", (v: number) => num(v)],
  ["pitchMm", "Pitch", mm],
  ["polarity", "Polarity", (v: string) => ui("polarity." + v)],
  ["maxVolts", "Maximum voltage", (v: number) => num(v) + " V"],
  ["maxAmps", "Maximum current", (v: number) => num(v) + " A"],
  ["wireMm2", "Wire size", (v: [number, number]) => v.map((n) => num(n)).join(" - ") + " mm²"],
  ["stripMm", "Strip length", mm],
  ["thread", "Thread", (v: string) => v],
  ["threadMm", "Thread length", mm],
  ["cableMm", "Cable diameter", (v: [number, number]) => v.map((n) => num(n)).join(" - ") + " mm"],
  ["holeMm", "Panel hole", mm],
];
export function Ports({ ports }: { ports: Port[] }) {
  return (
    <details className="ports" data-ports>
      <summary>{ui("Connector facts")}</summary>
      {ports.map((p) => (
        <dl key={p.name}>
          <dt>{ui(p.name) + (p.pins.length ? " · " + p.pins.join(", ") : "")}</dt>
          {rows.map(([key, label, text]) => {
            const fact = p[key] as Fact<never> | undefined;
            return fact && (
              <dd key={key} data-fact={key}>
                {ui(label)}: {text(fact.value)}{" "}
                <a href={fact.source} target="_blank" rel="noopener noreferrer" aria-label={ui("Source") + " · " + ui(label)}>↗</a>
              </dd>
            );
          })}
        </dl>
      ))}
      <small>{ui("A missing value is not documented. Do not assume one.")}</small>
    </details>
  );
}
