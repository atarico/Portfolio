import { en } from './en';
import { es } from './es';

export const locales = ['es', 'en'] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = 'es';

/** Un valor por idioma. Los datos de `src/data` lo usan para sus textos. */
export type Localized<T = string> = Record<Locale, T>;

/** `Astro.currentLocale` es `string | undefined`: lo acota a los idiomas del sitio. */
export const toLocale = (value: string | undefined): Locale =>
  locales.find((locale) => locale === value) ?? defaultLocale;

const dictionaries = { es, en };

export const getTexts = (locale: Locale) => dictionaries[locale];

/** Cookie que guarda el idioma elegido en el selector. La lee vercel.json. */
export const LOCALE_COOKIE = 'lang';

/** Nombres propios van como string; lo que se traduce, como `Localized`. */
export const pick = (value: string | Localized, locale: Locale) =>
  typeof value === 'string' ? value : value[locale];
