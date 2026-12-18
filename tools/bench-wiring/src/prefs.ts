import { useState } from "react";

// View preferences of this browser. They never enter the diagram JSON.
export function useFlag(key: string, initial: boolean) {
  const [on, set] = useState(() => (localStorage.getItem(key) ?? String(initial)) === "true");
  return [
    on,
    (next: boolean) => {
      localStorage.setItem(key, String(next));
      set(next);
    },
  ] as const;
}
