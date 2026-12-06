import mongoose from 'mongoose'

const teamSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    role: { type: String, required: true },
    image: { url: String, publicId: String },
    bio: { type: String, default: '' },
    order: { type: Number, default: 0, index: true },
  },
  { timestamps: true }
)

export default mongoose.model('Team', teamSchema)
