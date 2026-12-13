import { useEffect } from 'react';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import { ToastProvider } from '@/components/ui/Toast';
import { NotFoundPage } from '@/pages/NotFoundPage';
import { LegalPage } from '@/pages/LegalPage';
import { AuthProvider } from '@/context/AuthContext';
import { ProtectedRoute } from '@/components/auth/ProtectedRoute';
import { AppShell } from '@/components/layout/AppShell';

import { LandingPage } from '@/pages/LandingPage';
import { LoginPage } from '@/pages/auth/LoginPage';
import { SignupPage } from '@/pages/auth/SignupPage';
import { ForgotPasswordPage } from '@/pages/auth/ForgotPasswordPage';
import { DashboardPage } from '@/pages/app/DashboardPage';
import { NewResearchPage } from '@/pages/app/NewResearchPage';
import { ActiveResearchPage } from '@/pages/app/ActiveResearchPage';
import { ResearchWorkspacePage } from '@/pages/app/ResearchWorkspacePage';
import { ResearchResultsPage } from '@/pages/app/ResearchResultsPage';
import { HistoryPage } from '@/pages/app/HistoryPage';
import { SourcesPage } from '@/pages/app/SourcesPage';
import { ReportsPage } from '@/pages/app/ReportsPage';
import { SettingsPage } from '@/pages/app/SettingsPage';

const TITLES: [RegExp, string][] = [
  [/^\/$/, 'CONVERA AI — Many agents. One intelligence.'],
  [/^\/privacy$/, 'Privacy — CONVERA AI'],
  [/^\/terms$/, 'Terms of use — CONVERA AI'],
  [/^\/login$/, 'Sign in — CONVERA AI'],
  [/^\/signup$/, 'Create account — CONVERA AI'],
  [/^\/forgot-password$/, 'Reset password — CONVERA AI'],
  [/^\/app$/, 'Dashboard — CONVERA AI'],
  [/^\/app\/new$/, 'New research — CONVERA AI'],
  [/^\/app\/active$/, 'Active research — CONVERA AI'],
  [/^\/app\/research\/[^/]+\/results$/, 'Research results — CONVERA AI'],
  [/^\/app\/research\/[^/]+$/, 'Research workspace — CONVERA AI'],
  [/^\/app\/history$/, 'History — CONVERA AI'],
  [/^\/app\/sources$/, 'Sources — CONVERA AI'],
  [/^\/app\/reports$/, 'Reports — CONVERA AI'],
  [/^\/app\/settings$/, 'Settings — CONVERA AI'],
];

/** Sets a page-specific <title> on every route change and resets scroll. */
function RouteEffects() {
  const { pathname } = useLocation();
  useEffect(() => {
    document.title = TITLES.find(([re]) => re.test(pathname))?.[1] ?? 'Page not found — CONVERA AI';
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

export default function App() {
  return (
    <AuthProvider>
      <ToastProvider>
      <BrowserRouter>
        <RouteEffects />
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/privacy" element={<LegalPage doc="privacy" />} />
          <Route path="/terms" element={<LegalPage doc="terms" />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/signup" element={<SignupPage />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />

          <Route
            path="/app"
            element={
              <ProtectedRoute>
                <AppShell>
                  <DashboardPage />
                </AppShell>
              </ProtectedRoute>
            }
          />
          <Route
            path="/app/new"
            element={
              <ProtectedRoute>
                <AppShell>
                  <NewResearchPage />
                </AppShell>
              </ProtectedRoute>
            }
          />
          <Route
            path="/app/active"
            element={
              <ProtectedRoute>
                <AppShell>
                  <ActiveResearchPage />
                </AppShell>
              </ProtectedRoute>
            }
          />
          <Route
            path="/app/research/:id"
            element={
              <ProtectedRoute>
                <AppShell>
                  <ResearchWorkspacePage />
                </AppShell>
              </ProtectedRoute>
            }
          />
          <Route
            path="/app/research/:id/results"
            element={
              <ProtectedRoute>
                <AppShell>
                  <ResearchResultsPage />
                </AppShell>
              </ProtectedRoute>
            }
          />
          <Route
            path="/app/history"
            element={
              <ProtectedRoute>
                <AppShell>
                  <HistoryPage />
                </AppShell>
              </ProtectedRoute>
            }
          />
          <Route
            path="/app/sources"
            element={
              <ProtectedRoute>
                <AppShell>
                  <SourcesPage />
                </AppShell>
              </ProtectedRoute>
            }
          />
          <Route
            path="/app/reports"
            element={
              <ProtectedRoute>
                <AppShell>
                  <ReportsPage />
                </AppShell>
              </ProtectedRoute>
            }
          />
          <Route
            path="/app/settings"
            element={
              <ProtectedRoute>
                <AppShell>
                  <SettingsPage />
                </AppShell>
              </ProtectedRoute>
            }
          />

          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </BrowserRouter>
      </ToastProvider>
    </AuthProvider>
  );
}
