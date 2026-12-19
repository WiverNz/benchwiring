import { corners } from "./copper.ts";
import { LiveInput } from "./LiveInput";
import { ui } from "./i18n.ts";
import { model, type Device } from "./model.ts";

// Four equal mounting holes of a board that is sold in any size. Other holes
// come from JSON and stay until somebody enters a diameter here.
export function CornerHoles({ x, change }: { x: Device; change: (drills: Device["drills"]) => void }) {
  const mm = model(x).size!.mm;
  const [a = 4, b = 4, d = 0] = x.drills?.[0] ?? [];
  const now = [d, a, b];
  const max = [12, ...mm.map((n) => n / 2)];
  return (
    <div className="rating" data-corner-holes>
      {["Corner holes, diameter", "From the side edge", "From the upper and lower edge"].map((name, i) => (
        <label key={name}>
          {ui(name)}
          <LiveInput
            type="number"
            name={["drillMm", "drillX", "drillY"][i]}
            min={i ? 0 : 1}
            max={max[i]}
            step="any"
            placeholder={ui("None")}
            disabled={i > 0 && !d}
            required={i > 0}
            value={i || d ? now[i] : ""}
            change={(v) => {
              if (v === "") return change(undefined);
              const next = now.map((n, j) => (i === j ? Number(v) : n));
              change(corners(mm, next.slice(1), next[0]));
            }}
          />
          mm
        </label>
      ))}
    </div>
  );
}
