/**
 * Question Model
 * Supports aptitude (MCQ), coding, technical, and HR question types.
 * PYQ (Previous Year Question) flagging supported.
 */
import mongoose from 'mongoose';

const questionSchema = new mongoose.Schema(
  {
    company: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Company',
      required: true,
    },
    type: {
      type: String,
      enum: ['aptitude', 'coding', 'technical', 'hr'],
      required: true,
    },
    category: {
      type: String,
      required: true,
      // e.g., "Quantitative", "Logical", "Verbal", "Arrays", "Strings", "DBMS", etc.
    },
    difficulty: {
      type: String,
      enum: ['easy', 'medium', 'hard'],
      default: 'medium',
    },
    title: {
      type: String,
      required: [true, 'Question title is required'],
    },
    description: {
      type: String,
      required: [true, 'Question description is required'],
    },
    // For MCQ-type questions (aptitude, technical, hr)
    options: {
      type: [String],
      default: [],
    },
    correctAnswer: {
      type: mongoose.Schema.Types.Mixed, // String or Number
      default: null,
    },
    explanation: {
      type: String,
      default: '',
    },
    // For coding questions
    testCases: [
      {
        input: { type: String },
        expectedOutput: { type: String },
        isHidden: { type: Boolean, default: false },
      },
    ],
    starterCode: {
      type: String,
      default: '',
    },
    solution: {
      type: String,
      default: '',
    },
    constraints: {
      type: String,
      default: '',
    },
    // PYQ metadata
    isPYQ: {
      type: Boolean,
      default: false,
    },
    year: {
      type: Number,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

// Index for efficient querying
questionSchema.index({ company: 1, type: 1, difficulty: 1 });
questionSchema.index({ isPYQ: 1, company: 1 });

const Question = mongoose.model('Question', questionSchema);
export default Question;
