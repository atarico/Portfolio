import { existsSync } from 'node:fs';

import { locales, type Locale } from '../i18n';

// Los PDF son los del CV maestro, sin retocar, y viven en public/cv.
const files: Record<Locale, string> = {
  es: '/cv/CV_Agustin_Tarico_ES.pdf',
  // TODO: falta el PDF del CV maestro en inglés (CV_Agustin_Tarico_Master_English.pdf).
  // Alcanza con guardarlo en public/cv con este nombre: el próximo build lo publica.
  en: '/cv/CV_Agustin_Tarico_EN.pdf',
};

export interface CvFile {
  locale: Locale;
  href: string;
}

/** Los CV que existen de verdad: un link a un PDF que falta sería un 404. */
export const cvFiles: CvFile[] = locales
  .map((locale) => ({ locale, href: files[locale] }))
  .filter(({ href }) => existsSync(`public${href}`));

/** El CV en el idioma pedido o, si todavía no está, el que haya. */
export const cvFor = (locale: Locale): CvFile | undefined =>
  cvFiles.find((file) => file.locale === locale) ?? cvFiles[0];
