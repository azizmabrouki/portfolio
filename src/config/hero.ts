/**
 * The v5 home page hero: its words, its proof and its picture, in reading order.
 * Headline lines are given as they break, because each line rises into view on its own;
 * the last line is the accent.
 */

export const hero = {
  /** Who I am and what I'm after, said before the headline. */
  kicker: 'Software engineer · Tunis',
  headline: ['I design', 'systems that', 'stay up.'],
  intro:
    'Mohamed Aziz Mabrouki. I build backend and product systems, like a cloud-services platform with billing, support and an AI handover, and I care how they are structured, tested, shipped and run.',
  /** Real numbers from StudioLabCloud, in place of the template's avatars. */
  proof: [
    { value: '609', label: 'automated tests' },
    { value: '25', label: 'OpenAPI specs' },
    { value: '3', label: 'releases in 6 sprints' },
  ],
  cta: { label: 'Get in touch', href: '#contact' },
  work: { label: 'See the work', href: '#work' },
  /** The picture on the right: grey until pointed at or focused, then in colour. */
  shot: {
    // Cropped from handover.webp to the assistant's panel, so it fits a tall column.
    src: '/shots/studiolabcloud/assistant.webp',
    width: 570,
    height: 820,
    alt: 'StudioLabCloud’s assistant hands a refund request over to a person and opens ticket 5.',
    caption: 'StudioLabCloud / The assistant hands over',
    href: '/projects/studiolabcloud/',
  },
  /** The strip along the bottom of the hero: what I build with. */
  stack: ['Laravel', 'Spring Boot', 'Stripe', 'PostgreSQL', 'Docker', 'Kubernetes', 'Grafana', 'Python', 'CI/CD', 'OpenAPI'],
};

/** The v5 top bar: section anchors on the home page. */
export const nav = [
  { label: 'Work', href: '#work' },
  { label: 'Experience', href: '#experience' },
  { label: 'Notes', href: '#notes' },
];
