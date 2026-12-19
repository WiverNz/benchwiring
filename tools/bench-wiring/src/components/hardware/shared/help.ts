import type { Pin } from "./contract.ts";

// Bundled text for instruments, boards and passives. Works offline. PDF page
// numbers count the cover, 0 means no page.
export type Entry = { page: number; en: string; ru: string; de: string; es: string };
export type Help = {
  texts: Record<string, Entry>;
  // Entry for a control or contact. The key itself by default.
  topic?: (key: string, pin?: Pin) => string;
  // Document the pages refer to, when it is not the part's own link.
  source?: string;
};
export const entry = (page: number, en: string, ru: string, de: string, es: string): Entry => ({ page, en, ru, de, es });
// The controller and its cable describe the same socket.
export const microUsb = entry(
  0,
  "The Micro-USB port supplies the board and connects the computer through a USB-to-UART bridge. Use only one board power source.",
  "Micro-USB питает плату и связывает её с компьютером через мост USB-UART. Используйте один источник питания платы.",
  "Micro-USB versorgt die Platine und verbindet sie über die USB-UART-Brücke mit dem Rechner. Nur eine Versorgungsquelle nutzen.",
  "Micro-USB alimenta la placa y enlaza el ordenador mediante el puente USB-UART. Usa una sola fuente de alimentación.",
);
