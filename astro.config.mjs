// @ts-check
import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
import vercel from '@astrojs/vercel';
import sitemap from '@astrojs/sitemap';

// https://astro.build/config
export default defineConfig({
  site:   'https://portfolio-atarico.vercel.app',
  output: 'static',
  adapter: vercel(),
  // El español vive en la raíz y el inglés bajo /en. Las rutas traducidas están en
  // src/i18n/routes.ts y la redirección por idioma del navegador, en vercel.json.
  i18n: {
    locales: ['es', 'en'],
    defaultLocale: 'es',
    routing: { prefixDefaultLocale: false },
  },
  integrations: [sitemap()],
  vite: {
    plugins: [tailwindcss()],
    build: {
      // CSP: script-src 'self' bloquea scripts inline; con 0, Astro
      // emite siempre archivos .js externos en vez de inlinear <4KB
      assetsInlineLimit: 0,
    },
  },
});
