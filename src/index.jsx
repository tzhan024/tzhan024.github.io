import { useMemo } from 'react'
import { Routes, Route } from 'react-router-dom'
import { visibleSections } from './content'
import App, { Home } from './App'
import BeyondResearch from './BeyondResearch'

export default function Index({ data }) {
  const sections = useMemo(() => visibleSections(data), [data])
  return (
    <Routes>
      <Route element={<App data={data} sections={sections} />}>
        <Route index element={<Home />} />
        <Route path="beyond-research" element={<BeyondResearch />} />
        <Route path="beyond-research/:slug" element={<BeyondResearch />} />
        {/* Keep old links such as /about, /projects and /contact working. */}
        <Route path=":sectionId" element={<Home />} />
        <Route path="*" element={<Home />} />
      </Route>
    </Routes>
  )
}
