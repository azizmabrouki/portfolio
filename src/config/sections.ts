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
  /** Each slot's picture: screenshots where they can be shown, drawings where they can't. */
  shots: {
    A: {
      // Two crops of real screens, stacked to fit a tall panel (made from dashboard.webp
      // and handover.webp): the client's services with their usage, and the assistant
      // handing a refund over to a person. The full screens are in the case study.
      src: '/shots/studiolabcloud/cover.webp',
      width: 600,
      height: 1000,
      alt: 'Two StudioLabCloud screens in French. Above, two of a client’s services with their storage, disk and RAM usage, billing cycle and next renewal. Below, the assistant passes a refund request to an advisor and opens ticket 5.',
      fit: 'contain',
    },
    B: {
      src: '/shots/hma4tech/olive.svg',
      width: 580,
      height: 560,
      alt: 'Drawing: an olive branch in a camera frame, one leaf with dark spots boxed in red and labelled anomaly.',
      fit: 'contain',
    },
    C: {
      src: '/shots/portfolio/hero.webp',
      width: 1440,
      height: 900,
      alt: 'This site’s home page: the headline “I build it, ship it, and run it.” beside a black-and-white portrait.',
      position: '0% 0%',
    },
    D: {
      src: '/shots/orbit/golden-path.svg',
      width: 460,
      height: 580,
      alt: 'Drawing: an orbit.yaml file feeding four steps, build, scan, deploy and observe, all running on a laptop with k3d.',
      fit: 'contain',
    },
    E: {
      src: '/shots/sofinrec/planner.svg',
      width: 520,
      height: 520,
      alt: 'Drawing: a week calendar with meetings blocked in, one highlighted in red, and an email envelope for the invitation.',
      fit: 'contain',
    },
  } as Record<
    string,
    {
      src: string;
      width: number;
      height: number;
      alt: string;
      /** Which part stays in view when the picture is cropped (object-position). */
      position?: string;
      /** 'contain' for drawings (transparent SVGs): shown whole on the panel's grey, never cropped. */
      fit?: 'contain';
    }
  >,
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
