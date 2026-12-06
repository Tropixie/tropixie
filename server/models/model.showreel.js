import mongoose from 'mongoose'

const showreelSchema = new mongoose.Schema(
  {
    youtubeId: { type: String, required: true },
    title: { type: String, default: '' },
    thumbnail: { url: String, publicId: String },
    order: { type: Number, default: 0, index: true },
  },
  { timestamps: true }
)

export default mongoose.model('Showreel', showreelSchema)
