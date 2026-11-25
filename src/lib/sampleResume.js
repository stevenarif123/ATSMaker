// Synthetic sample data clearly labeled in UI when loaded for testing templates & ATS scoring.

export const SAMPLE_RESUME_DATA = {
  personalInfo: {
    fullName: 'Nadia Kusuma',
    email: 'nadia.kusuma@example.com',
    phone: '+62 812-3400-8910',
    location: 'Bandung, Indonesia',
    website: 'https://nadiakusuma.dev',
    linkedin: 'https://linkedin.com/in/nadiakusuma',
    github: 'https://github.com/nadiakusuma',
    summary:
      'Product-focused Frontend Engineer with 5+ years of experience building accessible TypeScript and React web applications. Improved checkout conversion by 18% and reduced core bundle size by 34% across high-traffic fintech and SaaS products.',
  },
  experience: [
    {
      id: 'sample-exp-1',
      position: 'Senior Frontend Engineer',
      company: 'Nusantara Pay',
      location: 'Jakarta, Indonesia',
      startDate: '2023-03',
      endDate: '',
      current: true,
      bullets: [
        'Architected a modular React and TypeScript design system adopted by 6 product squads, cutting UI regression bugs by 42%.',
        'Optimized Core Web Vitals (LCP from 3.4s to 1.6s) through route-level code splitting and asset preloading.',
        'Partnered with product and backend teams to ship instant QR payment workflows serving 1.2M monthly active users.',
      ],
    },
    {
      id: 'sample-exp-2',
      position: 'Frontend Software Engineer',
      company: 'Karya Cloud Systems',
      location: 'Bandung, Indonesia',
      startDate: '2020-07',
      endDate: '2023-02',
      current: false,
      bullets: [
        'Built real-time analytics dashboards using React, Next.js, and REST APIs for 300+ B2B merchant accounts.',
        'Introduced automated Playwright and Jest integration suites, raising critical checkout coverage from 35% to 88%.',
        'Reduced customer onboarding drop-off by 22% after redesigning the multi-step merchant verification flow.',
      ],
    },
  ],
  education: [
    {
      id: 'sample-edu-1',
      degree: 'B.S. in Informatics Engineering',
      school: 'Institut Teknologi Bandung',
      location: 'Bandung, Indonesia',
      startDate: '2016-08',
      endDate: '2020-06',
      gpa: '3.82 / 4.00',
    },
  ],
  skills: [
    { id: 'sample-skill-1', name: 'TypeScript', level: 'Expert' },
    { id: 'sample-skill-2', name: 'React & Next.js', level: 'Expert' },
    { id: 'sample-skill-3', name: 'Tailwind CSS', level: 'Advanced' },
    { id: 'sample-skill-4', name: 'JavaScript (ES2024)', level: 'Expert' },
    { id: 'sample-skill-5', name: 'Web Accessibility (WCAG)', level: 'Advanced' },
    { id: 'sample-skill-6', name: 'Playwright & Jest', level: 'Advanced' },
    { id: 'sample-skill-7', name: 'REST APIs & GraphQL', level: 'Advanced' },
    { id: 'sample-skill-8', name: 'Git & CI/CD', level: 'Advanced' },
  ],
  projects: [
    {
      id: 'sample-proj-1',
      name: 'InvoiceFlow CLI & Web',
      description:
        'Open-source browser invoice generator with offline IndexedDB persistence and instant PDF export for independent freelancers.',
      technologies: ['Next.js', 'TypeScript', 'Tailwind CSS', 'jsPDF'],
      url: 'https://github.com/nadiakusuma/invoiceflow',
    },
  ],
  certifications: [
    {
      id: 'sample-cert-1',
      name: 'AWS Certified Cloud Practitioner',
      issuer: 'Amazon Web Services',
      date: '2024',
      url: '',
    },
  ],
  languages: [
    { id: 'sample-lang-1', name: 'Indonesian', level: 'Native' },
    { id: 'sample-lang-2', name: 'English', level: 'Fluent' },
  ],
  links: [
    {
      id: 'sample-link-1',
      label: 'Engineering Portfolio',
      url: 'https://nadiakusuma.dev',
    },
  ],
  customSections: [],
};

export const SAMPLE_JOB_DESCRIPTION = `We are hiring a Senior Frontend Engineer to build fast, accessible web products with React, Next.js, and TypeScript. You will lead UI architecture, maintain our Tailwind CSS design system, collaborate across product squads, optimize Core Web Vitals, and ship well-tested code using Playwright, Jest, and CI/CD pipelines. Familiarity with REST APIs, GraphQL, and WCAG accessibility standards is essential.`;
