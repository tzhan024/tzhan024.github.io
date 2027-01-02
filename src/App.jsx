import { useEffect, useRef, useState } from 'react'
import {
  Link as RouterLink,
  Outlet,
  useLocation,
  useMatch,
  useOutletContext,
  useParams,
} from 'react-router-dom'
import { createPortal } from 'react-dom'
import { Icons, Icon } from './Icons'
import { CV, Link, Section, Text } from './Sections'
import Portrait from './Portrait'
import { format } from './content'

function Dialog({ modal, close, ui }) {
  const ref = useRef(null)
  useEffect(() => {
    const element = ref.current
    element.showModal()
    document.body.style.overflow = 'hidden'
    return () => {
      element.close()
      document.body.style.overflow = ''
    }
  }, [])
  function outside(event) {
    if (event.target !== ref.current) return
    const rect = ref.current.getBoundingClientRect()
    if (
      event.clientX < rect.left ||
      event.clientX > rect.right ||
      event.clientY < rect.top ||
      event.clientY > rect.bottom
    )
      close()
  }
  return createPortal(
    <dialog id="popup" ref={ref} aria-labelledby="modal-title" onCancel={close} onClick={outside}>
      <div className="modal-bar">
        <h2 id="modal-title">{modal.title}</h2>
        <button className="icon" aria-label={ui.close} onClick={close}>
          <Icon name="close" />
        </button>
      </div>
      <div id="modal-body">{modal.body}</div>
    </dialog>,
    document.body
  )
}

function Header({ data, sections, open }) {
  const { ui, cv, profile } = data
  const [menu, setMenu] = useState(false)
  const [active, setActive] = useState('about')
  const [dark, setDark] = useState(() => {
    try {
      return localStorage.getItem('tz-theme') === 'dark'
    } catch {
      return false
    }
  })
  const header = useRef(null)
  const beyond = !!useMatch('/beyond-research/*')
  const { hash } = useLocation()
  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark)
    document.querySelector('meta[name="theme-color"]').content = dark ? '#10131b' : '#ffffff'
    try {
      localStorage.setItem('tz-theme', dark ? 'dark' : 'light')
    } catch {
      /* Session only. */
    }
  }, [dark])
  useEffect(() => {
    if (beyond) return
    const wide = matchMedia('(min-width:1150px)')
    const work = sections.map((section) => document.getElementById(section.id))
    function update() {
      const threshold = header.current.offsetHeight + innerHeight * 0.2
      const atBottom = scrollY + innerHeight >= document.documentElement.scrollHeight - 2
      // Several anchors may share the same scroll position near the footer.
      const target = atBottom && work.find((section) => section.id === location.hash.slice(1))
      const top = target && target.getBoundingClientRect().top
      const current =
        target && top >= header.current.offsetHeight - 2 && top < innerHeight
          ? target
          : atBottom && scrollY > 0
            ? work.at(-1)
            : work.filter((section) => section.getBoundingClientRect().top <= threshold).at(-1)
      setActive(current?.id ?? (wide.matches ? work[0]?.id : 'about'))
    }
    update()
    const resize = new ResizeObserver(update)
    resize.observe(document.querySelector('main'))
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    window.addEventListener('hashchange', update)
    return () => {
      resize.disconnect()
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
      window.removeEventListener('hashchange', update)
    }
  }, [sections, beyond, hash])
  useEffect(() => {
    if (!menu) return
    const dismiss = (e) => {
      if (e.key === 'Escape' || !header.current.contains(e.target)) setMenu(false)
    }
    document.addEventListener('pointerdown', dismiss)
    document.addEventListener('keydown', dismiss)
    return () => {
      document.removeEventListener('pointerdown', dismiss)
      document.removeEventListener('keydown', dismiss)
    }
  }, [menu])
  const links = [{ id: 'about', title: ui.about }, ...sections.filter((s) => s.nav !== false)]
  const contact = links.findIndex((s) => s.id === 'contact')
  links.splice(contact < 0 ? links.length : contact, 0, { title: data.journal.title, page: true })
  const cvButton = (
    <>
      <Icon name="cv" />
      {ui.cv}
    </>
  )
  return (
    <header ref={header}>
      <div className="wrap bar">
        <button
          className="icon menu"
          aria-controls="nav"
          aria-expanded={menu}
          aria-label={menu ? ui.closeMenu : ui.openMenu}
          onClick={() => setMenu(!menu)}
        >
          <Icon name={menu ? 'close' : 'menu'} />
        </button>
        <nav id="nav" aria-label={ui.navigation} className={menu ? 'open' : ''}>
          {links.map((s) => (
            <RouterLink
              key={s.id || 'journal'}
              to={s.page ? '/beyond-research/' : '/#' + s.id}
              aria-current={
                s.page
                  ? beyond
                    ? 'page'
                    : undefined
                  : !beyond && active === s.id
                    ? 'location'
                    : undefined
              }
              onClick={() => setMenu(false)}
            >
              {s.nav || s.title}
            </RouterLink>
          ))}
        </nav>
        <div className="actions" onClick={() => setMenu(false)}>
          <button
            className="icon theme"
            aria-label={dark ? ui.light : ui.dark}
            onClick={() => setDark(!dark)}
          >
            <Icon name={dark ? 'sun' : 'moon'} />
          </button>
          {cv.enabled !== false &&
            (cv.url ? (
              <Link className="primary" url={cv.url}>
                {cvButton}
              </Link>
            ) : (
              <button
                className="primary"
                onClick={() => open(profile.name, <CV sections={sections} data={data} />)}
              >
                {cvButton}
              </button>
            ))}
        </div>
      </div>
    </header>
  )
}

function Profile({ profile, ui }) {
  const ref = useRef(null)
  useEffect(() => {
    const element = ref.current
    const observer = new ResizeObserver(() =>
      element.style.setProperty('--profile-height', element.offsetHeight + 'px')
    )
    observer.observe(element)
    return () => observer.disconnect()
  }, [])
  return (
    <section id="about" ref={ref}>
      <h1>
        {profile.name}
        <span>.</span>
      </h1>
      <Portrait profile={profile} ui={ui} />
      <div className="bio">
        {profile.bio.map((value, i) => (
          <p key={i}>
            <Text value={value} profile={profile} />
          </p>
        ))}
        <div className="socials">
          {profile.links.map((link, i) => (
            <Link key={i} url={format(link.url, profile)} aria-label={link.label} title={link.label}>
              <Icon
                name={
                  ['github', 'linkedin', 'email', 'scholar'].includes(link.icon) ? link.icon : 'link'
                }
              />
              {link.label}
            </Link>
          ))}
        </div>
      </div>
    </section>
  )
}

export default function App({ data, sections }) {
  const [modal, setModal] = useState(null)
  const open = (title, body) => setModal({ title, body })
  const close = () => setModal(null)
  const { site, profile, ui } = data
  return (
    <>
      <Icons />
      <Header sections={sections} data={data} open={open} />
      <Outlet context={{ data, sections, open }} />
      <footer className="wrap">
        <span>{format(site.footer, profile)}</span>
        <a href="#top">{ui.backToTop}</a>
      </footer>
      {modal && <Dialog modal={modal} close={close} ui={ui} />}
    </>
  )
}

export function Home() {
  const { data, sections, open } = useOutletContext()
  const { profile, ui } = data
  const { sectionId } = useParams()
  const { hash, key } = useLocation()
  useEffect(() => {
    document.title = data.site.title
    const target = hash.slice(1) || sectionId
    const section = sections.find((s) => s.id === target || s.aliases?.includes(target))
    const frame = requestAnimationFrame(() => {
      document.getElementById(section?.id ?? 'top')?.scrollIntoView({ behavior: 'instant' })
    })
    return () => cancelAnimationFrame(frame)
  }, [data, sections, hash, sectionId, key])
  return (
    <main className="wrap">
      <Profile profile={profile} ui={ui} />
      <div className="work">
        {sections.map((s) => (
          <Section key={s.id} section={s} profile={profile} ui={ui} open={open} />
        ))}
      </div>
    </main>
  )
}
