import { useEffect, useState } from 'react';
import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
  useLocation,
  useNavigate,
} from 'react-router-dom';
import { DiscoverPage } from './features/discover/DiscoverPage';
import { EventsPage } from './features/events/EventsPage';
import { MePage } from './features/me/MePage';
import { OnboardingPage } from './features/onboarding/OnboardingPage';
import { WelcomePage } from './features/onboarding/WelcomePage';
import { PlanPage } from './features/plan/PlanPage';
import { RewardsPage } from './features/rewards/RewardsPage';
import { SessionPage } from './features/session/SessionPage';
import { SessionSummaryPage } from './features/session/SessionSummaryPage';
import { SnapPage } from './features/snap/SnapPage';
import { StyleguidePage } from './features/styleguide/StyleguidePage';
import { TodayPage } from './features/today/TodayPage';
import { ToliPage } from './features/toli/ToliPage';
import { WrappedPage } from './features/wrapped/WrappedPage';
import { exitDemoModeAndClear, isDemoMode } from './lib/demoMode';
import { getStoredProfile } from './lib/storage';
import { flushSyncQueue } from './lib/syncQueue';
import type { UserProfile } from './lib/types';
import { DemoBanner, InstallHint, PhoneFrame } from './ui';

function AppRoutes() {
  const location = useLocation();
  const navigate = useNavigate();
  const [profile, setProfile] = useState<UserProfile | null>(() =>
    getStoredProfile(),
  );
  const [demoActive, setDemoActive] = useState<boolean>(() => isDemoMode());

  // Flush any queued offline mutations on app load and when connectivity returns.
  useEffect(() => {
    void flushSyncQueue();
    const handleOnline = () => {
      void flushSyncQueue();
    };
    window.addEventListener('online', handleOnline);
    return () => window.removeEventListener('online', handleOnline);
  }, []);

  const handleExitDemo = () => {
    exitDemoModeAndClear();
    setProfile(null);
    setDemoActive(false);
    navigate('/welcome', { replace: true });
  };

  const showNav =
    location.pathname !== '/welcome' &&
    location.pathname !== '/onboarding' &&
    location.pathname !== '/session';

  return (
    <PhoneFrame showNav={showNav}>
      <InstallHint />
      {demoActive && location.pathname !== '/welcome' && (
        <DemoBanner onExitDemo={handleExitDemo} />
      )}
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
              <WelcomePage
                onComplete={(saved) => {
                  setProfile(saved);
                  setDemoActive(isDemoMode());
                }}
              />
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
              <MePage
                profile={profile}
                onProfileUpdate={(updated) => setProfile(updated)}
                onReset={() => {
                  setProfile(null);
                  setDemoActive(false);
                }}
              />
            ) : (
              <Navigate to="/welcome" replace />
            )
          }
        />
        <Route
          path="/rewards"
          element={
            profile ? <RewardsPage /> : <Navigate to="/welcome" replace />
          }
        />
        <Route
          path="/discover"
          element={
            profile ? <DiscoverPage /> : <Navigate to="/welcome" replace />
          }
        />
        <Route
          path="/snap"
          element={
            profile ? (
              <SnapPage profile={profile} />
            ) : (
              <Navigate to="/welcome" replace />
            )
          }
        />
        <Route
          path="/events"
          element={
            profile ? (
              <EventsPage profile={profile} />
            ) : (
              <Navigate to="/welcome" replace />
            )
          }
        />
        <Route
          path="/wrapped"
          element={
            profile ? (
              <WrappedPage profile={profile} />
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
