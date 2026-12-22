// @ts-check
import { defineConfig, fontProviders } from 'astro/config';

// https://astro.build/config
export default defineConfig({
  // Production URL, used for canonical links, Open Graph and the sitemap.
  // The older workers.dev address serves the same build, and its canonical links point here.
  site: 'https://azizmabrouki.pages.dev',

  output: 'static',
  devToolbar: { enabled: false },
  build: {
    // /notes/foo/index.html style URLs, served by Cloudflare without redirects.
    format: 'directory',
    // The CSS is a few KB per page: inline it so no stylesheet request blocks first paint.
    inlineStylesheets: 'always',
  },

  // Titles. Fontshare lets a site host this font but not share its file, so it stays out of
  // this public repo: each build downloads it, unless node_modules/.astro still has it.
  fonts: [
    {
      provider: fontProviders.fontshare(),
      name: 'Trench Slab',
      cssVariable: '--font-title',
      weights: [700],
      styles: ['normal'],
      fallbacks: ['sans-serif'],
    },
  ],
});
