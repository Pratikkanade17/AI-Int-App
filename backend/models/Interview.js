import mongoose from 'mongoose';

const interviewSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  category: { type: String, required: true },
  level: { type: String, required: true },
  questions: [{ type: String }],
  score: { type: Number, default: 0 },
  result: { type: String },
  feedback: { type: String },
  createdAt: { type: Date, default: Date.now }
});

export default mongoose.model('Interview', interviewSchema);
