import Team from '../models/model.team.js'
import { createListHandlers } from '../utils/sectionCache.js'

const teamHandlers = createListHandlers({
  key: 'team',
  Model: Team,
  bodyField: 'team',
  responseLabel: 'Team',
  sanitizeItem: (item) => ({
    name: item.name,
    role: item.role,
    image: item.image || { url: '', publicId: '' },
    bio: item.bio || '',
  }),
})

export const loadTeam = teamHandlers.load
export const getTeam = teamHandlers.get
export const updateTeam = teamHandlers.update
