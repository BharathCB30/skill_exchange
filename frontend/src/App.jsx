import React, { useEffect, Suspense, lazy } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import useThemeStore from './stores/themeStore';
import useAuthStore from './stores/authStore';
import AIChatbot from './shared/components/AIChatbot';

// Lazy loading pages
const LandingPage = lazy(() => import('./features/landing/pages/LandingPage'));
const LoginPage = lazy(() => import('./features/auth/pages/LoginPage'));
const RegisterPage = lazy(() => import('./features/auth/pages/RegisterPage'));
const LoginSuccess = lazy(() => import('./features/auth/pages/LoginSuccess'));
const ExplorePage = lazy(() => import('./features/explore/pages/ExplorePage'));
const DashboardPage = lazy(() => import('./features/dashboard/pages/DashboardPage'));
const ProfilePage = lazy(() => import('./features/profile/pages/ProfilePage'));
const PublicProfilePage = lazy(() => import('./features/profile/pages/PublicProfilePage'));
const ChatPage = lazy(() => import('./features/chat/pages/ChatPage'));
const MeetingPage = lazy(() => import('./features/meeting/pages/MeetingPage'));
const PricingPage = lazy(() => import('./features/payments/pages/PricingPage'));
const LeaderboardPage = lazy(() => import('./features/gamification/pages/LeaderboardPage'));
const CommunityPage = lazy(() => import('./features/community/pages/CommunityPage'));
const AdminPage = lazy(() => import('./features/admin/pages/AdminPage'));

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { refetchOnWindowFocus: false, retry: 1 },
  },
});

const PageLoader = () => (
  <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--bg-primary)' }}>
    <div style={{ width: 48, height: 48, border: '3px solid var(--border-primary)', borderTopColor: 'var(--primary)', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
  </div>
);

// Protected Route Guard
const ProtectedRoute = ({ children }) => {
  const { isAuthenticated } = useAuthStore();
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  return children;
};

// Admin Route Guard
const AdminRoute = ({ children }) => {
  const { isAuthenticated, user } = useAuthStore();
  if (!isAuthenticated || user?.role !== 'admin') return <Navigate to="/dashboard" replace />;
  return children;
};

function App() {
  const { initTheme } = useThemeStore();

  useEffect(() => {
    initTheme();
  }, [initTheme]);

  return (
    <QueryClientProvider client={queryClient}>
      <Router>
        <Toaster position="top-right" toastOptions={{ className: 'toast-custom' }} />
        <Suspense fallback={<PageLoader />}>
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/login-success" element={<LoginSuccess />} />
            <Route path="/explore" element={<ExplorePage />} />
            <Route path="/pricing" element={<PricingPage />} />
            <Route path="/leaderboard" element={<LeaderboardPage />} />
            <Route path="/community" element={<CommunityPage />} />

            {/* Public Profile View */}
            <Route path="/user/:id" element={<PublicProfilePage />} />

            {/* Protected User Routes */}
            <Route path="/dashboard" element={<ProtectedRoute><DashboardPage /></ProtectedRoute>} />
            <Route path="/profile" element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />
            <Route path="/chat" element={<ProtectedRoute><ChatPage /></ProtectedRoute>} />
            <Route path="/meeting/:swapId" element={<ProtectedRoute><MeetingPage /></ProtectedRoute>} />

            {/* Admin Route */}
            <Route path="/admin" element={<AdminRoute><AdminPage /></AdminRoute>} />

            {/* Fallback */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>

          {/* Floating AI Chatbot on all pages */}
          <AIChatbot />
        </Suspense>
      </Router>
    </QueryClientProvider>
  );
}

export default App;
