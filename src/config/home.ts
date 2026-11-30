/**
 * Words of the home page that the shared sources keep: the four rules of "How I work",
 * the Contact section's lede and facts, and the five layers the 404 drawing labels.
 * Short texts take the **metric** markup (lib/rich.ts).
 */

/** The five layers of a system, bottom to top: the plates of the 404 drawing. */
export const layers = [
  { name: 'Where it runs', text: 'Cloud, servers, storage' },
  { name: 'How it scales', text: 'More capacity when traffic grows' },
  { name: 'How it ships', text: 'Every change tested and delivered' },
  { name: 'What users touch', text: 'The product itself' },
  { name: 'How it stays up', text: 'Watching, alerting, recovering' },
] as const;

export interface Principle {
  title: string;
  body: string;
  link?: { label: string; href: string };
}

/** 02 How I work: one step each. */
export const principles: Principle[] = [
  {
    title: 'Boundaries first',
    body: 'One deployable with strict modules that talk through contracts, so a change in one stays in one. A module becomes a service only when a team, a scaling need or a runtime asks for it.',
    link: { label: 'Why I start with a modular monolith', href: '/notes/modular-monolith-first/' },
  },
  {
    title: 'Write down the why',
    body: "Every significant decision gets an architecture decision record: the context, the options and the trade-off accepted. The next developer shouldn't have to guess, and neither should I in six months.",
  },
  {
    title: 'Test what matters',
    body: 'Tests go where a bug would hurt most. StudioLabCloud runs **1,214 automated tests** covering its business flows, its security rules and payments that must never be applied twice.',
  },
  {
    title: 'Nothing merges red',
    body: "Every change goes through a pipeline before anyone depends on it. On StudioLabCloud, GitLab CI runs the tests, the style checks and a dependency audit on every push, and nothing merges until they pass. This site can't merge a change that scores **under 95** on Lighthouse.",
  },
];

/** 05 Contact: the lede and the facts a recruiter asks first. */
export const contact = {
  lede: "I'm looking for a junior full-stack engineer role. Tell me what you are building and I'll reply within 48 hours.",
  fields: [
    { label: 'Looking for', value: 'Junior full-stack engineer' },
    { label: 'Based in', value: 'Tunis, open to relocation' },
    { label: 'Reply', value: 'Within 48 hours' },
    { label: 'Languages', value: 'Arabic, French, English' },
    { label: 'Available', value: 'Immediately' },
  ],
};
