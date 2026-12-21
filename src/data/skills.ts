import type { Localized } from '../i18n';

export interface SkillCategory {
  icon: string;
  emoji: string; // segundo ícono, propio de cada categoría
  label: Localized;
  pkg: Localized; // nombre del "paquete" en la línea de header
  skills: (string | Localized)[];
}

export const skillCategories: SkillCategory[] = [
  {
    icon: '📦',
    emoji: '⌨️',
    label: { es: 'lenguajes', en: 'languages' },
    pkg: { es: 'lenguajes@latest', en: 'languages@latest' },
    skills: ['TypeScript', 'JavaScript (ES6+)', 'Python', 'SQL', 'C# (ASP.NET Core)'],
  },
  {
    icon: '📦',
    emoji: '🎨',
    label: { es: 'frontend', en: 'frontend' },
    pkg: { es: 'frontend@latest', en: 'frontend@latest' },
    skills: [
      'React 19',
      'Next.js 16',
      'React Native (Expo)',
      'Astro',
      'Tailwind CSS',
      'TanStack Query',
      'PWA',
      { es: 'SEO técnico', en: 'Technical SEO' },
    ],
  },
  {
    icon: '📦',
    emoji: '🛠️',
    label: { es: 'backend & db', en: 'backend & db' },
    pkg: { es: 'backend-db@latest', en: 'backend-db@latest' },
    skills: [
      'Node.js',
      'Express',
      'NestJS',
      'FastAPI',
      { es: 'APIs REST', en: 'REST APIs' },
      'WebSockets',
      'PostgreSQL',
      'Supabase',
      'Prisma ORM',
      'MongoDB',
      'Row-Level Security',
      'JWT / OAuth / RBAC',
      'Mercado Pago',
    ],
  },
  {
    icon: '📦',
    emoji: '☁️',
    label: { es: 'cloud & devops', en: 'cloud & devops' },
    pkg: { es: 'cloud-devops@latest', en: 'cloud-devops@latest' },
    skills: [
      'AWS (Lambda, SQS, ECS Fargate, S3, CloudFront)',
      'Terraform',
      'Docker',
      'GitHub Actions (CI/CD)',
      'Vercel',
      'Railway',
      'Cloudflare R2',
      'Linux',
    ],
  },
  {
    icon: '📦',
    emoji: '🧪',
    label: { es: 'testing', en: 'testing' },
    pkg: { es: 'testing@latest', en: 'testing@latest' },
    skills: ['TDD', 'Vitest', 'Testing Library', 'Playwright (E2E)'],
  },
  {
    icon: '📦',
    emoji: '🤖',
    label: { es: 'ia, seguridad & métodos', en: 'ai, security & methods' },
    pkg: { es: 'ia-seguridad@latest', en: 'ai-security@latest' },
    skills: [
      { es: 'Agentes de IA', en: 'AI agents' },
      'MCP',
      'Vercel AI SDK',
      'LLMs',
      'OWASP Top 10 / CWE',
      'SAST',
      { es: 'Arquitectura hexagonal', en: 'Hexagonal architecture' },
      'Clean Architecture / SOLID',
      'Scrum',
      'Code review',
    ],
  },
];
