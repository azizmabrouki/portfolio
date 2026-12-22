/**
 * The words of the home page, section by section, and the menu that points to them.
 * Every claim follows the evidence registry (job-os/candidate/evidence.yaml).
 */
import type { FigureName } from '@/lib/beams/figures';

export interface NavItem {
  label: string;
  /** On phones, where there is less room. */
  short?: string;
  href: string;
  /** The icon: the section's own ten strokes. */
  figure: FigureName;
  /** The figures on screen while this item is the current one. */
  covers: FigureName[];
}

export const nav: NavItem[] = [
  { label: 'StudioLabCloud', short: 'Work', href: '#work', figure: 'win', covers: ['win', 'tick', 'rack', 'crane'] },
  { label: 'Experience', href: '#experience', figure: 'rules', covers: ['rules'] },
  { label: 'About', href: '#about', figure: 'steps', covers: ['steps'] },
  { label: 'Orbit', href: '#orbit', figure: 'ring', covers: ['ring'] },
  { label: 'Contact', href: '#contact', figure: 'talk', covers: ['talk'] },
];

export const hero = {
  title: ['I’m Aziz Mabrouki, a\u00a0software\u00a0engineer in\u00a0Tunis.', 'My final-year project has paying customers.'],
  text: 'I built it alone, and I still look after it as a freelancer. I graduated in 2026, and I’m looking for a junior role in Tunis, remote or abroad. I can start now.',
  stack: 'PHP and Laravel, Java and Spring Boot, Angular, SQL, Docker',
  work: 'See the work',
  cv: 'Download CV',
  contact: 'Contact me',
};

export const studiolab = {
  when: 'StudioLabCloud, my final-year project',
  title: 'The jury graded it Très\u00a0Bien. Customers pay for it every month.',
  text: 'StudioLab sells cloud services to small businesses. This is where they choose one, pay for it and ask for help when something goes wrong. It went live in September 2026 with one developer behind it: me.',
  numbers: [
    { value: 8, label: 'paying customers, Nov 2026' },
    { value: 1214, label: 'automated tests' },
  ],
  stack: 'Laravel, PHP, MySQL, Alpine.js, Tailwind CSS, Stripe, Docker, GitLab CI',
  link: { label: 'Read the case study', href: '/projects/studiolabcloud/' },
  live: { label: 'studiolabcloud.com', href: 'https://studiolabcloud.com' },
  payment: {
    when: 'StudioLabCloud: payment',
    title: 'Follow one click on “Pay”.',
    text: [
      'People double-click. Browsers can be tampered with. Messages sometimes get sent twice. I built the payment expecting all three.',
      'The browser says which service you want, but never what it costs: the server looks up the price itself. Click twice by accident and you still get one checkout. Your card number goes straight to Stripe and never touches our server. Then Stripe sends back a signed message to say the payment went through, and that message is what starts your service. If the same message turns up again, the platform remembers the first one and lets the second go by.',
    ],
  },
  delivery: {
    when: 'StudioLabCloud: delivery',
    title: 'Paying used to be the easy part.',
    text: 'After an order came in, someone still had to prepare the service by hand. So when I came back as a freelancer, that was the next thing to go. Standard offers now set themselves up, and customers can check on their service with figures that refresh every 15 seconds.',
  },
};

export const build = {
  when: 'How I build',
  title: 'I decide where every beam goes. AI helps me carry them.',
  text: [
    'How StudioLabCloud is split, what each part is allowed to know about the others, what has to be tested: those decisions were mine. Once they’re made, I’m happy to hand a lot of the building to Claude or Copilot. It’s a big part of how one person could ship a platform this size.',
    'Then I read what comes back as if a colleague had sent it. Some of it goes in, some of it gets reworked, and nothing merges until the tests pass. The payment code I wrote myself. When it’s someone else’s money, I want to know every line.',
  ],
};

export const experience = {
  title: 'Experience',
  studies: 'Education',
  notes: 'Notes',
};

export const about = {
  when: 'About me',
  title: 'Show me six steps and I’ll wonder why it isn’t three.',
  text: [
    'Sometimes it’s a small thing. At Sofinrec, planning a meeting meant a trail of emails, so I built a planner that sends the invitations itself. Sometimes it’s how a whole company sells. At StudioLab, an order meant a quote, a few emails or a call, then someone setting up the server by hand. Now a customer picks a standard offer, pays, and the server sets itself up.',
    'I do it to myself too: Orbit, my side project, takes my code from a push to a running app.',
    'Big or small, I like the point where a chore becomes something nobody has to think about. I’ve mostly done that alone so far. I’d love to do it with a team.',
  ],
};

export const orbit = {
  when: 'Orbit, my side project, in progress',
  title: 'My laptop thinks it’s a data centre.',
  text: 'Orbit is my own small platform. I push a change, and it builds the app, scans it for critical security holes and swaps in the new version. For now it runs exactly one demo app, which is a lot of platform for one app. A React portal comes next.',
  stack: 'Kubernetes, Helm, Argo CD, Trivy, Go',
  link: { label: 'Source on GitHub', href: 'https://github.com/azizmabrouki/Orbit' },
};

/** Contact, on every page. The title runs on into the beams, which spell "talk". */
export const contact = {
  title: 'Is there a process at work that everyone complains about? Let’s',
  /** The same title for screen readers, which can't see the beams. */
  spoken: 'Is there a process at work that everyone complains about? Let’s talk.',
  facts: 'I’m looking for a junior software role, in Tunis, remote or abroad. I reply within 48 hours, in Arabic, French or English.',
  source: 'Source of this site',
  top: 'Back to top',
};
