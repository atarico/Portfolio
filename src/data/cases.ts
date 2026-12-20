import type { ImageMetadata } from 'astro';

import type { Localized } from '../i18n';

export interface CaseStudy {
  title: string;
  summary: Localized;
  problem: Localized;
  /** Rol y alcance. */
  work: Localized;
  decisions: { title: Localized; why: Localized }[];
  results: { value: Localized; label: Localized }[];
  shots: { image: ImageMetadata; alt: Localized }[];
  stack: string[];
  demo: string | null;
  repo: string | null;
}

// Los datos salen del CV; los números, de cada repo al 19/12/2026 (suite de tests y
// migraciones de main). No sumar números ni tecnologías sin una fuente.
export const caseStudies = {
  'portfolio-agent': {
    title: 'Portfolio Agent',
    summary: {
      es: 'Agente de IA que responde sobre un portfolio de GitHub consultando datos en vivo a través de un servidor MCP propio.',
      en: 'AI agent that answers questions about a GitHub portfolio by querying live data through its own MCP server.',
    },
    problem: {
      es: 'Un portfolio de GitHub obliga a quien lo mira a abrir repositorio por repositorio para entender qué hay adentro. El objetivo era que cualquier visitante pudiera preguntarlo con sus palabras y recibir una respuesta basada en datos en vivo, no en un texto que queda viejo.',
      en: 'A GitHub portfolio makes visitors open one repository after another to understand what is inside. The goal was to let anyone ask in their own words and get an answer based on live data, not on a text that goes stale.',
    },
    work: {
      es: 'Lo construí de punta a punta: el servidor MCP, el agente que lo consulta, el chat y los tests.',
      en: 'I built it end to end: the MCP server, the agent that queries it, the chat and the tests.',
    },
    decisions: [
      {
        title: {
          es: 'Servidor MCP propio, expuesto por HTTP y stdio',
          en: 'Its own MCP server, exposed over HTTP and stdio',
        },
        why: {
          es: 'El acceso a GitHub queda separado del agente. El chat lo usa, y cualquier otro cliente MCP puede usar las mismas herramientas sin reescribir nada.',
          en: 'GitHub access stays separate from the agent. The chat uses it, and any other MCP client can use the same tools without rewriting anything.',
        },
      },
      {
        title: { es: 'Arquitectura hexagonal', en: 'Hexagonal architecture' },
        why: {
          es: 'La lógica no conoce a GitHub ni al transporte, solo sus interfaces. Por eso los tests reemplazan las piezas externas y corren sin red.',
          en: 'The logic knows nothing about GitHub or the transport, only their interfaces. That is why the tests can replace the external pieces and run offline.',
        },
      },
      {
        title: {
          es: 'Proveedor de LLM configurable: Gemini o Groq',
          en: 'Configurable LLM provider: Gemini or Groq',
        },
        why: {
          es: 'Cada proveedor tiene sus límites y sus caídas. Pasar de uno a otro es un cambio de configuración, no de código.',
          en: 'Every provider has its own limits and outages. Moving from one to another is a configuration change, not a code change.',
        },
      },
      {
        title: {
          es: 'Endpoints públicos que se cierran por defecto',
          en: 'Public endpoints that fail closed',
        },
        why: {
          es: 'Un endpoint público con un LLM detrás gasta cuota en cada pedido. Hay rate limiting por IP y validación con Zod, y si en producción falta configurar la autenticación, el acceso se cierra en lugar de quedar abierto.',
          en: 'A public endpoint with an LLM behind it spends quota on every request. There is per-IP rate limiting and Zod validation, and if authentication is not configured in production, access closes instead of staying open.',
        },
      },
    ],
    results: [
      {
        value: { es: '294', en: '294' },
        label: { es: 'tests que corren sin red', en: 'tests that run offline' },
      },
      {
        value: { es: '2', en: '2' },
        label: {
          es: 'transportes para el mismo servidor MCP: HTTP y stdio',
          en: 'transports for the same MCP server: HTTP and stdio',
        },
      },
      {
        value: { es: '0', en: '0' },
        label: {
          es: 'líneas de código para cambiar de proveedor de LLM',
          en: 'lines of code to switch LLM provider',
        },
      },
    ],
    // TODO: capturas o GIF del agente. Faltan las imágenes de Agustín.
    shots: [],
    stack: ['Next.js', 'TypeScript', 'Vercel AI SDK', 'MCP', 'Zod', 'Vitest'],
    demo: 'https://portfolio-agent-atarico.vercel.app',
    repo: 'https://github.com/atarico/portfolio-agent',
  },

  'turnos-multi-tenant': {
    title: 'Turnos Multi-tenant',
    summary: {
      es: 'SaaS de gestión de turnos, en producción, con los datos de cada negocio aislados en la base y suscripciones de Mercado Pago.',
      en: "Appointment management SaaS, in production, with each business's data isolated in the database and Mercado Pago subscriptions.",
    },
    problem: {
      es: 'Un negocio que trabaja con turnos necesita que sus clientes reserven sin pisarse y que el precio que vieron sea el que pagan. Y un SaaS que atiende a muchos negocios a la vez tiene que garantizar que ninguno vea los datos de otro.',
      en: 'A business that works by appointment needs its customers to book without clashing, and to pay the price they saw. And a SaaS serving many businesses at once has to guarantee that none of them sees the data of another.',
    },
    work: {
      es: 'Lo construí de punta a punta: el modelo de datos y sus migraciones, la lógica de reservas, las suscripciones, el panel de superadministración y los tests.',
      en: 'I built it end to end: the data model and its migrations, the booking logic, the subscriptions, the superadmin panel and the tests.',
    },
    decisions: [
      {
        title: {
          es: 'El aislamiento vive en la base, no en la aplicación',
          en: 'Isolation lives in the database, not in the application',
        },
        why: {
          es: 'Row-Level Security, RPCs SECURITY DEFINER y grants explícitos. Si el aislamiento dependiera de un filtro en el código, un solo olvido expondría a otro negocio; con la regla en PostgreSQL, la consulta no devuelve filas ajenas.',
          en: 'Row-Level Security, SECURITY DEFINER RPCs and explicit grants. If isolation depended on a filter in the code, a single oversight would expose another business; with the rule in PostgreSQL, the query does not return rows that belong to someone else.',
        },
      },
      {
        title: {
          es: 'Advisory locks de PostgreSQL contra la doble reserva',
          en: 'PostgreSQL advisory locks against double booking',
        },
        why: {
          es: 'Dos personas pueden confirmar el mismo horario en el mismo instante. El lock pone en fila las reservas que compiten, y la segunda encuentra el lugar ocupado.',
          en: 'Two people can confirm the same slot at the same instant. The lock queues the competing bookings, and the second one finds the slot taken.',
        },
      },
      {
        title: {
          es: 'Máquina de estados y precio congelado al reservar',
          en: 'State machine and price frozen at booking time',
        },
        why: {
          es: 'Los cambios de estado válidos están definidos en un solo lugar. Y como el precio se guarda con el turno, un aumento posterior no cambia lo que ya se reservó.',
          en: 'Valid state changes are defined in a single place. And because the price is stored with the appointment, a later increase does not change what was already booked.',
        },
      },
      {
        title: {
          es: 'Suscripciones de Mercado Pago por webhook',
          en: 'Mercado Pago subscriptions through a webhook',
        },
        why: {
          es: 'El estado del pago lo informa Mercado Pago al servidor, no el navegador de quien paga. Sobre ese dato se aplican los topes de cada plan.',
          en: "Mercado Pago reports the payment status to the server, not the payer's browser. The limits of each plan are applied on top of that.",
        },
      },
    ],
    results: [
      {
        value: { es: '1.168', en: '1,168' },
        label: { es: 'tests en CI', en: 'tests in CI' },
      },
      {
        value: { es: '31', en: '31' },
        label: { es: 'migraciones SQL versionadas', en: 'versioned SQL migrations' },
      },
    ],
    // TODO: capturas o GIF de la plataforma. Faltan las imágenes de Agustín.
    shots: [],
    stack: ['Next.js', 'React', 'TypeScript', 'Supabase (PostgreSQL + RLS)', 'Vitest'],
    demo: 'https://multi-turnos.vercel.app',
    repo: 'https://github.com/atarico/turnos-multi-tenant',
  },

  'estacion-primera': {
    title: 'Estación Primera',
    summary: {
      es: 'Plataforma de gestión de un centro cultural, construida en Kreva Estudio y puesta en producción en 2 meses.',
      en: 'Management platform for a cultural center, built at Kreva Estudio and taken to production in 2 months.',
    },
    problem: {
      es: 'El centro cultural Estación Primera necesitaba gestionar cada evento en un solo lugar: las entradas con el reparto por artista, la venta en la barra y la liquidación final, con personas distintas a cargo de cada parte.',
      en: 'The Estación Primera cultural center needed to manage each event in a single place: ticketing with the artist revenue split, bar sales and the final settlement, with different people in charge of each part.',
    },
    work: {
      es: 'Me ocupé del proyecto de punta a punta en Kreva Estudio: relevamiento, desarrollo y despliegue.',
      en: 'I took the project end to end at Kreva Estudio: requirements, development and deployment.',
    },
    decisions: [
      {
        title: {
          es: 'Control de acceso por rol en el middleware de Next.js',
          en: 'Role-based access control in the Next.js middleware',
        },
        why: {
          es: 'Administración, entradas y barra hacen trabajos distintos y cada rol ve solo el suyo. Resolverlo en el middleware corta el acceso antes de armar la página.',
          en: 'Administration, ticketing and bar do different jobs, and each role sees only its own. Solving it in the middleware cuts access before the page is built.',
        },
      },
      {
        title: { es: 'Server Actions autenticadas', en: 'Authenticated Server Actions' },
        why: {
          es: 'Ocultar una pantalla no alcanza para proteger una operación. Cada acción vuelve a comprobar en el servidor quién la está pidiendo.',
          en: 'Hiding a screen is not enough to protect an operation. Every action checks again, on the server, who is asking for it.',
        },
      },
      {
        title: {
          es: 'Entorno de demo aislado por navegador',
          en: 'Browser-isolated demo environment',
        },
        why: {
          es: 'Había que mostrar la plataforma sin tocar producción. En la demo los datos quedan en el navegador de cada persona, así que nadie ve ni rompe los de otra.',
          en: "The platform had to be shown without touching production. In the demo the data stays in each person's browser, so nobody sees or breaks anyone else's.",
        },
      },
    ],
    results: [
      {
        value: { es: '2 meses', en: '2 months' },
        label: { es: 'hasta estar en producción', en: 'to reach production' },
      },
      {
        value: { es: '6', en: '6' },
        label: { es: 'personas la operan hoy', en: 'people operate it today' },
      },
      {
        value: { es: '3', en: '3' },
        label: {
          es: 'roles: administración, entradas y barra',
          en: 'roles: administration, ticketing and bar',
        },
      },
    ],
    // TODO: capturas o GIF de la plataforma. Faltan las imágenes de Agustín.
    shots: [],
    stack: ['Next.js 16', 'React 19', 'Supabase'],
    demo: 'https://ep-cantina-entradas.vercel.app/',
    repo: null,
  },
} satisfies Record<string, CaseStudy>;

export type CaseSlug = keyof typeof caseStudies;
export const caseSlugs = Object.keys(caseStudies) as CaseSlug[];
