# portfolio

Source of the portfolio of **Mohamed Aziz Mabrouki**, software engineer in Tunis.

The site has two jobs: show the work, and be a working example of how I ship it. This README is part of that second job, so it records the decisions behind the site, not just how to run it.

## Stack

| Layer | Choice |
| --- | --- |
| Framework | [Astro](https://astro.build) 7, TypeScript (strict) |
| Styling | CSS custom properties as design tokens (`src/styles/tokens.css`), scoped component styles |
| Fonts | Trench Slab for titles (24 KB), Familjen Grotesk for everything else (19 KB), both served from this site |
| 3D and motion | A small WebGL2 renderer written for this site (`src/lib/beams/`), GSAP and SplitText for text, Lenis for smooth scrolling |
| Content | Markdown content collections with typed (Zod) frontmatter: case studies and notes |
| CI | GitHub Actions: type-check, build, link check, Lighthouse CI |
| Hosting | Cloudflare Workers (static assets), deployed on every push to `main` |

## Decisions

**Half drawing, half building.** The first screen shows a building made of blocks. The left side is still a wire frame, the right side is solid, and the last block, the blue one, is on its way in: design on one side, engineering on the other. It goes up when the page opens. `src/lib/beams/building.ts` describes it once, for the flat SVG and for the 3D.

**Ten beams, one idea.** Ten of its blocks are the whole visual language after that. They rebuild into a browser window, a check mark, a server, a crane, the rules of the Experience table, six crooked steps turning into three straight ones, a loop, and at the end the word "talk", which takes ten strokes too. So does 404. The home page needs no pictures: each section gets a figure that says what it is about.

**Colours from a building.** The rooms take their paint from La Muralla Roja, a block of flats made of cubes and stairs: brick, pink, sky and indigo. `src/config/rooms.ts` holds each room's wall, its beams and its one accent.

**Titles cut like the beams.** Trench Slab has square feet and small notches, so the titles look built from the same parts as the figures. Its licence lets a site host the font but not share the file, and this repo is public, so the file is not in it: Astro downloads it from Fontshare at build time and serves it from this site (`fonts` in `astro.config.mjs`).

**No two sections in a row look the same.** Words and figures swap sides, one text drops to the floor, and Orbit's stands inside its loop. The table `places` in `figures.ts` holds where each figure goes; the 3D follows the flat drawing, so a figure is only ever moved in one place.

**One source for every figure.** `src/lib/beams/figures.ts` lists the strokes. The pages draw them as flat SVG at build time, the 3D stage turns the same strokes into beams, and the menu uses them as icons.

**The page is complete before any script runs.** Every section is HTML with its own colour and a flat drawing of its figure. The 3D stage loads after the page has been shown, and takes over in place once its first frame is ready. Without JavaScript, without WebGL, or where WebGL would run on the processor, the flat version simply stays.

**A renderer of its own instead of three.js.** The scene is ten boxes, a wall and a light, plus the rest of the building in the hero. Shadows are worked out exactly from the beams rather than from a shadow map, so they are sharp near a beam and soft far from it. It costs a few kilobytes and times its own frames, so slow graphics chips get fewer pixels rather than fewer frames.

**Terrazzo, with a real polish.** The beams are cut from stone with chips in the site's own colours. The pattern is a 3D one, so a chip carries on around the corner of a block. The shine is traced: every pixel sends one ray to see whether it meets another beam, the painted wall with its shadows, or the lamps behind the viewer. Thin bars stay plain, because chips that small only look like noise.

**Astro over Next.js.** Content collections and zero-JS-by-default cover everything this site needs. Next.js would only be worth it if the site became app-like.

**Design tokens as the only source of style.** Colours, type, layout, focus and motion timings live in one file; components read custom properties and never hard-code values.

**Colour marks the subject.** Each subject has a painted room (`src/config/rooms.ts`); longer reading happens in ink on warm paper. The seventh beam always carries the accent.

**Figures are built, not morphed.** Between two sections the beams leave one at a time and stack the next figure from the ground up, like the half-built building at the top. The scroll says where each beam should be, and the beam goes there at its own calm speed, so a fast flick never throws it across the screen. It runs backwards too.

**On phones the figure stays and the words move.** Each figure is pinned at the top while its text passes below it and fades out before it gets there. The menu at the bottom shows names, not only icons.

**Motion is an enhancement, never a requirement.** With reduced motion, smooth scrolling, drifting and text animation are off: figures change in one step. Nothing is hidden behind an animation without a script to reveal it.

**Facts come from one registry.** Every claim about the work (numbers, stacks, dates, titles) must match the evidence registry kept with my job-search notes. Old figures that the registry retired are not used anywhere.

**Contrast is designed, not checked afterwards.** Every text colour passes WCAG AA (4.5:1) on every surface it is used on; the ratios are noted next to each colour in `tokens.css`. Sky blue is only ever a surface under ink; links and numbers use indigo.

**Quality gates in CI, not in good intentions.** Every pull request and every push to `main` must type-check, build, have no broken links, and score 95+ on all four Lighthouse categories. A regression fails the build.

**One Markdown file per case study, diagram included.** A case study's context and problem are Markdown; its architecture diagram, key decisions, numbers and stack are typed frontmatter. The diagram is described on a coarse grid (boxes, groups, edges) and `src/lib/diagram.ts` lays it out and routes the arrows, so adding a project never means hand-drawing SVG. A project can also be told as one order travelling through a map of the system: `map` and `journey` in its frontmatter hold the blocks and the stops; phones show the whole map once, then a small one in the corner. The build fails if a stop names a block, decision or screenshot that isn't there. The same data renders a plain-text version of every drawing, for screen readers and small screens.

**Only what can be shown.** StudioLabCloud's screens may be shown; its code and client data stay out.

**Hosting decoupled from CI.** Cloudflare builds and deploys from Git on its own; GitHub Actions verifies. Every branch gets its own preview URL, `main` is production. Workers static assets serve the pre-built files, honour the `_headers` file and a real 404 page.

## Project structure

```text
src/
  config/site.ts          name, role, description, links
  config/home.ts          the words of the home page, section by section, and the menu
  config/rooms.ts         the painted rooms: wall, accent and beam colours
  config/experience.ts    roles, studies and certificates
  config/glossary.ts      terms and one-line definitions for notes
  content/projects/*.md   case studies: body in Markdown, numbers, decisions and diagram in frontmatter
  content/notes/*.md      notes: text, plus the short version and the switches in frontmatter
  content.config.ts       collection schemas
  styles/tokens.css       colours, type, layout, focus and motion tokens
  styles/global.css       base styles, buttons, labels, links, glossary terms
  layouts/                BaseLayout (<head>, meta, fonts), PageLayout (case studies, notes, 404)
  components/beams/       Scene (one painted room), Building (the hero as SVG), Strokes (a figure as SVG), SiteBar, ContactScene
  components/case/        Journey and SystemMap (one order through the system), Document and Diagram (the plain layout)
  components/note/        Tryout (the reasons in a note as switches that move a block)
  components/site/        Glossary
  lib/beams/              building (the hero), figures (the strokes), stage (scrolling and motion), renderer (WebGL2), math
  lib/diagram.ts          diagram layout and edge routing, wide and narrow
  lib/content.ts          collection queries, reading time, dates
  lib/rich.ts             ==highlight==, **metric** and [[term]] markup for short texts
  pages/                  index, projects/[slug], notes/[slug], 404, sitemap.xml, robots.txt
public/
  favicon.svg
  og-image.png            1200 × 630 social preview
  cv.pdf                  one page, without a phone number
  fonts/                  Familjen Grotesk and its licence (Trench Slab is not here on purpose, see below)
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

## Deployment (Cloudflare Pages)

1. Cloudflare dashboard → **Workers & Pages** → create a **Pages** project and connect it to Git.
2. Pick `azizmabrouki/portfolio`, production branch `main`. The project name becomes the address, `azizmabrouki.pages.dev`, and cannot be changed later.
3. Build command `npm run build`, output directory `dist`. The Node version comes from `.nvmrc`.

Pushes to `main` deploy to production; other branches get a preview URL.

The first address, `aziz-mabrouki.mabrouki.workers.dev`, still works for links shared before the move. It is a Cloudflare Worker (`wrangler.jsonc`) that builds the same commits, and its canonical links name the new address.

## Launch checklist

1. **Address.** Live at azizmabrouki.pages.dev. For a custom domain: add it in the Pages project under **Custom domains**, and put it in `site` in `astro.config.mjs` and in the link-check exclusion in `.github/workflows/ci.yml`.
2. **Analytics.** Cloudflare → Analytics & Logs → Web Analytics → **Add a site** → copy the token into `analytics.cloudflareToken` in `src/config/site.ts`. Cookie-free, so no consent banner.
3. **CV.** To update it, replace `public/cv.pdf`. The buttons in the hero and in Contact show while `links.cv` is set in `src/config/site.ts`.
4. **Links.** LinkedIn → Contact info → Website, and a Featured link to the site; the GitHub profile's website field.

## Versions

Each redesign lives on its own branch: `v3` (the 3D world), `v4-board` (the design board), `v5` (the Swiss look), `v6-ten-beams` (this one).
