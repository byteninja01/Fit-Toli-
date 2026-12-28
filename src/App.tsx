import { useEffect, useState } from 'react';
import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
  useLocation,
} from 'react-router-dom';
import { MePage } from './features/me/MePage';
import { OnboardingPage } from './features/onboarding/OnboardingPage';
import { WelcomePage } from './features/onboarding/WelcomePage';
import { PlanPage } from './features/plan/PlanPage';
import { SessionPage } from './features/session/SessionPage';
import { SessionSummaryPage } from './features/session/SessionSummaryPage';
import { StyleguidePage } from './features/styleguide/StyleguidePage';
import { TodayPage } from './features/today/TodayPage';
import { ToliPage } from './features/toli/ToliPage';
import { getStoredProfile } from './lib/storage';
import { flushSyncQueue } from './lib/syncQueue';
import type { UserProfile } from './lib/types';
import { PhoneFrame } from './ui';

function AppRoutes() {
  const location = useLocation();
  const [profile, setProfile] = useState<UserProfile | null>(() =>
    getStoredProfile(),
  );

  // Flush any queued offline mutations on app load and when connectivity returns.
  useEffect(() => {
    void flushSyncQueue();
    const handleOnline = () => {
      void flushSyncQueue();
    };
    window.addEventListener('online', handleOnline);
    return () => window.removeEventListener('online', handleOnline);
  }, []);

  const showNav =
    location.pathname !== '/welcome' &&
    location.pathname !== '/onboarding' &&
    location.pathname !== '/session';

  return (
    <PhoneFrame showNav={showNav}>
      <Routes>
        <Route
          path="/"
          element={<Navigate to={profile ? '/today' : '/welcome'} replace />}
        />
        <Route
          path="/welcome"
          element={
            profile ? (
              <Navigate to="/today" replace />
            ) : (
              <WelcomePage onComplete={(saved) => setProfile(saved)} />
            )
          }
        />
        <Route
          path="/onboarding"
          element={
            profile ? (
              <OnboardingPage />
            ) : (
              <Navigate to="/welcome" replace />
            )
          }
        />
        <Route path="/styleguide" element={<StyleguidePage />} />
        <Route
          path="/today"
          element={
            profile ? (
              <TodayPage profile={profile} />
            ) : (
              <Navigate to="/welcome" replace />
            )
          }
        />
        <Route
          path="/session"
          element={
            profile ? <SessionPage /> : <Navigate to="/welcome" replace />
          }
        />
        <Route
          path="/session/summary"
          element={
            profile ? (
              <SessionSummaryPage />
            ) : (
              <Navigate to="/welcome" replace />
            )
          }
        />
        <Route
          path="/plan"
          element={
            profile ? <PlanPage /> : <Navigate to="/welcome" replace />
          }
        />
        <Route
          path="/toli"
          element={
            profile ? (
              <ToliPage profile={profile} />
            ) : (
              <Navigate to="/welcome" replace />
            )
          }
        />
        <Route
          path="/toli/join/:code"
          element={
            profile ? (
              <ToliPage profile={profile} />
            ) : (
              <Navigate to="/welcome" replace />
            )
          }
        />
        <Route
          path="/me"
          element={
            profile ? (
              <MePage profile={profile} onReset={() => setProfile(null)} />
            ) : (
              <Navigate to="/welcome" replace />
            )
          }
        />
        <Route
          path="*"
          element={<Navigate to={profile ? '/today' : '/welcome'} replace />}
        />
      </Routes>
    </PhoneFrame>
  );
}

export function App() {
  return (
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  );
}

export default App;
