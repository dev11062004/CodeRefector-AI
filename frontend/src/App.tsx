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
import { Button } from './components/ui/Button';
import { ReviewReplay } from './components/ReviewReplay';

const SignInMessage: React.FC = () => {
  const { user, signInStatus, signInMessage, dismissSignInMessage, loginDemo } = useAuth();
  if (!signInMessage) return null;

  return (
    <aside className="fixed z-[60] top-20 inset-x-4 sm:left-auto sm:w-96 rounded-xl border border-border bg-card p-4 shadow-lg space-y-3">
      <p role="alert" className="text-sm text-foreground">{signInMessage}</p>
      <div className="flex gap-2">
        {!user && <Button size="sm" onClick={loginDemo} loading={signInStatus === 'demo'}>Open demo</Button>}
        <Button size="sm" variant="secondary" onClick={dismissSignInMessage}>Dismiss</Button>
      </div>
    </aside>
  );
};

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
        <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
        <p className="text-xs text-muted-foreground">Loading CodeRefactor AI...</p>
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
        <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
        <p className="text-xs text-muted-foreground">Loading CodeRefactor AI...</p>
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
        <div className="min-h-screen bg-background text-foreground flex flex-col justify-between font-sans transition-colors">
          <Navbar />
          <SignInMessage />
          <main className="flex-1">
            <Routes>
              <Route path="/" element={<RootRoute />} />
              <Route path="/review-replay" element={
                <div className="mx-auto max-w-5xl space-y-5 px-4 pt-28 pb-12 sm:px-6">
                  <div className="space-y-2">
                    <h1 className="text-2xl font-bold sm:text-3xl">How did the review change?</h1>
                    <p className="text-sm text-muted-foreground">
                      Explore three sample reviews of a settings-page refactor, including two runs on the same commit.
                    </p>
                  </div>
                  <ReviewReplay />
                </div>
              } />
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
