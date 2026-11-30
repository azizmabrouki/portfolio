/**
 * 03 Experience: the roles (oldest first; the section shows them newest first) and the
 * milestones listed under them. Every line follows the evidence registry
 * (job-os/candidate/evidence.yaml). Highlights take the **metric** markup (lib/rich.ts).
 */

export interface Role {
  company: string;
  role: string;
  period: string;
  mode?: string;
  /** Extra words after the period. */
  note?: string;
  stack: string[];
  highlights: string[];
  /** Id of the matching case study in src/content/projects, if there is one. */
  caseStudy?: string;
}

export interface Stop {
  when: string;
  stop: string;
  detail: string;
  /** The company of a role: the stop is a role, so it is not listed as a milestone. */
  role?: string;
  /** A credential's proof link; shown only with an `href`. */
  proof?: { label: string; href?: string };
}

export const roles: Role[] = [
  {
    company: 'Sofinrec',
    role: 'Software developer intern',
    period: 'Jul – Sep 2023',
    stack: ['Java', 'Spring Boot', 'Angular'],
    highlights: [
      'Built alone a meeting planner used by about 20 staff',
      'A Spring Boot REST API behind an Angular front end',
      'Meeting invitations sent automatically by email',
    ],
  },
  {
    company: 'HMA4Tech',
    role: 'Software engineering intern',
    period: 'Jul – Aug 2025',
    note: 'eight weeks',
    stack: ['Python', 'ONNX', 'Java', 'Spring Boot', 'PostgreSQL', 'Angular', 'Grafana'],
    highlights: [
      'Sole developer, with an agronomist, of a prototype that spots anomalies in olive trees',
      'Put a transfer-learning image model, run through ONNX, into the application and served its results through a Spring Boot API',
      'Secured the API with JWT authentication and role-based access control',
      'Grafana dashboards for the back end and the model’s health, on the company server',
    ],
    caseStudy: 'hma4tech',
  },
  {
    company: 'StudioLab',
    role: 'Software engineering intern, final-year project',
    period: 'Feb – Sep 2026',
    note: 'sole developer',
    stack: ['Laravel', 'PHP', 'MySQL', 'Blade', 'Alpine.js', 'Tailwind CSS', 'Stripe', 'Docker Compose', 'Nginx', 'GitLab CI'],
    highlights: [
      'Built StudioLabCloud, the platform StudioLab sells its cloud services through: the public site, the client portal and the back office',
      'In production since September 2026: **8** paying customers and **22** payments as of November 2026',
      'Stripe payments whose events are stored once under a uniqueness constraint, so a replayed event is never applied twice, with replay tests',
      'A support assistant that answers from the client’s account and help articles, rephrases with a local model, and hands refunds to a person',
      '**1,214** automated tests, run by GitLab CI on every push; **3 releases** over 7 sprints, reviewed by the product owner',
    ],
    caseStudy: 'studiolabcloud',
  },
  {
    company: 'StudioLab',
    role: 'Software engineer, freelance',
    period: 'Oct 2026 – now',
    stack: ['Laravel', 'Stripe', 'Hosting provider API'],
    highlights: [
      'Kept on by StudioLab to maintain and improve StudioLabCloud',
      'Standard offers now provision themselves, where support used to set each one up by hand',
      'Live service metrics in the client dashboard, from the hosting provider’s API, refreshed every 15 seconds',
    ],
  },
];

export const route: Stop[] = [
  { when: '2021', stop: 'ESPRIT, Tunis', detail: 'Engineering studies begin.' },
  { when: '2023', stop: 'Sofinrec', detail: 'A meeting planner for about 20 staff.', role: 'Sofinrec' },
  {
    when: '2024',
    stop: 'Cisco CCNA: Switching, Routing and Wireless Essentials',
    detail: 'Cisco Networking Academy course badge',
    proof: { label: 'Credly badge', href: 'https://www.credly.com/badges/2ad1de0f-d4fe-4e52-863b-0f301715123d' },
  },
  {
    when: '2025',
    stop: 'HMA4Tech',
    detail: 'An image model for olive-tree anomalies.',
    role: 'HMA4Tech',
  },
  {
    when: '2026',
    stop: 'AWS Academy Cloud Foundations',
    detail: 'Course badge',
  },
  {
    when: '2026',
    stop: 'StudioLab',
    detail: 'Final-year project: StudioLabCloud.',
    role: 'StudioLab',
  },
  { when: '2026', stop: 'Graduation, ESPRIT', detail: 'Engineering degree in software engineering, SAE option.' },
  { when: '2026', stop: 'Freelance, StudioLab', detail: 'Maintaining and improving StudioLabCloud.', role: 'StudioLab' },
];
