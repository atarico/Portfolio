import type { Localized } from './index';

const projectRoute = <const Slug extends string>(slug: Slug) =>
  ({ es: `/proyectos/${slug}/`, en: `/en/projects/${slug}/` }) as const;

// Única fuente de las URLs por idioma: la usan los links internos, el selector de
// idioma y los `hreflang`. Las redirecciones por idioma de vercel.json cubren estas
// mismas rutas: si se agrega una acá, hay que agregarla también allá
// (tests/locale-redirects lo comprueba).
export const routes = {
  home:    { es: '/',            en: '/en/' },
  privacy: { es: '/privacidad/', en: '/en/privacy/' },
  'portfolio-agent':     projectRoute('portfolio-agent'),
  'turnos-multi-tenant': projectRoute('turnos-multi-tenant'),
  'estacion-primera':    projectRoute('estacion-primera'),
} as const satisfies Record<string, Localized>;
