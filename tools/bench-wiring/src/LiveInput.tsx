import { useState, type ComponentProps } from "react";

// Keep incomplete input local. Only valid values reach the diagram.
export function LiveInput({
  value,
  change,
  allowed,
  ...props
}: Omit<ComponentProps<"input">, "onChange" | "value"> & {
  value: string | number;
  change: (value: string) => void;
  allowed?: (value: string) => boolean;
}) {
  const [draft, setDraft] = useState<string>();
  const invalid = draft !== undefined && allowed && !allowed(draft);
  return (
    <input
      {...props}
      value={draft ?? value}
      aria-invalid={invalid}
      onChange={(e) => {
        const field = e.currentTarget;
        setDraft(field.value);
        if (field.validity.valid && (!allowed || allowed(field.value)))
          change(field.value);
      }}
      onBlur={() => setDraft(undefined)}
      onKeyDown={(e) => {
        if (e.key === "Enter") e.currentTarget.blur();
      }}
    />
  );
}
