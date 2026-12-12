/**
 * Centralized Studio & Team Configuration
 * Edit this single file anytime to rename the studio, update contact info,
 * or customize the 3 team member profiles across the entire website.
 */
export const BRAND = {
  name: 'Studio Trio',
  shortName: 'ST',
  tagline: 'Three builders crafting modern websites, web apps, and client-first digital products.',
  description:
    'A focused 3-member software studio delivering custom full-stack websites, dashboards, and scalable web applications—with live milestone tracking for every client.',
  email: 'hello@studiotrio.dev',
  location: 'Remote · Worldwide',
  github: 'https://github.com/Sakindu99/agency-portal',
};

export const TEAM_MEMBERS = [
  {
    id: 'member-1',
    name: 'Member One',
    role: 'Full-Stack Lead & Architect',
    initials: 'M1',
    bio: 'Leads system architecture, backend APIs, database modeling, and deployment pipelines.',
    skills: ['Node.js', 'Express', 'MongoDB', 'React'],
  },
  {
    id: 'member-2',
    name: 'Member Two',
    role: 'Frontend & UI/UX Engineer',
    initials: 'M2',
    bio: 'Designs sleek dark/light interfaces, responsive layouts, and interactive client experiences.',
    skills: ['React', 'Tailwind CSS', 'UI Systems', 'Accessibility'],
  },
  {
    id: 'member-3',
    name: 'Member Three',
    role: 'Full-Stack & Product Engineer',
    initials: 'M3',
    bio: 'Builds end-to-end product features, client portals, testing workflows, and integrations.',
    skills: ['MERN Stack', 'REST APIs', 'QA & Security', 'DevOps'],
  },
];

export const NAV_LINKS = [
  { label: 'Home', to: '/' },
  { label: 'About Us', to: '/about' },
  { label: 'Portfolio', to: '/portfolio' },
  { label: 'Contact', to: '/contact' },
];
