import Hero from '../models/model.hero.js'
import { createSingletonHandlers } from '../utils/sectionCache.js'

const heroHandlers = createSingletonHandlers({
  key: 'hero',
  Model: Hero,
  defaults: { youtubeId: '' },
  responseLabel: 'Hero',
  applyUpdate: (doc, body) => {
    if (body.youtubeId !== undefined) doc.youtubeId = body.youtubeId
  },
})

export const loadHero = heroHandlers.load
export const getHero = heroHandlers.get
export const updateHero = heroHandlers.update
