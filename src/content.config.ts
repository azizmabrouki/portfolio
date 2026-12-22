/**
 * Content collections: one Markdown file per case study and per note.
 * Frontmatter is validated at build time, so a missing field fails CI, not the page.
 */
import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const diagramNode = z.object({
  id: z.string(),
  label: z.string(),
  /** Small monospace annotation under the label. */
  note: z.string().optional(),
  /** Grid column and row; boxes can span several columns with `w`. */
  x: z.number(),
  y: z.number(),
  w: z.number().optional(),
  kind: z.enum(['module', 'service', 'store', 'external', 'client']).optional(),
  accent: z.boolean().optional(),
});

/** Where a box sits in the narrow (phone) drawing, on its own grid; shorter words where the box is small. */
const narrowPlace = z.object({
  x: z.number(),
  y: z.number(),
  w: z.number().optional(),
  label: z.string().optional(),
  note: z.string().optional(),
});

const diagram = z.object({
  title: z.string(),
  /** One or two sentences shown above the drawing. */
  description: z.string(),
  /** What the drawing shows, read by screen readers. Defaults to the description. */
  alt: z.string().optional(),
  columns: z.number(),
  rows: z.number(),
  nodes: z.array(diagramNode),
  /** Dashed boundaries around boxes, e.g. one deployable. */
  groups: z
    .array(z.object({ id: z.string(), label: z.string(), x: z.number(), y: z.number(), w: z.number(), h: z.number() }))
    .optional(),
  edges: z.array(
    z.object({ from: z.string(), to: z.string(), label: z.string().optional(), dashed: z.boolean().optional() }),
  ),
  /**
   * The same drawing redrawn top to bottom for phones: a narrower grid and a new place for
   * every box and group. Edges are shared; `lanes` sends an edge down the left or right
   * edge of the drawing instead of straight through the boxes below it.
   */
  narrow: z
    .object({
      columns: z.number(),
      rows: z.number(),
      alt: z.string().optional(),
      nodes: z.record(z.string(), narrowPlace),
      groups: z.record(z.string(), narrowPlace.extend({ h: z.number() })).optional(),
      lanes: z.record(z.string(), z.enum(['left', 'right'])).optional(),
    })
    .optional(),
});

/** The system as painted blocks: what the order travels through. One unit is one block and its gap. */
const map = z.object({
  /** What the map shows, read by screen readers. */
  alt: z.string(),
  /** The frame around the blocks that are one application. */
  frame: z.object({ label: z.string(), x: z.number(), y: z.number(), w: z.number(), h: z.number() }),
  blocks: z.array(z.object({ id: z.string(), label: z.string(), x: z.number(), y: z.number(), w: z.number().default(1) })),
  /** Block ids, two by two; `frame` is the application itself. */
  lines: z.array(z.tuple([z.string(), z.string()])),
});

/** One stop of the order: where it is on the map, and what is told there. */
const stop = z.object({
  /** Where we are, in words. */
  place: z.string(),
  title: z.string(),
  text: z.array(z.string()).default([]),
  /** The blocks that light up; the order stands on the first. `frame` lights the whole application. */
  lit: z.array(z.string()).default([]),
  /** The decision and the screenshot shown here, counted from 1. */
  decision: z.number().optional(),
  screen: z.number().optional(),
  /** Id of a note that goes further into this decision. */
  note: z.string().optional(),
});

const projects = defineCollection({
  loader: glob({ base: './src/content/projects', pattern: '**/*.md' }),
  schema: z
    .object({
      title: z.string(),
      /** Not built as a page yet: the home page says "Case study soon" instead of linking. */
      draft: z.boolean().default(false),
      /** One sentence: the page's lede, meta description, social previews. Takes the lib/rich.ts markup. */
      summary: z.string(),
      /** A shorter line for the "keep reading" cards that point to this case study. */
      teaser: z.string().optional(),
      /** Sheet number in the drawing set, e.g. "01". Also the display order. */
      sheet: z.string(),
      period: z.string(),
      role: z.string(),
      company: z.string().optional(),
      stack: z.array(z.string()),
      /** What I personally designed and built, one item each: the "My contribution" list. */
      contribution: z.array(z.string()).default([]),
      /** Short facts under the title: My part, Team, Shape, Now. */
      facts: z.array(z.object({ label: z.string(), value: z.string() })).default([]),
      numbers: z.array(z.object({ value: z.string(), label: z.string() })).default([]),
      /** Screenshots. Without `src`, the frame shows `placeholder` until the image exists. */
      screens: z
        .array(
          z.object({
            caption: z.string(),
            placeholder: z.string(),
            src: z.string().optional(),
            alt: z.string().optional(),
            /** The picture's real width and height, so the page keeps its place while it loads. */
            size: z.tuple([z.number(), z.number()]).default([1600, 1000]),
          }),
        )
        .default([]),
      decisions: z
        .array(
          z.object({
            title: z.string(),
            chose: z.string(),
            over: z.string(),
            why: z.string(),
            tradeoff: z.string(),
            /** Id of the diagram box this decision is about: it gets a numbered callout. */
            node: z.string().optional(),
          }),
        )
        .min(1),
      diagram: diagram.optional(),
      map: map.optional(),
      /** The case study as one order moving through the map, instead of a document. */
      journey: z.array(stop).default([]),
      /** The 30-second version at the top of the page; takes the lib/rich.ts markup. */
      brief: z.object({ problem: z.string(), result: z.string() }).optional(),
      /** The end of the story, after the decisions: one heading and a few paragraphs each. */
      chapters: z.array(z.object({ title: z.string(), text: z.array(z.string()) })).default([]),
      /** "What I'd change": what I would do differently with more time. */
      differently: z.string().optional(),
      /** Shown above the case study when what can be shown is limited. */
      disclosure: z.string().optional(),
      links: z.array(z.object({ label: z.string(), href: z.string() })).default([]),
    })
    .superRefine((data, context) => {
      const ids = ['frame', ...(data.map?.blocks.map((block) => block.id) ?? [])];
      const names = [...data.journey.flatMap((item) => item.lit), ...(data.map?.lines.flat() ?? [])];
      for (const name of names) if (!ids.includes(name)) context.addIssue({ code: 'custom', message: `No block "${name}" on the map` });
      for (const { title, decision, screen } of data.journey) {
        if (decision && !data.decisions[decision - 1]) context.addIssue({ code: 'custom', message: `"${title}": no decision ${decision}` });
        if (screen && !data.screens[screen - 1]) context.addIssue({ code: 'custom', message: `"${title}": no screen ${screen}` });
      }
    }),
});

const notes = defineCollection({
  loader: glob({ base: './src/content/notes', pattern: '**/*.md' }),
  schema: z.object({
    title: z.string(),
    summary: z.string(),
    date: z.coerce.date(),
    tags: z.array(z.string()).default([]),
    /** Id of the case study behind this note: its name ends the note. */
    related: z.string().optional(),
    /** The whole argument in a few sentences: shown first, in big type. */
    short: z.string().optional(),
    /** The reasons as switches (components/note/Tryout.astro): any of them moves one module out of the building. */
    tryout: z
      .object({
        title: z.string(),
        lead: z.string(),
        reasons: z.array(z.string()).min(1),
        no: z.string(),
        yes: z.string(),
        modules: z.array(z.string()).length(6),
        moves: z.string(),
      })
      .refine(({ modules, moves }) => modules.indexOf(moves) >= 3, 'tryout.moves must be one of the last three modules: they are on the ground floor')
      .optional(),
    /** The link that ends the note: where the idea shows up in real work. */
    where: z.object({ text: z.string(), label: z.string(), href: z.string() }).optional(),
  }),
});

export const collections = { projects, notes };
