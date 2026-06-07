import mongoose from 'mongoose';

const resumeAnalysisSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  rawText: { type: String },
  skills: [{ type: String }],
  missingSkills: [{ type: String }],
  highlights: { type: String },
  summary: { type: String },
  createdAt: { type: Date, default: Date.now }
});

export default mongoose.model('ResumeAnalysis', resumeAnalysisSchema);
