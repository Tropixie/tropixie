import About from '../models/model.about.js'
import { createSingletonHandlers } from '../utils/sectionCache.js'

const aboutHandlers = createSingletonHandlers({
  key: 'about',
  Model: About,
  defaults: { images: [], aboutText: [], whyChooseUsText: [] },
  responseLabel: 'About',
  applyUpdate: (doc, body) => {
    if (body.images !== undefined) doc.images = body.images
    if (body.aboutText !== undefined) doc.aboutText = body.aboutText
    if (body.whyChooseUsText !== undefined) doc.whyChooseUsText = body.whyChooseUsText
  },
})

export const loadAbout = aboutHandlers.load
export const getAbout = aboutHandlers.get
export const updateAbout = aboutHandlers.update
