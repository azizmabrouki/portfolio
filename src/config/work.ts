/**
 * The projects in 01 Work, in reading order: A, B… is each one's slot letter on the page,
 * the case study and the note. A project links to its case study only once the matching
 * entry in src/content/projects is published (not a draft).
 */

export interface WorkSlot {
  slot: 'A' | 'B' | 'C' | 'D' | 'E';
  name: string;
  /** Shown next to the slot letter; omitted when `status` is set. */
  years?: string;
  /** A badge such as "In progress" instead of the years. */
  status?: string;
  pitch: string;
  facts: { label: string; text: string }[];
  builtWith: string;
  /** Id of the case study in src/content/projects. */
  project?: string;
  links?: { label: string; href: string }[];
}

export const work: WorkSlot[] = [
  {
    slot: 'A',
    name: 'StudioLabCloud',
    years: '2026',
    pitch:
      'The platform StudioLab sells its cloud services through: small businesses order, pay monthly and get help, instead of waiting for quotes by email or phone.',
    facts: [
      {
        label: 'My part',
        text: 'Final-year project, then freelance. Sole developer of the public site, client portal and back office, reviewed every sprint. Live since September 2026.',
      },
      {
        label: 'What it changed',
        text: '8 paying customers and 22 payments by November 2026. 3 releases over 7 sprints: Stripe events applied once even when replayed, an assistant that hands over to a person, 1,214 automated tests.',
      },
    ],
    builtWith: 'Laravel, MySQL, Blade, Alpine.js, Tailwind CSS, Stripe, Docker Compose, GitLab CI',
    project: 'studiolabcloud',
  },
  {
    slot: 'B',
    name: 'HMA4Tech',
    years: '2025',
    pitch:
      'A prototype that spots anomalies in olive trees: a transfer-learning image model, run through ONNX, behind a Spring Boot API and a web interface.',
    facts: [
      {
        label: 'My part',
        text: 'Eight-week internship, July to August 2025. Sole developer, working with an agronomist: I put the image model into the application, served its results through a secured API, and built the interface around it.',
      },
      {
        label: 'What it does',
        text: 'The model’s detections reach users through a Spring Boot API with JWT and role-based access. Grafana dashboards watch the back end and the model’s health on the company server.',
      },
    ],
    builtWith: 'Python, ONNX, Java, Spring Boot, Spring Security, PostgreSQL, Angular, Grafana',
    project: 'hma4tech',
  },
  {
    slot: 'C',
    name: 'This portfolio',
    years: '2026',
    pitch:
      'The site you are reading: designed and built from scratch, static and fast, fully readable without JavaScript, and blocked from merging if it scores under 95 on Lighthouse.',
    facts: [
      { label: 'My part', text: 'Design, code and deployment, alone. The code is public.' },
      {
        label: 'What it changed',
        text: 'A regression fails the build instead of reaching you: every pull request must pass four CI gates, including 95+ in all four Lighthouse categories, before Cloudflare deploys it.',
      },
    ],
    builtWith: 'Astro, TypeScript, CSS, GitHub Actions, Lighthouse CI, Cloudflare Workers',
    project: 'this-portfolio',
    links: [{ label: 'Source on GitHub', href: 'https://github.com/azizmabrouki/portfolio' }],
  },
  {
    slot: 'D',
    name: 'Orbit',
    status: 'In progress',
    pitch:
      'My own internal developer platform, in progress. The aim: a developer describes an app in one orbit.yaml file, and Orbit builds, scans, deploys and observes it, all on a laptop at no cost.',
    facts: [
      {
        label: 'Where it stands',
        text: 'Architecture defined in decision records; implementation in progress.',
      },
      { label: 'My part', text: 'Personal project, built alone. The code is public.' },
    ],
    builtWith: 'k3d and Helm so far; Argo CD, Trivy and a React portal on the roadmap',
    links: [{ label: 'Source on GitHub', href: 'https://github.com/azizmabrouki/Orbit' }],
  },
  {
    slot: 'E',
    name: 'Sofinrec',
    years: '2023',
    pitch:
      'A meeting planner used by about 20 staff: a Spring Boot REST API and an Angular front end that schedule meetings and send the invitations by email.',
    facts: [
      {
        label: 'My part',
        text: 'Software developer intern, July to September 2023. I built it alone: the Spring Boot API, the Angular front end and the automatic email invitations.',
      },
    ],
    builtWith: 'Java, Spring Boot, Angular, REST APIs',
  },
];
