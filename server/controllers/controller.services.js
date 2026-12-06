import Service from '../models/model.service.js'
import { createListHandlers } from '../utils/sectionCache.js'

const serviceHandlers = createListHandlers({
  key: 'services',
  Model: Service,
  bodyField: 'services',
  responseLabel: 'Services',
  sanitizeItem: (item) => ({
    title: item.title,
    shortDesc: item.shortDesc || '',
    fullDesc: item.fullDesc || '',
    icon: item.icon || { url: '', publicId: '' },
    externalLink: item.externalLink || '',
  }),
})

export const loadServices = serviceHandlers.load
export const getServices = serviceHandlers.get
export const updateServices = serviceHandlers.update
