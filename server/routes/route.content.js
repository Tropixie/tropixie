import express from 'express'
import { getAllContent, uploadImage, deleteImage, seedContent } from '../controllers/controller.content.js'
import { getHero, updateHero } from '../controllers/controller.hero.js'
import { getAbout, updateAbout } from '../controllers/controller.about.js'
import { getStats, updateStats } from '../controllers/controller.stats.js'
import { getServices, updateServices } from '../controllers/controller.services.js'
import { getShowreel, updateShowreel } from '../controllers/controller.showreel.js'
import { getTeam, updateTeam } from '../controllers/controller.team.js'
import { getContact, updateContact } from '../controllers/controller.contact.js'
import { authMiddleware } from '../middleware/middleware.auth.js'
import { upload } from '../middleware/middleware.upload.js'

const router = express.Router()

// Combined read (used by AdminDashboard & legacy callers)
router.get('/', getAllContent)

// Per-section public reads (fast independent loading per section)
router.get('/hero', getHero)
router.get('/about', getAbout)
router.get('/stats', getStats)
router.get('/services', getServices)
router.get('/showreel', getShowreel)
router.get('/team', getTeam)
router.get('/contact', getContact)

// Protected per-section updates
router.put('/hero', authMiddleware, updateHero)
router.put('/about', authMiddleware, updateAbout)
router.put('/stats', authMiddleware, updateStats)
router.put('/services', authMiddleware, updateServices)
router.put('/showreel', authMiddleware, updateShowreel)
router.put('/team', authMiddleware, updateTeam)
router.put('/contact', authMiddleware, updateContact)

// Image upload/delete
router.post('/upload', authMiddleware, upload.single('image'), uploadImage)
router.delete('/upload/:publicId', authMiddleware, deleteImage)

// Seed default content across section collections
router.post('/seed', authMiddleware, seedContent)

export default router
