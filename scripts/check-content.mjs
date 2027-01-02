import { scanBlogs } from './blogs.mjs'
import { readFileSync, existsSync } from 'node:fs'
import { loadContent, visibleSections } from '../src/content.js'

try {
  const data = await loadContent((file) => JSON.parse(readFileSync('public/' + file, 'utf8')))
  for (const url of [data.profile.photo?.src, data.cv.url]) {
    if (url && !/^(https?:)?\/\//.test(url) && !existsSync('public/' + url.replace(/^\/+/, '')))
      throw new Error('Missing local file in public/: ' + url)
  }
  console.log(data.journal.title, scanBlogs().index.length, 'published')
  console.log(
    visibleSections(data)
      .map((s) => s.title + ' (' + s.items.length + ')')
      .join(' · ')
  )
} catch (error) {
  console.error(error.message)
  process.exitCode = 1
}
