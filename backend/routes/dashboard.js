import express from 'express';
import Interview from '../models/Interview.js';
import ResumeAnalysis from '../models/ResumeAnalysis.js';
import { authenticate } from '../middleware/auth.js';

const router = express.Router();

router.get('/', authenticate, async (req, res, next) => {
  try {
    const interviews = await Interview.find({ user: req.user._id }).lean();
    const resumeRecords = await ResumeAnalysis.find({ user: req.user._id }).lean();
    const totalInterviews = interviews.length;
    const averageScore = interviews.reduce((sum, item) => sum + (item.score || 0), 0) / Math.max(totalInterviews, 1);
    const categoryCounts = interviews.reduce((map, item) => {
      map[item.category] = (map[item.category] || 0) + 1;
      return map;
    }, {});

    res.json({
      totalInterviews,
      averageScore: Number(averageScore.toFixed(1)),
      recentInterviews: interviews.slice(0, 4),
      categoryCounts,
      resumeCount: resumeRecords.length
    });
  } catch (error) {
    next(error);
  }
});

export default router;
