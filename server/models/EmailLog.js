import mongoose from 'mongoose';

const emailLogSchema = new mongoose.Schema(
  {
    email: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
      index: true,
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Email log address must be valid']
    },
    status: { type: String, enum: ['success', 'failed', 'skipped'], required: true },
    sentAt: { type: Date, default: Date.now }
  },
  { timestamps: true }
);

emailLogSchema.index({ email: 1, status: 1 });

export const EmailLog = mongoose.model('EmailLog', emailLogSchema);
