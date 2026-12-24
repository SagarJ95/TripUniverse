import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, LogIn } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { markIntroSeen } from '../store/slices/uiSlice';

export const WelcomePage: React.FC = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const isAuthenticated = useAppSelector((state) => state.auth.isAuthenticated);

  const handleStartPlanning = () => {
    dispatch(markIntroSeen());
    if (isAuthenticated) {
      navigate('/home');
    } else {
      navigate('/login', { state: { from: { pathname: '/home' } } });
    }
  };

  return (
    <div className="relative h-screen w-full overflow-hidden bg-[#121633] text-white">
      {/* Desktop / Tablet Full-Screen Video */}
      <video
        src="/assets/aistudio/tab_gif_64d56604.mp4"
        autoPlay
        loop
        muted
        playsInline
        className="hidden h-full w-full object-cover sm:block absolute inset-0"
      />
      {/* Mobile Full-Screen Video */}
      <video
        src="/assets/aistudio/mobile_gif_4f61eae7.mp4"
        autoPlay
        loop
        muted
        playsInline
        className="block h-full w-full object-cover sm:hidden absolute inset-0"
      />

      {/* Contrast Scrim */}
      <div
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0D1029]/85 via-[#0D1029]/15 to-[#0D1029]/40"
        aria-hidden="true"
      />

      {/* Foreground Controls */}
      <div className="relative z-10 flex h-full flex-col justify-between px-6 py-6 sm:px-10 sm:py-8">
        <header className="mx-auto flex w-full max-w-6xl items-center justify-between">
          <span className="font-display text-xl font-bold tracking-tight text-white">
            TripUniverse
          </span>
          {!isAuthenticated ? (
            <Link
              to="/login"
              state={{ from: { pathname: '/home' } }}
              onClick={() => dispatch(markIntroSeen())}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/30 bg-white/12 px-4 py-2 text-sm font-medium text-white backdrop-blur-md transition-colors hover:bg-white/20 whitespace-nowrap"
            >
              <LogIn className="h-4 w-4" />
              Login
            </Link>
          ) : (
            <Link
              to="/home"
              onClick={() => dispatch(markIntroSeen())}
              className="rounded-xl border border-white/30 bg-white/12 px-4 py-2 text-sm font-medium text-white backdrop-blur-md transition-colors hover:bg-white/20 whitespace-nowrap"
            >
              Go to Home
            </Link>
          )}
        </header>

        <div className="mx-auto flex w-full max-w-6xl flex-col items-center pb-8 text-center sm:pb-12">
          <h1 className="font-display text-4xl font-bold tracking-tight text-white sm:text-5xl text-balance">
            Your Journey Begins Here
          </h1>
          <p className="mt-2.5 max-w-xl text-sm text-white/85 sm:text-base">
            Explore destinations, trains, flights, stays, weather, itineraries, and live routes in TripUniverse.
          </p>
          <button
            type="button"
            onClick={handleStartPlanning}
            className="btn-brand-gradient mt-6 inline-flex items-center gap-2 rounded-2xl px-8 py-3.5 text-base font-semibold text-white shadow-lg"
          >
            Start Planning
            <ArrowRight className="h-5 w-5" />
          </button>
        </div>
      </div>
    </div>
  );
};
