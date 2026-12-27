import { ui } from "../../../i18n.ts";
import type { ChooserProps } from "../faces.ts";
import { profiles } from "./part.ts";

// Copies the facts of the chosen product profile into the fields below, so
// they can be read and changed. Values already entered stay.
export default function Chooser({ draft, set }: ChooserProps) {
  const profile = profiles[String(draft.variant?.profile ?? "")];
  return (
    <button type="button" name="fillProfile" disabled={!profile} onClick={() => profile && set({ variant: { ...profile.values, ...draft.variant } })}>
      {ui("Fill in the values of the profile")}
    </button>
  );
}
