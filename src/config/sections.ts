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
      src: '/shots/studiolabcloud/order.webp',
      width: 1600,
      height: 1000,
      alt: 'StudioLabCloud cart: three monthly services, prices before and after VAT, and a Stripe checkout button.',
      /** The cart is on the right of the screenshot. */
      position: '100% 50%',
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
  source: { label: 'Source on GitHub', href: 'https://github.com/azizmabrouki/portfolio' },
  top: 'Back to top',
};
