import type { ImageMetadata } from 'astro';

import type { Localized } from '../i18n';
import type { StarredRepo } from '../lib/github-stars';
import type { CaseSlug } from './cases';
import csvPipelineImg from '../assets/projects/csv-pipeline.png';
import portfolioAgentImg from '../assets/projects/portfolio-agent.png';
import skillsInspectorImg from '../assets/projects/skills-inspector.png';
import turnosImg from '../assets/projects/turnos-multi-tenant.png';

export interface Project {
  title: string | Localized;
  /** prod: desplegado y en uso · dev: en desarrollo · oss: publicado, sin despliegue propio. */
  status: 'prod' | 'dev' | 'oss';
  description: Localized;
  tech: (string | Localized)[];
  /** Repos públicos. Vacío si el código es privado: nunca se linkea un repo privado. */
  repos: { url: string; label?: string; /** Muestra sus estrellas. */ starsOf?: StarredRepo }[];
  demo: string | null;
  /** Crédito al proyecto original. Va aparte para que nunca quede detrás de "ver más". */
  basedOn?: { name: string; url: string; license: string };
  /** Página del caso de estudio (src/data/cases.ts). */
  caseStudy?: CaseSlug;
  featured: boolean;
  /** Captura del proyecto. Solo se muestra en los destacados. */
  image?: ImageMetadata;
  /** Alt de la captura. Describe lo que se ve, no repite el título. */
  imageAlt?: Localized;
}

// El orden de este array es el orden en pantalla.
export const projects: Project[] = [
  {
    title: 'Portfolio Agent',
    status: 'prod',
    description: {
      es: 'Agente de IA que responde preguntas sobre un perfil de GitHub y el CV de su dueño leyendo los repositorios en vivo mediante un servidor MCP propio (HTTP y stdio), y muestra cada herramienta que llama. El modelo es una cadena de fallback (Groq, Gemini y Claude Haiku como último recurso) que pasa el mismo paso al siguiente modelo ante un 429, un 503 o una demora, en vez de fallar frente al visitante. Endpoints con rate limiting por IP y validación con Zod, cubiertos por 294 tests que corren sin red.',
      en: "AI agent that answers questions about a GitHub profile and its owner's CV by reading the repositories live through its own MCP server (HTTP and stdio), and shows every tool it calls. The model is a fallback chain (Groq, Gemini and Claude Haiku as a last resort) that hands the same step to the next model on a 429, a 503 or a delay, instead of failing in front of the visitor. Endpoints with per-IP rate limiting and Zod validation, covered by 294 tests that run offline.",
    },
    tech: ['Next.js 16', 'TypeScript', 'Vercel AI SDK', 'MCP', 'Zod', 'Vitest'],
    repos: [{ url: 'https://github.com/atarico/portfolio-agent' }],
    demo: 'https://portfolio-agent-atarico.vercel.app',
    caseStudy: 'portfolio-agent',
    featured: true,
    image: portfolioAgentImg,
    imageAlt: {
      es: 'Pantalla de inicio del agente con la cadena de modelos groq, google y anthropic, preguntas de ejemplo sobre proyectos y stack, y la línea de comando para preguntar.',
      en: 'Home screen of the agent with the groq, google and anthropic model chain, sample questions about projects and stack, and the command line to ask.',
    },
  },
  {
    title: 'Turnos Multi-tenant',
    status: 'prod',
    description: {
      es: 'SaaS de gestión de turnos monetizado con suscripciones de Mercado Pago (webhook en producción), topes por plan y panel de superadministración. Los datos de cada tenant están aislados en la base con Row-Level Security sobre 31 migraciones versionadas; advisory locks de PostgreSQL eliminan la doble reserva. Arquitectura hexagonal con 1.168 tests en CI.',
      en: "Appointment management SaaS monetized with Mercado Pago subscriptions (webhook in production), per-plan limits and a superadmin panel. Each tenant's data is isolated in the database with Row-Level Security across 31 versioned migrations; PostgreSQL advisory locks eliminate double booking. Hexagonal architecture with 1,168 tests in CI.",
    },
    tech: ['Next.js 16', 'React 19', 'TypeScript', 'Supabase', 'PostgreSQL', 'Vitest'],
    repos: [{ url: 'https://github.com/atarico/turnos-multi-tenant' }],
    demo: 'https://multi-turnos.vercel.app',
    caseStudy: 'turnos-multi-tenant',
    featured: true,
    image: turnosImg,
    imageAlt: {
      es: 'Landing de la plataforma con el titular "Tu agenda llena, sin mover un dedo" y una tarjeta de próximo turno confirmado junto a la grilla de horarios disponibles.',
      en: 'Landing page of the platform, in Spanish, with a headline about keeping your schedule full and a confirmed appointment card next to the grid of available times.',
    },
  },
  {
    title: {
      es: 'Estación Primera — plataforma de gestión',
      en: 'Estación Primera — management platform',
    },
    status: 'prod',
    description: {
      es: 'Plataforma de gestión del centro cultural Estación Primera, construida en Kreva Estudio y puesta en producción en 2 meses: eventos, entradas con reparto por artista, punto de venta de barra y liquidación por evento, con RBAC para 3 roles y un entorno de demo aislado por navegador.',
      en: 'Management platform for the Estación Primera cultural center, built at Kreva Estudio and taken to production in 2 months: events, ticketing with artist revenue split, bar point of sale and per-event settlement, with RBAC for 3 roles and a browser-isolated demo environment.',
    },
    tech: ['Next.js 16', 'React 19', 'TypeScript', 'Supabase'],
    repos: [],
    demo: 'https://ep-cantina-entradas.vercel.app/',
    caseStudy: 'estacion-primera',
    featured: true,
    // TODO: captura de la plataforma. Falta que Agustín la pase; mientras tanto la card
    // va sin imagen.
  },
  {
    title: 'CSV Pipeline',
    status: 'oss',
    description: {
      es: 'Pipeline asíncrono de ingesta de CSV: la API guarda el archivo en S3, registra la carga en PostgreSQL y publica un mensaje en SQS; un worker aparte valida cada fila, guarda las válidas por lotes y reporta los errores fila por fila mientras el frontend muestra el progreso. Reintentos con backoff y cola de mensajes fallidos (DLQ). Backend con DDD, Clean Architecture y CQRS, errores modelados con Either e infraestructura local con Docker Compose y LocalStack.',
      en: 'Asynchronous CSV ingestion pipeline: the API stores the file in S3, records the upload in PostgreSQL and publishes a message to SQS; a separate worker validates each row, saves the valid ones in batches and reports errors row by row while the frontend shows the progress. Retries with backoff and a dead-letter queue (DLQ). Backend with DDD, Clean Architecture and CQRS, errors modeled with Either and local infrastructure with Docker Compose and LocalStack.',
    },
    tech: ['Next.js 16', 'Fastify', 'TypeScript', 'PostgreSQL', 'AWS S3 + SQS', 'Docker'],
    repos: [{ url: 'https://github.com/atarico/csv-ingestion-pipeline' }],
    demo: null,
    featured: true,
    image: csvPipelineImg,
    imageAlt: {
      es: 'Panel de resumen con el total de cargas separado en correctas, con problemas y fallidas, y la lista de los últimos archivos CSV procesados con su estado y cantidad de filas.',
      en: 'Summary panel with total uploads split into successful, with issues and failed, and the list of the latest processed CSV files with their status and row count.',
    },
  },
  {
    title: 'Skills Inspector',
    status: 'oss',
    description: {
      es: 'Herramienta open source que audita extensiones de agentes de IA (Claude Code, Codex, opencode) antes de instalarlas: analiza el código de forma estática, rastrea el flujo de datos hasta detectar secretos que salen a la red y reporta las capacidades que la descripción de la extensión nunca menciona. Detectó 141 de 141 casos del benchmark de extensiones maliciosas con un motor de 111 reglas mapeadas a OWASP Top 10 y CWE, 808 tests y cero dependencias externas.',
      en: 'Open source tool that audits AI agent extensions (Claude Code, Codex, opencode) before you install them: it analyzes the code statically, traces the data flow to detect secrets leaving over the network and reports the capabilities the extension description never mentions. It detected 141 of 141 cases in the malicious extension benchmark with an engine of 111 rules mapped to OWASP Top 10 and CWE, 808 tests and zero external dependencies.',
    },
    tech: [
      'Python',
      { es: 'Análisis estático', en: 'Static analysis' },
      { es: 'Seguridad', en: 'Security' },
      'CLI',
    ],
    repos: [{ url: 'https://github.com/atarico/skills-inspector' }],
    demo: null,
    featured: true,
    image: skillsInspectorImg,
    imageAlt: {
      es: 'README del repositorio en GitHub, con un ejemplo de salida de la herramienta que reporta capacidades que la descripción de la extensión no menciona.',
      en: 'README of the repository on GitHub, with a sample output of the tool reporting capabilities the extension description does not mention.',
    },
  },
  {
    title: 'Farmacias de turno San Nicolás',
    status: 'prod',
    description: {
      es: 'Servicio público gratuito que centraliza 72 farmacias y 12 rondas de turnos, antes dispersas en carteles y redes, con mapa por geolocalización y cálculo automático del turno vigente. Posicionado por encima del sitio preexistente en 3 de 4 búsquedas locales medidas gracias a SEO técnico y datos estructurados.',
      en: 'Free public service that brings together 72 pharmacies and 12 on-call rotations, previously scattered across posters and social media, with a geolocation map and automatic calculation of the current shift. Ranked above the pre-existing site in 3 of 4 measured local searches thanks to technical SEO and structured data.',
    },
    tech: ['Astro', 'React', 'Leaflet', 'SEO', 'Vercel'],
    repos: [],
    demo: 'https://farmaciasdeturnosn.com/',
    featured: false,
  },
  {
    title: 'gh-wrapped',
    status: 'prod',
    description: {
      es: 'Tu año en GitHub contado como una historia de pantallas que se reproduce sola. Se comparte una pantalla como imagen (PNG de 1080×1920) o la historia entera como video MP4 generado en el navegador. Se entra con GitHub sin dar permisos, porque lee solo datos públicos; todas las métricas son de cálculo propio, sin modelos, y se guardan en Postgres. Está en 5 idiomas.',
      en: 'Your year on GitHub told as a story of screens that plays on its own. Share a single screen as an image (1080×1920 PNG) or the whole story as an MP4 video encoded in the browser. You sign in with GitHub without granting permissions, because it reads public data only; every metric is computed by its own code, with no models, and stored in Postgres. Available in 5 languages.',
    },
    tech: ['TypeScript', 'PostgreSQL'],
    repos: [{ url: 'https://github.com/atarico/gh-wrapped', starsOf: 'gh-wrapped' }],
    demo: 'https://gh-wrap.vercel.app',
    basedOn: {
      name: 'camilocbarrera/git2026',
      url: 'https://github.com/camilocbarrera/git2026',
      license: 'MIT',
    },
    featured: false,
  },
  {
    title: { es: 'Dock Glass (GNOME y KDE)', en: 'Dock Glass (GNOME and KDE)' },
    status: 'oss',
    description: {
      es: 'Un dock como el de macOS para Linux: pastilla de vidrio, íconos que se magnifican bajo el puntero y un rebote al abrir cada aplicación. Es una extensión de GNOME Shell y tiene su versión para KDE Plasma 6, escrita en QML.',
      en: 'A macOS-like dock for Linux: a glass pill, icons that magnify under the pointer and a bounce when each app launches. It is a GNOME Shell extension with its own version for KDE Plasma 6, written in QML.',
    },
    tech: ['GNOME Shell', 'KDE Plasma 6', 'JavaScript', 'QML'],
    repos: [
      { url: 'https://github.com/atarico/dock-glass', label: 'GNOME', starsOf: 'dock-glass' },
      { url: 'https://github.com/atarico/dock-glass-kde', label: 'KDE' },
    ],
    demo: null,
    featured: false,
  },
  {
    title: 'fix-cv-find-job-skill',
    status: 'oss',
    description: {
      es: 'Skill open source para Claude que audita un CV como un reclutador, lo reescribe listo para ATS, busca ofertas en los portales que usa la persona, se postula por ella, alinea LinkedIn y clasifica las respuestas del inbox. Funciona para cualquier industria y nunca decide por el usuario lo que le corresponde decidir. Versión 0.8.1.',
      en: "Open source skill for Claude that audits a CV like a recruiter, rewrites it ready for ATS, searches for openings on the job boards the person uses, applies on their behalf, aligns LinkedIn and sorts the replies in the inbox. It works for any industry and never makes the decisions that belong to the user. Version 0.8.1.",
    },
    tech: ['Claude Code', { es: 'Agentes de IA', en: 'AI agents' }, 'Skills', 'Markdown'],
    repos: [{ url: 'https://github.com/atarico/fix-cv-find-job-skill' }],
    demo: null,
    featured: false,
  },
  {
    title: { es: 'Bot de turnos por WhatsApp', en: 'WhatsApp booking bot' },
    status: 'oss',
    description: {
      es: 'Bot multi-tenant de WhatsApp que responde solo, le dice al cliente si tiene un turno y lo guía para reservarlo, usando el Google Calendar del negocio como única fuente de verdad. Un solo despliegue atiende a varios negocios y un simulador local reproduce el payload exacto de la Cloud API de Meta. 64 tests.',
      en: "Multi-tenant WhatsApp bot that replies on its own, tells customers whether they have an appointment and guides them to book one, using the business's Google Calendar as the single source of truth. One deployment serves several businesses and a local simulator reproduces the exact payload of Meta's Cloud API. 64 tests.",
    },
    tech: ['Python', 'FastAPI', 'Docker', 'Google Calendar API', 'WhatsApp Cloud API'],
    repos: [{ url: 'https://github.com/atarico/bot-turnos' }],
    demo: null,
    featured: false,
  },
  {
    title: 'Vidriera',
    status: 'oss',
    description: {
      es: 'Catálogo online para comercios chicos con pedido por WhatsApp, alternativa a Tienda Nube o la comisión de Mercado Libre, con un costo de operación de USD 0 a 1 por mes. Tienda estática en S3 + CloudFront, infraestructura en Terraform y pipeline de indexado orientado a eventos (Lambda, SQS, DLQ), con arquitectura hexagonal y 209 tests.',
      en: "Online catalog for small shops with WhatsApp ordering, an alternative to Tienda Nube or Mercado Libre's commission, with an operating cost of USD 0 to 1 per month. Static storefront on S3 + CloudFront, infrastructure in Terraform and an event-driven indexing pipeline (Lambda, SQS, DLQ), with hexagonal architecture and 209 tests.",
    },
    tech: ['TypeScript', 'AWS', 'Terraform', 'Astro', 'React', 'Algolia', 'Sanity'],
    repos: [{ url: 'https://github.com/atarico/vidriera' }],
    demo: null,
    featured: false,
  },
];
