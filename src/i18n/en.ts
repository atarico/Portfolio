import type { Dictionary } from './es';

export const en: Dictionary = {
  meta: {
    htmlLang: 'en',
    ogLocale: 'en_US',
    title: 'Agustín Tarico | Full Stack Developer',
    description: (years) =>
      `Full Stack Dev, ${years} years of experience. Web apps with TS, React/Next, Node and PostgreSQL. Automation with Python and FastAPI. AI: agents, MCPs, skills, LLMs and RAG.`,
  },
  common: {
    skipLink: 'Skip to content',
    backHome: '// back to the portfolio',
    technologies: 'Technologies',
  },
  lang: {
    label: 'Language',
    names: { es: 'Español', en: 'English' },
  },
  nav: {
    main: 'Main navigation',
    mobile: 'Mobile navigation menu',
    openMenu: 'Open navigation menu',
    home: 'Agustín Tarico — home',
    links: {
      experience: { label: 'Experience', cmd: 'git log --experience' },
      projects:   { label: 'Projects',   cmd: 'ls ./projects' },
      about:      { label: 'About',      cmd: 'cat about.md' },
      tech:       { label: 'Skills',     cmd: 'npm list --skills' },
      contact:    { label: 'Contact',    cmd: 'ssh atarico@contact' },
    },
  },
  hero: {
    greeting: "Hi, I'm",
    photoAlt: 'Agustín Tarico smiling, wearing a black T-shirt with a colorful subway map.',
    phrases: ['Full Stack Developer', 'Dev + AI Agent', 'Programming Instructor'],
    years: (years) => `${years} years of experience.`,
    bio: 'Full Stack Developer and programming instructor. I build web applications and automate processes.',
    projects: 'See projects',
    contact: 'Contact me',
  },
  experience: {
    title: 'Experience',
    listLabel: 'Work history',
    hashLabel: 'Commit hash',
  },
  projects: {
    title: 'Projects',
    command: 'ls ./projects',
    otherCommand: 'ls ./other-projects',
    featuredCount: (count) => `${count} featured`,
    status: { prod: 'Production', dev: 'In development', oss: 'Open source' },
    more: 'show more',
    less: 'show less',
    repoLabel: (title) => `${title} repository on GitHub`,
    demoLabel: (title) => `${title} demo`,
    private: 'Private',
  },
  about: {
    title: 'About',
    paragraphs: [
      "I'm a Full Stack Developer: I build web applications with TypeScript, React/Next.js, Node.js and PostgreSQL, and automate processes with Python, FastAPI, webhooks and GitHub Actions. I work with AI using agents, MCPs, skills, LLMs and RAG. I'm studying Information Systems Engineering at UTN, where I was an Adjunct Professor of Programming I to IV.",
      'I took the management platform of a cultural center to production in 2 months, brought a multi-tenant SaaS to paid subscriptions with data isolation through Row-Level Security, and deployed a serverless platform on AWS with Terraform.',
      'I work with TDD and CI/CD, and turn requirements from non-technical clients into systems people use every day. Teaching trained me to explain complex things in a simple way. What I enjoy most is taking ideas to production.',
    ],
    languages: {
      title: 'Languages',
      command: 'locale --list',
      items: [
        { name: 'Spanish', level: 'Native', note: null },
        {
          name: 'English',
          level: 'B1 intermediate',
          note: 'EF SET English Certificate · fluent reading of technical documentation',
        },
      ],
    },
    stats: {
      location:   { key: 'location',       value: 'San Nicolás, Buenos Aires' },
      role:       { key: 'current_role',   value: 'Full Stack Developer' },
      experience: { key: 'experience',     value: (years) => `${years} years` },
      stack:      { key: 'stack' },
      education:  { key: 'education',      value: 'Systems Engineering (in progress)' },
      coffee:     { key: 'coffee_per_day' },
    },
  },
  tech: {
    title: 'Skills',
    listLabel: (category) => `${category} skills`,
  },
  contact: {
    title: 'Contact',
    command: 'ssh atarico@contact',
    direct: 'Prefer to reach me directly?',
    responseTime: 'I reply within 24 hours.',
    form: {
      name: 'name',
      email: 'email',
      message: 'message',
      submit: 'Send message',
      sending: 'Sending...',
      subject: 'New message from the portfolio',
      success: 'Message sent.',
      failure: 'The message could not be sent. Please try again.',
      nameError: 'Name is required (max. 100 characters).',
      emailError: 'Enter a valid email address.',
      messageError: 'Message is required (max. 5000 characters).',
    },
  },
  footer: {
    rights: 'All rights reserved.',
    privacy: 'Privacy policy',
  },
};
