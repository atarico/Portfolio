import type { Localized } from '../i18n';
import type { StarredRepo } from '../lib/github-stars';
import type { CaseSlug } from './cases';

export interface Experience {
  role: Localized;
  company: Localized;
  period: Localized;
  description: Localized;
  tech: string[];
  /** Repos cuyas estrellas se suman en el `{stars}` de la descripción. */
  starsFrom?: StarredRepo[];
  /** Caso de estudio con el detalle, para no repetirlo acá. */
  caseStudy?: CaseSlug;
  highlight?: boolean;
}

// Los cargos, empresas y fechas son los del CV: si cambia uno, cambia el otro.
// TODO: validar los cargos en inglés contra el CV maestro en inglés
// (CV_Agustin_Tarico_Master_English.pdf), que todavía no está en el repo.
export const experience: Experience[] = [
  {
    role: {
      es: 'Desarrollador Full Stack y Analista Funcional',
      en: 'Full Stack Developer and Functional Analyst',
    },
    company: { es: 'Kreva Estudio', en: 'Kreva Estudio' },
    period: { es: '02/2026 – actualidad', en: '02/2026 – present' },
    description: {
      es: 'Puse en producción en 2 meses la plataforma de gestión de Estación Primera y convertí la auditoría de seguridad de un sitio WooCommerce (87 hallazgos, 4 críticos) en un plan de migración a medida.',
      en: 'Took the Estación Primera management platform to production in 2 months and turned the security audit of a WooCommerce site (87 issues, 4 of them critical) into a custom migration plan.',
    },
    caseStudy: 'estacion-primera',
    tech: ['Next.js', 'React', 'TypeScript', 'Supabase', 'NestJS', 'Prisma'],
  },
  {
    role: {
      es: 'Desarrollador Full Stack Independiente',
      en: 'Independent Full Stack Developer',
    },
    company: {
      es: 'Freelance · San Nicolás, Buenos Aires',
      en: 'Freelance · San Nicolás, Buenos Aires',
    },
    period: { es: '2022 – actualidad', en: '2022 – present' },
    description: {
      es: 'Sitios web para comercios (2022–2023) y aplicaciones de gestión, SaaS y open source (2024 en adelante). Sistemas a medida desde landings hasta una cafetería con menú por QR y fidelización, y el sitio institucional de Organización Duin. Mis productos corren con TDD, CI/CD en GitHub Actions y despliegue continuo en Vercel y AWS.',
      en: 'Websites for local businesses (2022–2023) and management apps, SaaS and open source (2024 onwards). Custom systems from landing pages to a café management app with QR menu and loyalty card, plus the corporate site of Organización Duin. My products run with TDD, CI/CD in GitHub Actions and continuous deployment on Vercel and AWS.',
    },
    tech: ['TypeScript', 'React', 'Express', 'Prisma', 'Astro', 'GitHub Actions'],
  },
  {
    role: {
      es: 'Profesor Adjunto, Programación I a IV',
      en: 'Adjunct Professor, Programming I to IV',
    },
    company: {
      es: 'UTN — Facultad Regional San Nicolás',
      en: 'UTN San Nicolás (National Technological University)',
    },
    period: { es: '03/2024 – 02/2026', en: '03/2024 – 02/2026' },
    description: {
      es: 'Formé a más de 30 estudiantes por cohorte en desarrollo web y backend, diseñando el plan de estudios, los proyectos y la evaluación de 4 materias correlativas. Construí las herramientas de la cátedra y publiqué el material en repositorios abiertos con {stars} estrellas en GitHub.',
      en: 'Taught 30+ students per cohort web and backend development, designing the syllabus, projects and assessment for 4 consecutive courses. Built the course tooling and published the material in open repositories with {stars} GitHub stars.',
    },
    starsFrom: ['UTN-programacion3', 'UNT-programacion4', 'UTN-TUP-POO'],
    tech: ['C#', 'ASP.NET Core', 'JavaScript', 'React', 'Node.js', 'MongoDB'],
  },
  {
    role: {
      es: 'Desarrollador Mobile (React Native)',
      en: 'Mobile Developer (React Native)',
    },
    company: {
      es: 'Kiura Software · Bogotá, Colombia (remoto)',
      en: 'Kiura Software · Bogotá, Colombia (remote)',
    },
    period: { es: '04/2024 – 07/2024', en: '04/2024 – 07/2024' },
    description: {
      es: 'Entregué pantallas y funcionalidades de apps iOS y Android en sprints Scrum de 2 semanas, integrando APIs REST, tras ingresar por prueba técnica. Revisé los pull requests del equipo en code review entre pares.',
      en: "Delivered screens and features for iOS and Android apps in 2-week Scrum sprints, integrating REST APIs, after joining through a technical test. Reviewed teammates' pull requests in peer code review.",
    },
    tech: ['React Native', 'Expo', 'REST APIs', 'Scrum'],
  },
  {
    role: {
      es: 'Profesor de Desarrollo Web y React',
      en: 'Web Development and React Instructor',
    },
    company: { es: 'Argentina Programa 4.0', en: 'Argentina Programa 4.0' },
    period: { es: '11/2023 – 01/2024', en: '11/2023 – 01/2024' },
    description: {
      es: 'Capacité a más de 80 jóvenes en HTML, CSS, JavaScript y React mediante cursos intensivos basados en proyectos reales.',
      en: 'Trained 80+ students in HTML, CSS, JavaScript and React through intensive courses based on real projects.',
    },
    tech: ['HTML', 'CSS', 'JavaScript', 'React'],
  },
];
