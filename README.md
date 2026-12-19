# Portfolio — Agustín Tarico

Sitio personal donde muestro mis proyectos, mi experiencia y mi stack. Construido con Astro, sin frameworks de UI en el cliente: se sirve como HTML estático y el JavaScript que viaja al navegador es el mínimo necesario.

**🔗 [portfolio-atarico.vercel.app](https://portfolio-atarico.vercel.app/)**

## Stack

| Capa | Tecnología |
|------|------------|
| Framework | [Astro 6](https://astro.build/) — output `static` |
| Estilos | [Tailwind CSS 4](https://tailwindcss.com/) vía plugin de Vite |
| Tipografía | JetBrains Mono (`@fontsource`, self-hosted) |
| Imágenes | `sharp` — optimización en build |
| Idiomas | i18n nativo de Astro: español e inglés |
| SEO | `@astrojs/sitemap`, Open Graph, canonical, `hreflang`, JSON-LD |
| Deploy | Vercel (`@astrojs/vercel`) |
| Tipos | TypeScript + `@astrojs/check` |

## Estructura

```text
src/
├── assets/projects/     Capturas de los proyectos destacados
├── components/          Secciones de la página (Hero, AgentChat, Projects…)
├── config/
│   ├── site.ts          Contacto, años de experiencia y URL del agente
│   └── cv.ts            PDF del CV por idioma
├── data/
│   ├── projects.ts      Proyectos, en el orden en que se muestran
│   ├── cases.ts         Casos de estudio (/proyectos/…)
│   ├── experience.ts    Trayectoria laboral y docente
│   └── skills.ts        Skills por categoría
├── i18n/
│   ├── es.ts · en.ts    Textos de la interfaz
│   └── routes.ts        URL de cada página en cada idioma
├── layouts/             Head, metadatos, SEO y estructura común
├── lib/
│   ├── agent-chat/      Cliente del chat embebido
│   └── github-stars.ts  Estrellas de los repos, leídas en el build
├── pages/               Español en la raíz, inglés bajo /en
└── styles/global.css    Tokens de diseño y estilos base
public/
├── cv/                  CV para descargar
├── js-detect.js         Marca <html class="js"> para progressive enhancement
├── og-agustin-tarico.png  Preview para redes sociales
└── robots.txt
tests/                   Tests de la lógica (node --test)
vercel.json              Redirección por idioma y cabeceras de seguridad (CSP, HSTS, etc.)
```

El contenido está separado del marcado: para agregar un proyecto o un puesto no hace falta tocar componentes, alcanza con editar `src/data/projects.ts` o `src/data/experience.ts`, en los dos idiomas.

## Comandos

Requiere Node >= 22.12 y [pnpm](https://pnpm.io/).

| Comando | Acción |
|---------|--------|
| `pnpm install` | Instala las dependencias |
| `pnpm dev` | Servidor de desarrollo en `localhost:4321` |
| `pnpm build` | Genera el sitio de producción en `./dist/` |
| `pnpm preview` | Sirve el build localmente para revisarlo |
| `pnpm check` | Revisa los tipos |
| `pnpm test` | Corre los tests |

## Decisiones técnicas

**Content Security Policy estricta.** `vercel.json` define `script-src 'self'`, lo que bloquea cualquier script inline. Para que Astro no rompa esa política, `astro.config.mjs` fuerza `assetsInlineLimit: 0`: así emite siempre archivos `.js` externos en lugar de inlinear los bundles menores a 4 KB. La configuración se completa con HSTS, `X-Content-Type-Options`, `frame-ancestors 'none'` y `Permissions-Policy` restrictiva.

**Progressive enhancement en las animaciones.** `js-detect.js` agrega la clase `js` al `<html>` apenas empieza el parseo. El CSS de las animaciones de aparición solo oculta contenido cuando esa clase está presente, de modo que sin JavaScript la página se ve completa en lugar de quedar en blanco.

**Preload de la fuente principal.** El `.woff2` de JetBrains Mono 400 se precarga desde el layout para evitar el flash de texto sin estilo (FOUT) en la primera pintura.

**El idioma se resuelve en el servidor.** `vercel.json` redirige a `/en` según la cookie `lang` (la guarda el selector ES/EN) o, en la primera visita, según el idioma del navegador. No hay parpadeo ni script, y los buscadores reciben la URL que piden. Las reglas no pueden importar `src/i18n/routes.ts`, así que `tests/locale-redirects.test.mjs` comprueba que coincidan.

**Chat embebido sin claves en el cliente.** "Preguntale a mi agente" llama desde el navegador al endpoint de [Portfolio Agent](https://github.com/atarico/portfolio-agent), que limita las preguntas por IP. Su lista de CORS define qué páginas pueden leer la respuesta desde un navegador: en producción, solo este sitio. El módulo del chat se descarga con la primera interacción, y las respuestas se arman con `createElement`, nunca como HTML. Para probarlo contra otro despliegue: `PUBLIC_AGENT_ORIGIN=http://localhost:3000 pnpm dev`, con `http://localhost:4321` en el `CHAT_ALLOWED_ORIGINS` del agente.

**Estrellas de GitHub en el build.** Se leen de la API pública en una sola llamada, con caché y valores de respaldo: si la API falla, el build sigue.

**Formulario de contacto sin backend.** El envío va a [Web3Forms](https://web3forms.com/); el dominio está habilitado explícitamente en las directivas `connect-src` y `form-action` de la CSP.

## Licencia

Código disponible como referencia. El contenido, las imágenes y la identidad visual son personales.
