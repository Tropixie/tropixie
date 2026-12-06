import mongoose from 'mongoose'

const statSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    subtitle: { type: String, required: true },
    order: { type: Number, default: 0, index: true },
  },
  { timestamps: true }
)

export default mongoose.model('Stat', statSchema)
