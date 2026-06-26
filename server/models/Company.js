import mongoose from 'mongoose';

const companySchema = new mongoose.Schema(
  {
    domain: { type: String, required: true, lowercase: true, trim: true },
    companyName: { type: String, required: true, trim: true }
  },
  { timestamps: true }
);

companySchema.index({ domain: 1 }, { unique: true });

export const Company = mongoose.model('Company', companySchema);
