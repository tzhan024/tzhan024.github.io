import { useEffect, useState } from 'react'
import { Link, useOutletContext, useParams, useSearchParams } from 'react-router-dom'
import { Text } from './Sections'
import './BeyondResearch.css'

const base = '/beyond-research/'
const preference = 'tz-beyond-research-language'
let sessionLanguage

function initialLanguage() {
  if (sessionLanguage) return sessionLanguage
  try {
    const saved = localStorage.getItem(preference)
    if (saved === 'en' || saved === 'zh') return saved
  } catch {
    // Private browsing may block storage.
  }
  return /^zh(?:-|$)/i.test(navigator.languages?.[0] || navigator.language) ? 'zh' : 'en'
}

function LanguageSwitch({ lang, onChange }) {
  return (
    <div className="journal-language" role="group" aria-label={lang === 'zh' ? '文章语言' : 'Blog language'}>
      <button type="button" lang="en" aria-pressed={lang === 'en'} onClick={() => onChange('en')}>
        EN
      </button>
      <span aria-hidden="true">/</span>
      <button type="button" lang="zh" aria-pressed={lang === 'zh'} onClick={() => onChange('zh')}>
        中文
      </button>
    </div>
  )
}

function localize(item, key, lang) {
  return item[key + (lang === 'zh' ? 'Zh' : 'En')] || item[key]
}

// An untranslated post can differ from the surrounding interface.
function textLanguage(text) {
  return /\p{Script=Han}/u.test(text) ? 'zh' : 'en'
}

function Byline({ post, lang }) {
  const date =
    post.date &&
    new Date(post.date).toLocaleDateString(lang === 'zh' ? 'zh-CN' : 'en-US', {
      month: 'short',
      year: 'numeric',
      day: post.date.length === 10 ? 'numeric' : undefined,
      timeZone: 'UTC',
    })
  const tags = lang === 'zh' && post.tagsZh ? post.tagsZh : post.tags
  return <span className="byline">{[date, ...tags].filter(Boolean).join('  ·  ')}</span>
}

function Story({ post, profile, lang }) {
  const description = localize(post, 'description', lang)
  return (
    <div className="story">
      {description && <p className="lead" lang={textLanguage(description)}>{description}</p>}
      {post.body.map((part, i) => {
        if (part.title) {
          const title = localize(part, 'title', lang)
          return <h2 key={i} lang={textLanguage(title)}>{title}</h2>
        }
        if (part.text) {
          const text = localize(part, 'text', lang)
          return (
            <p key={i} lang={textLanguage(text)}>
              <Text value={text} profile={profile} />
            </p>
          )
        }
        const caption = localize(part, 'caption', lang)
        const alt = part[lang === 'zh' ? 'altZh' : 'altEn'] ||
          (part.alt === part.caption ? caption : part.alt) || caption
        return (
          <figure key={i} style={{ width: part.width }}>
            <a href={part.image} target="_blank" rel="noopener noreferrer">
              <img src={part.image} alt={alt} lang={textLanguage(alt)} loading="lazy" />
            </a>
            {caption && <figcaption lang={textLanguage(caption)}>{caption}</figcaption>}
          </figure>
        )
      })}
    </div>
  )
}

export default function BeyondResearch() {
  const {
    data: { journal, profile, ui },
  } = useOutletContext()
  const { slug } = useParams()
  const [lang, setLang] = useState(initialLanguage)
  function chooseLanguage(next) {
    setLang(next)
    sessionLanguage = next
    try {
      localStorage.setItem(preference, next)
    } catch {
      // Keep the choice across blog routes even when storage is unavailable.
    }
  }
  return (
    <Reader
      key={slug ? 'post:' + slug : 'list'}
      slug={slug}
      journal={lang === 'zh' ? { ...journal, ...journal.zh } : journal}
      profile={profile}
      ui={ui}
      lang={lang}
      onLanguage={chooseLanguage}
    />
  )
}

function Reader({ slug, journal, profile, ui, lang, onLanguage }) {
  const [params, setParams] = useSearchParams()
  const [content, setContent] = useState(null)
  const [error, setError] = useState('')
  useEffect(() => {
    const controller = new AbortController()
    async function load() {
      if (slug && !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)) return setError('missing')
      const file = slug ? 'posts/' + slug + '.json' : 'index.json'
      const response = await fetch(import.meta.env.BASE_URL + 'blog-data/' + file, {
        cache: 'no-cache',
        signal: controller.signal,
      })
      if (controller.signal.aborted) return
      if (response.status === 404) return setError('missing')
      if (!response.ok) throw new Error(response.statusText)
      const result = await response.json()
      if (!controller.signal.aborted) setContent(result)
    }
    load().catch(() => {
      if (!controller.signal.aborted) setError('error')
    })
    window.scrollTo({ top: 0, behavior: 'instant' })
    return () => controller.abort()
  }, [slug])
  const items = slug ? [] : (content ?? [])
  const tags = [...new Set(items.flatMap((item) => item.tags))]
  const tag = slug || tags.includes(params.get('tag')) ? params.get('tag') : null
  const filter = tag ? '?' + new URLSearchParams({ tag }) : ''
  const posts = items.filter((item) => !tag || item.tags?.includes(tag))
  const post = slug ? content : null
  const title = error ? journal[error] : post ? localize(post, 'title', lang) : journal.title
  // Keep filter URLs stable. The newest post with a translation names each shared filter.
  const labels = new Map()
  if (lang === 'zh') {
    for (const item of items) {
      item.tagsZh?.forEach((label, i) => {
        const key = item.tags[i]
        if (!labels.has(key)) labels.set(key, label)
      })
    }
  }
  useEffect(() => {
    document.title = title + ' — ' + profile.name
  }, [title, profile.name])
  return (
    <main className="wrap journal" lang={lang}>
      <div className="journal-heading">
        <div className="journal-tools">
          <Link className="return" to={slug ? base + filter : '/'}>
            ← {slug ? journal.back : journal.home}
          </Link>
          <LanguageSwitch lang={lang} onChange={onLanguage} />
        </div>
        <h1 lang={textLanguage(title)}>
          {title}
          {!slug && <span>.</span>}
        </h1>
        {post && <Byline post={post} lang={lang} />}
        {!slug && <p>{journal.intro}</p>}
      </div>
      {error || !content ? (
        <p role="status">{error ? journal[error] : journal.loading}</p>
      ) : slug ? (
        <Story post={post} profile={profile} lang={lang} />
      ) : (
        <div className="journal-index">
          {tags.length > 0 && (
            <div className="filters" role="group" aria-label={journal.filter || ui.filter + ' ' + title}>
              {[null, ...tags].map((t) => (
                <button
                  key={t ?? ''}
                  aria-pressed={tag === t}
                  onClick={() => setParams(t ? { tag: t } : {}, { replace: true })}
                >
                  {t ? labels.get(t) ?? t : journal.all ?? ui.all}
                </button>
              ))}
            </div>
          )}
          {!posts.length && <p>{journal.empty}</p>}
          {posts.map((entry) => {
            const photo = entry.cover
            const heading = localize(entry, 'title', lang)
            const description = localize(entry, 'description', lang)
            return (
              <Link key={entry.slug} className="journal-row" to={base + entry.slug + '/' + filter}>
                {photo && <img alt="" src={photo} loading="lazy" />}
                <div>
                  <Byline post={entry} lang={lang} />
                  <h2 lang={textLanguage(heading)}>{heading}</h2>
                  {description && <p lang={textLanguage(description)}>{description}</p>}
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
