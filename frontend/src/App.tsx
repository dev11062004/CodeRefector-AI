import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { LandingPage } from './pages/LandingPage';
import { RepoListPage } from './pages/RepoListPage';
import { PRListPage } from './pages/PRListPage';
import { PRDetailPage } from './pages/PRDetailPage';
import { RAGQueryPage } from './pages/RAGQueryPage';
import { MCPHubPage } from './pages/MCPHubPage';

const ScrollToTop: React.FC = () => {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (!hash) {
      window.scrollTo(0, 0);
    }
  }, [pathname, hash]);
  return null;
};

const RootRoute: React.FC = () => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="pt-36 pb-24 flex flex-col items-center justify-center space-y-3">
        <div className="w-8 h-8 border-2 border-violet-600 border-t-transparent rounded-full animate-spin"></div>
        <p className="text-xs text-neutral-500 dark:text-neutral-400">Loading CodeRefactor AI...</p>
      </div>
    );
  }

  return user ? <RepoListPage /> : <LandingPage />;
};

const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="pt-36 pb-24 flex flex-col items-center justify-center space-y-3">
        <div className="w-8 h-8 border-2 border-violet-600 border-t-transparent rounded-full animate-spin"></div>
        <p className="text-xs text-neutral-500 dark:text-neutral-400">Loading CodeRefactor AI...</p>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/" replace />;
  }

  return <>{children}</>;
};

export const App: React.FC = () => {
  return (
    <Router>
      <ScrollToTop />
      <AuthProvider>
        <div className="min-h-screen bg-neutral-50/50 dark:bg-black text-neutral-900 dark:text-neutral-100 flex flex-col justify-between font-sans transition-colors selection:bg-violet-500/20 selection:text-violet-600 dark:selection:text-violet-300">
          <Navbar />
          <main className="flex-1">
            <Routes>
              <Route path="/" element={<RootRoute />} />
              <Route
                path="/dashboard"
                element={
                  <ProtectedRoute>
                    <RepoListPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/repos/:repoId/pulls"
                element={
                  <ProtectedRoute>
                    <PRListPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/pulls/:prId"
                element={
                  <ProtectedRoute>
                    <PRDetailPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/rag"
                element={
                  <ProtectedRoute>
                    <RAGQueryPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/mcp"
                element={
                  <ProtectedRoute>
                    <MCPHubPage />
                  </ProtectedRoute>
                }
              />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>
          <Footer />
        </div>
      </AuthProvider>
    </Router>
  );
};

export default App;
