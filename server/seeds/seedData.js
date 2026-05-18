/**
 * Database Seed Script
 * Populates MongoDB with realistic company data, questions, and tests.
 * Run with: npm run seed
 */
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import config from '../config/env.js';
import User from '../models/User.js';
import Company from '../models/Company.js';
import Question from '../models/Question.js';
import Test from '../models/Test.js';

const seedDB = async () => {
  try {
    await mongoose.connect(config.mongodbUri);
    console.log('✅ Connected to MongoDB for seeding');

    // Clear existing data
    await Promise.all([
      User.deleteMany({}),
      Company.deleteMany({}),
      Question.deleteMany({}),
      Test.deleteMany({}),
    ]);
    console.log('🗑️  Cleared existing data');

    // ========== CREATE ADMIN USER ==========
    const admin = await User.create({
      name: 'Admin User',
      email: 'admin@placementprep.com',
      password: 'admin123',
      role: 'admin',
    });

    const student = await User.create({
      name: 'Test Student',
      email: 'student@test.com',
      password: 'student123',
      role: 'student',
    });
    console.log('👤 Created admin and test student users');

    // ========== CREATE COMPANIES ==========
    const companies = await Company.insertMany([
      {
        name: 'TCS',
        slug: 'tcs',
        logo: '🏢',
        description: 'Tata Consultancy Services - India\'s largest IT services company. Part of the Tata Group, TCS provides IT services, consulting, and business solutions globally.',
        industry: 'IT Services & Consulting',
        website: 'https://www.tcs.com',
        recruitmentProcess: [
          { round: 1, name: 'TCS NQT', description: 'Online aptitude test covering Numerical, Verbal, Reasoning, and Programming Logic. Duration: 120 minutes.', duration: '120 min', tips: 'Focus on speed and accuracy. Practice time & work, percentages.' },
          { round: 2, name: 'Coding Round', description: '1-2 coding questions in C/C++/Java/Python. Easy to medium difficulty.', duration: '60 min', tips: 'Focus on string manipulation and array problems.' },
          { round: 3, name: 'Technical Interview', description: 'CS fundamentals: DBMS, OOPS, OS, CN, and project discussion.', duration: '30-45 min', tips: 'Know SQL well. Prepare OOPS concepts thoroughly.' },
          { round: 4, name: 'HR Interview', description: 'Behavioral questions, company knowledge, and situational responses.', duration: '15-20 min', tips: 'Research TCS values and recent news.' },
        ],
        eligibilityCriteria: { cgpa: 6.0, backlogsAllowed: false, branches: ['CSE', 'IT', 'ECE', 'EEE', 'MECH'] },
        salaryPackage: { ctc: '3.36 - 9 LPA', inHand: '25,000 - 65,000/month', role: 'System Engineer / Digital Engineer', location: 'Pan India' },
        tags: ['IT Services', 'Mass Recruiter', 'Top Employer'],
        interviewExperiences: [
          { title: 'TCS Digital Interview Experience 2024', content: 'NQT was moderate. Coding had string and array problems. Technical focused on DBMS and OOPS. HR was standard.', author: 'Student A', year: 2024, result: 'selected' },
        ],
      },
      {
        name: 'Infosys',
        slug: 'infosys',
        logo: '🏗️',
        description: 'Infosys is a global leader in next-generation digital services and consulting. Known for strong training programs and the InfyTQ platform.',
        industry: 'IT Services & Consulting',
        website: 'https://www.infosys.com',
        recruitmentProcess: [
          { round: 1, name: 'Online Assessment', description: 'Reasoning (25 min), Mathematical (35 min), Verbal (20 min). Total 80 minutes.', duration: '80 min', tips: 'Focus on puzzles and logical reasoning.' },
          { round: 2, name: 'Coding Round', description: '2-3 coding questions in 60-80 minutes. Easy to Medium difficulty.', duration: '60-80 min', tips: 'Practice array and string problems.' },
          { round: 3, name: 'Technical Interview', description: 'CS fundamentals, projects, and pseudo-code writing.', duration: '40-50 min', tips: 'Be strong in DBMS, OOPS, data structures.' },
          { round: 4, name: 'HR Interview', description: 'Standard behavioral questions plus Infosys-specific questions.', duration: '15-20 min', tips: 'Know Infosys founders and CEO.' },
        ],
        eligibilityCriteria: { cgpa: 6.0, backlogsAllowed: false, branches: ['CSE', 'IT', 'ECE', 'EEE', 'MECH'] },
        salaryPackage: { ctc: '3.6 - 12 LPA', inHand: '28,000 - 80,000/month', role: 'System Engineer / Power Programmer', location: 'Bangalore, Pune, Hyderabad' },
        tags: ['IT Services', 'Mass Recruiter', 'InfyTQ'],
        interviewExperiences: [
          { title: 'Infosys SP Interview 2024', content: 'Online test had puzzles in reasoning. Coding was moderate. Technical asked OOPS with code examples.', author: 'Student B', year: 2024, result: 'selected' },
        ],
      },
      {
        name: 'Wipro',
        slug: 'wipro',
        logo: '🌐',
        description: 'Wipro is a leading global IT, consulting, and business process services company. Founded by Azim Premji.',
        industry: 'IT Services & Consulting',
        website: 'https://www.wipro.com',
        recruitmentProcess: [
          { round: 1, name: 'Wipro NLTH', description: 'Aptitude + Written Communication (Essay) + Coding. Total 100-120 minutes.', duration: '120 min', tips: 'Practice essay writing. Aptitude is moderate.' },
          { round: 2, name: 'Technical Interview', description: 'Programming, DBMS, OS, and project discussion.', duration: '30-45 min', tips: 'Focus on C/Java and SQL queries.' },
          { round: 3, name: 'HR Interview', description: 'Standard questions about career goals and company knowledge.', duration: '15-20 min', tips: 'Know Wipro PRID values.' },
        ],
        eligibilityCriteria: { cgpa: 6.0, backlogsAllowed: false, branches: ['CSE', 'IT', 'ECE', 'EEE', 'MECH'] },
        salaryPackage: { ctc: '3.5 - 6.5 LPA', inHand: '22,000 - 45,000/month', role: 'Project Engineer', location: 'Pan India' },
        tags: ['IT Services', 'Mass Recruiter'],
        interviewExperiences: [],
      },
      {
        name: 'Accenture',
        slug: 'accenture',
        logo: '💼',
        description: 'Accenture is a global professional services company specializing in IT, consulting, and strategy. Headquartered in Dublin, Ireland.',
        industry: 'Consulting & IT Services',
        website: 'https://www.accenture.com',
        recruitmentProcess: [
          { round: 1, name: 'Cognitive & Technical Assessment', description: 'English, Critical Reasoning, Abstract Reasoning, Technical. 90 minutes.', duration: '90 min', tips: 'Practice abstract reasoning and pattern recognition.' },
          { round: 2, name: 'Coding Assessment', description: '2 coding problems in 45 minutes.', duration: '45 min', tips: 'Focus on basic implementation problems.' },
          { round: 3, name: 'Communication Assessment', description: 'Spoken English test and self-introduction video.', duration: '15 min', tips: 'Practice speaking clearly and confidently.' },
          { round: 4, name: 'Interview', description: 'Combined HR + Technical interview.', duration: '30-40 min', tips: 'Know about Accenture\'s culture and values.' },
        ],
        eligibilityCriteria: { cgpa: 6.5, backlogsAllowed: false, branches: ['CSE', 'IT', 'ECE', 'EEE', 'MECH', 'CIVIL'] },
        salaryPackage: { ctc: '4.5 - 12 LPA', inHand: '30,000 - 80,000/month', role: 'ASE / Analyst', location: 'Pan India' },
        tags: ['Consulting', 'MNC', 'Mass Recruiter'],
        interviewExperiences: [],
      },
      {
        name: 'Cognizant',
        slug: 'cognizant',
        logo: '🔷',
        description: 'Cognizant is a multinational IT services and consulting company. Known for GenC programs for freshers.',
        industry: 'IT Services & Consulting',
        website: 'https://www.cognizant.com',
        recruitmentProcess: [
          { round: 1, name: 'Online Assessment (GenC)', description: 'Aptitude + Logical + Verbal + Automata (Coding). 120 minutes.', duration: '120 min', tips: 'Time management is key. Sectional cutoffs apply.' },
          { round: 2, name: 'Technical Interview', description: 'Programming, DBMS, data structures, and project discussion.', duration: '30-40 min', tips: 'SQL queries are almost always asked.' },
          { round: 3, name: 'HR Interview', description: 'Behavioral and situational questions.', duration: '15-20 min', tips: 'Know Cognizant tagline and recent developments.' },
        ],
        eligibilityCriteria: { cgpa: 6.0, backlogsAllowed: false, branches: ['CSE', 'IT', 'ECE', 'EEE'] },
        salaryPackage: { ctc: '4 - 9 LPA', inHand: '27,000 - 60,000/month', role: 'Programmer Analyst / GenC Elevate', location: 'Chennai, Hyderabad, Pune' },
        tags: ['IT Services', 'GenC', 'Mass Recruiter'],
        interviewExperiences: [],
      },
    ]);
    console.log(`🏢 Created ${companies.length} companies`);

    // ========== CREATE QUESTIONS ==========
    const tcs = companies[0];
    const infosys = companies[1];

    const questions = await Question.insertMany([
      // ----- TCS Aptitude Questions -----
      {
        company: tcs._id, type: 'aptitude', category: 'Quantitative', difficulty: 'easy',
        title: 'Time and Work Problem',
        description: 'A can complete a work in 10 days and B can complete the same work in 15 days. If they work together, in how many days will the work be completed?',
        options: ['5 days', '6 days', '7 days', '8 days'],
        correctAnswer: '6 days', explanation: 'A\'s rate = 1/10, B\'s rate = 1/15. Combined = 1/10 + 1/15 = 5/30 = 1/6. So 6 days.',
        isPYQ: true, year: 2023,
      },
      {
        company: tcs._id, type: 'aptitude', category: 'Quantitative', difficulty: 'medium',
        title: 'Percentage Problem',
        description: 'If the price of an item is increased by 20% and then decreased by 20%, what is the net percentage change?',
        options: ['No change', '4% decrease', '4% increase', '2% decrease'],
        correctAnswer: '4% decrease', explanation: 'Let price = 100. After 20% increase = 120. After 20% decrease of 120 = 120 - 24 = 96. Net change = -4%.',
        isPYQ: true, year: 2023,
      },
      {
        company: tcs._id, type: 'aptitude', category: 'Logical', difficulty: 'easy',
        title: 'Number Series',
        description: 'Find the next number in the series: 2, 6, 12, 20, 30, ?',
        options: ['42', '40', '38', '44'],
        correctAnswer: '42', explanation: 'Differences: 4, 6, 8, 10, 12. Pattern: n(n+1). For n=6: 6×7 = 42.',
        isPYQ: true, year: 2024,
      },
      {
        company: tcs._id, type: 'aptitude', category: 'Verbal', difficulty: 'easy',
        title: 'Sentence Correction',
        description: 'Choose the grammatically correct sentence:',
        options: [
          'Each of the students have completed their assignment.',
          'Each of the students has completed his assignment.',
          'Each of the students have completed his assignment.',
          'Each of the student has completed their assignment.',
        ],
        correctAnswer: 'Each of the students has completed his assignment.',
        explanation: '"Each" is singular, so it takes "has" (singular verb) and "his" (singular pronoun).',
        isPYQ: false,
      },
      {
        company: tcs._id, type: 'aptitude', category: 'Quantitative', difficulty: 'medium',
        title: 'Profit and Loss',
        description: 'A shopkeeper buys an article for ₹500 and marks it up by 40%. He then gives a discount of 10%. What is his profit percentage?',
        options: ['26%', '30%', '20%', '25%'],
        correctAnswer: '26%',
        explanation: 'MP = 500 × 1.4 = 700. SP = 700 × 0.9 = 630. Profit = 130. Profit% = (130/500) × 100 = 26%.',
        isPYQ: true, year: 2024,
      },
      // ----- TCS Coding Questions -----
      {
        company: tcs._id, type: 'coding', category: 'Strings', difficulty: 'easy',
        title: 'Reverse a String',
        description: 'Write a function that takes a string as input and returns the reversed string.\n\nExample:\nInput: "hello"\nOutput: "olleh"',
        testCases: [
          { input: 'hello', expectedOutput: 'olleh', isHidden: false },
          { input: 'world', expectedOutput: 'dlrow', isHidden: false },
          { input: 'a', expectedOutput: 'a', isHidden: true },
        ],
        starterCode: 'function reverseString(str) {\n  // Write your code here\n}',
        solution: 'function reverseString(str) {\n  return str.split("").reverse().join("");\n}',
        constraints: '1 <= str.length <= 10^5',
        isPYQ: true, year: 2023,
      },
      {
        company: tcs._id, type: 'coding', category: 'Arrays', difficulty: 'medium',
        title: 'Two Sum',
        description: 'Given an array of integers nums and an integer target, return indices of the two numbers such that they add up to target.\n\nExample:\nInput: nums = [2,7,11,15], target = 9\nOutput: [0,1]\nExplanation: nums[0] + nums[1] = 2 + 7 = 9',
        testCases: [
          { input: '[2,7,11,15]\n9', expectedOutput: '[0,1]', isHidden: false },
          { input: '[3,2,4]\n6', expectedOutput: '[1,2]', isHidden: false },
        ],
        starterCode: 'function twoSum(nums, target) {\n  // Write your code here\n}',
        solution: 'function twoSum(nums, target) {\n  const map = {};\n  for (let i = 0; i < nums.length; i++) {\n    const complement = target - nums[i];\n    if (map[complement] !== undefined) return [map[complement], i];\n    map[nums[i]] = i;\n  }\n  return [];\n}',
        constraints: '2 <= nums.length <= 10^4',
        isPYQ: true, year: 2024,
      },
      {
        company: tcs._id, type: 'coding', category: 'Strings', difficulty: 'medium',
        title: 'Palindrome Check',
        description: 'Write a function to check if a given string is a palindrome (reads same forwards and backwards). Ignore case and non-alphanumeric characters.\n\nExample:\nInput: "A man, a plan, a canal: Panama"\nOutput: true',
        testCases: [
          { input: 'A man, a plan, a canal: Panama', expectedOutput: 'true', isHidden: false },
          { input: 'race a car', expectedOutput: 'false', isHidden: false },
        ],
        starterCode: 'function isPalindrome(s) {\n  // Write your code here\n}',
        solution: 'function isPalindrome(s) {\n  const cleaned = s.toLowerCase().replace(/[^a-z0-9]/g, "");\n  return cleaned === cleaned.split("").reverse().join("");\n}',
        constraints: '1 <= s.length <= 2 * 10^5',
      },
      // ----- TCS Technical Questions -----
      {
        company: tcs._id, type: 'technical', category: 'DBMS', difficulty: 'medium',
        title: 'What is Normalization?',
        description: 'Explain normalization in databases. What are the different normal forms?',
        options: [],
        correctAnswer: 'Normalization is the process of organizing data to minimize redundancy. Normal forms: 1NF (atomic values), 2NF (no partial dependency), 3NF (no transitive dependency), BCNF (every determinant is a candidate key).',
        explanation: 'Normalization reduces data redundancy and improves data integrity by structuring tables properly.',
      },
      {
        company: tcs._id, type: 'technical', category: 'OOPS', difficulty: 'easy',
        title: 'Four Pillars of OOPS',
        description: 'What are the four pillars of Object-Oriented Programming?',
        options: [
          'Abstraction, Encapsulation, Inheritance, Polymorphism',
          'Abstraction, Compilation, Inheritance, Polymorphism',
          'Authentication, Encapsulation, Inheritance, Polymorphism',
          'Abstraction, Encapsulation, Integration, Polymorphism',
        ],
        correctAnswer: 'Abstraction, Encapsulation, Inheritance, Polymorphism',
        explanation: 'The four pillars are: Abstraction (hiding complexity), Encapsulation (data hiding), Inheritance (code reuse), Polymorphism (many forms).',
      },
      // ----- TCS HR Questions -----
      {
        company: tcs._id, type: 'hr', category: 'Behavioral', difficulty: 'easy',
        title: 'Tell me about yourself',
        description: 'How would you introduce yourself in an interview? Prepare a 2-minute introduction covering education, skills, projects, and interests.',
        correctAnswer: 'Structure: Name → Education → Technical Skills → Key Project → Achievements → Career Goals → Personal Interests. Keep it concise and relevant.',
        explanation: 'This is the most common opening question. Have a polished 90-second answer ready.',
      },
      {
        company: tcs._id, type: 'hr', category: 'Company-Specific', difficulty: 'easy',
        title: 'Why do you want to join TCS?',
        description: 'Why do you want to work at TCS specifically? What attracts you to this company?',
        correctAnswer: 'Mention TCS\'s global presence, strong training programs, diverse project opportunities, Tata brand values, and career growth. Relate to your goals.',
        explanation: 'Research the company before the interview. Mention specific programs or values.',
      },
      // ----- Infosys Questions -----
      {
        company: infosys._id, type: 'aptitude', category: 'Logical', difficulty: 'medium',
        title: 'Puzzle - Seating Arrangement',
        description: 'Five friends A, B, C, D, E are sitting in a row. A is to the left of B. C is between A and D. E is at one of the ends. Who is in the middle?',
        options: ['A', 'B', 'C', 'D'],
        correctAnswer: 'C', explanation: 'Arrangement: E, A, C, D, B or B, D, C, A, E. C is always in the middle (position 3).',
        isPYQ: true, year: 2024,
      },
      {
        company: infosys._id, type: 'coding', category: 'Arrays', difficulty: 'easy',
        title: 'Find Maximum Element',
        description: 'Write a function to find the maximum element in an array.\n\nExample:\nInput: [3, 1, 4, 1, 5, 9, 2, 6]\nOutput: 9',
        testCases: [
          { input: '[3,1,4,1,5,9,2,6]', expectedOutput: '9', isHidden: false },
          { input: '[1]', expectedOutput: '1', isHidden: false },
        ],
        starterCode: 'function findMax(arr) {\n  // Write your code here\n}',
        solution: 'function findMax(arr) {\n  return Math.max(...arr);\n}',
        constraints: '1 <= arr.length <= 10^5',
      },
      {
        company: infosys._id, type: 'coding', category: 'Strings', difficulty: 'medium',
        title: 'Anagram Check',
        description: 'Write a function to check if two strings are anagrams of each other.\n\nExample:\nInput: "listen", "silent"\nOutput: true',
        testCases: [
          { input: 'listen\nsilent', expectedOutput: 'true', isHidden: false },
          { input: 'hello\nworld', expectedOutput: 'false', isHidden: false },
        ],
        starterCode: 'function isAnagram(s1, s2) {\n  // Write your code here\n}',
        solution: 'function isAnagram(s1, s2) {\n  return s1.split("").sort().join("") === s2.split("").sort().join("");\n}',
      },
      {
        company: infosys._id, type: 'technical', category: 'OOPS', difficulty: 'medium',
        title: 'Difference between Abstract Class and Interface',
        description: 'What is the difference between an abstract class and an interface in Java?',
        options: [],
        correctAnswer: 'Abstract class can have both abstract and concrete methods, can have constructors, and supports single inheritance. Interface has only abstract methods (before Java 8), no constructors, and supports multiple inheritance.',
        explanation: 'Use abstract class for IS-A relationship with shared code. Use interface for defining contracts.',
      },
    ]);
    console.log(`❓ Created ${questions.length} questions`);

    // ========== CREATE TESTS ==========
    const tcsAptitudeQuestions = questions.filter(
      (q) => q.company.toString() === tcs._id.toString() && q.type === 'aptitude'
    );

    const tests = await Test.insertMany([
      {
        title: 'TCS NQT Mock Test - Aptitude',
        company: tcs._id,
        type: 'aptitude',
        description: 'Practice mock test based on TCS NQT pattern. Covers Quantitative, Logical, and Verbal ability.',
        duration: 30,
        questions: tcsAptitudeQuestions.map((q) => q._id),
        totalMarks: tcsAptitudeQuestions.length,
        passingMarks: Math.ceil(tcsAptitudeQuestions.length * 0.6),
      },
      {
        title: 'TCS Digital - Complete Mock Test',
        company: tcs._id,
        type: 'mixed',
        description: 'Full mock test for TCS Digital role covering aptitude and technical questions.',
        duration: 60,
        questions: questions
          .filter((q) => q.company.toString() === tcs._id.toString())
          .slice(0, 8)
          .map((q) => q._id),
        totalMarks: 8,
        passingMarks: 5,
      },
      {
        title: 'Infosys SP - Aptitude & Reasoning',
        company: infosys._id,
        type: 'aptitude',
        description: 'Mock test based on Infosys SP recruitment pattern.',
        duration: 25,
        questions: questions
          .filter((q) => q.company.toString() === infosys._id.toString() && q.type === 'aptitude')
          .map((q) => q._id),
        totalMarks: 1,
        passingMarks: 1,
      },
    ]);
    console.log(`📝 Created ${tests.length} tests`);

    // Update student's selected company
    await User.findByIdAndUpdate(student._id, { selectedCompany: tcs._id });

    console.log('\n🎉 Database seeded successfully!');
    console.log('──────────────────────────────');
    console.log('Admin login:   admin@placementprep.com / admin123');
    console.log('Student login: student@test.com / student123');
    console.log('──────────────────────────────\n');

    process.exit(0);
  } catch (error) {
    console.error('❌ Seeding error:', error);
    process.exit(1);
  }
};

seedDB();
