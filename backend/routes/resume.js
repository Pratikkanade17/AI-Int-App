import express from 'express';
import multer from 'multer';
import pdfParse from 'pdf-parse';
import ResumeAnalysis from '../models/ResumeAnalysis.js';
import { authenticate } from '../middleware/auth.js';
import { analyzeResumeText } from '../utils/openai.js';

const upload = multer({ storage: multer.memoryStorage() });
const router = express.Router();

router.post('/upload', authenticate, upload.single('resume'), async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'Resume file is required' });
    }
    const data = await pdfParse(req.file.buffer);
    const text = data.text || '';
    const analysis = await analyzeResumeText(text);
    const record = await ResumeAnalysis.create({
      user: req.user._id,
      rawText: text,
      skills: analysis.skills,
      missingSkills: analysis.missingSkills,
      highlights: analysis.highlights,
      summary: analysis.summary
    });
    res.json(record);
  } catch (error) {
    next(error);
  }
});

router.get('/history', authenticate, async (req, res, next) => {
  try {
    const records = await ResumeAnalysis.find({ user: req.user._id }).sort({ createdAt: -1 }).lean();
    res.json(records);
  } catch (error) {
    next(error);
  }
});

export default router;
