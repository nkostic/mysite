import type { ParamMatcher } from "@sveltejs/kit";
import { defaultLocale, isLocale } from "$lib/i18n";

// English is served from the site root. Only the other locales appear in the URL.
export const match: ParamMatcher = (param) => param !== defaultLocale && isLocale(param);
