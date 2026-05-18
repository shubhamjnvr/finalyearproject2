# 🎯 AI-Powered Company Specific Placement Preparation Platform

A full-stack platform for students preparing for campus placements. Supports company-specific preparation tracks, mock tests, coding practice, AI-powered chatbot (RAG), and AI mock interviews.

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| **Frontend** | React 18, Vite, Tailwind CSS v4, React Router v6, Axios |
| **Backend** | Express.js, Node.js |
| **Database** | MongoDB, Mongoose |
| **AI/RAG** | Google Gemini API, In-memory Vector Store (upgradeable to ChromaDB) |
| **Auth** | JWT, bcryptjs |
| **Code Execution** | Judge0 API |

## 📁 Project Structure

```
project/
├── server/                     # Express.js Backend
│   ├── config/                 # DB & env configuration
│   ├── controllers/            # Request handlers
│   ├── middleware/              # Auth, admin, error handling
│   ├── models/                 # Mongoose schemas (8 models)
│   ├── routes/                 # API route definitions
│   ├── services/               # AI, interview, code execution
│   ├── rag/                    # RAG pipeline & company data
│   ├── seeds/                  # Database seeding script
│   └── server.js               # Entry point
│
├── client/                     # React Frontend
│   └── src/
│       ├── api/                # Axios configuration
│       ├── components/         # Reusable components
│       ├── context/            # Auth state management
│       ├── pages/              # All application pages
│       └── App.jsx             # Root with routing
│
└── README.md
```

## 🚀 Quick Start

### Prerequisites
- **Node.js** v18+ 
- **MongoDB** running locally or a MongoDB Atlas connection string

### 1. Clone & Install

```bash
# Install backend dependencies
cd server
npm install

# Install frontend dependencies
cd ../client
npm install
```

### 2. Configure Environment

Edit `server/.env` with your settings:
- `MONGODB_URI` — Your MongoDB connection string
- `JWT_SECRET` — A strong secret key
- `GEMINI_API_KEY` — (Optional) Google Gemini API key for AI features
- `JUDGE0_API_KEY` — (Optional) RapidAPI key for code execution

### 3. Seed the Database

```bash
cd server
npm run seed
```

This creates:
- **Admin account**: `admin@placementprep.com` / `admin123`
- **Student account**: `student@test.com` / `student123`
- **5 companies**: TCS, Infosys, Wipro, Accenture, Cognizant
- **16+ questions**: Aptitude, coding, technical, HR
- **3 mock tests**

### 4. Start Development Servers

```bash
# Terminal 1 — Backend (port 5000)
cd server
npm run dev

# Terminal 2 — Frontend (port 5173)
cd client
npm run dev
```

Open **http://localhost:5173** in your browser.

## 📋 Features

### ✅ Authentication
- JWT-based signup/login
- Protected routes (frontend + backend)
- Role-based access (student/admin)
- Password hashing with bcrypt

### 🏢 Company Preparation
- 5 seeded companies with full data
- Recruitment process breakdown per round
- Eligibility criteria, salary packages
- Interview experiences from past candidates

### 📝 Mock Test System
- Timed aptitude tests with auto-submit
- MCQ evaluation with instant scoring
- Detailed result analysis with explanations
- Test history tracking

### 💻 Coding Practice
- Company-specific coding problems
- Built-in code editor with syntax highlighting
- Multiple language support (JS, Python, Java, C++)
- Test case validation (Judge0 API or simulated)

### 🤖 AI Chatbot (RAG)
- Retrieval-Augmented Generation pipeline
- Company documents chunked and embedded
- Cosine similarity vector search
- Context-aware responses from Gemini AI
- Source citations in responses

### 🎤 AI Mock Interview
- HR and Technical interview modes
- AI asks one question at a time
- Per-answer scoring (1-10)
- Final feedback with strengths/improvements
- Conversation history

### 👑 Admin Dashboard
- Platform statistics overview
- User management (list, delete, role change)
- Content management via API

## 🔌 API Endpoints

### Auth
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/signup` | Register |
| POST | `/api/auth/login` | Login |
| GET | `/api/auth/me` | Get profile |
| PUT | `/api/auth/profile` | Update profile |

### Companies
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/companies` | List all |
| GET | `/api/companies/:slug` | Get by slug |
| POST | `/api/companies` | Create (admin) |

### Questions
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/questions?type=coding&company=ID` | Filtered list |
| POST | `/api/questions` | Create (admin) |

### Tests
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/tests` | List tests |
| GET | `/api/tests/:id` | Get with questions |
| POST | `/api/tests/:id/submit` | Submit answers |
| GET | `/api/tests/attempts/history` | Test history |

### AI Features
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/chatbot/message` | RAG chatbot |
| POST | `/api/interviews/start` | Start interview |
| POST | `/api/interviews/:id/respond` | Answer question |
| POST | `/api/code/execute` | Run code |

## 🔑 API Keys (Optional)

The platform works without API keys using mock responses. For full AI:

1. **Gemini API**: Free at [aistudio.google.com/apikey](https://aistudio.google.com/apikey)
2. **Judge0 API**: Free tier at [RapidAPI](https://rapidapi.com/judge0-official/api/judge0-ce)

## 🚢 Deployment

### Backend (e.g., Railway, Render)
1. Set environment variables
2. `npm install && npm start`

### Frontend (e.g., Vercel, Netlify)
1. Set `VITE_API_URL` to your backend URL
2. Build: `npm run build`
3. Deploy the `dist/` folder

### Database (MongoDB Atlas)
1. Create free cluster at [mongodb.com/atlas](https://www.mongodb.com/atlas)
2. Update `MONGODB_URI` in server `.env`

## 📈 Scalability Improvements

- Replace in-memory vector store with **ChromaDB/Pinecone**
- Add **Redis** for session caching
- Implement **WebSocket** for real-time interview
- Add **file upload** for resume parsing
- Integrate **payment gateway** for premium features
- Add **email verification** with Nodemailer
- Implement **rate limiting** for API protection
