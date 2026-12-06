const SECTION_KEYS = ['hero', 'about', 'stats', 'services', 'showreel', 'team', 'contact']

const getCacheKey = (section) => `tropixie_section_${section}_v1`

export function readSectionCache(section) {
  try {
    const raw = localStorage.getItem(getCacheKey(section))
    if (!raw) return null
    const parsed = JSON.parse(raw)
    if (parsed !== null && typeof parsed === 'object') {
      return parsed
    }
  } catch {
    // Ignore storage read/parse failures
  }
  return null
}

export function writeSectionCache(section, data) {
  try {
    if (data !== null && typeof data === 'object') {
      localStorage.setItem(getCacheKey(section), JSON.stringify(data))
    }
  } catch {
    // Ignore quota / private mode storage errors
  }
}

export function writeAllSectionsCache(allContent) {
  if (!allContent || typeof allContent !== 'object') return
  SECTION_KEYS.forEach((section) => {
    if (allContent[section] !== undefined) {
      writeSectionCache(section, allContent[section])
    }
  })
}
