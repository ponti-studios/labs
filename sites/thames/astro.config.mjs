import { defineConfig } from 'astro/config';

// A static site: no server, no client framework. The page is HTML and CSS, with small modules for the orbs and the demo.
export default defineConfig({
  output: 'static',
  build: { inlineStylesheets: 'always' },
});
