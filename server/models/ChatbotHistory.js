/**
 * ChatbotHistory Model
 * Stores RAG chatbot conversation history per user session.
 */
import mongoose from 'mongoose';

const chatbotHistorySchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    sessionId: {
      type: String,
      required: true,
    },
    messages: [
      {
        role: {
          type: String,
          enum: ['user', 'assistant'],
          required: true,
        },
        content: {
          type: String,
          required: true,
        },
        sources: {
          type: [String], // References to source documents
          default: [],
        },
        timestamp: {
          type: Date,
          default: Date.now,
        },
      },
    ],
  },
  {
    timestamps: true,
  }
);

chatbotHistorySchema.index({ user: 1, sessionId: 1 });

const ChatbotHistory = mongoose.model('ChatbotHistory', chatbotHistorySchema);
export default ChatbotHistory;
