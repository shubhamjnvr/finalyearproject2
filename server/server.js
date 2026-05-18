/**
 * Express Server Entry Point
 * Initializes Express app, connects to MongoDB, registers all routes,
 * and starts the RAG pipeline.
 */
import express from 'express';
import cors from 'cors';
import config from './config/env.js';
import connectDB from './config/db.js';
import errorHandler from './middleware/errorHandler.js';
import { initializeRAG } from './rag/ragChain.js';

// Route imports
import authRoutes from './routes/authRoutes.js';
import companyRoutes from './routes/companyRoutes.js';
import questionRoutes from './routes/questionRoutes.js';
import testRoutes from './routes/testRoutes.js';
import interviewRoutes from './routes/interviewRoutes.js';
import chatbotRoutes from './routes/chatbotRoutes.js';
import codeRoutes from './routes/codeRoutes.js';
import progressRoutes from './routes/progressRoutes.js';
import adminRoutes from './routes/adminRoutes.js';

// Initialize Express
const app = express();

// ========== MIDDLEWARE ==========
app.use(cors({
  origin: ['http://localhost:5173', 'http://localhost:3000'],
  credentials: true,
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// ========== HEALTH CHECK ==========
app.get('/api/health', (req, res) => {
  res.json({
    success: true,
    message: 'Placement Prep API is running',
    timestamp: new Date().toISOString(),
    environment: config.nodeEnv,
  });
});

// ========== API ROUTES ==========
app.use('/api/auth', authRoutes);
app.use('/api/companies', companyRoutes);
app.use('/api/questions', questionRoutes);
app.use('/api/tests', testRoutes);
app.use('/api/interviews', interviewRoutes);
app.use('/api/chatbot', chatbotRoutes);
app.use('/api/code', codeRoutes);
app.use('/api/progress', progressRoutes);
app.use('/api/admin', adminRoutes);

// ========== 404 HANDLER ==========
app.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.originalUrl}`,
  });
});

// ========== ERROR HANDLER ==========
app.use(errorHandler);

// ========== AUTO SEED FUNCTION ==========
const autoSeed = async () => {
  const User = (await import('./models/User.js')).default;
  const Company = (await import('./models/Company.js')).default;
  const Question = (await import('./models/Question.js')).default;
  const Test = (await import('./models/Test.js')).default;

  // Check if data already exists
  const userCount = await User.countDocuments();
  if (userCount > 0) return;

  console.log('🌱 Auto-seeding database...');

  // Create users
  const admin = await User.create({ name: 'Admin User', email: 'admin@placementprep.com', password: 'admin123', role: 'admin' });
  await User.create({ name: 'Test Student', email: 'student@test.com', password: 'student123', role: 'student' });

  // Create companies
  const companies = await Company.insertMany([
    { name: 'TCS', slug: 'tcs', logo: '🏢', description: 'Tata Consultancy Services - India\'s largest IT services company providing IT services, consulting, and business solutions globally.', industry: 'IT Services & Consulting', recruitmentProcess: [
      { round: 1, name: 'TCS NQT', description: 'Online aptitude test: Numerical, Verbal, Reasoning, Programming. 120 minutes.', duration: '120 min', tips: 'Focus on speed. Practice time & work, percentages.' },
      { round: 2, name: 'Coding Round', description: '1-2 coding questions in C/C++/Java/Python. Easy to medium.', duration: '60 min', tips: 'Focus on string and array problems.' },
      { round: 3, name: 'Technical Interview', description: 'DBMS, OOPS, OS, CN, project discussion.', duration: '30-45 min', tips: 'Know SQL well. Prepare OOPS concepts.' },
      { round: 4, name: 'HR Interview', description: 'Behavioral questions, company knowledge.', duration: '15-20 min', tips: 'Research TCS values and recent news.' },
    ], eligibilityCriteria: { cgpa: 6.0, backlogsAllowed: false, branches: ['CSE', 'IT', 'ECE', 'EEE', 'MECH'] }, salaryPackage: { ctc: '3.36 - 9 LPA', inHand: '25,000 - 65,000/month', role: 'System Engineer / Digital', location: 'Pan India' }, tags: ['IT Services', 'Mass Recruiter', 'Top Employer'], interviewExperiences: [{ title: 'TCS Digital 2024', content: 'NQT was moderate. Coding had string and array problems. Technical focused on DBMS/OOPS.', author: 'Student A', year: 2024, result: 'selected' }] },
    { name: 'Infosys', slug: 'infosys', logo: '🏗️', description: 'Global leader in next-generation digital services and consulting. Known for strong training programs.', industry: 'IT Services & Consulting', recruitmentProcess: [
      { round: 1, name: 'Online Assessment', description: 'Reasoning, Math, Verbal. 80 minutes total.', duration: '80 min', tips: 'Focus on puzzles and logical reasoning.' },
      { round: 2, name: 'Coding Round', description: '2-3 coding questions. Easy to Medium.', duration: '60-80 min', tips: 'Practice array and string problems.' },
      { round: 3, name: 'Technical Interview', description: 'CS fundamentals, projects, pseudo-code.', duration: '40-50 min', tips: 'Be strong in DBMS, OOPS, data structures.' },
      { round: 4, name: 'HR Interview', description: 'Standard behavioral plus Infosys-specific.', duration: '15-20 min', tips: 'Know Infosys founders and CEO.' },
    ], eligibilityCriteria: { cgpa: 6.0, backlogsAllowed: false, branches: ['CSE', 'IT', 'ECE', 'EEE', 'MECH'] }, salaryPackage: { ctc: '3.6 - 12 LPA', inHand: '28,000 - 80,000/month', role: 'System Engineer / Power Programmer', location: 'Bangalore, Pune' }, tags: ['IT Services', 'Mass Recruiter', 'InfyTQ'] },
    { name: 'Wipro', slug: 'wipro', logo: '🌐', description: 'Leading global IT, consulting, and business process services company. Founded by Azim Premji.', industry: 'IT Services & Consulting', recruitmentProcess: [
      { round: 1, name: 'Wipro NLTH', description: 'Aptitude + Essay + Coding. 100-120 minutes.', duration: '120 min', tips: 'Practice essay writing. Aptitude is moderate.' },
      { round: 2, name: 'Technical Interview', description: 'Programming, DBMS, OS, project discussion.', duration: '30-45 min', tips: 'Focus on C/Java and SQL queries.' },
      { round: 3, name: 'HR Interview', description: 'Career goals and company knowledge.', duration: '15-20 min', tips: 'Know Wipro PRID values.' },
    ], eligibilityCriteria: { cgpa: 6.0, backlogsAllowed: false, branches: ['CSE', 'IT', 'ECE', 'EEE', 'MECH'] }, salaryPackage: { ctc: '3.5 - 6.5 LPA', inHand: '22,000 - 45,000/month', role: 'Project Engineer', location: 'Pan India' }, tags: ['IT Services', 'Mass Recruiter'] },
    { name: 'Accenture', slug: 'accenture', logo: '💼', description: 'Global professional services company specializing in IT, consulting, and strategy.', industry: 'Consulting & IT Services', recruitmentProcess: [
      { round: 1, name: 'Cognitive & Technical Assessment', description: 'English, Critical Reasoning, Abstract Reasoning, Technical. 90 minutes.', duration: '90 min', tips: 'Practice abstract reasoning patterns.' },
      { round: 2, name: 'Coding Assessment', description: '2 coding problems in 45 minutes.', duration: '45 min', tips: 'Focus on basic implementation.' },
      { round: 3, name: 'Communication Assessment', description: 'Spoken English and self-intro video.', duration: '15 min', tips: 'Practice speaking clearly.' },
      { round: 4, name: 'Interview', description: 'Combined HR + Technical interview.', duration: '30-40 min', tips: 'Know Accenture culture and values.' },
    ], eligibilityCriteria: { cgpa: 6.5, backlogsAllowed: false, branches: ['CSE', 'IT', 'ECE', 'EEE', 'MECH', 'CIVIL'] }, salaryPackage: { ctc: '4.5 - 12 LPA', inHand: '30,000 - 80,000/month', role: 'ASE / Analyst', location: 'Pan India' }, tags: ['Consulting', 'MNC', 'Mass Recruiter'] },
    { name: 'Cognizant', slug: 'cognizant', logo: '🔷', description: 'Multinational IT services and consulting company. Known for GenC programs for freshers.', industry: 'IT Services & Consulting', recruitmentProcess: [
      { round: 1, name: 'Online Assessment (GenC)', description: 'Aptitude + Logical + Verbal + Coding. 120 minutes.', duration: '120 min', tips: 'Time management is key. Sectional cutoffs apply.' },
      { round: 2, name: 'Technical Interview', description: 'Programming, DBMS, data structures, projects.', duration: '30-40 min', tips: 'SQL queries are almost always asked.' },
      { round: 3, name: 'HR Interview', description: 'Behavioral and situational questions.', duration: '15-20 min', tips: 'Know Cognizant tagline and developments.' },
    ], eligibilityCriteria: { cgpa: 6.0, backlogsAllowed: false, branches: ['CSE', 'IT', 'ECE', 'EEE'] }, salaryPackage: { ctc: '4 - 9 LPA', inHand: '27,000 - 60,000/month', role: 'Programmer Analyst / GenC Elevate', location: 'Chennai, Hyderabad, Pune' }, tags: ['IT Services', 'GenC', 'Mass Recruiter'] },
  ]);

  const tcs = companies[0];
  const infosys = companies[1];

  // Create questions
  const questions = await Question.insertMany([
    { company: tcs._id, type: 'aptitude', category: 'Quantitative', difficulty: 'easy', title: 'Time and Work', description: 'A can complete work in 10 days, B in 15 days. Working together, how many days?', options: ['5 days', '6 days', '7 days', '8 days'], correctAnswer: '6 days', explanation: 'Combined rate = 1/10 + 1/15 = 1/6. Answer: 6 days.', isPYQ: true, year: 2023 },
    { company: tcs._id, type: 'aptitude', category: 'Quantitative', difficulty: 'medium', title: 'Percentage Problem', description: 'Price increased by 20% then decreased by 20%. Net change?', options: ['No change', '4% decrease', '4% increase', '2% decrease'], correctAnswer: '4% decrease', explanation: '100 → 120 → 96. Net = -4%.', isPYQ: true, year: 2023 },
    { company: tcs._id, type: 'aptitude', category: 'Logical', difficulty: 'easy', title: 'Number Series', description: 'Find next: 2, 6, 12, 20, 30, ?', options: ['42', '40', '38', '44'], correctAnswer: '42', explanation: 'Pattern: n(n+1). For n=6: 42.', isPYQ: true, year: 2024 },
    { company: tcs._id, type: 'aptitude', category: 'Quantitative', difficulty: 'medium', title: 'Profit and Loss', description: 'Bought for ₹500, marked up 40%, discount 10%. Profit %?', options: ['26%', '30%', '20%', '25%'], correctAnswer: '26%', explanation: 'MP=700, SP=630, Profit=130, 26%.', isPYQ: true, year: 2024 },
    { company: tcs._id, type: 'coding', category: 'Strings', difficulty: 'easy', title: 'Reverse a String', description: 'Write a function to reverse a string.\n\nInput: "hello"\nOutput: "olleh"', testCases: [{ input: 'hello', expectedOutput: 'olleh', isHidden: false }, { input: 'world', expectedOutput: 'dlrow', isHidden: false }], starterCode: 'function reverseString(str) {\n  // Write your code here\n}', solution: 'function reverseString(str) {\n  return str.split("").reverse().join("");\n}', constraints: '1 <= str.length <= 10^5', isPYQ: true, year: 2023 },
    { company: tcs._id, type: 'coding', category: 'Arrays', difficulty: 'medium', title: 'Two Sum', description: 'Given nums and target, return indices that sum to target.\n\nInput: nums=[2,7,11,15], target=9\nOutput: [0,1]', testCases: [{ input: '[2,7,11,15]\n9', expectedOutput: '[0,1]', isHidden: false }], starterCode: 'function twoSum(nums, target) {\n  // Write your code here\n}', solution: 'function twoSum(nums, target) {\n  const map = {};\n  for(let i=0;i<nums.length;i++) {\n    if(map[target-nums[i]] !== undefined) return [map[target-nums[i]],i];\n    map[nums[i]]=i;\n  }\n}', isPYQ: true, year: 2024 },
    { company: tcs._id, type: 'technical', category: 'OOPS', difficulty: 'easy', title: 'Four Pillars of OOPS', description: 'What are the four pillars of OOP?', options: ['Abstraction, Encapsulation, Inheritance, Polymorphism', 'Abstraction, Compilation, Inheritance, Polymorphism', 'Authentication, Encapsulation, Inheritance, Polymorphism', 'Abstraction, Encapsulation, Integration, Polymorphism'], correctAnswer: 'Abstraction, Encapsulation, Inheritance, Polymorphism', explanation: 'Abstraction, Encapsulation, Inheritance, Polymorphism.' },
    { company: tcs._id, type: 'hr', category: 'Behavioral', difficulty: 'easy', title: 'Tell me about yourself', description: 'How would you introduce yourself?', correctAnswer: 'Structure: Name → Education → Skills → Project → Goals.', explanation: 'Most common opening question.' },
    { company: infosys._id, type: 'aptitude', category: 'Logical', difficulty: 'medium', title: 'Seating Arrangement', description: 'Five friends A,B,C,D,E in a row. A left of B. C between A and D. E at end. Who is middle?', options: ['A', 'B', 'C', 'D'], correctAnswer: 'C', explanation: 'C is always in position 3.', isPYQ: true, year: 2024 },
    { company: infosys._id, type: 'coding', category: 'Arrays', difficulty: 'easy', title: 'Find Maximum', description: 'Find the maximum element.\n\nInput: [3,1,4,1,5,9,2,6]\nOutput: 9', testCases: [{ input: '[3,1,4,1,5,9,2,6]', expectedOutput: '9', isHidden: false }], starterCode: 'function findMax(arr) {\n  // Write your code here\n}', solution: 'function findMax(arr) {\n  return Math.max(...arr);\n}' },
  ]);

  // Create tests
  const tcsAptQ = questions.filter(q => q.company.toString() === tcs._id.toString() && q.type === 'aptitude');
  await Test.insertMany([
    { title: 'TCS NQT Mock Test - Aptitude', company: tcs._id, type: 'aptitude', description: 'Practice mock test based on TCS NQT pattern.', duration: 30, questions: tcsAptQ.map(q => q._id), totalMarks: tcsAptQ.length, passingMarks: Math.ceil(tcsAptQ.length * 0.6) },
    { title: 'TCS Digital - Complete Mock', company: tcs._id, type: 'mixed', description: 'Full mock test for TCS Digital role.', duration: 60, questions: questions.filter(q => q.company.toString() === tcs._id.toString()).slice(0, 7).map(q => q._id), totalMarks: 7, passingMarks: 4 },
  ]);

  console.log('✅ Auto-seed complete! Admin: admin@placementprep.com / admin123');
};

// ========== START SERVER ==========
const startServer = async () => {
  try {
    // Connect to MongoDB
    await connectDB();

    // Auto-seed if needed (in-memory DB or empty DB)
    await autoSeed();

    // Initialize RAG pipeline
    await initializeRAG();

    // Start listening
    app.listen(config.port, () => {
      console.log(`\n🚀 Server running on http://localhost:${config.port}`);
      console.log(`📚 API docs: http://localhost:${config.port}/api/health`);
      console.log(`🌍 Environment: ${config.nodeEnv}\n`);
    });
  } catch (error) {
    console.error('❌ Failed to start server:', error.message);
    process.exit(1);
  }
};

startServer();
