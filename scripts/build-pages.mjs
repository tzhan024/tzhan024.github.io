// Static route entry points allow direct visits and refreshes on GitHub Pages.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { loadContent, visibleSections } from '../src/content.js'

const data = await loadContent((file) => JSON.parse(readFileSync('dist/' + file, 'utf8')))
const html = readFileSync('dist/index.html', 'utf8')
const escape = (s) => s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('"', '&quot;')
function page(path, title, description) {
  const dir = 'dist/' + path
  mkdirSync(dir, { recursive: true })
  const entry = html
    .replace(/<title>.*?<\/title>/s, () => '<title>' + escape(title) + '</title>')
    .replace(
      /name="description" content="[^"]*"/,
      () => 'name="description" content="' + escape(description) + '"'
    )
  writeFileSync(dir + '/index.html', entry)
}
writeFileSync('dist/404.html', html)
const { journal, profile, site } = data
page('beyond-research', journal.title + ' — ' + profile.name, journal.intro)
for (const post of JSON.parse(readFileSync('dist/blog-data/index.json', 'utf8'))) {
  page(
    'beyond-research/' + post.slug,
    post.title + ' — ' + profile.name,
    post.description || journal.intro
  )
}
const aliases = visibleSections(data).flatMap((section) => [section.id, ...(section.aliases ?? [])])
for (const alias of ['about', ...aliases]) page(alias, site.title, site.description)
