// App.js — Routing & Layout Root — Warm Pink Theme
import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';

import Layout from './components/layout/Layout';
import PublicLayout from './components/layout/PublicLayout';

import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import Dashboard from './pages/Dashboard';
import StudentsPage from './pages/StudentsPage';
import StudentDetail from './pages/StudentDetail';
import PredictPage from './pages/PredictPage';
import AnalyticsPage from './pages/AnalyticsPage';
import AddStudentPage from './pages/AddStudentPage';
import MyProfilePage from './pages/MyProfilePage';
import AdminPage from './pages/AdminPage';
import FeedbackPage from './pages/FeedbackPage';
import ConnectPage from './pages/ConnectPage';
import StudentFeedbackPage from './pages/StudentFeedbackPage';

import LandingPage from './pages/LandingPage';
import AboutPage from './pages/AboutPage';
import FeaturesPage from './pages/FeaturesPage';
import VisionPage from './pages/VisionPage';
import AnonymousPage from './pages/AnonymousPage';
import PredictionGuide from './pages/PredictionGuide';

// ── Route Guard ──
const PrivateRoute = ({ children, roles }) => {
  const { user, loading } = useAuth();

  if (loading) return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh', background: 'var(--primary-light)' }}>
      <div style={{ width: 40, height: 40, border: '3px solid var(--primary-light)', borderTop: '3px solid var(--primary)', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
    </div>
  );

  if (!user) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/dashboard" replace />;

  return children;
};

const PublicRoute = ({ children }) => {
  const { user } = useAuth();
  if (user) {
    return <Navigate to={user.role === 'admin' ? '/admin' : '/dashboard'} replace />;
  }
  return children;
};

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Toaster
          position="top-right"
          toastOptions={{
            style: {
              background: 'rgba(255,255,255,0.95)',
              backdropFilter: 'blur(12px)',
              color: 'var(--text-dark, #2C1E26)',
              border: '1px solid var(--primary-light, #FCE4EC)',
              fontFamily: "'Outfit', sans-serif",
              fontSize: 13,
              borderRadius: 12,
              boxShadow: '0 8px 32px rgba(240,98,146,0.15)',
            },
            success: { iconTheme: { primary: '#27AE60', secondary: '#FCE4EC' } },
            error: { iconTheme: { primary: '#D81B60', secondary: '#FCE4EC' } },
          }}
        />

        <Routes>

          {/* ── ALL public pages (nav + footer) ── */}
          <Route element={<PublicLayout />}>
            <Route path="/" element={<LandingPage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/features" element={<FeaturesPage />} />
            <Route path="/vision" element={<VisionPage />} />
            <Route path="/how-it-works" element={<PredictionGuide />} />
            <Route path="/try" element={<AnonymousPage />} />
            {/* Login & Register also get navbar + footer */}
            <Route path="/login" element={<PublicRoute><LoginPage /></PublicRoute>} />
            <Route path="/register" element={<PublicRoute><RegisterPage /></PublicRoute>} />
          </Route>

          {/* ── Protected App Shell ── */}
          <Route element={<PrivateRoute><Layout /></PrivateRoute>}>
            <Route path="/dashboard" element={<Dashboard />} />

            {/* Student-only */}
            <Route path="/my-profile" element={<PrivateRoute roles={['student']}><MyProfilePage /></PrivateRoute>} />
            <Route path="/feedback/inbox" element={<PrivateRoute roles={['student']}><StudentFeedbackPage /></PrivateRoute>} />

            {/* Teacher/Admin */}
            <Route path="/students" element={<PrivateRoute roles={['teacher', 'admin']}><StudentsPage /></PrivateRoute>} />
            <Route path="/students/add" element={<PrivateRoute roles={['teacher', 'admin']}><AddStudentPage /></PrivateRoute>} />
            <Route path="/students/:id" element={<PrivateRoute roles={['teacher', 'admin']}><StudentDetail /></PrivateRoute>} />
            <Route path="/feedback" element={<PrivateRoute roles={['teacher', 'admin']}><FeedbackPage /></PrivateRoute>} />

            {/* All roles */}
            <Route path="/analytics" element={<AnalyticsPage />} />
            <Route path="/connect" element={<ConnectPage />} />
            <Route path="/predict/:id" element={<PredictPage />} />

            {/* Admin */}
            <Route path="/admin" element={<PrivateRoute roles={['admin']}><AdminPage /></PrivateRoute>} />
          </Route>

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />

        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}