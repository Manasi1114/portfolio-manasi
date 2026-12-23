// This file configures Astro (our web framework)
// You don't need to change anything here to get started!

import { defineConfig } from 'astro/config';

import sitemap from '@astrojs/sitemap';

import react from '@astrojs/react';

import tailwindcss from '@tailwindcss/vite';

// https://astro.build/config
export default defineConfig({
  site: 'https://portfolio-manasi.netlify.app/',
  integrations: [sitemap(), react()],
  // Pages the homepage has replaced: old links land on the matching part of it.
  redirects: {
    '/projects': '/#work',
    '/work': '/#work',
    '/design': '/#outside',
    '/socials': '/#contact',
    '/sitemap': '/#contents',
  },

  vite: {
    plugins: [tailwindcss()]
  }
});