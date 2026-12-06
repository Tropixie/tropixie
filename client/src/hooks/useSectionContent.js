import { useEffect, useState } from 'react'
import { readSectionCache, writeSectionCache } from '../utils/contentCache'

const inFlightRequests = new Map()

function fetchSectionOnce(section) {
  if (inFlightRequests.has(section)) {
    return inFlightRequests.get(section)
  }

  const req = fetch(`/api/content/${section}`)
    .then((res) => {
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      return res.json()
    })
    .then((data) => {
      if (data && typeof data === 'object' && !data.message) {
        writeSectionCache(section, data)
        return data
      }
      return null
    })
    .finally(() => {
      inFlightRequests.delete(section)
    })

  inFlightRequests.set(section, req)
  return req
}

/**
 * Fetches and caches a single CMS section independently (/api/content/:section),
 * hydrating synchronously from localStorage when available.
 */
export function useSectionContent(section, initialValue) {
  const [data, setData] = useState(() => readSectionCache(section) ?? initialValue)
  const [isLoading, setIsLoading] = useState(() => readSectionCache(section) === null)

  useEffect(() => {
    let active = true

    fetchSectionOnce(section)
      .then((fresh) => {
        if (active && fresh !== null) {
          setData(fresh)
        }
      })
      .catch(() => {
        // Keep cached or fallback data intact on transient failures
      })
      .finally(() => {
        if (active) {
          setIsLoading(false)
        }
      })

    return () => {
      active = false
    }
  }, [section])

  return { data, isLoading }
}
