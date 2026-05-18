/**
 * Chatbot Routes
 * POST /api/chatbot/message             — Send message to RAG chatbot (protected)
 * GET  /api/chatbot/history             — Get chat history (protected)
 * GET  /api/chatbot/session/:sessionId  — Get specific session (protected)
 */
import { Router } from 'express';
import { sendMessage, getHistory, getSession } from '../controllers/chatbotController.js';
import { protect } from '../middleware/auth.js';

const router = Router();

router.post('/message', protect, sendMessage);
router.get('/history', protect, getHistory);
router.get('/session/:sessionId', protect, getSession);

export default router;
