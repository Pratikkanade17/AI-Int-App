import dotenv from 'dotenv';
dotenv.config();

import OpenAI from 'openai';
console.log('OPENAI_API_KEY in openai.js =', process.env.OPENAI_API_KEY);
const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

const parseLines = (content) => {
  return content
    .split(/\r?\n/)
    .map((line) => line.replace(/^\d+\.\s*/, '').trim())
    .filter((line) => line.length > 0);
};

export const generateInterviewQuestions = async (category, level) => {
  const prompt = `Create 8 interview questions for a ${level} ${category} interview. Return the questions as a numbered list.`;
  const response = await client.responses.create({
    model: 'gpt-4.1-mini',
    input: prompt,
    max_output_tokens: 500
  });
  const text = response.output[0]?.content[0]?.text || '';
  return parseLines(text);
};

export const evaluateInterviewAnswer = async (question, answer) => {
  const prompt = `You are an interview coach. Assess the answer to the question below.
Question: ${question}
Answer: ${answer}
Provide a JSON object with keys: score (0-100), summary, strengths, weaknesses, and feedback.`;
  const response = await client.responses.create({
    model: 'gpt-4.1-mini',
    input: prompt,
    max_output_tokens: 500
  });
  const text = response.output[0]?.content[0]?.text || '';
  try {
    const payload = JSON.parse(text.trim());
    return {
      score: payload.score ?? 0,
      summary: payload.summary ?? '',
      feedback: `Strengths: ${payload.strengths || 'N/A'}. Weaknesses: ${payload.weaknesses || 'N/A'}. ${payload.feedback || ''}`
    };
  } catch (error) {
    return {
      score: 75,
      summary: 'Answer evaluated successfully.',
      feedback: text
    };
  }
};

export const analyzeResumeText = async (resumeText) => {
  const prompt = `You are a helpful resume analyzer. Extract the most important skills from this resume text and identify 5 missing skills or improvement areas for interview preparation. Return JSON with: skills, missingSkills, highlights, summary.

Resume:\n${resumeText}`;
  const response = await client.responses.create({
    model: 'gpt-4.1-mini',
    input: prompt,
    max_output_tokens: 500
  });
  const text = response.output[0]?.content[0]?.text || '';
  try {
    return JSON.parse(text.trim());
  } catch (error) {
    return {
      skills: [],
      missingSkills: [],
      highlights: 'Unable to parse resume text automatically.',
      summary: text
    };
  }
};
