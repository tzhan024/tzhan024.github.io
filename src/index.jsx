import { useEffect, useMemo } from 'react'
import { useLocation } from 'react-router-dom'
import { visibleSections } from './content'
import App from './App'

// Support the starter project's /about, /projects and /contact as well as new section URLs.
export default function Index({ data }) {
  const sections = useMemo(() => visibleSections(data), [data])
  const { pathname, hash } = useLocation()
  useEffect(() => {
    const key = hash.slice(1) || pathname.split('/').filter(Boolean)[0]
    const section = sections.find((s) => s.id === key || s.aliases?.includes(key))
    if (!key) return
    const frame = requestAnimationFrame(() => {
      document.getElementById(section?.id ?? 'top')?.scrollIntoView({ behavior: 'instant' })
    })
    return () => cancelAnimationFrame(frame)
  }, [pathname, hash, sections])
  return <App data={data} sections={sections} />
}
