import { ui } from "../../../i18n.ts";
import type { ChooserProps } from "../faces.ts";
import { defaultHarness, endKinds, ends, maxConductors, presets, type EndKind, type Harness } from "../shared/harness.ts";

const spare = ["#8b5cf6", "#eab308", "#f97316", "#0ea5e9", "#a3a3a3", "#ec4899", "#84cc16", "#78350f"];
// End A, end B and the conductors. A preset fills all three at once.
export default function Chooser({ draft, set }: ChooserProps) {
  const h: Harness = draft.harness ?? defaultHarness;
  const put = (next: Partial<Harness>) => {
    const merged = { ...h, ...next };
    // One housing needs Dupont ends and more than one conductor. A pitch
    // belongs to a seated plug only.
    const { housing, pitch, ...rest } = merged;
    set({ harness: { ...rest, ...(housing && ends[rest.b].wireEnd && rest.colors.length > 1 && { housing }) } });
  };
  const end = (key: "a" | "b") => (
    <label>
      {ui(key === "a" ? "End A" : "End B")}
      <select name={"end-" + key} value={h[key]} onChange={(e) => put({ [key]: e.target.value as EndKind })}>
        {endKinds.filter((k) => key === "a" || !ends[k].keyed).map((k) => (
          <option key={k} value={k}>{ui(ends[k].code)}</option>
        ))}
      </select>
    </label>
  );
  return (
    <>
      <label>
        {ui("Preset")}
        <select name="preset" value="" onChange={(e) => e.target.value && set({ harness: presets[Number(e.target.value)].harness })}>
          <option value="">{ui("Choose a preset")}</option>
          {presets.map((p, i) => <option key={p.name} value={i}>{ui(p.name)}</option>)}
        </select>
      </label>
      {end("a")}
      {end("b")}
      <label>
        {ui("Conductors")}
        <input
          type="number"
          name="conductors"
          min="1"
          max={maxConductors}
          value={h.colors.length}
          onChange={(e) => {
            const n = Math.max(1, Math.min(maxConductors, Number(e.target.value) || 1));
            put({ colors: Array.from({ length: n }, (_, i) => h.colors[i] ?? spare[i % spare.length]) });
          }}
        />
      </label>
      <span className="line">
        {h.colors.map((c, i) => (
          <input key={i} type="color" style={{ width: 32, height: 28, padding: 0 }} name={"color-" + (i + 1)} aria-label={ui("Wire color") + " " + (i + 1)} value={c}
            onChange={(e) => put({ colors: h.colors.map((x, j) => (j === i ? e.target.value : x)) })} />
        ))}
      </span>
      {ends[h.b].wireEnd && h.colors.length > 1 && (
        <label>
          <input type="checkbox" name="housing" checked={!!h.housing} onChange={(e) => put({ housing: e.target.checked })} />
          {ui("One housing at end B")}
        </label>
      )}
    </>
  );
}
