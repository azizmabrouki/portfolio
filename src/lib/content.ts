/**
 * Helpers shared by the pages that list and show case studies and notes.
 */
import { getCollection, type CollectionEntry } from 'astro:content';

/** Case studies in sheet order: 01, 02, 03… */
export async function getProjects(): Promise<CollectionEntry<'projects'>[]> {
  const projects = await getCollection('projects');
  return projects.sort((a, b) => a.data.sheet.localeCompare(b.data.sheet));
}

/** Notes, newest first. */
export async function getNotes(): Promise<CollectionEntry<'notes'>[]> {
  const notes = await getCollection('notes');
  return notes.sort((a, b) => b.data.date.getTime() - a.data.date.getTime());
}

/** A note's HTML in parts: what comes before the first heading, then each heading with its text. */
export function sections(html: string): { opening: string; parts: { id: string; heading: string; body: string }[] } {
  const [opening = '', ...rest] = html.split(/(?=<h2[ >])/);
  const parts = rest.map((part) => {
    const [, id = '', heading = '', body = ''] = /^<h2(?: id="([^"]*)")?[^>]*>([\s\S]*?)<\/h2>([\s\S]*)$/.exec(part) ?? [];
    return { id, heading, body };
  });
  return { opening, parts };
}

/** About 220 words a minute, never less than one. */
export function readingMinutes(markdown: string | undefined): number {
  const words = (markdown ?? '').split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 220));
}

export function formatDate(date: Date): string {
  return date.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
}

/** "27 Sep 2026": the short form used in lists and page headers. */
export function shortDate(date: Date): string {
  const month = date.toLocaleDateString('en-GB', { month: 'short', timeZone: 'UTC' }).slice(0, 3);
  return `${date.getUTCDate()} ${month} ${date.getUTCFullYear()}`;
}
