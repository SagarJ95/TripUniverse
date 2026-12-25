import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { useAppSelector } from './store/hooks';
import { AppLayout } from './components/AppLayout';
import { ProtectedRoute } from './components/ProtectedRoute';
import { ToastBanner } from './components/ToastBanner';
import { WelcomePage } from './pages/WelcomePage';
import { LoginPage } from './pages/LoginPage';
import { SignupPage } from './pages/SignupPage';
import { HomePage } from './pages/HomePage';
import { TripsPage } from './pages/TripsPage';
import { SavedPage } from './pages/SavedPage';
import { ProfilePage } from './pages/ProfilePage';
import { PlanTripPage } from './pages/explore/PlanTripPage';
import { TrainsPage } from './pages/explore/TrainsPage';
import { FlightsPage } from './pages/explore/FlightsPage';
import { WeatherPage } from './pages/explore/WeatherPage';
import { HotelsPage } from './pages/explore/HotelsPage';
import { PlacesPage } from './pages/explore/PlacesPage';
import { ItineraryPage } from './pages/explore/ItineraryPage';
import { BudgetPage } from './pages/explore/BudgetPage';
import { RoutePage } from './pages/explore/RoutePage';
import { LocationPage } from './pages/explore/LocationPage';

const IntroGate: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const hasSeenIntro = useAppSelector((state) => state.ui.hasSeenIntro);
  if (!hasSeenIntro) {
    return <Navigate to="/" replace />;
  }
  return <>{children}</>;
};

const PlanResultGate: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const planResponse = useAppSelector((state) => state.trips.planResponse);
  if (!planResponse) {
    return <Navigate to="/explore/plan" replace />;
  }
  return <>{children}</>;
};

const PlanRouteGate: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { openedFromMyTrips, planResponse } = useAppSelector((state) => state.trips);
  if (openedFromMyTrips && planResponse) {
    return <Navigate to="/explore/trains" replace />;
  }
  return <>{children}</>;
};

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Full-screen Video Entry (always shown first on every visit) */}
        <Route path="/" element={<WelcomePage />} />
        <Route path="/welcome" element={<Navigate to="/" replace />} />

        {/* Public Auth Routes gated by IntroGate */}
        <Route
          path="/login"
          element={
            <IntroGate>
              <LoginPage />
            </IntroGate>
          }
        />
        <Route
          path="/signup"
          element={
            <IntroGate>
              <SignupPage />
            </IntroGate>
          }
        />

        {/* Protected Main Application Shell gated by IntroGate */}
        <Route
          element={
            <IntroGate>
              <ProtectedRoute>
                <AppLayout />
              </ProtectedRoute>
            </IntroGate>
          }
        >
          <Route path="/home" element={<HomePage />} />
          <Route path="/trips" element={<TripsPage />} />
          <Route path="/saved" element={<SavedPage />} />
          <Route path="/profile" element={<ProfilePage />} />

          {/* Explore Nested Routes with Default Redirect */}
          <Route path="/explore" element={<Navigate to="/explore/plan" replace />} />
          <Route
            path="/explore/plan"
            element={
              <PlanRouteGate>
                <PlanTripPage />
              </PlanRouteGate>
            }
          />
          <Route
            path="/explore/trains"
            element={
              <PlanResultGate>
                <TrainsPage />
              </PlanResultGate>
            }
          />
          <Route
            path="/explore/flights"
            element={
              <PlanResultGate>
                <FlightsPage />
              </PlanResultGate>
            }
          />
          <Route
            path="/explore/weather"
            element={
              <PlanResultGate>
                <WeatherPage />
              </PlanResultGate>
            }
          />
          <Route
            path="/explore/hotels"
            element={
              <PlanResultGate>
                <HotelsPage />
              </PlanResultGate>
            }
          />
          <Route
            path="/explore/places"
            element={
              <PlanResultGate>
                <PlacesPage />
              </PlanResultGate>
            }
          />
          <Route
            path="/explore/itinerary"
            element={
              <PlanResultGate>
                <ItineraryPage />
              </PlanResultGate>
            }
          />
          <Route
            path="/explore/budget"
            element={
              <PlanResultGate>
                <BudgetPage />
              </PlanResultGate>
            }
          />
          <Route
            path="/explore/route"
            element={
              <PlanResultGate>
                <RoutePage />
              </PlanResultGate>
            }
          />
          <Route
            path="/explore/location"
            element={
              <PlanResultGate>
                <LocationPage />
              </PlanResultGate>
            }
          />
        </Route>

        {/* Catch-all Redirect */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <ToastBanner />
    </BrowserRouter>
  );
}
