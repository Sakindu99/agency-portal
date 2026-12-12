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
    'A focused 3-member software studio delivering custom full-stack websites, dashboards, and scalable web applications—with live, private milestone tracking for every client.',
  email: 'hello@studiotrio.dev',
  location: 'Remote · Worldwide',
  responseTime: 'Usually responds within 24 hours',
  github: 'https://github.com/Sakindu99/agency-portal',
};

export const TEAM_MEMBERS = [
  {
    id: 'member-1',
    name: 'Member One',
    role: 'Full-Stack Lead & Architect',
    initials: 'M1',
    accent: 'from-indigo-500 to-blue-500',
    bio: 'Leads system architecture, Node.js & Express APIs, MongoDB data modeling, security, and cloud deployments.',
    skills: ['Node.js', 'Express.js', 'MongoDB', 'System Design', 'JWT Auth'],
    github: '#',
    linkedin: '#',
  },
  {
    id: 'member-2',
    name: 'Member Two',
    role: 'Frontend & UI/UX Engineer',
    initials: 'M2',
    accent: 'from-cyan-500 to-teal-500',
    bio: 'Crafts sleek dark & light interfaces, interactive dashboards, responsive layouts, and intuitive user flows.',
    skills: ['React', 'Tailwind CSS', 'Design Systems', 'Vite', 'UI/UX'],
    github: '#',
    linkedin: '#',
  },
  {
    id: 'member-3',
    name: 'Member Three',
    role: 'Full-Stack & Product Engineer',
    initials: 'M3',
    accent: 'from-purple-500 to-indigo-500',
    bio: 'Builds end-to-end client portals, database workflows, QA verification, and seamless production handoffs.',
    skills: ['MERN Stack', 'REST APIs', 'Testing & QA', 'GitHub CI/CD'],
    github: '#',
    linkedin: '#',
  },
];

export const SERVICES = [
  {
    id: 'websites',
    title: 'Custom Brand & Agency Websites',
    description:
      'Fast, mobile-responsive websites designed to convert visitors into clients with modern dark & light aesthetics.',
    highlights: ['Responsive UI', 'SEO-ready structure', 'Fast load speeds'],
  },
  {
    id: 'webapps',
    title: 'Full-Stack MERN Web Apps',
    description:
      'End-to-end applications built on MongoDB, Express, React, and Node.js tailored to your exact business workflow.',
    highlights: ['Custom REST APIs', 'MongoDB Atlas cloud DB', 'Role-based access'],
  },
  {
    id: 'portals',
    title: 'Client Portals & Dashboards',
    description:
      'Secure private workspaces where your customers or team can track progress, manage records, and review deliverables.',
    highlights: ['Strict user isolation', 'Live status tracking', 'Admin controls'],
  },
  {
    id: 'redesign',
    title: 'UI/UX Modernization & Upgrades',
    description:
      'Transform outdated interfaces into clean, modern, accessible web experiences without losing your existing data.',
    highlights: ['Clean design system', 'Performance audit', 'Smooth migration'],
  },
];

export const WORKFLOW_STEPS = [
  {
    step: '01',
    title: 'Discovery & Scope',
    description:
      'Tell us what you need via our request form. All 3 of us review your goals, timeline, and milestones together.',
  },
  {
    step: '02',
    title: 'Architecture & Design',
    description:
      'We plan the database structure, user flows, and modern UI layout before writing production code.',
  },
  {
    step: '03',
    title: 'Build with Live Tracking',
    description:
      'Log into your private Client Portal anytime to watch real-time progress, completed milestones, and preview links.',
  },
  {
    step: '04',
    title: 'Testing & Launch',
    description:
      'We verify security, responsiveness, and performance, then deploy and hand over everything cleanly.',
  },
];

export const TECH_STACK = [
  { name: 'MongoDB Atlas', role: 'Cloud NoSQL Database' },
  { name: 'Express.js', role: 'Secure REST API Layer' },
  { name: 'React + Vite', role: 'Modern Interactive UI' },
  { name: 'Node.js', role: 'Fast Backend Runtime' },
  { name: 'Tailwind CSS', role: 'Dark & Light Design System' },
  { name: 'JWT & Bcrypt', role: 'Role-Based Security' },
];

export const NAV_LINKS = [
  { label: 'Home', to: '/' },
  { label: 'About Us', to: '/about' },
  { label: 'Portfolio', to: '/portfolio' },
  { label: 'Contact', to: '/contact' },
];
