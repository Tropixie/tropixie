import { ensureMigrated } from './migrateContent.js'

const sectionCache = new Map()
const inFlightReads = new Map()

export const setSectionCacheHeaders = (res, isFresh = false) => {
  if (isFresh) {
    res.set('Cache-Control', 'no-store')
  } else {
    res.set('Cache-Control', 'public, max-age=30, s-maxage=120, stale-while-revalidate=300')
  }
}

export const setSectionCache = (key, data) => {
  sectionCache.set(key, data)
}

export const getCachedSection = async (key, loader, forceFresh = false) => {
  if (!forceFresh && sectionCache.has(key)) {
    return sectionCache.get(key)
  }

  if (!forceFresh && inFlightReads.has(key)) {
    return inFlightReads.get(key)
  }

  const readPromise = (async () => {
    await ensureMigrated()
    const data = await loader()
    sectionCache.set(key, data)
    return data
  })()

  inFlightReads.set(key, readPromise)

  try {
    return await readPromise
  } finally {
    inFlightReads.delete(key)
  }
}

/**
 * Builds cached GET + PUT handlers for a single-document section (Hero, About, Contact).
 */
export const createSingletonHandlers = ({ key, Model, defaults = {}, applyUpdate, responseLabel }) => {
  const load = async () => {
    let doc = await Model.findOne().lean()
    if (!doc) {
      const created = await Model.create(defaults)
      doc = created.toObject()
    }
    return doc
  }

  const get = async (req, res) => {
    try {
      const isFresh = req.query.fresh === '1'
      const data = await getCachedSection(key, load, isFresh)
      setSectionCacheHeaders(res, isFresh)
      res.json(data)
    } catch (err) {
      res.status(500).json({ message: 'Server error', error: err.message })
    }
  }

  const update = async (req, res) => {
    try {
      let doc = await Model.findOne()
      if (!doc) {
        doc = await Model.create(defaults)
      }
      applyUpdate(doc, req.body)
      await doc.save()
      const plain = doc.toObject()
      setSectionCache(key, plain)
      res.json({ message: `${responseLabel} updated`, [key]: plain })
    } catch (err) {
      res.status(500).json({ message: 'Server error', error: err.message })
    }
  }

  return { load, get, update }
}

/**
 * Builds cached GET + PUT handlers for an ordered list section (Stats, Services, Showreel, Team).
 */
export const createListHandlers = ({ key, Model, bodyField, sanitizeItem, responseLabel }) => {
  const load = async () => {
    return Model.find().sort({ order: 1, _id: 1 }).lean()
  }

  const get = async (req, res) => {
    try {
      const isFresh = req.query.fresh === '1'
      const data = await getCachedSection(key, load, isFresh)
      setSectionCacheHeaders(res, isFresh)
      res.json(data)
    } catch (err) {
      res.status(500).json({ message: 'Server error', error: err.message })
    }
  }

  const update = async (req, res) => {
    try {
      const incoming = Array.isArray(req.body?.[bodyField]) ? req.body[bodyField] : []
      const docsToInsert = incoming.map((item, idx) => ({
        ...sanitizeItem(item),
        order: idx,
      }))

      await Model.deleteMany({})
      const inserted = docsToInsert.length > 0 ? await Model.insertMany(docsToInsert) : []
      const plain = inserted.map((doc) => doc.toObject())
      setSectionCache(key, plain)
      res.json({ message: `${responseLabel} updated`, [key]: plain })
    } catch (err) {
      res.status(500).json({ message: 'Server error', error: err.message })
    }
  }

  return { load, get, update }
}
