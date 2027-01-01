import react from '@astrojs/react'
import sitemap from '@astrojs/sitemap'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig, fontProviders } from 'astro/config'
import robotsTxt from 'astro-robots-txt'
import { configSite } from './src/lib/site.config'

export default defineConfig({
  site: configSite.url,
  integrations: [sitemap(), robotsTxt(), react()],
  fonts: [
    {
      name: 'Outfit',
      cssVariable: '--font-outfit',
      provider: fontProviders.fontsource(),
      weights: [400, 600],
      subsets: ['latin'],
      styles: ['normal'],
      fallbacks: [],
    },
    {
      name: 'Noto Serif JP',
      cssVariable: '--font-noto-serif-jp',
      provider: fontProviders.local(),
      options: {
        variants: [
          {
            src: ['./src/assets/fonts/noto-serif-jp-kana.woff2'],
            weight: 400,
            style: 'normal',
          },
        ],
      },
      display: 'swap',
      fallbacks: ['serif'],
      optimizedFallbacks: false,
    },
  ],
  vite: {
    plugins: [tailwindcss()],
  },
  redirects: {
    '/practicar/hiragana': '/practicar/reconocimiento/hiragana',
    '/practicar/katakana': '/practicar/reconocimiento/katakana',
  },
})
