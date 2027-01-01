import { Fragment, useEffect, useState } from 'react'
import { Icon } from './Icons'
import { format, safeUrl } from './content'

export function Link({ url, children, ...props }) {
  const href = safeUrl(url)
  if (!href) return <span>{children}</span>
  const external = !/^(mailto:|tel:|#)/i.test(href)
  return (
    <a
      href={href}
      target={external ? '_blank' : undefined}
      rel={external ? 'noopener noreferrer' : undefined}
      {...props}
    >
      {children}
    </a>
  )
}

// Only inline links and bold text are parsed. React escapes all text.
export function Text({ value, profile }) {
  return format(value, profile)
    .split(/(\[[^\]]+\]\([^)]+\)|\*\*[^*\n]+\*\*)/g)
    .map((part, i) => {
      if (part.startsWith('**') && part.endsWith('**') && part.length > 4)
        return <strong key={i}>{part.slice(2, -2)}</strong>
      const link = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/)
      return link ? (
        <Link key={i} url={link[2]}>
          {link[1]}
        </Link>
      ) : (
        part
      )
    })
}

export function Copy({ value, label, feedback, ui, icon = false }) {
  const [copied, setCopied] = useState(false)
  useEffect(() => {
    if (!copied) return
    const timer = setTimeout(() => setCopied(false), 2000)
    return () => clearTimeout(timer)
  }, [copied])
  async function copy() {
    try {
      await navigator.clipboard.writeText(value)
      setCopied(true)
    } catch {
      window.prompt(ui.manualCopy, value)
    }
  }
  return (
    <button
      className={icon ? 'icon' : 'primary'}
      onClick={copy}
      aria-label={copied ? feedback : label}
      title={copied ? feedback : label}
    >
      {icon ? <Icon name={copied ? 'check' : 'copy'} /> : copied ? feedback : label}
    </button>
  )
}

function Resources({ item, profile, ui, open }) {
  if (!item.links?.length && !item.bibtex) return null
  const citation = Array.isArray(item.bibtex) ? item.bibtex.join('\n') : item.bibtex
  function showCitation() {
    open(
      ui.bibtex,
      <>
        <pre>{citation}</pre>
        <Copy value={citation} label={ui.copyCitation} feedback={ui.copied} ui={ui} />
      </>
    )
  }
  return (
    <div className="links">
      {item.links?.map((link, i) => (
        <Link key={i} url={format(link.url, profile)}>
          {link.label}
        </Link>
      ))}
      {citation && <button onClick={showCitation}>{ui.bibtex}</button>}
    </div>
  )
}

function Authors({ item, profile }) {
  if (!item.authors?.length && !item.note) return null
  return (
    <p className="authors">
      {item.authors?.map((name, i) => (
        <Fragment key={i}>
          {i > 0 && ', '}
          {name.replace(/\*+$/, '') === profile.name ? <strong>{name}</strong> : name}
        </Fragment>
      ))}
      {item.note && <small>{item.note}</small>}
    </p>
  )
}

function Highlights({ item, profile }) {
  return (
    <>
      {item.bullets?.length > 0 && (
        <ul className="bullets">
          {item.bullets.map((point, i) => (
            <li key={i}>
              <Text value={point} profile={profile} />
            </li>
          ))}
        </ul>
      )}
      {item.tech && (
        <p className="tech">
          <Text value={item.tech} profile={profile} />
        </p>
      )}
    </>
  )
}

function Entry({ item, timeline, ...context }) {
  const { profile } = context
  const url = item.url ?? item.links?.[0]?.url
  const title = url ? <Link url={format(url, profile)}>{item.title}</Link> : item.title
  const content = (
    <>
      <h3>
        {title}
        {item.organization && (
          <span className="organization">
            <span className="separator"> · </span>
            {item.organization}
          </span>
        )}
      </h3>
      <Authors item={item} profile={profile} />
      {item.description && (
        <p>
          <Text value={item.description} profile={profile} />
        </p>
      )}
      <Highlights item={item} profile={profile} />
      {item.details && (
        <details>
          <summary>{item.details.label}</summary>
          <p>
            <Text value={item.details.text} profile={profile} />
          </p>
        </details>
      )}
      <Resources item={item} {...context} />
    </>
  )
  if (timeline)
    return (
      <div className="job">
        <time>{item.date ?? item.meta}</time>
        <div>{content}</div>
      </div>
    )
  return (
    <article>
      {(item.meta || item.date) && <div className="meta">{item.meta ?? item.date}</div>}
      <div className="content">{content}</div>
    </article>
  )
}

export function Section({ section, ...context }) {
  const { ui, profile } = context
  const { id, layout, title, items, description } = section
  const [filter, setFilter] = useState(null)
  const categories = [...new Set(items.map((item) => item.category).filter(Boolean))]
  const contact = layout === 'contact'
  const email = section.email || profile.email
  return (
    <section id={id} className={layout} aria-labelledby={'heading-' + id}>
      <div className="section-head">
        <h2 id={'heading-' + id}>
          {title}
          {contact && <span>.</span>}
        </h2>
        {categories.length > 0 && (
          <div role="group" className="filters" aria-label={ui.filter + ' ' + title}>
            {[null, ...categories].map((category) => (
              <button
                key={category ?? ''}
                aria-pressed={category === filter}
                onClick={() => setFilter(category)}
              >
                {category ?? ui.all}
              </button>
            ))}
          </div>
        )}
      </div>
      {description && (
        <p className="summary">
          <Text value={description} profile={profile} />
        </p>
      )}
      {contact && (
        <div className="mail">
          <Link url={'mailto:' + email}>{email}</Link>
          <Copy icon value={email} label={ui.copyEmail} feedback={ui.emailCopied} ui={ui} />
        </div>
      )}
      {items.length > 0 && (
        <div className="entries">
          {items
            .filter((item) => !filter || filter === item.category)
            .map((item, i) => (
              <Entry key={item.title + i} item={item} timeline={layout === 'timeline'} {...context} />
            ))}
        </div>
      )}
      <Resources item={section} {...context} />
    </section>
  )
}

export function CV({ sections, data }) {
  const { profile, cv, ui } = data
  const included = sections
    .filter((section) => section.showInCV !== false)
    .sort((a, b) => (a.cvOrder ?? Infinity) - (b.cvOrder ?? Infinity))
  return (
    <>
      <p>
        <Text value={cv.subtitle} profile={profile} />
      </p>
      <div className="cv-links">
        {profile.links.map((link, i) => (
          <Link key={i} url={format(link.url, profile)}>
            {link.url === 'mailto:{email}' ? profile.email : link.label}
          </Link>
        ))}
      </div>
      {included.map((section) => (
        <Fragment key={section.id}>
          <h3>{section.cvTitle || section.title}</h3>
          {section.description && (
            <p>
              <Text value={section.description} profile={profile} />
            </p>
          )}
          {section.items
            .filter((item) => item.showInCV !== false)
            .map((item, i) => {
              const url = item.url ?? item.links?.[0]?.url
              const byline = [
                item.organization,
                item.date,
                item.meta,
                item.authors?.join(', '),
                item.note,
              ].filter(Boolean)
              const detail = item.cvDescription ?? (item.authors?.length ? '' : item.description)
              return (
                <div className="cv-entry" key={i}>
                  <p>
                    <strong>
                      <Link url={format(url, profile)}>{item.title}</Link>
                    </strong>
                    {byline.length > 0 && (section.layout === 'timeline' ? ' · ' : <br />)}
                    {byline.join(' · ')}
                    {detail && (
                      <>
                        <br />
                        <Text value={detail} profile={profile} />
                      </>
                    )}
                  </p>
                  <Highlights item={item} profile={profile} />
                </div>
              )
            })}
        </Fragment>
      ))}
      <button className="primary" onClick={() => window.print()}>
        {ui.print}
      </button>
    </>
  )
}
