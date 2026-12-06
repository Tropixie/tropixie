import SiteContent from '../models/model.siteContent.js'
import Hero from '../models/model.hero.js'
import About from '../models/model.about.js'
import Stat from '../models/model.stat.js'
import Service from '../models/model.service.js'
import Showreel from '../models/model.showreel.js'
import Team from '../models/model.team.js'
import Contact from '../models/model.contact.js'

let migrationPromise = null

const stripSubdocId = (doc) => {
  if (!doc || typeof doc !== 'object') return doc
  const { _id, ...rest } = doc
  return rest
}

/**
 * Automatically fills any empty section collection from the legacy SiteContent
 * document so existing MongoDB data works seamlessly after splitting models.
 */
export const ensureMigrated = async () => {
  if (migrationPromise) return migrationPromise

  migrationPromise = (async () => {
    const [
      heroCount,
      aboutCount,
      statCount,
      serviceCount,
      showreelCount,
      teamCount,
      contactCount,
    ] = await Promise.all([
      Hero.estimatedDocumentCount(),
      About.estimatedDocumentCount(),
      Stat.estimatedDocumentCount(),
      Service.estimatedDocumentCount(),
      Showreel.estimatedDocumentCount(),
      Team.estimatedDocumentCount(),
      Contact.estimatedDocumentCount(),
    ])

    const allPopulated =
      heroCount > 0 &&
      aboutCount > 0 &&
      statCount > 0 &&
      serviceCount > 0 &&
      showreelCount > 0 &&
      teamCount > 0 &&
      contactCount > 0

    if (allPopulated) return

    const legacy = await SiteContent.findOne().lean()
    if (!legacy) return

    const tasks = []

    if (heroCount === 0 && legacy.hero) {
      tasks.push(Hero.create({ youtubeId: legacy.hero.youtubeId || '' }))
    }

    if (aboutCount === 0 && legacy.about) {
      tasks.push(
        About.create({
          images: (legacy.about.images || []).map((img) => ({
            url: img.url,
            publicId: img.publicId,
            description: img.description || '',
          })),
          aboutText: legacy.about.aboutText || [],
          whyChooseUsText: legacy.about.whyChooseUsText || [],
        })
      )
    }

    if (statCount === 0 && legacy.stats?.length > 0) {
      tasks.push(
        Stat.insertMany(
          legacy.stats.map((item, idx) => ({
            ...stripSubdocId(item),
            order: idx,
          }))
        )
      )
    }

    if (serviceCount === 0 && legacy.services?.length > 0) {
      tasks.push(
        Service.insertMany(
          legacy.services.map((item, idx) => ({
            ...stripSubdocId(item),
            order: idx,
          }))
        )
      )
    }

    if (showreelCount === 0 && legacy.showreel?.length > 0) {
      tasks.push(
        Showreel.insertMany(
          legacy.showreel.map((item, idx) => ({
            ...stripSubdocId(item),
            order: idx,
          }))
        )
      )
    }

    if (teamCount === 0 && legacy.team?.length > 0) {
      tasks.push(
        Team.insertMany(
          legacy.team.map((item, idx) => ({
            ...stripSubdocId(item),
            order: idx,
          }))
        )
      )
    }

    if (contactCount === 0 && legacy.contact) {
      tasks.push(Contact.create({ tagline: legacy.contact.tagline || '' }))
    }

    if (tasks.length > 0) {
      await Promise.all(tasks)
      console.log('✅ Migrated legacy SiteContent sections into separate collections')
    }
  })()

  try {
    await migrationPromise
  } catch (err) {
    migrationPromise = null
    throw err
  }
}
