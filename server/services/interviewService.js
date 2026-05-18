/**
 * Interview Service
 * AI-powered mock interview logic.
 * Conducts HR and technical interviews with scoring and feedback.
 */
import { generateResponse } from './aiService.js';

/**
 * HR Interview question bank (used as fallback / prompts)
 */
const HR_QUESTIONS = [
  "Tell me about yourself.",
  "Why do you want to work at {company}?",
  "What are your strengths and weaknesses?",
  "Where do you see yourself in 5 years?",
  "Tell me about a challenging situation you faced and how you handled it.",
  "Why should we hire you?",
  "What do you know about {company}?",
  "How do you handle pressure and stress?",
  "Describe a time when you worked in a team.",
  "Do you have any questions for us?",
];

/**
 * Technical Interview question bank
 */
const TECHNICAL_QUESTIONS = [
  "Explain the concept of Object-Oriented Programming.",
  "What is the difference between a stack and a queue?",
  "Explain the time complexity of common sorting algorithms.",
  "What is a database index and why is it important?",
  "Explain the difference between SQL and NoSQL databases.",
  "What is the difference between TCP and UDP?",
  "Explain the concept of REST APIs.",
  "What are design patterns? Name a few you've used.",
  "Explain the concept of normalization in databases.",
  "What is the difference between process and thread?",
];

/**
 * Generate the first interview question
 */
export const startInterview = async (type, companyName) => {
  const prompt = `You are an interviewer at ${companyName} conducting a ${type} interview. 
Start the interview with a warm greeting and ask your first question. 
Be professional but friendly. Ask only ONE question.
${type === 'hr' ? 'Focus on behavioral and situational questions.' : 'Focus on computer science fundamentals and problem-solving.'}`;

  const response = await generateResponse(prompt);
  return response;
};

/**
 * Evaluate a candidate's answer and ask the next question
 */
export const processAnswer = async (type, companyName, conversationHistory, questionNumber, totalQuestions) => {
  const isLastQuestion = questionNumber >= totalQuestions;

  const historyText = conversationHistory
    .map((m) => `${m.role === 'interviewer' ? 'Interviewer' : 'Candidate'}: ${m.content}`)
    .join('\n');

  const prompt = `You are an interviewer at ${companyName} conducting a ${type} interview.

Conversation so far:
${historyText}

Instructions:
1. Briefly evaluate the candidate's last answer (2-3 sentences). Give a score from 1-10.
2. ${isLastQuestion 
    ? 'This was the last question. Thank the candidate, provide overall feedback, list 2-3 strengths and 2-3 areas for improvement, and give a final score out of 10.' 
    : 'Ask the next question. Ask only ONE question.'}

Format your response as:
**Evaluation:** [Your evaluation of the previous answer]
**Score:** [X/10]
${isLastQuestion 
    ? '**Overall Score:** [X/10]\n**Strengths:**\n- [strength1]\n- [strength2]\n**Areas for Improvement:**\n- [area1]\n- [area2]\n**Final Feedback:** [2-3 sentences of overall feedback]' 
    : '**Next Question:** [Your next question]'}`;

  const response = await generateResponse(prompt);

  // Extract score from response
  const scoreMatch = response.match(/\*\*Score:\*\*\s*(\d+)/);
  const score = scoreMatch ? parseInt(scoreMatch[1]) : 7;

  // Extract overall score for final question
  const overallMatch = response.match(/\*\*Overall Score:\*\*\s*(\d+)/);
  const overallScore = overallMatch ? parseInt(overallMatch[1]) : null;

  return {
    response,
    score,
    overallScore,
    isComplete: isLastQuestion,
  };
};

/**
 * Get a fallback question from the question bank
 */
export const getFallbackQuestion = (type, index, companyName) => {
  const questions = type === 'hr' ? HR_QUESTIONS : TECHNICAL_QUESTIONS;
  const q = questions[index % questions.length];
  return q.replace('{company}', companyName);
};
