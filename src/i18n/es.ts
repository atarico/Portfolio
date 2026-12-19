export const es = {
  meta: {
    htmlLang: 'es',
    ogLocale: 'es_AR',
    title: 'Agustín Tarico | Full Stack Developer',
    description: (years: number) =>
      `FullStack Dev, ${years} años de experiencia. Apps web con TS, React/Next, Node y PostgreSQL. Automatizo con Python y FastAPI. IA: agentes, MCPs, skills, LLMs y RAG.`,
  },
  common: {
    skipLink: 'Saltar al contenido',
    backHome: '// volver al portfolio',
    technologies: 'Tecnologías',
  },
  lang: {
    label: 'Idioma',
    names: { es: 'Español', en: 'English' },
  },
  nav: {
    main: 'Navegación principal',
    mobile: 'Menú de navegación móvil',
    openMenu: 'Abrir menú de navegación',
    home: 'Agustín Tarico — inicio',
    links: {
      experience: { label: 'Experiencia', cmd: 'git log --experience' },
      projects:   { label: 'Proyectos',   cmd: 'ls ./proyectos' },
      about:      { label: 'Sobre mí',    cmd: 'cat about.md' },
      tech:       { label: 'Skills',      cmd: 'npm list --skills' },
      contact:    { label: 'Contacto',    cmd: 'ssh atarico@contacto' },
    },
  },
  hero: {
    greeting: 'Hola, soy',
    photoAlt: 'Agustín Tarico sonriendo, con una remera negra con un mapa de subte de colores.',
    phrases: ['Full Stack Developer', 'Dev + IA Agent', 'Profesor de Programación'],
    years: (years: number) => `${years} años de experiencia.`,
    bio: 'Full Stack Developer y profesor de programación. Construyo aplicaciones web y automatizo procesos.',
    projects: 'Ver proyectos',
    contact: 'Contactame',
  },
  experience: {
    title: 'Experiencia',
    listLabel: 'Historial de experiencia',
    hashLabel: 'Hash de commit',
  },
  projects: {
    title: 'Proyectos',
    command: 'ls ./proyectos',
    otherCommand: 'ls ./otros-proyectos',
    featuredCount: (count: number) => `${count} destacados`,
    status: { prod: 'Producción', dev: 'En desarrollo', oss: 'Open source' },
    more: 'ver más',
    less: 'ver menos',
    repoLabel: (title: string) => `Repositorio de ${title} en GitHub`,
    demoLabel: (title: string) => `Demo de ${title}`,
    private: 'Privado',
  },
  about: {
    title: 'Sobre mí',
    paragraphs: [
      'Soy Full Stack Developer: construyo aplicaciones web con TypeScript, React/Next.js, Node.js y PostgreSQL, y automatizo procesos con Python, FastAPI, webhooks y GitHub Actions. Trabajo con IA usando agentes, MCPs, skills, LLMs y RAG. Curso Ingeniería en Sistemas en la UTN, donde fui profesor adjunto de Programación I a IV.',
      'Puse en producción en 2 meses la plataforma de gestión de un centro cultural, llevé un SaaS multi-tenant a suscripciones pagas con aislamiento de datos por Row-Level Security y desplegué en AWS una plataforma serverless con Terraform.',
      'Trabajo con TDD y CI/CD, y convierto requerimientos de clientes no técnicos en sistemas que se usan todos los días. Dar clases me entrenó para explicar cosas complejas de manera simple. Lo que más disfruto es llevar ideas a producción.',
    ],
    languages: {
      title: 'Idiomas',
      command: 'locale --list',
      items: [
        { name: 'Español', level: 'Nativo', note: null },
        {
          name: 'Inglés',
          level: 'B1 intermedio',
          note: 'EF SET English Certificate · lectura fluida de documentación técnica',
        },
      ],
    },
    stats: {
      location:   { key: 'ubicación',    value: 'San Nicolás, Buenos Aires' },
      role:       { key: 'rol_actual',   value: 'Full Stack Developer' },
      experience: { key: 'experiencia',  value: (years: number) => `${years} años` },
      stack:      { key: 'stack' },
      education:  { key: 'educación',    value: 'Ing. Sistemas (en curso)' },
      coffee:     { key: 'café_por_día' },
    },
  },
  tech: {
    title: 'Skills',
    listLabel: (category: string) => `Skills de ${category}`,
  },
  contact: {
    title: 'Contacto',
    command: 'ssh atarico@contacto',
    direct: '¿Preferís el contacto directo?',
    responseTime: 'Respondo en menos de 24hs.',
    form: {
      name: 'nombre',
      email: 'email',
      message: 'mensaje',
      submit: 'Enviar mensaje',
      sending: 'Enviando...',
      subject: 'Nuevo mensaje desde el portfolio',
      success: 'Mensaje enviado correctamente.',
      failure: 'Error al enviar. Intentá de nuevo.',
      nameError: 'El nombre es requerido (máx. 100 caracteres).',
      emailError: 'Ingresá un email válido.',
      messageError: 'El mensaje es requerido (máx. 5000 caracteres).',
    },
  },
  footer: {
    rights: 'Todos los derechos reservados.',
    privacy: 'Política de privacidad',
  },
};

export type Dictionary = typeof es;
