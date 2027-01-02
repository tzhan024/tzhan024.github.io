import { test } from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, writeFileSync, mkdirSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { scanBlogs, blogPlugin } from './blogs.mjs'

function fixture(t) {
  const root = mkdtempSync(join(tmpdir(), 'journal-'))
  t.after(() => rmSync(root, { recursive: true, force: true }))
  const dir = join(root, 'blogs')
  mkdirSync(join(dir, 'images'), { recursive: true })
  const save = (file, value) => writeFileSync(join(dir, file), JSON.stringify(value))
  return { root, dir, save }
}

test('scan, publication order, mixed blocks, selective photos and hiding', (t) => {
  const { root, dir, save } = fixture(t)
  assert.deepEqual(scanBlogs(root).index, [])
  const body = [
    { text: 'Opening' },
    { image: 'images/one.jpg', caption: 'A' },
    { title: 'Heading' },
    { text: 'Closing' },
    { image: 'images/two.png' },
  ]
  const post = { show: true, title: 'Test', date: '2026-10', body, tags: ['Travel'] }
  save('one.json', post)
  save('two.json', { show: true, title: 'Later', date: '2026-12-26', body: [{ text: 'Hi' }] })
  save('draft.json', { show: false, title: 'private draft' })
  assert.throws(() => scanBlogs(root), /one.json.*one.jpg/)
  for (const name of ['one.jpg', 'two.png', 'unused.jpg'])
    writeFileSync(join(dir, 'images', name), 'fixture')
  const { index, files } = scanBlogs(root)
  assert.deepEqual(
    index.map((p) => p.slug),
    ['two', 'one']
  )
  assert.equal(index[1].cover, '/blog-data/images/one.jpg')
  assert.equal(files.has('images/unused.jpg'), false)
  const content = JSON.parse(files.get('posts/one.json').json)
  assert.deepEqual(
    content.body.map((b) => Object.keys(b)[0]),
    ['text', 'image', 'title', 'text', 'image']
  )
  assert.equal(content.body[1].caption, 'A')
  save('one.json', { ...post, show: false })
  assert.deepEqual([...scanBlogs(root).files.keys()].sort(), ['index.json', 'posts/two.json'])
  save('two.json', { show: 'false' })
  assert.throws(() => scanBlogs(root), /two.json.*show/)
})

test('development routes see additions, visibility changes and removals', (t) => {
  const { root, dir, save } = fixture(t)
  let serve, changed
  blogPlugin().configureServer({
    config: { root },
    middlewares: { use: (_, fn) => (serve = fn) },
    watcher: { on: (_, fn) => (changed = fn) },
    ws: { send() {} },
  })
  function request(url) {
    const res = {
      statusCode: 200,
      setHeader() {},
      end(value) {
        this.body = value
      },
    }
    serve({ url }, res)
    return res
  }
  const file = join(dir, 'sample.json')
  const count = () => JSON.parse(request('/index.json').body).length
  assert.equal(count(), 0)
  save('sample.json', { show: true, title: 'Test', body: [{ text: 'Hi' }] })
  changed('add', file)
  assert.equal(count(), 1)
  assert.equal(request('/posts/sample.json').statusCode, 200)
  save('sample.json', { show: false })
  changed('change', file)
  assert.equal(count(), 0)
  assert.equal(request('/posts/sample.json').statusCode, 404)
  rmSync(file)
  changed('unlink', file)
  assert.equal(count(), 0)
})
