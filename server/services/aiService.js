/**
 * AI Service
 * Wrapper around Google Gemini API for text generation.
 * Falls back to mock responses when API key is not configured.
 */
import { GoogleGenerativeAI } from '@google/generative-ai';
import config from '../config/env.js';

let genAI = null;
let model = null;

/**
 * Initialize Gemini AI client
 */
const initializeAI = () => {
  if (config.geminiApiKey && config.geminiApiKey !== 'your_gemini_api_key_here') {
    genAI = new GoogleGenerativeAI(config.geminiApiKey);
    model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
    console.log('✅ Gemini AI initialized');
    return true;
  }
  console.log('⚠️  Gemini API key not configured. Using mock AI responses.');
  return false;
};

// Initialize on module load
const isAIAvailable = initializeAI();

/**
 * Generate text response from Gemini
 */
export const generateResponse = async (prompt, context = '') => {
  if (!isAIAvailable) {
    return getMockResponse(prompt);
  }

  try {
    const fullPrompt = context ? `${context}\n\n${prompt}` : prompt;
    const result = await model.generateContent(fullPrompt);
    const response = await result.response;
    return response.text();
  } catch (error) {
    console.error('Gemini API error:', error.message);
    return getMockResponse(prompt);
  }
};

/**
 * Generate chat response with history
 */
export const generateChatResponse = async (messages, systemPrompt = '') => {
  if (!isAIAvailable) {
    const lastMessage = messages[messages.length - 1]?.content || '';
    return getMockResponse(lastMessage);
  }

  try {
    const chat = model.startChat({
      history: messages.slice(0, -1).map((m) => ({
        role: m.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: m.content }],
      })),
    });

    const lastMessage = messages[messages.length - 1].content;
    const prompt = systemPrompt ? `${systemPrompt}\n\nUser: ${lastMessage}` : lastMessage;

    const result = await chat.sendMessage(prompt);
    const response = await result.response;
    return response.text();
  } catch (error) {
    console.error('Gemini chat error:', error.message);
    return getMockResponse(messages[messages.length - 1]?.content || '');
  }
};

/**
 * Mock responses for when Gemini API is unavailable
 */
const getMockResponse = (prompt) => {
  const lowerPrompt = prompt.toLowerCase();

  if (lowerPrompt.includes('interview') || lowerPrompt.includes('hr')) {
    return `Great question! Here's a structured approach:\n\n1. **Research the company** - Understand their values, products, and culture\n2. **Practice common questions** - "Tell me about yourself", "Why this company?", "Where do you see yourself in 5 years?"\n3. **Use the STAR method** - Situation, Task, Action, Result for behavioral questions\n4. **Prepare questions to ask** - Shows genuine interest\n\n💡 *Connect your Gemini API key for personalized AI-powered responses!*`;
  }

  if (lowerPrompt.includes('coding') || lowerPrompt.includes('dsa') || lowerPrompt.includes('algorithm')) {
    return `Here's a guide for coding preparation:\n\n1. **Arrays & Strings** - Two pointers, sliding window\n2. **Linked Lists** - Fast/slow pointers, reversal\n3. **Trees & Graphs** - BFS, DFS, traversals\n4. **Dynamic Programming** - Start with basic patterns\n5. **Sorting & Searching** - Binary search variations\n\n📝 Practice consistently and focus on understanding patterns over memorizing solutions.\n\n💡 *Connect your Gemini API key for personalized AI-powered responses!*`;
  }

  if (lowerPrompt.includes('tcs') || lowerPrompt.includes('infosys') || lowerPrompt.includes('wipro')) {
    return `Here's what I know about placement preparation:\n\n**Typical Selection Process:**\n1. Online aptitude test (Quantitative, Logical, Verbal)\n2. Coding round\n3. Technical interview\n4. HR interview\n\n**Key Tips:**\n- Practice aptitude daily\n- Solve previous year questions\n- Prepare core CS subjects\n- Work on communication skills\n\n💡 *Connect your Gemini API key for company-specific detailed responses!*`;
  }

  return `Thank you for your question! I'd love to give you a detailed, AI-powered response.\n\nTo unlock full AI capabilities:\n1. Get a free Gemini API key from https://aistudio.google.com/apikey\n2. Add it to your server/.env file\n3. Restart the server\n\nIn the meantime, explore the platform's mock tests, coding problems, and interview preparation materials!\n\n💡 *The platform is fully functional — AI features just need an API key to provide personalized responses.*`;
};

export default { generateResponse, generateChatResponse };
