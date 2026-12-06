import Contact from '../models/model.contact.js'
import { createSingletonHandlers } from '../utils/sectionCache.js'

const contactHandlers = createSingletonHandlers({
  key: 'contact',
  Model: Contact,
  defaults: { tagline: '' },
  responseLabel: 'Contact',
  applyUpdate: (doc, body) => {
    if (body.tagline !== undefined) doc.tagline = body.tagline
  },
})

export const loadContact = contactHandlers.load
export const getContact = contactHandlers.get
export const updateContact = contactHandlers.update
