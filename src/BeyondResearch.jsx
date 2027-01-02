import { useEffect, useState } from 'react'
import { Link, useOutletContext, useParams, useSearchParams } from 'react-router-dom'
import { Text } from './Sections'
import './BeyondResearch.css'

const base = '/beyond-research/'

function Byline({ post }) {
  const date =
    post.date &&
    new Date(post.date).toLocaleDateString('en-US', {
      month: 'short',
      year: 'numeric',
      day: post.date.length === 10 ? 'numeric' : undefined,
      timeZone: 'UTC',
    })
  return <span className="byline">{[date, ...(post.tags ?? [])].filter(Boolean).join('  ·  ')}</span>
}

function Story({ post, profile }) {
  return (
    <div className="story">
      {post.description && <p className="lead">{post.description}</p>}
      {post.body.map((part, i) =>
        part.title ? (
          <h2 key={i}>{part.title}</h2>
        ) : part.text ? (
          <p key={i}>
            <Text value={part.text} profile={profile} />
          </p>
        ) : (
          <figure key={i} style={{ width: part.width }}>
            <a href={part.image} target="_blank" rel="noopener noreferrer">
              <img src={part.image} alt={part.alt} loading="lazy" />
            </a>
            {part.caption && <figcaption>{part.caption}</figcaption>}
          </figure>
        )
      )}
    </div>
  )
}

export default function BeyondResearch() {
  const {
    data: { journal, profile, ui },
  } = useOutletContext()
  const { slug } = useParams()
  return (
    <Reader
      key={slug ? 'post:' + slug : 'list'}
      slug={slug}
      journal={journal}
      profile={profile}
      ui={ui}
    />
  )
}

function Reader({ slug, journal, profile, ui }) {
  const [params, setParams] = useSearchParams()
  const [content, setContent] = useState(null)
  const [error, setError] = useState('')
  useEffect(() => {
    const controller = new AbortController()
    async function load() {
      if (slug && !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)) return setError(journal.missing)
      const file = slug ? 'posts/' + slug + '.json' : 'index.json'
      const response = await fetch(import.meta.env.BASE_URL + 'blog-data/' + file, {
        cache: 'no-cache',
        signal: controller.signal,
      })
      if (response.status === 404) return setError(journal.missing)
      if (!response.ok) throw new Error(response.statusText)
      const result = await response.json()
      if (!controller.signal.aborted) setContent(result)
    }
    load().catch(() => {
      if (!controller.signal.aborted) setError(journal.error)
    })
    return () => controller.abort()
  }, [slug, journal])
  const items = slug ? [] : (content ?? [])
  const tags = [...new Set(items.flatMap((item) => item.tags))]
  const tag = slug || tags.includes(params.get('tag')) ? params.get('tag') : null
  const filter = tag ? '?' + new URLSearchParams({ tag }) : ''
  const posts = items.filter((item) => !tag || item.tags?.includes(tag))
  const post = slug ? content : null
  const title = error || post?.title || journal.title
  useEffect(() => {
    document.title = title + ' — ' + profile.name
    window.scrollTo({ top: 0, behavior: 'instant' })
  }, [title, slug, profile.name])
  return (
    <main className="wrap journal">
      <div className="journal-heading">
        <Link className="return" to={slug ? base + filter : '/'}>
          ← {slug ? journal.back : journal.home}
        </Link>
        <h1>
          {title}
          {!slug && <span>.</span>}
        </h1>
        {post && <Byline post={post} />}
        {!slug && <p>{journal.intro}</p>}
      </div>
      {error || !content ? (
        <p role="status">{error || journal.loading}</p>
      ) : slug ? (
        <Story post={post} profile={profile} />
      ) : (
        <div className="journal-index">
          {tags.length > 0 && (
            <div className="filters" role="group" aria-label={ui.filter + ' ' + title}>
              {[null, ...tags].map((t) => (
                <button
                  key={t ?? ''}
                  aria-pressed={tag === t}
                  onClick={() => setParams(t ? { tag: t } : {}, { replace: true })}
                >
                  {t ?? ui.all}
                </button>
              ))}
            </div>
          )}
          {!posts.length && <p>{journal.empty}</p>}
          {posts.map((entry) => {
            const photo = entry.cover
            return (
              <Link key={entry.slug} className="journal-row" to={base + entry.slug + '/' + filter}>
                {photo && <img alt="" src={photo} loading="lazy" />}
                <div>
                  <Byline post={entry} />
                  <h2>{entry.title}</h2>
                  {entry.description && <p>{entry.description}</p>}
                </div>
                <span aria-hidden="true">→</span>
              </Link>
            )
          })}
        </div>
      )}
    </main>
  )
}
