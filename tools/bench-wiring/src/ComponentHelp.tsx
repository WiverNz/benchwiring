import { ui } from "./i18n.ts";
import { boardAndChip } from "./Library";
import { partOf } from "./components/hardware/registry.ts";
import type { overviewFor } from "./help.ts";

// The long part of the help panel. It opens above the panel, so neither the
// panel nor the canvas changes its size.
export function ComponentHelp({ type, text }: { type: string; text: NonNullable<ReturnType<typeof overviewFor>> }) {
  const { about, model } = partOf(type)!;
  return (
    <div className="helpMore" id="helpMore" role="region" aria-label={ui("About this component")} tabIndex={0}>
      {([["How it works", text.works], ["Typical use", text.uses], ["Good to know", text.care]] as const).map(([title, body]) => (
        <section key={title} data-help={title}>
          <h4>{ui(title)}</h4>
          <p>{body}</p>
        </section>
      ))}
      <small>
        {boardAndChip(type) || ui(about.manufacturer) + " · " + ui(about.model)}
        {model.size!.source !== "compact" && " · " + model.size!.mm.join(" × ") + " mm"}
      </small>
    </div>
  );
}
