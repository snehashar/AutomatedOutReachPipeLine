import mongoose from 'mongoose';

const contactSchema = new mongoose.Schema(
  {
    companyDomain: { type: String, required: true, lowercase: true, trim: true, index: true },
    name: { type: String, required: true, trim: true },
    designation: { type: String, trim: true },
    linkedinUrl: { type: String, required: true, trim: true },
    email: {
      type: String,
      lowercase: true,
      trim: true,
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Contact email must be valid']
    }
  },
  { timestamps: true }
);

contactSchema.index({ linkedinUrl: 1 }, { unique: true });
contactSchema.index({ email: 1 }, { sparse: true });

export const Contact = mongoose.model('Contact', contactSchema);
