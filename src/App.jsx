import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './contexts/AuthContext'
import { useState, lazy, Suspense } from 'react'

// Lazy load pages for better performance
const LandingPage = lazy(() => import('./pages/LandingPage'))
const LoginPage = lazy(() => import('./pages/LoginPage'))
const SignupPage = lazy(() => import('./pages/SignupPage'))
const Dashboard = lazy(() => import('./pages/Dashboard'))
const ContentGenerator = lazy(() => import('./pages/ContentGenerator'))
const TemplatesPage = lazy(() => import('./pages/TemplatesPage'))
const ContentHistory = lazy(() => import('./pages/ContentHistory'))
const CalendarPage = lazy(() => import('./pages/CalendarPage'))
const RepurposePage = lazy(() => import('./pages/RepurposePage'))
const DocumentEditor = lazy(() => import('./pages/DocumentEditor'))
const SettingsPage = lazy(() => import('./pages/SettingsPage'))
const PricingPage = lazy(() => import('./pages/PricingPage'))
const PrivacyPage = lazy(() => import('./pages/PrivacyPage'))
const TermsPage = lazy(() => import('./pages/TermsPage'))
const ForgotPasswordPage = lazy(() => import('./pages/ForgotPasswordPage'))
const ResetPasswordPage = lazy(() => import('./pages/ResetPasswordPage'))
const AiHumanizerPage = lazy(() => import('./pages/AiHumanizerPage'))

// Loading spinner component
function LoadingScreen() {
  return (
    <div className="loading-screen">
      <div className="loading-screen__spinner">
        <div className="loading-screen__dot"></div>
        <div className="loading-screen__dot"></div>
        <div className="loading-screen__dot"></div>
      </div>
      <p className="loading-screen__text">Loading...</p>
      <style>{`
        .loading-screen {
          min-height: 100vh;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          background: var(--bg-primary);
          gap: var(--space-4);
        }
        .loading-screen__spinner {
          display: flex;
          gap: 8px;
        }
        .loading-screen__dot {
          width: 12px;
          height: 12px;
          border-radius: 50%;
          background: var(--accent-primary);
          animation: loadingBounce 1.4s infinite ease-in-out both;
        }
        .loading-screen__dot:nth-child(1) { animation-delay: -0.32s; }
        .loading-screen__dot:nth-child(2) { animation-delay: -0.16s; }
        .loading-screen__dot:nth-child(3) { animation-delay: 0s; }
        @keyframes loadingBounce {
          0%, 80%, 100% { transform: scale(0); opacity: 0.5; }
          40% { transform: scale(1); opacity: 1; }
        }
        .loading-screen__text {
          color: var(--text-muted);
          font-size: var(--text-sm);
        }
      `}</style>
    </div>
  )
}

// Protected route wrapper — redirects to login if not authenticated
function ProtectedRoute({ children }) {
  const { isAuthenticated, loading } = useAuth()

  if (loading) return <LoadingScreen />
  if (!isAuthenticated) return <Navigate to="/login" replace />

  return children
}

// Public route — redirects to dashboard if already logged in
function PublicRoute({ children }) {
  const { isAuthenticated, loading } = useAuth()

  if (loading) return <LoadingScreen />
  if (isAuthenticated) return <Navigate to="/dashboard" replace />

  return children
}

// Dashboard layout wrapper with sidebar
function DashboardLayout({ children }) {
  return (
    <div className="page--dashboard">
      {children}
    </div>
  )
}

function AppRoutes() {
  return (
    <Suspense fallback={<LoadingScreen />}>
      <Routes>
        {/* Public routes */}
        <Route path="/" element={<LandingPage />} />
        <Route path="/pricing" element={<PricingPage />} />
        <Route path="/privacy" element={<PrivacyPage />} />
        <Route path="/terms" element={<TermsPage />} />
        <Route path="/tools/ai-humanizer" element={<AiHumanizerPage />} />
        <Route path="/ai-humanizer" element={<Navigate to="/tools/ai-humanizer" replace />} />

        {/* Auth routes */}
        <Route path="/login" element={
          <PublicRoute><LoginPage /></PublicRoute>
        } />
        <Route path="/signup" element={
          <PublicRoute><SignupPage /></PublicRoute>
        } />
        <Route path="/forgot-password" element={
          <PublicRoute><ForgotPasswordPage /></PublicRoute>
        } />
        <Route path="/reset-password" element={
          <ResetPasswordPage />
        } />

        {/* Protected dashboard routes */}
        <Route path="/dashboard" element={
          <ProtectedRoute>
            <DashboardLayout><Dashboard /></DashboardLayout>
          </ProtectedRoute>
        } />
        <Route path="/create" element={
          <ProtectedRoute>
            <DashboardLayout><ContentGenerator /></DashboardLayout>
          </ProtectedRoute>
        } />
        <Route path="/editor" element={
          <ProtectedRoute>
            <DashboardLayout><DocumentEditor /></DashboardLayout>
          </ProtectedRoute>
        } />
        <Route path="/templates" element={
          <ProtectedRoute>
            <DashboardLayout><TemplatesPage /></DashboardLayout>
          </ProtectedRoute>
        } />
        <Route path="/history" element={
          <ProtectedRoute>
            <DashboardLayout><ContentHistory /></DashboardLayout>
          </ProtectedRoute>
        } />
        <Route path="/calendar" element={
          <ProtectedRoute>
            <DashboardLayout><CalendarPage /></DashboardLayout>
          </ProtectedRoute>
        } />
        <Route path="/repurpose" element={
          <ProtectedRoute>
            <DashboardLayout><RepurposePage /></DashboardLayout>
          </ProtectedRoute>
        } />
        <Route path="/settings" element={
          <ProtectedRoute>
            <DashboardLayout><SettingsPage /></DashboardLayout>
          </ProtectedRoute>
        } />

        {/* Catch-all redirect */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Suspense>
  )
}

function App() {
  return (
    <Router>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </Router>
  )
}

export default App
