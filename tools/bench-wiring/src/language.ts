export type LocalText = string | Record<string, string>;
export const languages = {
  en: "English",
  ru: "Русский",
  de: "Deutsch",
  es: "Español",
};
export const languagePattern = "^[a-zA-Z]{2,8}(-[a-zA-Z0-9]{1,8})*$";
export function validCode(code: string) {
  if (!new RegExp(languagePattern).test(code)) return false;
  try {
    return !!Intl.getCanonicalLocales(code).length;
  } catch {
    return false;
  }
}
export const isText = (v: unknown): v is LocalText => {
  if (typeof v === "string") return v.length > 0;
  if (!v || typeof v !== "object" || Array.isArray(v)) return false;
  const keys = Object.keys(v);
  return (
    keys.length > 0 &&
    new Set(keys.map((k) => k.toLowerCase())).size === keys.length &&
    Object.entries(v).every(
      ([k, s]) => validCode(k) && typeof s === "string" && s.trim(),
    )
  );
};
export function resolveText(v: LocalText | undefined, lang = "en") {
  if (typeof v === "string") return v;
  if (!v) return "";
  const entries = Object.entries(v).filter(
    ([, s]) => typeof s === "string" && s.trim(),
  );
  const choose = (code: string) =>
    entries.find(([k]) => k.toLowerCase() === code.toLowerCase())?.[1];
  return choose(lang) ?? choose("en") ?? entries[0]?.[1] ?? "";
}
