/**
 * The v5 home page below the hero: each section's number, label and heading, and the few
 * things only v5 needs. The content itself still comes from the shared sources
 * (config/work.ts, config/home.ts, config/experience.ts, the notes collection), so the
 * case study and note pages and the home page never disagree.
 */

export const workSection = {
  number: '01',
  label: 'Work',
  lines: ['What I’ve', 'built.'],
  /** Pictures for the slots that have one, larger than the 3D world's screens. */
  shots: {
    A: {
      src: '/shots/studiolabcloud/dashboard.webp',
      width: 1600,
      height: 900,
      alt: 'StudioLabCloud client dashboard in French: account health, upcoming renewals, a help card, and four services with their usage, cycle and next renewal.',
      /** Starts after the sidebar: the greeting, account health and the first services. */
      position: '22% 0%',
    },
  } as Record<string, { src: string; width: number; height: number; alt: string; position?: string }>,
  caseStudy: 'Read the case study',
};

export const approachSection = {
  number: '02',
  label: 'How I work',
  lines: ['Four rules', 'I build by.'],
};

export const experienceSection = {
  number: '03',
  label: 'Experience',
  lines: ['Where I’ve', 'worked.'],
  more: 'Education and certificates',
};

export const notesSection = {
  number: '04',
  label: 'Notes',
  lines: ['Notes.'],
  read: 'min read',
};

export const contactSection = {
  number: '05',
  label: 'Contact',
  lines: ['Let’s', 'talk.'],
  source: 'Source on GitHub',
  top: 'Back to top',
};
