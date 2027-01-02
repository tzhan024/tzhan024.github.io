// The browser and the build check resolve the same ordered list of sections.
export async function loadContent(readJSON) {
  async function read(file) {
    try {
      return await readJSON(file)
    } catch (error) {
      throw new Error(file + ' — ' + error.message)
    }
  }

  const [data, journal] = await Promise.all([read('content.json'), read('beyond-research.json')])
  if (!Array.isArray(data?.sections)) throw new Error('content.json — sections must be an array')
  const sources = {}
  const sections = await Promise.all(
    data.sections.map((entry, index) => {
      if (typeof entry !== 'string') return entry
      if (!/^[a-z0-9_-]+[.]json$/i.test(entry) || entry === 'content.json')
        throw new Error('content.json — invalid section file: ' + entry)
      sources['sections[' + index + ']'] = entry
      return read(entry)
    })
  )
  return validate({ ...data, sections, journal }, sources)
}

export function validate(data, sources = {}) {
  const fail = (message) => {
    throw new Error('content.json — ' + message)
  }
  const required = (value, path) => {
    if (typeof value !== 'string' || !value.trim()) fail(path + ' must be a non-empty string')
  }
  const optionalText = (value, path) => {
    if (value != null && typeof value !== 'string') fail(path + ' must be a string')
  }
  function list(items, path, check) {
    if (!Array.isArray(items)) fail(path + ' must be an array')
    items.forEach((item, i) => check(item, path + '[' + i + ']'))
  }
  function links(items, path) {
    list(items, path, (link, key) => {
      required(link?.label, key + '.label')
      required(link?.url, key + '.url')
      if (!safeUrl(link.url)) fail(key + '.url has an unsupported protocol')
    })
  }
  for (const key of ['title', 'description', 'language']) required(data?.site?.[key], 'site.' + key)
  for (const key of ['name', 'email']) required(data.profile?.[key], 'profile.' + key)
  if (!data.ui || !data.cv) fail('Missing ui or cv')
  optionalText(data.site.footer, 'site.footer')
  optionalText(data.cv.subtitle, 'cv.subtitle')
  optionalText(data.cv.url, 'cv.url')
  optionalText(data.profile.photo?.src, 'profile.photo.src')
  optionalText(data.profile.photo?.position, 'profile.photo.position')
  if (data.cv.url && !safeUrl(data.cv.url)) fail('Invalid cv.url')
  for (const [key, text] of Object.entries(data.ui)) required(text, 'ui.' + key)
  if (data.profile.photo?.src && !safeUrl(data.profile.photo.src)) fail('Invalid profile.photo.src')
  list(data.profile.bio, 'profile.bio', required)
  links(data.profile.links, 'profile.links')
  const ids = new Set([
    'beyond-research',
    'top',
    'about',
    'root',
    'nav',
    'popup',
    'modal-body',
    'modal-title',
  ])
  list(data.sections, 'sections', (section, path) => {
    if (sources[path]) path = sources[path]
    required(section?.title, path + '.title')
    if (section.nav !== false) optionalText(section.nav, path + '.nav')
    optionalText(section.cvTitle, path + '.cvTitle')
    if (section.aliases && !Array.isArray(section.aliases)) fail(path + '.aliases must be an array')
    if (section.cvOrder != null && !Number.isFinite(section.cvOrder))
      fail(path + '.cvOrder must be a number')
    for (const id of [section.id, ...(section.aliases || [])]) {
      if (
        typeof id !== 'string' ||
        !/^[a-z][a-z0-9-]*$/.test(id) ||
        /^(icon|heading)-/.test(id) ||
        ids.has(id)
      )
        fail(path + ' has an invalid, duplicate or reserved ID: ' + id)
      ids.add(id)
    }
    if (!['publications', 'timeline', 'text', 'contact'].includes(section.layout))
      fail(path + '.layout must be publications, timeline, text or contact')
    optionalText(section.description, path + '.description')
    links(section.links ?? [], path + '.links')
    list(section.items ?? [], path + '.items', (item, key) => {
      required(item?.title, key + '.title')
      for (const field of [
        'date',
        'organization',
        'description',
        'category',
        'meta',
        'url',
        'note',
        'cvDescription',
      ])
        optionalText(item[field], key + '.' + field)
      if (item.bullets !== undefined) list(item.bullets, key + '.bullets', required)
      optionalText(item.tech, key + '.tech')
      if (item.authors) list(item.authors, key + '.authors', required)
      if (item.bibtex && typeof item.bibtex !== 'string') list(item.bibtex, key + '.bibtex', required)
      if (item.details) {
        required(item.details.label, key + '.details.label')
        required(item.details.text, key + '.details.text')
      }
      links(item.links ?? [], key + '.links')
    })
  })
  const journal = data.journal
  const source = 'beyond-research.json'
  for (const key of ['title', 'intro', 'home', 'back', 'empty', 'missing', 'loading', 'error'])
    required(journal?.[key], source + '.' + key)
  return data
}

export function safeUrl(value) {
  if (!value || typeof value !== 'string') return ''
  try {
    const url = new URL(value, 'https://example.org/')
    return ['http:', 'https:', 'mailto:', 'tel:'].includes(url.protocol) ? value : ''
  } catch {
    return ''
  }
}

export function visibleSections(data) {
  return data.sections
    .filter((section) => section.visible !== false)
    .map((section) => ({
      ...section,
      items: (section.items ?? []).filter((item) => item.visible !== false),
    }))
}

export function format(text, profile) {
  return (text ?? '').replace(/\{(name|email|year)\}/g, (_, key) =>
    key === 'year' ? String(new Date().getFullYear()) : profile[key]
  )
}
