import Showreel from '../models/model.showreel.js'
import { createListHandlers } from '../utils/sectionCache.js'

const showreelHandlers = createListHandlers({
  key: 'showreel',
  Model: Showreel,
  bodyField: 'showreel',
  responseLabel: 'Showreel',
  sanitizeItem: (item) => ({
    youtubeId: item.youtubeId,
    title: item.title || '',
    thumbnail: item.thumbnail || { url: '', publicId: '' },
  }),
})

export const loadShowreel = showreelHandlers.load
export const getShowreel = showreelHandlers.get
export const updateShowreel = showreelHandlers.update
