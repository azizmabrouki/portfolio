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
      // The assistant's card, cut from handover.webp: tall by nature, one story top to bottom.
      src: '/shots/studiolabcloud/assistant.webp',
      width: 482,
      height: 748,
      alt: 'StudioLabCloud’s assistant, in French: it reminds the client of the next payment date, and when they ask for a refund it passes the request to an advisor and opens ticket 5.',
      fit: 'contain',
      /** The card's own white, so the space around it disappears instead of showing as bars. */
      background: '#ffffff',
      caption: 'StudioLabCloud / The assistant hands over',
    },
    B: {
      src: '/shots/hma4tech/olive.svg',
      width: 600,
      height: 800,
      alt: 'Drawing: an olive branch in a camera frame, one leaf with dark spots boxed in red and labelled anomaly.',
      fit: 'contain',
      caption: 'HMA4Tech / Drawing: an anomaly flagged',
    },
    C: {
      src: '/shots/portfolio/hero.webp',
      width: 1440,
      height: 900,
      alt: 'This site’s home page: the headline “I build it, ship it, and run it.” beside a black-and-white portrait.',
      position: '0% 0%',
      caption: 'This portfolio / The home page',
    },
    D: {
      src: '/shots/orbit/golden-path.svg',
      width: 480,
      height: 640,
      alt: 'Drawing: an orbit.yaml file feeding four steps, build, scan, deploy and observe, all running on a laptop with k3d.',
      fit: 'contain',
      caption: 'Orbit / Drawing: the golden path',
    },
    E: {
      src: '/shots/sofinrec/planner.svg',
      width: 600,
      height: 800,
      alt: 'Drawing: a week calendar with meetings blocked in, one highlighted in red, and an email envelope for the invitation.',
      fit: 'contain',
      caption: 'Sofinrec / Drawing: a week of meetings',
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
      /** The tab in the picture's lower corner: "Project / what it shows". Drawings say so. */
      caption: string;
      /** The frame's colour behind a picture shown whole, when it should match the picture. */
      background?: string;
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
