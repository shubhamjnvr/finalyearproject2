/**
 * Progress Model
 * Tracks per-student, per-company preparation progress.
 */
import mongoose from 'mongoose';

const progressSchema = new mongoose.Schema(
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
    aptitudeScore: {
      type: Number, // Average percentage
      default: 0,
    },
    codingSolved: {
      type: Number,
      default: 0,
    },
    testsCompleted: {
      type: Number,
      default: 0,
    },
    testsAvgScore: {
      type: Number,
      default: 0,
    },
    interviewsCompleted: {
      type: Number,
      default: 0,
    },
    interviewsAvgScore: {
      type: Number,
      default: 0,
    },
    questionsAttempted: {
      type: Number,
      default: 0,
    },
    totalStudyTime: {
      type: Number, // minutes
      default: 0,
    },
    lastActive: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

// One progress record per user per company
progressSchema.index({ user: 1, company: 1 }, { unique: true });

const Progress = mongoose.model('Progress', progressSchema);
export default Progress;
