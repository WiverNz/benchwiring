import {content} from "./documents.ts";
import { Component, type ReactNode } from "react";
import { download } from "./Export";
import { ui } from "./i18n.ts";
import type { Diagram } from "./model.ts";

// The document of the last render. A failed render removes App and its state.
export const openDocument: { diagram?: Diagram; name: string } = { name: "" };

export class Recovery extends Component<{ children: ReactNode }, { error?: unknown }> {
  state: { error?: unknown } = {};
  static getDerivedStateFromError(error: unknown) {
    return { error: error ?? Error() };
  }
  render() {
    if (!this.state.error) return this.props.children;
    const { diagram, name } = openDocument;
    return (
      <div className="recovery" role="alert">
        <h1>{ui("The page stopped because of an error.")}</h1>
        {diagram && <p>{ui("Your diagram is still here. Download it before reloading, then use Import.")}</p>}
        <div>
          {diagram && (
            <button
              onClick={() =>
                download((name || "diagram") + ".json", new Blob([JSON.stringify(content(diagram), null, 2)], { type: "application/json" }))
              }
            >
              {ui("Download JSON")}
            </button>
          )}
          <button onClick={() => location.reload()}>{ui("Reload page")}</button>
        </div>
        <pre>{String(this.state.error)}</pre>
      </div>
    );
  }
}
