import express from 'express';
import Interview from '../models/Interview.js';
import { authenticate } from '../middleware/auth.js';
import { generateInterviewQuestions, evaluateInterviewAnswer } from '../utils/openai.js';

const router = express.Router();

const categories = [
  'Angular', 'React', 'JavaScript', 'TypeScript', 'Node.js', 'Java', 'Spring Boot',
  'SQL', 'MongoDB', 'AWS', 'DevOps', 'HR'
];

router.get('/categories', (req, res) => {
  res.json(categories);
});

router.post('/questions', authenticate, async (req, res, next) => {
  try {
    const { category, level } = req.body;
    if (!category || !level) {
      return res.status(400).json({ message: 'Category and level are required' });
    }
    const questions = await generateInterviewQuestions(category, level);
    const interview = await Interview.create({
      user: req.user._id,
      category,
      level,
      questions,
      feedback: 'Questions generated',
    });
    res.json({ interviewId: interview._id, questions });
  } catch (error) {
    next(error);
  }
});

router.post('/mock', authenticate, async (req, res, next) => {
  try {
    const { interviewId, question, answer } = req.body;
    if (!question || !answer) {
      return res.status(400).json({ message: 'Question and answer are required' });
    }
    const evaluation = await evaluateInterviewAnswer(question, answer);
    let score = evaluation.score;
    if (score < 0) score = 0;
    if (score > 100) score = 100;

    const interview = await Interview.findById(interviewId);
    if (interview) {
      interview.score = score;
      interview.result = evaluation.summary;
      interview.feedback = evaluation.feedback;
      await interview.save();
    }
    res.json(evaluation);
  } catch (error) {
    next(error);
  }
});

router.get('/history', authenticate, async (req, res, next) => {
  try {
    const history = await Interview.find({ user: req.user._id }).sort({ createdAt: -1 }).lean();
    res.json(history);
  } catch (error) {
    next(error);
  }
});

export default router;
