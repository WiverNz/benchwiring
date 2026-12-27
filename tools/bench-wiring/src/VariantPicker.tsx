import { useEffect, useRef, useState } from "react";
import { ui } from "./i18n.ts";
import { model, type Device } from "./model.ts";
import { partOf } from "./components/hardware/registry.ts";
import { faces, choosers } from "./components/hardware/faces.ts";
import { valueText } from "./values.ts";
import type { Choice, Variant } from "./components/hardware/shared/contract.ts";

// A choice for a fact read on the unit starts unknown, a list at its first value.
const start = (c: Choice, v?: string | number) => v ?? (c.number || c.optional ? undefined : c.values?.[0]);
// Keys without a value stay out of the stored variant.
const known = (v: Record<string, string | number | undefined> | undefined): Variant =>
  Object.fromEntries(Object.entries(v ?? {}).filter((e): e is [string, string | number] => e[1] !== undefined));

// Parts with a variant step: declared `choices` or a chooser of their own.
export const hasVariants = (type: string) => !!partOf(type)?.choices || !!choosers[type];

// Second step after placing a part of a family, so the library keeps one
// entry per family. The part declares the fields; its own drawing previews
// the choice. Applying stores the fields the step changed.
export function VariantPicker({ device, pick, close }: { device: Device; pick: (patch: Partial<Device>) => void; close: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const part = partOf(device.type)!;
  const choices = part.choices ?? [];
  const [draft, setDraft] = useState<Device>(() => ({
    ...device,
    variant: known(Object.fromEntries(choices.map((c) => [c.key, start(c, device.variant?.[c.key])]))),
  }));
  const [changed, setChanged] = useState<Set<keyof Device>>(() => new Set(choices.length ? ["variant"] : []));
  const set = (patch: Partial<Device>) => {
    setDraft((d) => ({ ...d, ...patch }));
    setChanged((s) => new Set([...s, ...(Object.keys(patch) as (keyof Device)[])]));
  };
  useEffect(() => dialog.current?.showModal(), []);
  const Chooser = choosers[device.type];
  const Face = faces[device.type];
  const m = model(draft);
  const value = valueText(draft);
  return (
    <dialog ref={dialog} className="resultForm variantPicker" data-type={device.type} onClose={close} aria-labelledby="variantPickerTitle">
      <form
        method="dialog"
        onSubmit={() => pick(Object.fromEntries([...changed].map((k) => [k, k === "variant" ? (Object.keys(known(draft.variant)).length ? known(draft.variant) : undefined) : draft[k]])))}
      >
        <h2 id="variantPickerTitle">
          {ui("Variant of {0}", ui(m.name))} · {device.id}
        </h2>
        {Chooser && <Chooser draft={draft} set={set} />}
        {choices.map((c) => (
          <label key={c.key}>
            {ui(c.label)}
            {c.number ? (
              <span className="line">
                <input
                  type="number"
                  name={c.key}
                  min={c.number.min}
                  max={c.number.max}
                  step={c.number.step ?? "any"}
                  placeholder={ui(c.absent ?? "Unknown")}
                  value={draft.variant?.[c.key] ?? ""}
                  onChange={(e) => {
                    const v = e.currentTarget.value === "" || !e.currentTarget.validity.valid ? undefined : Number(e.currentTarget.value);
                    set({ variant: known({ ...draft.variant, [c.key]: v }) });
                  }}
                />
                <span style={{ whiteSpace: "nowrap" }}>{c.number.unit}</span>
              </span>
            ) : (
            <select
              name={c.key}
              value={draft.variant?.[c.key] === undefined ? "" : String(draft.variant[c.key])}
              onChange={(e) => {
                const v = c.values!.find((x) => String(x) === e.target.value);
                set({ variant: known({ ...draft.variant, [c.key]: v }) });
              }}
            >
              {c.optional && <option value="">{ui(c.absent ?? "Unknown")}</option>}
              {c.values!.map((v, i) => (
                <option key={String(v)} value={String(v)}>
                  {ui(c.labels?.[i] ?? String(v))}
                </option>
              ))}
            </select>
            )}
          </label>
        ))}
        {Face && (
          <figure className="variantPreview" style={{ textAlign: "center" }}>
            <svg viewBox={`0 0 ${m.w} ${m.h}`} style={{ maxWidth: "100%", maxHeight: 160 }} role="img" aria-label={ui("Preview")}>
              <Face d={draft} model={m} />
            </svg>
            {value && <figcaption>{value}</figcaption>}
          </figure>
        )}
        <p>{ui("Check the real part before you rely on its markings.")}</p>
        <div className="line">
          <button type="button" onClick={() => dialog.current?.close()}>
            {ui("Keep as placed")}
          </button>
          <button type="submit">{ui("Apply")}</button>
        </div>
      </form>
    </dialog>
  );
}
