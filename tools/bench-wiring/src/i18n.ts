import { languages, resolveText, type LocalText } from "./language.ts";
import { english, messages } from "./messages.ts";
export type Language = keyof typeof languages;
export let locale: Language = "en";
const slots = { ru: 0, de: 1, es: 2 };
export function setLanguage(code: string) {
  locale = Object.hasOwn(languages, code) ? (code as Language) : "en";
  document.documentElement.lang = locale;
  localStorage.setItem("bw-language", locale);
}
export const local = (v?: LocalText) => resolveText(v, locale);
export function translate(key: string, lang: Language) {
  if (lang === "en") return english[key] ?? key;
  if (!Object.hasOwn(messages, key)) return key;
  return messages[key][slots[lang]];
}
export const ui = (key: string, value = "") =>
  translate(key, locale).replace("{0}", () => value);
export function evidenceText(value: string) {
  if (locale !== "en") return ui(value);
  switch (value) {
    case "verified":
      return "Electrically verified";
    case "observed":
      return "Observed in a photo";
    case "unverified":
      return "Not verified";
    case "inferred":
      return "Inferred";
    default:
      return value;
  }
}
export const num = (n: number, digits?: number) =>
  n.toLocaleString(locale, {
    useGrouping: false,
    minimumFractionDigits: digits,
    maximumFractionDigits: digits ?? 12,
  });
export function technical(s: string, lang = locale) {
  const t = (key: string) => translate(key, lang);
  if (lang === "en") return s;
  if (Object.hasOwn(messages, s)) return t(s);
  return s
    .replace(/^(CH[1-4] (?:· )?)(.+)$/, (_, ch, rest) => ch + t(rest))
    .replace(/^(Selector|Strip|Rail|Terminal) /, (k) => t(k.trim()) + " ")
    .replace(/(\d+ V) rail$/, "$1 · " + t("Rail"))
    .replace(/\b(strap|nominal)\b/g, (k) => t(k))
    .replace(/(\d)\.(\d)/g, "$1,$2");
}
const patterns = Object.keys(messages)
  .filter((k) => k.includes("{0}"))
  .map((key) => ({ key, parts: key.split("{0}") }));
export const message = (s: string) => translateMessage(s, locale);
export function translateMessage(s: string, lang: Language) {
  const ui = (key: string, value = "") => translate(key, lang).replace("{0}", () => value);
  if (lang === "en") return s;
  if (Object.hasOwn(messages, s)) return ui(s);
  for (const {
    key,
    parts: [a, b],
  } of patterns)
    if (s.startsWith(a) && s.endsWith(b))
      return ui(key, s.slice(a.length, b ? s.length - b.length : undefined));
  const pos = s.indexOf(" · ");
  if (pos >= 0) return s.slice(0, pos + 3) + ui(s.slice(pos + 3));
  return s;
}
export function errorText(raw: string) {
  const s = raw.replace(/^Error: /, "");
  if (locale === "en") return s;
  if (s.startsWith("SyntaxError")) return ui("Malformed JSON");
  if (s.includes(" · invalid preview: ")) {
    const [step, reason] = s.split(" · invalid preview: ");
    const [key, removed] = reason.split(". Removed this result.");
    return [
      ui("Invalid preview"),
      step,
      ui(key),
      removed && ui("Removed this result. Undo to restore it."),
    ]
      .filter(Boolean)
      .join(" · ");
  }
  const translated = message(s);
  if (s !== translated) return translated;
  return (
    ui("Invalid diagram") + (s.startsWith("/") ? " · " + s.split(" ")[0] : "")
  );
}
