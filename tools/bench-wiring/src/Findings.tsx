import { useState } from "react";
import { ClipboardCheck } from "lucide-react";
import { local, message, ui } from "./i18n";
import { severities, type Exclusion, type Finding } from "./ruleset.ts";
import type { Check } from "./electrical.ts";

const textOf = (f: Finding) => (typeof f.message === "string" ? message(f.message) : local(f.message));
export const findingId = (f: Finding) => f.code + "|" + f.contacts.join() + "|" + JSON.stringify(f.message);

// Always visible, so an empty list still says what nobody could check.
export function Findings({
  check,
  expired,
  picked,
  pick,
  exclude,
  restore,
}: {
  check: Check;
  expired: Exclusion[];
  picked?: string;
  pick: (f: Finding) => void;
  exclude?: (f: Finding, reason: string) => void;
  restore?: (x: { code: string; contacts: string[] }) => void;
}) {
  const [asking, ask] = useState("");
  const [reason, setReason] = useState("");
  // Author warnings and part cautions already have their own place.
  const list = check.findings
    .filter((f) => !["author-warning", "part-note"].includes(f.code))
    .sort((a, b) => severities.indexOf(a.severity) - severities.indexOf(b.severity));
  const open = list.filter((f) => !f.excluded);
  const reviewed = list.filter((f) => f.excluded);
  const { coverage: c } = check;
  const row = (f: Finding) => {
    const id = findingId(f);
    return (
      <li key={id} data-finding={f.code} data-severity={f.severity} data-certainty={f.certainty}>
        <button type="button" aria-pressed={picked === id} title={ui("Show on the diagram")} onClick={() => pick(f)}>
          <b>{ui("severity." + f.severity)}</b> {textOf(f)}
        </button>
        <small>
          {ui("certainty." + f.certainty)}
          {f.source && (
            <>
              {" · "}
              <a href={f.source} target="_blank" rel="noopener noreferrer">
                {ui("Source")} ↗
              </a>
            </>
          )}
        </small>
        {f.excluded && (
          <small>
            {ui("Reviewed")}: {local(f.excluded)}{" "}
            {restore && (
              <button type="button" onClick={() => restore(f)}>
                {ui("Show again")}
              </button>
            )}
          </small>
        )}
        {exclude && !f.excluded && f.severity !== "error" && f.contacts.length > 0 &&
          (asking === id ? (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!reason.trim()) return;
                exclude(f, reason.trim());
                ask("");
              }}
            >
              <input
                autoFocus
                required
                maxLength={300}
                value={reason}
                aria-label={ui("Why is this acceptable?")}
                placeholder={ui("Why is this acceptable?")}
                onChange={(e) => setReason(e.target.value)}
              />
              <button type="submit">{ui("Confirm")}</button>
            </form>
          ) : (
            <button
              type="button"
              className="quiet"
              onClick={() => {
                setReason("");
                ask(id);
              }}
            >
              {ui("Mark as reviewed")}
            </button>
          ))}
      </li>
    );
  };
  const blind = c.unknownContacts.length + c.partsWithoutRules.length;
  return (
    <details className="erc" data-erc>
      <summary>
        <ClipboardCheck /> {ui("Electrical check")}
        {severities.map((s) => {
          const n = open.filter((f) => f.severity === s).length;
          return (
            n > 0 && (
              <span key={s} data-count={s} title={ui("severity." + s)}>
                {ui("severity." + s)} {n}
              </span>
            )
          );
        })}
        <span data-count="unchecked">
          {ui("Not checked")} {blind + c.unverifiedLinks}
        </span>
      </summary>
      {open.length ? <ul>{open.map(row)}</ul> : <p>{ui("No finding. This is not proof of safe wiring.")}</p>}
      <p data-coverage>
        {ui("Links without an electrical test")}: {c.unverifiedLinks} / {c.links}
        <br />
        {ui("Contacts without data")}: {c.unknownContacts.length} / {c.contacts}
        {c.unknownContacts.length > 0 && " · " + c.unknownContacts.join(", ")}
        <br />
        {ui("Parts without own rules")}: {c.partsWithoutRules.join(", ") || 0}
      </p>
      {reviewed.length > 0 && (
        <details data-reviewed>
          <summary>
            {ui("Reviewed")} ({reviewed.length})
          </summary>
          <ul>{reviewed.map(row)}</ul>
        </details>
      )}
      {expired.length > 0 && (
        <div data-expired>
          <strong>{ui("No longer valid. The contacts changed or the finding is gone.")}</strong>
          {expired.map((x, i) => (
            <p key={i}>
              {x.contacts.join(", ")} · {local(x.reason)}{" "}
              {restore && (
                <button type="button" onClick={() => restore(x)}>
                  {ui("Remove")}
                </button>
              )}
            </p>
          ))}
        </div>
      )}
    </details>
  );
}
