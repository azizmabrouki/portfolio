/**
 * Single source of truth for identity and links.
 * Components read from here; nothing personal is hard-coded elsewhere.
 * An empty string hides that link everywhere.
 */

export interface SiteConfig {
  name: string;
  shortName: string;
  /** The role sought, said first: titles, the hero, structured data. Never an architect title (job-os evidence). */
  role: string;
  description: string;
  locale: string;
  city: string;
  /** Public repository of this site. */
  repo: string;
  links: {
    github: string;
    linkedin: string;
    /** Plain address; rendered as a mailto: link. */
    email: string;
    /** Path under public/, e.g. /cv.pdf. The "Download CV" button stays hidden while empty. */
    cv: string;
  };
  /** Subject line of every "Email me" link. */
  emailSubject: string;
  /**
   * Cloudflare Web Analytics: cookie-free, no consent banner needed. Paste the token from
   * the dashboard (Analytics & Logs → Web Analytics → Add a site) to switch it on.
   */
  analytics: { cloudflareToken: string };
}

export const site: SiteConfig = {
  name: 'Mohamed Aziz Mabrouki',
  shortName: 'Aziz Mabrouki',
  role: 'Software engineer',
  description:
    'Aziz Mabrouki, software engineer in Tunis. My final-year project is live with paying customers. Looking for a junior role in Tunis, remote or abroad. Laravel, Spring Boot, Angular, SQL, Docker.',
  locale: 'en',
  city: 'Tunis',
  repo: 'https://github.com/azizmabrouki/portfolio',

  links: {
    github: 'https://github.com/azizmabrouki',
    linkedin: 'https://www.linkedin.com/in/mohamed-aziz-mabrouki/',
    email: 'mouhamed.aziz.mabrouki@outlook.com',
    cv: '/cv.pdf',
  },
  emailSubject: "Let's talk",

  analytics: { cloudflareToken: '' },
};

/** mailto: link with an optional subject, e.g. for "Report a broken link". */
export function mailto(subject: string = site.emailSubject): string {
  return `mailto:${site.links.email}?subject=${encodeURIComponent(subject).replace(/'/g, '%27')}`;
}

/** "© 2026 Mohamed Aziz Mabrouki · Software engineer · Tunis". */
export const footerLine = `© ${new Date().getFullYear()} ${site.name} · ${site.role} · ${site.city}`;
