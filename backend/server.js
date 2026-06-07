import dotenv from 'dotenv';
dotenv.config();
console.log('API Key:', process.env.OPENAI_API_KEY);
import express from 'express';
import cors from 'cors';

import connectDatabase from './config/db.js';
import authRoutes from './routes/auth.js';
import interviewRoutes from './routes/interview.js';
import resumeRoutes from './routes/resume.js';
import dashboardRoutes from './routes/dashboard.js';
import { errorHandler } from './middleware/errorHandler.js';

dotenv.config();
connectDatabase();

const app = express();
const PORT = process.env.PORT || 4000;

app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:4200' }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get('/api/health', (req, res) => res.json({ status: 'ok' }));
app.use('/api/auth', authRoutes);
app.use('/api/interview', interviewRoutes);
app.use('/api/resume', resumeRoutes);
app.use('/api/dashboard', dashboardRoutes);

app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`Backend running on http://localhost:${PORT}`);
});
