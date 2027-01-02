import { blogPlugin } from './scripts/blogs.mjs'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { readFileSync } from 'node:fs'

const escapeHtml = (value) =>
  String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('"', '&quot;')

export default defineConfig({
  base: '/',
  plugins: [
    react(),
    blogPlugin(),
    {
      name: 'portfolio-metadata',
      apply: 'build',
      transformIndexHtml(html) {
        const { site } = JSON.parse(readFileSync(new URL('./public/content.json', import.meta.url)))
        return html
          .replace('<html>', () => '<html lang="' + escapeHtml(site.language) + '">')
          .replace('<title></title>', () => '<title>' + escapeHtml(site.title) + '</title>')
          .replace(
            'name="description" content=""',
            () => 'name="description" content="' + escapeHtml(site.description) + '"'
          )
      },
    },
  ],
})
