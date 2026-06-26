import mongoose from 'mongoose';

const pipelineRunSchema = new mongoose.Schema(
  {
    inputDomain: { type: String, required: true, lowercase: true, trim: true },
    status: {
      type: String,
      enum: ['started', 'review-ready', 'sending', 'completed', 'failed', 'cancelled'],
      default: 'started'
    },
    currentStage: { type: String, default: 'started' },
    progress: { type: Number, default: 0, min: 0, max: 100 },
    message: { type: String, default: 'Pipeline created' },
    companies: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Company' }],
    contacts: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Contact' }],
    generatedEmails: [
      {
        contact: { type: mongoose.Schema.Types.ObjectId, ref: 'Contact' },
        to: String,
        subject: String,
        html: String,
        text: String
      }
    ],
    emailLogs: [{ type: mongoose.Schema.Types.ObjectId, ref: 'EmailLog' }],
    error: String
  },
  { timestamps: true }
);

export const PipelineRun = mongoose.model('PipelineRun', pipelineRunSchema);
