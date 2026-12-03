import { en, type Messages } from "./en";
import { de } from "./de";
import { es } from "./es";
import { it } from "./it";
import { ja } from "./ja";
import { pt } from "./pt";
import { sl } from "./sl";
import { sr } from "./sr";

export const locales = ["en", "sr", "sl", "es", "it", "pt", "de", "ja"] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = "en";
export const SITE_ORIGIN = "https://nenadkostic.com";

export const localeMeta: Record<Locale, { label: string; htmlLang: string; ogLocale: string; intl: string }> = {
  en: { label: "English", htmlLang: "en", ogLocale: "en_CA", intl: "en-US" },
  sr: { label: "Srpski", htmlLang: "sr-Latn", ogLocale: "sr_RS", intl: "sr-Latn" },
  sl: { label: "Slovenščina", htmlLang: "sl", ogLocale: "sl_SI", intl: "sl-SI" },
  es: { label: "Español", htmlLang: "es", ogLocale: "es_ES", intl: "es-ES" },
  it: { label: "Italiano", htmlLang: "it", ogLocale: "it_IT", intl: "it-IT" },
  pt: { label: "Português (Brasil)", htmlLang: "pt-BR", ogLocale: "pt_BR", intl: "pt-BR" },
  de: { label: "Deutsch", htmlLang: "de", ogLocale: "de_DE", intl: "de-DE" },
  ja: { label: "日本語", htmlLang: "ja", ogLocale: "ja_JP", intl: "ja-JP" },
};

export const messages: Record<Locale, Messages> = { en, sr, sl, es, it, pt, de, ja };

export const isLocale = (value: unknown): value is Locale => locales.includes(value as Locale);

/** Prefixes a site path with the locale. English has no prefix, so existing URLs keep working. */
export function localizePath(locale: Locale, path: string): string {
  const clean = path.startsWith("/") ? path : `/${path}`;
  if (locale === defaultLocale) return clean;
  return clean === "/" ? `/${locale}/` : `/${locale}${clean}`;
}

export function localeFromPathname(pathname: string): Locale {
  const first = pathname.split("/")[1];
  return first && first !== defaultLocale && isLocale(first) ? first : defaultLocale;
}

/** Removes the locale prefix, returning the language-neutral path. */
export function stripLocale(pathname: string): string {
  const locale = localeFromPathname(pathname);
  if (locale === defaultLocale) return pathname;
  return pathname.slice(locale.length + 1) || "/";
}

/** The locale of an optional `[[lang=locale]]` route parameter. */
export const localeFromParam = (param: string | undefined): Locale => (isLocale(param) ? param : defaultLocale);

/** Formats an ISO date or date-time as a short calendar date in the locale's conventions. */
export function formatDate(locale: Locale, iso: string): string {
  const dateOnly = /^\d{4}-\d{2}-\d{2}$/.test(iso);
  return new Intl.DateTimeFormat(localeMeta[locale].intl, {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: dateOnly ? "UTC" : "America/Edmonton",
  }).format(new Date(iso));
}

/** Picks the CLDR plural form for a count, e.g. `plural("sr", 3, { one, few, other })`. */
export function plural(locale: Locale, count: number, forms: { one: string; two?: string; few?: string; other: string }): string {
  const category = new Intl.PluralRules(localeMeta[locale].intl).select(count);
  if (category === "one") return forms.one;
  if (category === "two") return forms.two ?? forms.few ?? forms.other;
  if (category === "few") return forms.few ?? forms.other;
  return forms.other;
}
