import { Suspense, lazy } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AppProvider, useApp } from './context/AppContext';
import { ToastProvider } from './components/Toast';
import './App.css';

const Login = lazy(() => import('./pages/Login'));
const PWAInstallPrompt = lazy(() => import('./components/PWAInstallPrompt'));
const Home = lazy(() => import('./pages/Home'));
const Checklist = lazy(() => import('./pages/Checklist'));
const KPIDashboard = lazy(() => import('./pages/KPIDashboard'));
const CoachingFeedback = lazy(() => import('./pages/CoachingFeedback'));
const OtherRoutines = lazy(() => import('./pages/OtherRoutines'));
const Events = lazy(() => import('./pages/Events'));
const Hyrox = lazy(() => import('./pages/Hyrox'));
const ImportantLinks = lazy(() => import('./pages/ImportantLinks'));
const PolicyTraining = lazy(() => import('./pages/PolicyTraining'));
const PolicyNotificationBanner = lazy(() => import('./components/PolicyNotificationBanner'));
const TeamSupport = lazy(() => import('./pages/TeamSupport'));
const PerformanceReview = lazy(() => import('./pages/PerformanceReview'));
const TimeOffRequest = lazy(() => import('./pages/TimeOffRequest'));
const TrainingModules = lazy(() => import('./pages/TrainingModules'));
const Billables = lazy(() => import('./pages/Billables'));
const NotesOverview = lazy(() => import('./pages/NotesOverview'));
const MaintenanceRoutine = lazy(() => import('./pages/MaintenanceRoutine'));
const MaintenanceOverview = lazy(() => import('./pages/MaintenanceOverview'));

const FullScreenLoader = ({ message = 'Laden...' }) => (
  <div className="min-h-screen bg-gray-50 flex items-center justify-center">
    <div className="text-center">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4" />
      <p className="text-gray-600">{message}</p>
    </div>
  </div>
);

// Protected Route wrapper
const ProtectedRoute = ({ children }) => {
  const { isAuthorized, isLoading } = useApp();

  if (isLoading) {
    return <FullScreenLoader message="Beveiligde sessie wordt geladen..." />;
  }

  return isAuthorized ? children : <Navigate to="/login" replace />;
};

function AppContent() {
  const { isAuthorized } = useApp();

  return (
    <Router>
      {isAuthorized && (
        <Suspense fallback={null}>
          <PolicyNotificationBanner />
        </Suspense>
      )}
      <Suspense fallback={<FullScreenLoader message="Interface wordt geladen..." />}>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route
            path="/"
            element={
              <ProtectedRoute>
                <Home />
              </ProtectedRoute>
            }
          />
          <Route
            path="/checklist/:type"
            element={
              <ProtectedRoute>
                <Checklist />
              </ProtectedRoute>
            }
          />
          <Route
            path="/kpi-dashboard"
            element={
              <ProtectedRoute>
                <KPIDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/coaching-feedback"
            element={
              <ProtectedRoute>
                <CoachingFeedback />
              </ProtectedRoute>
            }
          />
          <Route
            path="/other-routines"
            element={
              <ProtectedRoute>
                <OtherRoutines />
              </ProtectedRoute>
            }
          />
          <Route
            path="/events"
            element={
              <ProtectedRoute>
                <Events />
              </ProtectedRoute>
            }
          />
          <Route
            path="/events/hyrox"
            element={
              <ProtectedRoute>
                <Hyrox />
              </ProtectedRoute>
            }
          />
          <Route
            path="/important-links"
            element={
              <ProtectedRoute>
                <ImportantLinks />
              </ProtectedRoute>
            }
          />
          <Route
            path="/policy-training"
            element={
              <ProtectedRoute>
                <PolicyTraining />
              </ProtectedRoute>
            }
          />
          <Route
            path="/team-support"
            element={
              <ProtectedRoute>
                <TeamSupport />
              </ProtectedRoute>
            }
          />
          <Route
            path="/team-support/performance-review"
            element={
              <ProtectedRoute>
                <PerformanceReview />
              </ProtectedRoute>
            }
          />
          <Route
            path="/team-support/time-off"
            element={
              <ProtectedRoute>
                <TimeOffRequest />
              </ProtectedRoute>
            }
          />
          <Route
            path="/team-support/training"
            element={
              <ProtectedRoute>
                <TrainingModules />
              </ProtectedRoute>
            }
          />
          <Route
            path="/team-support/billables"
            element={
              <ProtectedRoute>
                <Billables />
              </ProtectedRoute>
            }
          />
          <Route
            path="/team-support/notes/:type"
            element={
              <ProtectedRoute>
                <NotesOverview />
              </ProtectedRoute>
            }
          />
          <Route
            path="/maintenance"
            element={
              <ProtectedRoute>
                <MaintenanceRoutine />
              </ProtectedRoute>
            }
          />
          <Route
            path="/maintenance/overview"
            element={
              <ProtectedRoute>
                <MaintenanceOverview />
              </ProtectedRoute>
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
    </Router>
  );
}

function App() {
  return (
    <AppProvider>
      <ToastProvider>
        <AppContent />
        <Suspense fallback={null}>
          <PWAInstallPrompt />
        </Suspense>
      </ToastProvider>
    </AppProvider>
  );
}

export default App;
