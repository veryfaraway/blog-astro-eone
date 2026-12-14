// @ts-check
import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import react from '@astrojs/react';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';
import pagefind from 'astro-pagefind';
import { unified } from '@astrojs/markdown-remark';
import rehypeAdInject from './src/lib/rehype-ad-inject.mjs';
import rehypeTrailingSlash from './src/lib/rehype-trailing-slash.mjs';
import { getPostLastmodMap } from './src/lib/sitemap-lastmod.mjs';

// import.meta.env is not available in the config, and vite is not a direct
// dependency, so its loadEnv is out of reach. Netlify supplies the AdSense
// values as real environment variables; locally they come from .env, which is
// absent on the build server — hence the catch.
try {
  process.loadEnvFile();
} catch {
  // No .env file: process.env is already the source of truth.
}

export default defineConfig({
  site: 'https://blog.eone.one',
  integrations: [
    mdx(),
    react(),
    pagefind(),
    sitemap({
      filter: (page) => {
        const pathname = new URL(page).pathname;
        if (pathname.startsWith('/vault') || pathname.startsWith('/en/vault')) return false;
        if (/^\/tags(\/|$)/.test(pathname)) return false;
        if (/^\/blog\/\d+\/?$/.test(pathname)) return false;
        if (/^\/(life|money|culture|tools|dev)\/page\/\d+\/?$/.test(pathname)) return false;
        return true;
      },
      i18n: {
        defaultLocale: 'ko',
        locales: { ko: 'ko', en: 'en' },
      },
      serialize: (item) => {
        const pathname = new URL(item.url).pathname.replace(/\/$/, '') || '/';
        const lastmod = getPostLastmodMap().get(pathname);
        return lastmod ? { ...item, lastmod } : item;
      },
    }),
  ],
  markdown: {
    // @astrojs/mdx extends this config by default, so MDX posts get it too.
    processor: unified({
      rehypePlugins: [
        rehypeTrailingSlash,
        [
          rehypeAdInject,
          {
            client: process.env.PUBLIC_ADSENSE_CLIENT,
            slot: process.env.PUBLIC_ADSENSE_SLOT_MID || process.env.PUBLIC_ADSENSE_SLOT_DISPLAY || process.env.PUBLIC_ADSENSE_SLOT_INARTICLE,
          },
        ],
      ],
    }),
  },
  vite: {
    plugins: [tailwindcss()],
    optimizeDeps: {
      // Chart.astro · TripMap.astro는 MDX 포스트 내부에서만 import되어 초기 페이지 엔트리 스캔에서 누락될 수 있으므로 사전 번들링 고정
      include: ['chart.js', 'maplibre-gl'],
    },
  },
  i18n: {
    locales: ['ko', 'en'],
    defaultLocale: 'ko',
    routing: {
      prefixDefaultLocale: false, // 한국어: /life/slug, 영어: /en/life/slug
    },
  },
});
