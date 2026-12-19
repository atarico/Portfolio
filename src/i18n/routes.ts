import type { Localized } from './index';

// Única fuente de las URLs por idioma: la usan los links internos, el selector de
// idioma y los `hreflang`. Las redirecciones por idioma de vercel.json cubren estas
// mismas rutas: si se agrega una acá, hay que agregarla también allá.
export const routes = {
  home:    { es: '/',            en: '/en/' },
  privacy: { es: '/privacidad/', en: '/en/privacy/' },
} as const satisfies Record<string, Localized>;

export type RouteKey = keyof typeof routes;
