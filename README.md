# portfolio

Source of the portfolio of **Mohamed Aziz Mabrouki**, full-stack engineer in Tunis.

The site has two jobs: show the work, and be a working example of how I ship it. This README is part of that second job, so it records the decisions behind the site, not just how to run it.

## Stack

| Layer | Choice |
| --- | --- |
| Framework | [Astro](https://astro.build) 7, TypeScript (strict) |
| Styling | CSS custom properties as design tokens (`src/styles/tokens.css`), scoped component styles |
| Fonts | Archivo (one variable file: weight and width axes) via Astro's fonts API, self-hosted, metric-matched fallback; system serif for the one pull quote |
| Motion | CSS only, plus two small scripts (the Work panels and the Contact portrait) |
| Content | Markdown content collections with typed (Zod) frontmatter: case studies and notes |
| CI | GitHub Actions: type-check, build, link check, Lighthouse CI |
| Hosting | Cloudflare Workers (static assets), deployed on every push to `main` |

## Decisions

**Static site, JavaScript only where it earns its place.** A portfolio is read far more than it is used, so pages are pre-rendered HTML. The home page runs two small scripts: one folds the Work panels, one moves the portrait over the Contact links. Everything else, including the hero's entrance, the How I work steps (native `<details>`) and the scroll reveals (CSS scroll-driven animations), is CSS.

**Astro over Next.js.** Content collections and zero-JS-by-default cover everything this site needs. Next.js would only be worth it if the site became app-like.

**Design tokens as the only source of style.** Colours, type, layout, focus and motion timings live in one file; components read custom properties and never hard-code values.

**The Swiss look.** Off-white paper, near-black ink and one red; condensed capitals from Archivo's width axis, so the display face costs no extra download; hairlines instead of boxes; a 12-column split in the hero. The sections were rebuilt in Astro from uilora components (React, Tailwind, framer-motion, three.js in the originals): the same compositions, without the runtime.

**Motion is an enhancement, never a requirement.** Without JavaScript the Work panels stay stacked with every word visible; with reduced motion nothing slides, scrolls or zooms; the portrait that follows the pointer only exists for a mouse.

**Facts come from one registry.** Every claim about the work (numbers, stacks, dates, titles) must match the evidence registry kept with my job-search notes. Old figures that the registry retired are not used anywhere.

**Fonts through Astro's fonts API, not font packages.** Files are fetched from Fontsource at build time and served from the site itself, and Astro generates metric-matched fallbacks, so text does not jump when the real font arrives. The pull quote uses the reader's own serif italic: no download for one line of text.

**Contrast is designed, not checked afterwards.** Every text colour passes WCAG AA (4.5:1) on every surface it is used on; the ratios are noted next to each colour in `tokens.css`. Bright red is only ever a surface under black text; red text uses a deep red.

**Quality gates in CI, not in good intentions.** Every pull request and every push to `main` must type-check, build, have no broken links, and score 95+ on all four Lighthouse categories. A regression fails the build.

**One Markdown file per case study, diagram included.** A case study's context and problem are Markdown; its architecture diagram, key decisions, numbers and stack are typed frontmatter. The diagram is described on a coarse grid (boxes, groups, edges) and `src/lib/diagram.ts` lays it out and routes the arrows, so adding a project never means hand-drawing SVG. The same data renders a plain-text version of every drawing, for screen readers and small screens.

**Only what can be shown.** StudioLabCloud's screens may be shown; its code and client data stay out.

**Hosting decoupled from CI.** Cloudflare builds and deploys from Git on its own; GitHub Actions verifies. Every branch gets its own preview URL, `main` is production. Workers static assets serve the pre-built files, honour the `_headers` file and a real 404 page.

## Project structure

```text
src/
  config/site.ts          name, role, description, links
  config/hero.ts          the hero: kicker, headline, quote, intro, numbers, portrait, stack strip; top bar anchors
  config/sections.ts      section numbers, labels and headings; Work's screenshots
  config/work.ts          the projects in 01 Work
  config/home.ts          the four rules of 02 How I work, Contact's lede and facts, the 404's layers
  config/experience.ts    roles and milestones of 03 Experience
  config/glossary.ts      terms and one-line definitions for notes
  content/projects/*.md   case studies: body in Markdown, numbers, decisions and diagram in frontmatter
  content/notes/*.md      notes
  content.config.ts       collection schemas
  styles/tokens.css       colours, type, layout, focus and motion tokens
  styles/global.css       base styles, buttons, labels, links, glossary terms
  layouts/                BaseLayout (<head>, meta, fonts), PageLayout (case studies, notes, 404)
  components/swiss/       SwissBar, SwissHero, SectionHead and the five home sections
  components/case/        Diagram (wide and phone drawings from a case study's frontmatter)
  components/site/        Glossary
  lib/diagram.ts          diagram layout and edge routing, wide and narrow
  lib/content.ts          collection queries, reading time, dates
  lib/rich.ts             ==highlight==, **metric** and [[term]] markup for short texts
  pages/                  index, projects/[slug], notes/[slug], 404, sitemap.xml, robots.txt
public/
  favicon.svg
  og-image.png            1200 × 630 social preview
  portrait.webp           the hero and Contact portrait
  shots/                  case study screenshots
  _headers                security headers and long-term caching for /_astro/*
.github/
  workflows/ci.yml        verification pipeline
  dependabot.yml          weekly dependency updates
lighthouserc.json         Lighthouse CI thresholds
wrangler.jsonc            Cloudflare Workers config: static assets, branch previews
.nvmrc                    Node version, read by CI and Cloudflare
```

## Running locally

Requires Node 22.12 or newer.

```bash
npm install
npm run dev       # http://localhost:4321
npm run check     # type-check .astro and .ts files
npm run build     # static output in dist/
npm run preview   # serve dist/
```

## Deployment (Cloudflare Workers)

1. Cloudflare dashboard → **Workers & Pages** → **Create application** → **Continue with GitHub**.
2. Pick `azizmabrouki/portfolio`. Name the Worker `aziz-mabrouki`: it must match `name` in `wrangler.jsonc`.
3. Build command `npm run build`, deploy command `npx wrangler deploy`, non-production branch deploy command `npx wrangler versions upload`. The Node version comes from `.nvmrc`.
4. **Deploy**. Then set `site` in `astro.config.mjs` to the `*.workers.dev` URL (canonical and Open Graph URLs switch on automatically).

Pushes to `main` deploy to production; other branches get a preview URL, posted on their pull request.

## Launch checklist

1. **Address.** Live at aziz-mabrouki.mabrouki.workers.dev. For a custom domain: add it to Cloudflare, then Worker → Settings → Domains & Routes → **Add custom domain**, and put it in `site` in `astro.config.mjs` and in the link-check exclusion in `.github/workflows/ci.yml`.
2. **Analytics.** Cloudflare → Analytics & Logs → Web Analytics → **Add a site** → copy the token into `analytics.cloudflareToken` in `src/config/site.ts`. Cookie-free, so no consent banner.
3. **CV.** Save it as `public/cv.pdf` and set `links.cv` to `/cv.pdf` in `src/config/site.ts`: a CV link appears in Contact.
4. **Links.** LinkedIn → Contact info → Website, and a Featured link to the site; the GitHub profile's website field.

## Versions

Each redesign lives on its own branch: `v3` (the 3D world), `v4-board` (the design board), `v5` (this one, the Swiss look).
