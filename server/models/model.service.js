import mongoose from 'mongoose'

const serviceSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    shortDesc: { type: String, default: '' },
    fullDesc: { type: String, default: '' },
    icon: { url: String, publicId: String },
    externalLink: { type: String, default: '' },
    order: { type: Number, default: 0, index: true },
  },
  { timestamps: true }
)

export default mongoose.model('Service', serviceSchema)
