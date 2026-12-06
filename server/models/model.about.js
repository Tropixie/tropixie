import mongoose from 'mongoose'

const aboutImageSchema = new mongoose.Schema({
  url: { type: String, required: true },
  publicId: { type: String, required: true },
  description: { type: String, default: '' },
})

const aboutSchema = new mongoose.Schema(
  {
    images: { type: [aboutImageSchema], default: [] },
    aboutText: { type: [String], default: [] },
    whyChooseUsText: { type: [String], default: [] },
  },
  { timestamps: true }
)

export default mongoose.model('About', aboutSchema)
