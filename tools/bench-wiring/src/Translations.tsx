import { useState } from "react";
import { languages, isText, validCode, type LocalText } from "./language.ts";
import { model, type Device, type Diagram } from "./model.ts";
import { local, locale, ui } from "./i18n.ts";

function translated(map: Record<string, string>, key: string, text: string) {
  const updated = { ...map };
  if (text.trim()) updated[key] = text;
  else delete updated[key];
  return updated;
}

export function DeviceText({ device, change }: {
  device: Device;
  change: (fields: Pick<Device, "name" | "description">) => void;
}) {
  const { description } = device;
  const plain = typeof description === "string";
  const map = plain ? {} : description ?? {};
  const key = Object.keys(map).find((k) => k.toLowerCase() === locale) ?? locale;
  return (
    <div className="deviceText">
      <label>
        {ui("Name")}
        <input name="name" value={device.name ?? ""} placeholder={ui(model(device).name)}
          onChange={(e) => change({ name: e.target.value.trim() ? e.target.value : undefined })} />
      </label>
      <label>
        {ui("Description")}{!plain && " · " + key}
        <textarea name="description" rows={3} value={plain ? description : map[key] ?? ""}
          placeholder={!plain && !map[key] ? local(description) : undefined}
          onChange={(e) => {
            const text = e.target.value;
            if (plain) return change({ description: text.trim() ? text : undefined });
            const updated = translated(map, key, text);
            change({ description: Object.keys(updated).length ? updated : undefined });
          }} />
      </label>
    </div>
  );
}

type Field = {
  name: string;
  value?: LocalText;
  optional: boolean;
  set: (d: Diagram, v?: LocalText) => void;
};
function fields(d: Diagram, stepIndex?: number) {
  const list: Field[] = [];
  function field<T>(
    get: (d: Diagram) => T,
    key: keyof T,
    name: string,
    optional = false,
  ) {
    list.push({
      name,
      optional,
      value: get(d)[key] as LocalText | undefined,
      set: (copy, value) => {
        const parent = get(copy);
        if (value === undefined) delete parent[key];
        else parent[key] = value as T[keyof T];
      },
    });
  }
  field((x) => x, "title", ui("Title"));
  field((x) => x, "description", ui("Description"), true);
  field((x) => x, "verification", ui("Verification"));
  d.warnings.forEach((_, i) =>
    field<LocalText[]>((x) => x.warnings, i, ui("Warning") + " " + (i + 1)),
  );
  if (stepIndex !== undefined) list.length = 0;
  d.steps.forEach((s, i) => {
    if (stepIndex !== undefined && i !== stepIndex) return;
    const step = (x: Diagram) => x.steps[i];
    const prefix = ui("Step") + " " + (i + 1) + " · ";
    field(step, "title", prefix + ui("Title"));
    field(step, "instruction", prefix + ui("Instruction"));
    s.actions?.forEach((a, j) => {
      const at = (x: Diagram) => step(x).actions![j];
      const name = prefix + ui("Action") + " " + (j + 1) + (a.device ? " · " + a.device : "");
      field(at, "instruction", name);
      if (a.title) field(at, "title", name + " · " + ui("Title"), true);
      if (a.expected) field(at, "expected", name + " · " + ui("Expected result"), true);
      if (a.stop) field(at, "stop", name + " · " + ui("Stop condition"), true);
      if (a.preview) field((x) => at(x).preview!, "note", name + " · " + ui("Note"), true);
    });
    field(step, "expected", prefix + ui("Expected result"));
    field(step, "stop", prefix + ui("Stop condition"));
    field(step, "hint", prefix + ui("Hint"), true);
    if (s.preview)
      field((x) => step(x).preview!, "note", prefix + ui("Note"), true);
    if (s.preview?.kind === "scope")
      s.preview.channels.forEach((c, j) =>
        field(
          (x) => {
            const p = step(x).preview;
            if (p?.kind !== "scope") throw Error("Invalid preview");
            return p.channels[j];
          },
          "label",
          prefix + "CH" + c.channel + " · " + ui("Label"),
          true,
        ),
      );
  });
  if (stepIndex !== undefined) return list;
  d.devices.forEach((a, i) => {
    field((x) => x.devices[i], "label", a.id + " · " + ui("Label"), true);
    field(
      (x) => x.devices[i],
      "description",
      a.id + " · " + ui("Description"),
      true,
    );
  });
  d.wires.forEach((w, i) =>
    field((x) => x.wires[i], "label", w.id + " · " + ui("Label"), true),
  );
  return list;
}
export function translationError(d: Diagram, fresh: boolean) {
  for (const { value, optional } of fields(d)) {
    if (value === undefined && optional) continue;
    if (!isText(value))
      return "A required field has no text. Check Translations.";
    if (!fresh) continue;
    const codes = Object.keys(value).map((k) => k.toLowerCase());
    if (!codes.includes("en") || !codes.includes("ru"))
      return "Please complete English and Russian translations.";
  }
}
export function Translations({
  selected,
  stepIndex,
  d,
  edit,
}: {
  selected?: string;
  stepIndex?: number;
  d: Diagram;
  edit: (patch: Partial<Diagram>) => void;
}) {
  const options = fields(d, stepIndex);
  const [index, select] = useState(() =>
      Math.max(
        0,
        options.findIndex((f) => f.name === selected + " · " + ui("Label")),
      ),
    ),
    [code, setCode] = useState(""),
    [added, add] = useState<string[]>([]),
    [original, setOriginal] = useState("en");
  const f = options[index] || options[0],
    value = f.value;
  const legacy = typeof value === "string";
  const map = legacy ? { [original]: value } : value || {};
  const codes = [
    ...new Set(
      ["en", "ru", "de", "es", ...added, ...Object.keys(map)].map((k) =>
        k.toLowerCase(),
      ),
    ),
  ];
  function change(key: string, text: string) {
    const copy = structuredClone(d);
    const updated = translated(map, key, text);
    f.set(
      copy,
      !Object.keys(updated).length && f.optional ? undefined : updated,
    );
    edit(copy);
  }
  return (
    <details className="translations">
      <summary>
        {selected ? ui("Label") + " · " : ""}
        {ui("Translations")} · EN / RU
      </summary>
      <select
        aria-label={ui("Text field")}
        value={index}
        onChange={(e) => {
          select(Number(e.target.value));
          setOriginal("en");
        }}
      >
        {options.map((item, i) => (
          <option value={i} key={i}>
            {item.name}
            {(!item.optional || item.value) && !isText(item.value)
              ? " · " + ui("Missing")
              : ""}
          </option>
        ))}
      </select>
      {legacy && (
        <label>
          {ui("Choose original language")}
          <select
            value={original}
            onChange={(e) => setOriginal(e.target.value)}
          >
            {codes.map((c) => (
              <option key={c} value={c}>
                {languages[c as keyof typeof languages] || c}
              </option>
            ))}
          </select>
        </label>
      )}
      {codes.map((c) => {
        const key =
          Object.keys(map).find((k) => k.toLowerCase() === c) ||
          added.find((k) => k.toLowerCase() === c) ||
          c;
        const required = (c === "en" || c === "ru") && (!f.optional || !!value);
        return (
          <label key={c}>
            <span>
              {languages[c as keyof typeof languages] || key}{" "}
              {!map[key] && (
                <small className={required ? "missing" : ""}>
                  {ui(required ? "Missing" : "Optional")}
                </small>
              )}
            </span>
            <textarea
              data-lang={c}
              lang={key}
              aria-label={f.name + " · " + key}
              rows={map[key]?.length > 90 ? 5 : 2}
              value={map[key] || ""}
              onChange={(e) => change(key, e.target.value)}
            />
          </label>
        );
      })}
      <div className="line">
        <input
          aria-label={ui("Language code")}
          placeholder="fr, pt-BR, …"
          value={code}
          onChange={(e) => setCode(e.target.value.trim())}
        />
        <button
          disabled={!validCode(code) || codes.includes(code.toLowerCase())}
          onClick={() => {
            add([...added, code]);
            setCode("");
          }}
        >
          {ui("Add language")}
        </button>
      </div>
      {code && !validCode(code) && (
        <div className="warn">{ui("Invalid language code")}</div>
      )}
    </details>
  );
}
