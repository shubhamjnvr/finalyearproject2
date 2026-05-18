/**
 * Company Model
 * Stores company profiles with recruitment processes and eligibility criteria.
 */
import mongoose from 'mongoose';

const companySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Company name is required'],
      unique: true,
      trim: true,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
    },
    logo: {
      type: String,
      default: '',
    },
    description: {
      type: String,
      required: true,
    },
    industry: {
      type: String,
      default: 'IT Services',
    },
    website: {
      type: String,
      default: '',
    },
    recruitmentProcess: [
      {
        round: { type: Number, required: true },
        name: { type: String, required: true },
        description: { type: String, required: true },
        duration: { type: String, default: '' },
        tips: { type: String, default: '' },
      },
    ],
    eligibilityCriteria: {
      cgpa: { type: Number, default: 6.0 },
      backlogsAllowed: { type: Boolean, default: false },
      branches: { type: [String], default: ['CSE', 'IT', 'ECE', 'EEE', 'MECH'] },
      gap: { type: String, default: 'Max 1 year gap allowed' },
    },
    salaryPackage: {
      ctc: { type: String, default: '' },
      inHand: { type: String, default: '' },
      role: { type: String, default: '' },
      location: { type: String, default: '' },
    },
    tags: {
      type: [String],
      default: [],
    },
    interviewExperiences: [
      {
        title: { type: String },
        content: { type: String },
        author: { type: String, default: 'Anonymous' },
        year: { type: Number },
        result: { type: String, enum: ['selected', 'rejected', 'pending'] },
      },
    ],
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

// Create text index for search
companySchema.index({ name: 'text', description: 'text', tags: 'text' });

const Company = mongoose.model('Company', companySchema);
export default Company;
