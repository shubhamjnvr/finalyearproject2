/**
 * App Component
 * Root component with React Router configuration and layout.
 */
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Navbar from './components/common/Navbar';
import ProtectedRoute from './components/common/ProtectedRoute';

// Pages
import Landing from './pages/Landing';
import Login from './pages/Login';
import Signup from './pages/Signup';
import Dashboard from './pages/Dashboard';
import CompanySelection from './pages/CompanySelection';
import CompanyDetail from './pages/CompanyDetail';
import MockTest from './pages/MockTest';
import CodingPractice from './pages/CodingPractice';
import Chatbot from './pages/Chatbot';
import MockInterview from './pages/MockInterview';
import AdminDashboard from './pages/admin/AdminDashboard';

function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="min-h-screen bg-dark-950">
          <Navbar />
          <Routes>
            {/* Public Routes */}
            <Route path="/" element={<Landing />} />
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />

            {/* Protected Student Routes */}
            <Route path="/dashboard" element={
              <ProtectedRoute><Dashboard /></ProtectedRoute>
            } />
            <Route path="/companies" element={
              <ProtectedRoute><CompanySelection /></ProtectedRoute>
            } />
            <Route path="/companies/:slug" element={
              <ProtectedRoute><CompanyDetail /></ProtectedRoute>
            } />
            <Route path="/tests" element={
              <ProtectedRoute><MockTest /></ProtectedRoute>
            } />
            <Route path="/coding" element={
              <ProtectedRoute><CodingPractice /></ProtectedRoute>
            } />
            <Route path="/chatbot" element={
              <ProtectedRoute><Chatbot /></ProtectedRoute>
            } />
            <Route path="/interview" element={
              <ProtectedRoute><MockInterview /></ProtectedRoute>
            } />

            {/* Admin Routes */}
            <Route path="/admin" element={
              <ProtectedRoute adminOnly><AdminDashboard /></ProtectedRoute>
            } />
          </Routes>
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;
