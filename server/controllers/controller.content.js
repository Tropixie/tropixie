import cloudinary from '../config/cloudinary.js'
import Hero from '../models/model.hero.js'
import About from '../models/model.about.js'
import Stat from '../models/model.stat.js'
import Service from '../models/model.service.js'
import Showreel from '../models/model.showreel.js'
import Team from '../models/model.team.js'
import Contact from '../models/model.contact.js'
import { getCachedSection, setSectionCache, setSectionCacheHeaders } from '../utils/sectionCache.js'
import { ensureMigrated } from '../utils/migrateContent.js'
import { loadHero } from './controller.hero.js'
import { loadAbout } from './controller.about.js'
import { loadStats } from './controller.stats.js'
import { loadServices } from './controller.services.js'
import { loadShowreel } from './controller.showreel.js'
import { loadTeam } from './controller.team.js'
import { loadContact } from './controller.contact.js'

export const warmAllContent = async (forceFresh = false) => {
  await ensureMigrated()
  const [hero, about, stats, services, showreel, team, contact] = await Promise.all([
    getCachedSection('hero', loadHero, forceFresh),
    getCachedSection('about', loadAbout, forceFresh),
    getCachedSection('stats', loadStats, forceFresh),
    getCachedSection('services', loadServices, forceFresh),
    getCachedSection('showreel', loadShowreel, forceFresh),
    getCachedSection('team', loadTeam, forceFresh),
    getCachedSection('contact', loadContact, forceFresh),
  ])

  return { hero, about, stats, services, showreel, team, contact }
}

// GET /api/content — combined public/admin endpoint reading from split section caches
export const getAllContent = async (req, res) => {
  try {
    const isFresh = req.query.fresh === '1'
    const content = await warmAllContent(isFresh)
    setSectionCacheHeaders(res, isFresh)
    res.json(content)
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message })
  }
}

// POST /api/content/upload — upload image to Cloudinary via stream
export const uploadImage = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' })
    }

    const buffer = req.file.buffer

    const result = await new Promise((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        { folder: 'tropixie', transformation: [{ quality: 'auto', fetch_format: 'auto' }] },
        (error, result) => {
          if (error) reject(error)
          else resolve(result)
        }
      )
      stream.end(buffer)
    })

    res.json({ url: result.secure_url, publicId: result.public_id })
  } catch (err) {
    res.status(500).json({ message: 'Upload failed', error: err.message })
  }
}

// DELETE /api/content/upload/:publicId — delete from Cloudinary
export const deleteImage = async (req, res) => {
  try {
    const { publicId } = req.params
    const decodedId = decodeURIComponent(publicId)
    await cloudinary.uploader.destroy(decodedId)
    res.json({ message: 'Image deleted' })
  } catch (err) {
    res.status(500).json({ message: 'Delete failed', error: err.message })
  }
}

// POST /api/content/seed — seeds default content across all section collections
export const seedContent = async (req, res) => {
  try {
    const payload = {
      hero: {
        youtubeId: 'dQw4w9WgXcQ',
      },
      about: {
        images: [
          { url: 'https://res.cloudinary.com/adityabhakat/image/upload/v1791298672/pic_1_pyoryf.png', publicId: 'pic_1_pyoryf_about1', description: 'Tropixie Studio Workspace' },
          { url: 'https://res.cloudinary.com/adityabhakat/image/upload/v1791298672/pic_1_pyoryf.png', publicId: 'pic_1_pyoryf_about2', description: 'Our Animation Team in Action' },
          { url: 'https://res.cloudinary.com/adityabhakat/image/upload/v1791298672/pic_1_pyoryf.png', publicId: 'pic_1_pyoryf_about3', description: 'Creative Brainstorming Session' },
        ],
        aboutText: [
          "Tropixie Animation Studio™ is a creative studio founded in the historic city of Medinipur, West Bengal, by Sumandeep Pandey, Sulekha Garai Pandey, and Amit Mondal.",
          "We combine the timeless art of storytelling with modern technology to create engaging visual experiences. From 3D Animation, 3D Modeling, and VFX to Motion Graphics and AI-driven content, we transform ideas into stories that connect with audiences beyond language and culture.",
        ],
        whyChooseUsText: [
          "At Tropixie Animation Studio™, we believe every idea deserves the right creative approach. Our passionate team combines art, technology, attention to detail, and storytelling to deliver unique and impactful results.",
          "We offer high-quality creative solutions at practical costs, with a focus on personalized service and client satisfaction. Whether you are a creator, brand, startup, or organization, we help turn your vision into something people can see, feel, and remember.",
          "Your Idea. Our Creativity. Your Story.",
        ],
      },
      stats: [
        { title: '100%', subtitle: 'Satisfaction', order: 0 },
        { title: '4+', subtitle: 'Clients Delivered', order: 1 },
        { title: 'Premium', subtitle: 'Quality', order: 2 },
      ],
      services: [
        { title: 'Concept & Script Development', shortDesc: 'We craft strong concepts and engaging scripts tailored to your vision, ensuring a clear and impactful storytelling foundation.', fullDesc: 'We craft strong concepts and engaging scripts tailored to your vision, ensuring a clear and impactful storytelling foundation.', icon: { url: 'https://res.cloudinary.com/adityabhakat/image/upload/v1791298784/immg_wblaue.jpg', publicId: 'immg_wblaue_s1' }, externalLink: '', order: 0 },
        { title: '3D Modeling', shortDesc: 'We create detailed and production-ready 3D models, including characters, props, and environments with high visual accuracy.', fullDesc: 'We create detailed and production-ready 3D models, including characters, props, and environments with high visual accuracy.', icon: { url: 'https://res.cloudinary.com/adityabhakat/image/upload/v1791298784/immg_wblaue.jpg', publicId: 'immg_wblaue_s2' }, externalLink: '', order: 1 },
        { title: 'Rigging', shortDesc: 'Our team builds efficient rigging systems that allow smooth, natural, and expressive character movements for animation.', fullDesc: 'Our team builds efficient rigging systems that allow smooth, natural, and expressive character movements for animation.', icon: { url: 'https://res.cloudinary.com/adityabhakat/image/upload/v1791298784/immg_wblaue.jpg', publicId: 'immg_wblaue_s3' }, externalLink: '', order: 2 },
        { title: 'Lighting & Compositing', shortDesc: 'We enhance every scene with cinematic lighting and advanced compositing techniques, delivering polished and visually rich results.', fullDesc: 'We enhance every scene with cinematic lighting and advanced compositing techniques, delivering polished and visually rich results.', icon: { url: 'https://res.cloudinary.com/adityabhakat/image/upload/v1791298784/immg_wblaue.jpg', publicId: 'immg_wblaue_s4' }, externalLink: '', order: 3 },
        { title: 'Animation', shortDesc: 'We produce high-quality 3D animation—from stylized storytelling to realistic motion—designed to captivate and engage your audience.', fullDesc: 'We produce high-quality 3D animation—from stylized storytelling to realistic motion—designed to captivate and engage your audience.', icon: { url: 'https://res.cloudinary.com/adityabhakat/image/upload/v1791298784/immg_wblaue.jpg', publicId: 'immg_wblaue_s5' }, externalLink: '', order: 4 },
        { title: 'VFX & Motion Graphics', shortDesc: 'We create compelling visual effects and modern motion graphics that add depth, energy, and professionalism to your content.', fullDesc: 'We create compelling visual effects and modern motion graphics that add depth, energy, and professionalism to your content.', icon: { url: 'https://res.cloudinary.com/adityabhakat/image/upload/v1791298784/immg_wblaue.jpg', publicId: 'immg_wblaue_s6' }, externalLink: '', order: 5 },
        { title: 'Sound Design & Dubbing', shortDesc: 'We provide complete audio solutions, including voice-over, sound design, and dubbing, ensuring a seamless and immersive experience.', fullDesc: 'We provide complete audio solutions, including voice-over, sound design, and dubbing, ensuring a seamless and immersive experience.', icon: { url: 'https://res.cloudinary.com/adityabhakat/image/upload/v1791298784/immg_wblaue.jpg', publicId: 'immg_wblaue_s7' }, externalLink: '', order: 6 },
        { title: 'AI-Powered Services', shortDesc: 'By integrating AI-driven tools and workflows, we accelerate production, enhance creativity, and deliver innovative, future-ready content.', fullDesc: 'By integrating AI-driven tools and workflows, we accelerate production, enhance creativity, and deliver innovative, future-ready content.', icon: { url: 'https://res.cloudinary.com/adityabhakat/image/upload/v1791298784/immg_wblaue.jpg', publicId: 'immg_wblaue_s8' }, externalLink: '', order: 7 },
        { title: 'Premium 3D Printing', shortDesc: 'Industrial-grade custom 3D printing.', fullDesc: 'Bring your digital models into the physical world. We offer high-precision, industrial-grade 3D printing services for prototypes, miniatures, and custom models with incredible detail and durability.', icon: { url: 'https://res.cloudinary.com/adityabhakat/image/upload/v1791298784/immg_wblaue.jpg', publicId: 'immg_wblaue_s9' }, externalLink: 'https://catalog.nextapsolutions.com/whatsapp-store/TropixieMiniature', order: 8 },
      ],
      showreel: [
        { youtubeId: 'dQw4w9WgXcQ', title: 'Project 1', thumbnail: { url: 'https://res.cloudinary.com/adityabhakat/image/upload/v1791298672/pic_1_pyoryf.png', publicId: 'pic_1_pyoryf_show1' }, order: 0 },
        { youtubeId: 'tgbNymZ7vqY', title: 'Project 2', thumbnail: { url: 'https://res.cloudinary.com/adityabhakat/image/upload/v1791298672/pic_1_pyoryf.png', publicId: 'pic_1_pyoryf_show2' }, order: 1 },
        { youtubeId: 'jNQXAC9IVRw', title: 'Project 3', thumbnail: { url: 'https://res.cloudinary.com/adityabhakat/image/upload/v1791298672/pic_1_pyoryf.png', publicId: 'pic_1_pyoryf_show3' }, order: 2 },
        { youtubeId: '3JZ_D3ELwOQ', title: 'Project 4', thumbnail: { url: 'https://res.cloudinary.com/adityabhakat/image/upload/v1791298672/pic_1_pyoryf.png', publicId: 'pic_1_pyoryf_show4' }, order: 3 },
        { youtubeId: 'V-_O7nl0Ii0', title: 'Project 5', thumbnail: { url: 'https://res.cloudinary.com/adityabhakat/image/upload/v1791298672/pic_1_pyoryf.png', publicId: 'pic_1_pyoryf_show5' }, order: 4 },
        { youtubeId: 'YQHsXMglC9A', title: 'Project 6', thumbnail: { url: 'https://res.cloudinary.com/adityabhakat/image/upload/v1791298672/pic_1_pyoryf.png', publicId: 'pic_1_pyoryf_show6' }, order: 5 },
      ],
      team: [
        { name: 'Sumandeep Pandey', role: 'Co-Founder', image: { url: 'https://res.cloudinary.com/adityabhakat/image/upload/v1791298784/immg_wblaue.jpg', publicId: 'immg_wblaue_t1' }, bio: "The creative force behind Tropixie, Sumandeep is a visionary with a deep love for literature and cinema. He leads the studio's creative direction—from script to concept—bringing unique ideas to life. Prior to Tropixie, he worked as a Motion Graphics (MFX) artist on projects across Hollywood and Bollywood.", order: 0 },
        { name: 'Sulekha Garai Pandey', role: 'Co-Founder', image: { url: 'https://res.cloudinary.com/adityabhakat/image/upload/v1791298784/immg_wblaue.jpg', publicId: 'immg_wblaue_t2' }, bio: 'A highly skilled 3D Texturing Artist with 5+ experience, before joining Tropixie, Sulekha worked on multiple national and international projects including Pinocchio and Friends, Bhoot Bandhus, and Roro Aur Hero etc.', order: 1 },
        { name: 'Amit Mondal', role: 'Co-Founder', image: { url: 'https://res.cloudinary.com/adityabhakat/image/upload/v1791298784/immg_wblaue.jpg', publicId: 'immg_wblaue_t3' }, bio: 'Our most senior artist, Amit has over 8 years of experience in 3D modeling and rendering.', order: 2 },
        { name: 'Shovon Pal', role: '3D Modeler', image: { url: 'https://res.cloudinary.com/adityabhakat/image/upload/v1791298784/immg_wblaue.jpg', publicId: 'immg_wblaue_t4' }, bio: 'An energetic and hardworking artist, Shovon creates high-quality models with precision.', order: 3 },
        { name: 'Payel Chakraborty', role: '3D Animator', image: { url: 'https://res.cloudinary.com/adityabhakat/image/upload/v1791298784/immg_wblaue.jpg', publicId: 'immg_wblaue_t5' }, bio: 'A highly skilled and focused animator, Payel excels at solving complex challenges with a calm approach.', order: 4 },
        { name: 'Sarmistha Das', role: '3D Animator', image: { url: 'https://res.cloudinary.com/adityabhakat/image/upload/v1791298784/immg_wblaue.jpg', publicId: 'immg_wblaue_t6' }, bio: 'A positive and hardworking animator, Sarmistha combines strong technical skills with perseverance.', order: 5 },
        { name: 'Shilpa Bhunia', role: '3D Rig Artist', image: { url: 'https://res.cloudinary.com/adityabhakat/image/upload/v1791298784/immg_wblaue.jpg', publicId: 'immg_wblaue_t7' }, bio: 'An experienced and proficient rig artist, Shilpa creates robust rigs for high-quality character animation.', order: 6 },
      ],
      contact: {
        tagline: 'We are building Tropixie with limited resources but endless passion. Your support helps us create new opportunities for fresh talent from humble backgrounds to shine.',
      },
    }

    await Promise.all([
      Hero.deleteMany({}),
      About.deleteMany({}),
      Stat.deleteMany({}),
      Service.deleteMany({}),
      Showreel.deleteMany({}),
      Team.deleteMany({}),
      Contact.deleteMany({}),
    ])

    const [hero, about, stats, services, showreel, team, contact] = await Promise.all([
      Hero.create(payload.hero),
      About.create(payload.about),
      Stat.insertMany(payload.stats),
      Service.insertMany(payload.services),
      Showreel.insertMany(payload.showreel),
      Team.insertMany(payload.team),
      Contact.create(payload.contact),
    ])

    const seeded = {
      hero: hero.toObject(),
      about: about.toObject(),
      stats: stats.map((d) => d.toObject()),
      services: services.map((d) => d.toObject()),
      showreel: showreel.map((d) => d.toObject()),
      team: team.map((d) => d.toObject()),
      contact: contact.toObject(),
    }

    Object.entries(seeded).forEach(([key, val]) => setSectionCache(key, val))

    res.json({ message: 'Content seeded successfully', content: seeded })
  } catch (err) {
    res.status(500).json({ message: 'Seed failed', error: err.message })
  }
}
