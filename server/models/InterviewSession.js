/**
 * InterviewSession Model
 * Tracks AI mock interview conversations with scoring and feedback.
 */
import mongoose from 'mongoose';

const interviewSessionSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    company: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Company',
      required: true,
    },
    type: {
      type: String,
      enum: ['hr', 'technical'],
      required: true,
    },
    messages: [
      {
        role: {
          type: String,
          enum: ['interviewer', 'candidate', 'system'],
          required: true,
        },
        content: {
          type: String,
          required: true,
        },
        timestamp: {
          type: Date,
          default: Date.now,
        },
        score: {
          type: Number, // Per-answer score (1-10), only for candidate messages
          default: null,
        },
        feedback: {
          type: String, // Per-answer feedback
          default: '',
        },
      },
    ],
    questionsAsked: {
      type: Number,
      default: 0,
    },
    totalQuestions: {
      type: Number,
      default: 8, // Default interview length
    },
    overallScore: {
      type: Number, // Final score 1-10
      default: null,
    },
    feedback: {
      type: String, // AI-generated summary
      default: '',
    },
    strengths: {
      type: [String],
      default: [],
    },
    improvements: {
      type: [String],
      default: [],
    },
    status: {
      type: String,
      enum: ['in_progress', 'completed'],
      default: 'in_progress',
    },
  },
  {
    timestamps: true,
  }
);

interviewSessionSchema.index({ user: 1, status: 1 });

const InterviewSession = mongoose.model('InterviewSession', interviewSessionSchema);
export default InterviewSession;
