/**
 * Chatbot Controller
 * Handles RAG-powered chatbot interactions.
 */
import ChatbotHistory from '../models/ChatbotHistory.js';
import { queryRAG } from '../rag/ragChain.js';
import { asyncHandler } from '../utils/helpers.js';
import { v4 as uuidv4 } from 'uuid';

/**
 * POST /api/chatbot/message
 * Send a message to the RAG chatbot and get a response
 */
export const sendMessage = asyncHandler(async (req, res) => {
  const { message, sessionId, companyFilter } = req.body;

  if (!message) {
    return res.status(400).json({
      success: false,
      message: 'Message is required',
    });
  }

  const currentSessionId = sessionId || uuidv4();

  // Query RAG pipeline
  const ragResult = await queryRAG(message, companyFilter || null);

  // Save to chat history
  let history = await ChatbotHistory.findOne({
    user: req.user._id,
    sessionId: currentSessionId,
  });

  if (!history) {
    history = new ChatbotHistory({
      user: req.user._id,
      sessionId: currentSessionId,
      messages: [],
    });
  }

  // Add user message
  history.messages.push({
    role: 'user',
    content: message,
    sources: [],
  });

  // Add assistant response
  history.messages.push({
    role: 'assistant',
    content: ragResult.answer,
    sources: ragResult.sources,
  });

  await history.save();

  res.json({
    success: true,
    data: {
      sessionId: currentSessionId,
      response: ragResult.answer,
      sources: ragResult.sources,
      documentsRetrieved: ragResult.documentsRetrieved,
    },
  });
});

/**
 * GET /api/chatbot/history
 * Get user's chatbot history
 */
export const getHistory = asyncHandler(async (req, res) => {
  const sessions = await ChatbotHistory.find({ user: req.user._id })
    .sort({ updatedAt: -1 })
    .limit(20);

  res.json({
    success: true,
    data: { sessions },
  });
});

/**
 * GET /api/chatbot/session/:sessionId
 * Get a specific chat session
 */
export const getSession = asyncHandler(async (req, res) => {
  const session = await ChatbotHistory.findOne({
    user: req.user._id,
    sessionId: req.params.sessionId,
  });

  if (!session) {
    return res.status(404).json({
      success: false,
      message: 'Chat session not found',
    });
  }

  res.json({
    success: true,
    data: { session },
  });
});
