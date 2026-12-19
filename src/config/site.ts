// Single source of truth for the years of experience shown on the site.
// The site is static, so the value is computed at build time; a yearly
// scheduled workflow triggers a rebuild so the number stays current.
export const CAREER_START_YEAR = 2022;

export const yearsOfExperience = new Date().getFullYear() - CAREER_START_YEAR;

// Contact data shown on the site. It must match the CV.
export const contact = {
  email: 'atarico23@gmail.com',
  phone: '+54 11 5664-3612',
  whatsappUrl: 'https://wa.me/541156643612',
  linkedinUrl: 'https://linkedin.com/in/agustin-tarico',
  githubUrl: 'https://github.com/atarico',
} as const;

// Portfolio Agent. `PUBLIC_AGENT_ORIGIN` points the chat to another deployment (local or
// preview); that origin also has to be in the `connect-src` of vercel.json.
const agentOrigin = import.meta.env.PUBLIC_AGENT_ORIGIN ?? 'https://portfolio-agent-atarico.vercel.app';

export const agent = {
  demoUrl: agentOrigin,
  chatEndpoint: `${agentOrigin}/api/chat`,
} as const;
