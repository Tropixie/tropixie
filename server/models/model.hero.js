import mongoose from 'mongoose'

const heroSchema = new mongoose.Schema(
  {
    youtubeId: { type: String, default: '' },
  },
  { timestamps: true }
)

export default mongoose.model('Hero', heroSchema)
