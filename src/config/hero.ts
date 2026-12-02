/**
 * The v5 home page hero: its words, its proof and its picture, in reading order.
 * Headline lines are given as they break, because each line rises into view on its own;
 * the last line is the accent.
 */

export const hero = {
  /** Who I am and what I'm after, said before the headline. */
  kicker: 'Full-stack engineer · Tunis',
  headline: ['I build it,', 'ship it,', 'and run it.'],
  /** Set in a serif italic above the intro, like a pull quote. */
  quote: { text: 'Make it work, make it right, make it fast.', by: 'Kent Beck' },
  intro:
    'I build web products end to end: the interface, the API, the data model and the pipeline that ships them. Most recently, I built StudioLabCloud, the platform StudioLab uses to sell and support its cloud services. In production since September 2026, it brings together monthly payments, a client support desk and an assistant that hands conversations to a person when needed.',
  /** Real numbers from StudioLabCloud, in place of the template's avatars (job-os evidence registry). */
  proof: [
    { value: '1,214', label: 'automated tests' },
    { value: '8', label: 'paying customers, Nov 2026' },
    { value: '3', label: 'releases in 7 sprints' },
  ],
  cta: { label: 'Get in touch', href: '#contact' },
  work: { label: 'See the work', href: '#work' },
  /** The picture on the right: grey until pointed at, then in colour. */
  shot: {
    src: '/portrait.webp',
    width: 1254,
    height: 1254,
    alt: 'Portrait of Mohamed Aziz Mabrouki in a black jacket and white shirt.',
    caption: 'Mohamed Aziz Mabrouki / Tunis',
  },
  /** The strip along the bottom of the hero: what I build with. */
  stack: ['Laravel', 'Spring Boot', 'Angular', 'React', 'Tailwind CSS', 'Stripe', 'MySQL', 'PostgreSQL', 'Docker', 'GitLab CI'],
};

/** The v5 top bar: section anchors on the home page. */
export const nav = [
  { label: 'Work', href: '#work' },
  { label: 'Experience', href: '#experience' },
  { label: 'Notes', href: '#notes' },
];
