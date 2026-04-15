import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';
import './styles/global.css';

// Pages
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Papers from './pages/Papers';
import PaperDetail from './pages/PaperDetail';
import SubmitPaper from './pages/SubmitPaper';
import Reviews from './pages/Reviews';
import ReviewForm from './pages/ReviewForm';
import Conferences from './pages/Conferences';
import ConferenceDetail from './pages/ConferenceDetail';
import Analytics from './pages/Analytics';
import Profile from './pages/Profile';
import AdminPanel from './pages/AdminPanel';
import NotFound from './pages/NotFound';

// Layout
import Layout from './components/Layout';

const PrivateRoute = ({ children, roles }) => {
  const { user, loading } = useAuth();
  if (loading) return <div className="loading-screen"><div className="spinner" /></div>;
  if (!user) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/dashboard" replace />;
  return children;
};

const PublicRoute = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return <div className="loading-screen"><div className="spinner" /></div>;
  if (user) return <Navigate to="/dashboard" replace />;
  return children;
};

function AppRoutes() {
  return (
    <Routes>
      {/* Public */}
      <Route path="/" element={<Navigate to="/dashboard" replace />} />
      <Route path="/login" element={<PublicRoute><Login /></PublicRoute>} />
      <Route path="/register" element={<PublicRoute><Register /></PublicRoute>} />

      {/* Protected */}
      <Route path="/" element={<PrivateRoute><Layout /></PrivateRoute>}>
        <Route path="dashboard" element={<Dashboard />} />
        <Route path="papers" element={<Papers />} />
        <Route path="papers/submit" element={<PrivateRoute roles={['author', 'admin']}><SubmitPaper /></PrivateRoute>} />
        <Route path="papers/:id" element={<PaperDetail />} />
        <Route path="reviews" element={<Reviews />} />
        <Route path="reviews/:paperId" element={<PrivateRoute roles={['reviewer', 'chair', 'admin']}><ReviewForm /></PrivateRoute>} />
        <Route path="conferences" element={<Conferences />} />
        <Route path="conferences/:id" element={<ConferenceDetail />} />
        <Route path="analytics" element={<PrivateRoute roles={['chair', 'admin']}><Analytics /></PrivateRoute>} />
        <Route path="profile" element={<Profile />} />
        <Route path="admin" element={<PrivateRoute roles={['admin']}><AdminPanel /></PrivateRoute>} />
      </Route>

      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

function App() {
  return (
    <AuthProvider>
      <Router>
        <AppRoutes />
        <Toaster
          position="top-right"
          toastOptions={{
            style: {
              background: 'rgba(15, 20, 35, 0.95)',
              color: '#f1f5f9',
              border: '1px solid rgba(255,255,255,0.1)',
              backdropFilter: 'blur(12px)',
              fontFamily: "'Inter', sans-serif",
              fontSize: '14px',
            },
            success: { iconTheme: { primary: '#10b981', secondary: '#fff' } },
            error: { iconTheme: { primary: '#ef4444', secondary: '#fff' } },
          }}
        />
      </Router>
    </AuthProvider>
  );
}

export default App;
