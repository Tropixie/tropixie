import Stat from '../models/model.stat.js'
import { createListHandlers } from '../utils/sectionCache.js'

const statHandlers = createListHandlers({
  key: 'stats',
  Model: Stat,
  bodyField: 'stats',
  responseLabel: 'Stats',
  sanitizeItem: (item) => ({
    title: item.title,
    subtitle: item.subtitle,
  }),
})

export const loadStats = statHandlers.load
export const getStats = statHandlers.get
export const updateStats = statHandlers.update
