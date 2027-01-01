import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { loadContent } from './content'
import Index from './index.jsx'
import './index.css'
import './App.css'

const root = createRoot(document.getElementById('root'))
const base = import.meta.env.BASE_URL
async function start() {
  const data = await loadContent(async (file) => {
    const response = await fetch(base + file, { cache: 'no-cache' })
    if (!response.ok) throw new Error('HTTP ' + response.status)
    return response.json()
  })
  document.title = data.site.title
  document.documentElement.lang = data.site.language
  document.querySelector('meta[name="description"]').content = data.site.description
  root.render(
    <StrictMode>
      <BrowserRouter basename={base}>
        <Index data={data} />
      </BrowserRouter>
    </StrictMode>
  )
}
start().catch((error) => {
  root.render(
    <main className="wrap error">
      <h1>JSON</h1>
      <pre>{error.message}</pre>
    </main>
  )
})
