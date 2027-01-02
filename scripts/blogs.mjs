import { readFileSync, readdirSync, realpathSync, statSync, existsSync } from 'node:fs'
import { extname, resolve, sep } from 'node:path'

const types = {
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.png': 'image/png',
  '.gif': 'image/gif',
  '.avif': 'image/avif',
}
const filled = (value) => typeof value === 'string' && value.trim() !== ''

// Keep the original string as a fallback. Never copy arbitrary source fields to public JSON.
function translations(source, ...keys) {
  const result = {}
  for (const key of keys) {
    for (const suffix of ['En', 'Zh']) {
      const name = key + suffix
      if (filled(source[name])) result[name] = source[name]
    }
  }
  return result
}

// The source folder stays outside public/. Both Vite modes use the same allowlist.
export function scanBlogs(root = process.cwd()) {
  const dir = resolve(root, 'blogs')
  const index = []
  const files = new Map()
  const names = existsSync(dir) ? readdirSync(dir, { withFileTypes: true }) : []
  for (const entry of names) {
    if (!entry.isFile() || !entry.name.endsWith('.json')) continue
    const slug = entry.name.slice(0, -5)
    const fail = (message) => {
      throw new Error('blogs/' + entry.name + ' — ' + message)
    }
    let post
    try {
      post = JSON.parse(readFileSync(resolve(dir, entry.name), 'utf8'))
    } catch (error) {
      fail(error.message)
    }
    if (typeof post?.show !== 'boolean') fail('show must be true or false')
    if (!post.show) continue
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)) fail('use a filename like san-francisco.json')
    const { title, tags = [], description = '', date = '', body } = post
    if (!filled(title) || typeof description !== 'string') fail('check title and description')
    if (
      typeof date !== 'string' ||
      (date &&
        (!/^\d{4}-(0[1-9]|1[0-2])(-\d{2})?$/.test(date) ||
          (date.length === 10 &&
            (isNaN(Date.parse(date)) || new Date(date).toISOString().slice(0, 10) !== date))))
    ) {
      fail('use YYYY-MM or YYYY-MM-DD for date')
    }
    if (!Array.isArray(tags) || !tags.every(filled)) fail('tags must be a list of strings')
    // Accept older posts with keyed translations, but always publish aligned arrays.
    let { tagsZh } = post
    if (tagsZh && typeof tagsZh === 'object' && !Array.isArray(tagsZh)) {
      const previous = tagsZh
      tagsZh = tags.map((tag) => Object.hasOwn(previous, tag) ? previous[tag] : tag)
    }
    if (tagsZh !== undefined &&
        (!Array.isArray(tagsZh) || tagsZh.length !== tags.length || !tagsZh.every(filled)))
      fail('tagsZh must contain one non-empty Chinese label for each tag, in the same order')
    if (!Array.isArray(body) || !body.length) fail('body must be a non-empty list')
    let cover
    const blocks = body.map((block, i) => {
      const at = 'body[' + i + '] '
      if (
        !block ||
        typeof block !== 'object' ||
        ['text', 'image', 'title'].filter((k) => k in block).length !== 1
      )
        fail(at + 'needs exactly one of text, image or title')
      if (filled(block.text)) return { text: block.text, ...translations(block, 'text') }
      if (filled(block.title)) return { title: block.title, ...translations(block, 'title') }
      let { image, alt = '', caption = '' } = block
      if (!filled(image) || typeof alt !== 'string' || typeof caption !== 'string')
        fail(at + 'invalid block')
      if (image.startsWith('images/')) {
        const source = resolve(dir, image)
        if (
          image.includes('\\') ||
          image.split('/').some((segment) => ['', '.', '..'].includes(segment)) ||
          !types[extname(image).toLowerCase()] ||
          !existsSync(source) ||
          !statSync(source).isFile() ||
          !realpathSync(source).startsWith(realpathSync(dir) + sep + 'images' + sep)
        )
          fail(at + 'invalid or missing photo ' + image)
        files.set(image, { source })
        image = '/blog-data/' + image.split('/').map(encodeURIComponent).join('/')
      } else if (!/^https:\/\/[^/]/i.test(image)) {
        fail(at + 'use images/photo.jpg or an https:// URL')
      }
      if (block.cover === true || !cover) {
        cover = image
      }
      return {
        image, alt: alt || caption || title, caption, width: block.width,
        ...translations(block, 'caption', 'alt'),
      }
    })
    const summary = {
      slug, title, date, tags, description, cover, ...translations(post, 'title', 'description'),
      ...(tagsZh ? { tagsZh } : {}),
    }
    index.push(summary)
    files.set('posts/' + entry.name, { json: JSON.stringify({ ...summary, body: blocks }) })
  }
  index.sort((a, b) => b.date.localeCompare(a.date) || a.slug.localeCompare(b.slug))
  files.set('index.json', { json: JSON.stringify(index) })
  return { index, files }
}

export function blogPlugin() {
  return {
    name: 'portfolio-blogs',
    configureServer(server) {
      const root = server.config.root
      const dir = resolve(root, 'blogs') + sep
      let files
      server.watcher.on('all', (event, file) => {
        if (file.startsWith(dir) && ['change', 'add', 'unlink'].includes(event)) {
          files = undefined
          server.ws.send({ type: 'full-reload' })
        }
      })
      server.middlewares.use('/blog-data', (req, res) => {
        const path = decodeURIComponent(req.url.split('?')[0].slice(1))
        files ??= scanBlogs(root).files
        const file = files.get(path)
        if (!file) {
          res.statusCode = 404
          res.end()
          return
        }
        res.setHeader('Cache-Control', 'no-store')
        res.setHeader(
          'Content-Type',
          file.json ? 'application/json; charset=utf-8' : types[extname(path).toLowerCase()]
        )
        res.end(file.json ?? readFileSync(file.source))
      })
    },
    generateBundle() {
      for (const [name, file] of scanBlogs().files)
        this.emitFile({
          type: 'asset',
          fileName: 'blog-data/' + name,
          source: file.json ?? readFileSync(file.source),
        })
    },
  }
}
