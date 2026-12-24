import React, { useEffect, useRef, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  Home,
  Briefcase,
  Compass,
  Bookmark,
  User,
  Bell,
  LayoutGrid,
  Check,
} from 'lucide-react';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { markAllNotificationsRead } from '../store/slices/uiSlice';
import { clearPlanSession } from '../store/slices/tripSlice';
import { ExploreSubNav } from './ExploreSubNav';
import { ToastBanner } from './ToastBanner';

const NAV_ITEMS = [
  { to: '/home', label: 'Home', Icon: Home, end: true },
  { to: '/trips', label: 'My Trips', Icon: Briefcase, end: false },
  { to: '/explore/plan', label: 'Explore', Icon: Compass, end: false, matchPrefix: '/explore' },
  { to: '/saved', label: 'Saved', Icon: Bookmark, end: false },
  { to: '/profile', label: 'Profile', Icon: User, end: false },
];

export const AppLayout: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const notifications = useAppSelector((state) => state.ui.notifications);
  const unreadCount = notifications.filter((n) => !n.read).length;
  const [notifOpen, setNotifOpen] = useState(false);

  const isExploreRoute = location.pathname.startsWith('/explore');
  const wasExploreRouteRef = useRef(isExploreRoute);

  useEffect(() => {
    if (wasExploreRouteRef.current && !isExploreRoute) {
      dispatch(clearPlanSession());
    }
    wasExploreRouteRef.current = isExploreRoute;
  }, [isExploreRoute, dispatch]);

  return (
    <div className="min-h-screen bg-[#F7F7FB] text-[#1B1446] flex flex-col">
      {/* Top Bar Contract: Brand wordmark — 5 nav links — 1 primary action */}
      <header className="sticky top-0 z-30 border-b border-[#E7E5F2] bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-8 px-4 sm:px-6">
          {/* Zone 1: Brand wordmark */}
          <Link
            to="/home"
            className="flex shrink-0 items-center gap-2.5 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6C3FF5] rounded-lg"
          >
            <LayoutGrid className="h-5 w-5 text-[#1B1446]" strokeWidth={2.3} />
            <span className="font-display text-lg font-bold tracking-tight text-[#1B1446]">
              TripUniverse
            </span>
          </Link>

          {/* Zone 2: 5 single-line nav links (desktop) */}
          <nav aria-label="Primary navigation" className="hidden items-center gap-7 lg:flex">
            {NAV_ITEMS.map(({ to, label, end, matchPrefix }) => {
              const active = matchPrefix
                ? location.pathname.startsWith(matchPrefix)
                : end
                  ? location.pathname === '/home'
                  : location.pathname.startsWith(to);
              return (
                <NavLink
                  key={label}
                  to={to}
                  className={`whitespace-nowrap shrink-0 text-sm font-medium transition-colors pb-0.5 ${
                    active
                      ? 'text-[#6C3FF5] border-b-2 border-[#6C3FF5]'
                      : 'text-[#5D5878] hover:text-[#1B1446] border-b-2 border-transparent'
                  }`}
                >
                  {label}
                </NavLink>
              );
            })}
          </nav>

          {/* Zone 3: 1 primary action + notification button */}
          <div className="relative flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={() => setNotifOpen((prev) => !prev)}
              aria-label="Notifications"
              aria-expanded={notifOpen}
              className="relative flex h-10 w-10 items-center justify-center rounded-xl text-[#1B1446] transition-colors hover:bg-[#F2EDFF]"
            >
              <Bell className="h-5 w-5" strokeWidth={1.9} />
              {unreadCount > 0 && (
                <span className="absolute top-2 right-2 h-2 w-2 rounded-full bg-[#6C3FF5]" />
              )}
            </button>

            {notifOpen && (
              <>
                <div
                  className="fixed inset-0 z-40"
                  onClick={() => setNotifOpen(false)}
                  aria-hidden="true"
                />
                <div className="absolute top-12 right-0 z-50 w-80 max-w-[calc(100vw-2rem)] rounded-2xl border border-[#E7E5F2] bg-white p-4 shadow-[0_20px_50px_-14px_rgba(27,20,70,0.2)]">
                  <div className="mb-3 flex items-center justify-between">
                    <h2 className="font-display text-sm font-semibold text-[#1B1446]">
                      Notifications
                    </h2>
                    {unreadCount > 0 && (
                      <button
                        type="button"
                        onClick={() => dispatch(markAllNotificationsRead())}
                        className="inline-flex items-center gap-1 text-xs font-medium text-[#6C3FF5] hover:underline"
                      >
                        <Check className="h-3.5 w-3.5" />
                        Mark read
                      </button>
                    )}
                  </div>
                  <div className="divide-y divide-[#F0EEF7]">
                    {notifications.slice(0, 5).map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => {
                          setNotifOpen(false);
                          navigate(item.linkTo);
                        }}
                        className="block w-full py-2.5 text-left transition-colors hover:bg-[#F8F7FC] rounded-lg px-2"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span
                            className={`text-xs font-semibold ${
                              item.read ? 'text-[#5D5878]' : 'text-[#1B1446]'
                            }`}
                          >
                            {item.title}
                          </span>
                          <span className="shrink-0 text-[11px] text-[#837DA1]">
                            {item.time}
                          </span>
                        </div>
                        <p className="mt-0.5 text-xs text-[#6B6684]">{item.detail}</p>
                      </button>
                    ))}
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Explore contextual 10-section sub navigation */}
      {isExploreRoute && <ExploreSubNav />}

      {/* Main Content */}
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 pt-6 pb-24 sm:px-6 lg:pb-12">
        <div key={location.pathname} className="page-enter">
          <Outlet />
        </div>
      </main>

      {/* Desktop clean footer */}
      <footer className="hidden border-t border-[#E7E5F2] bg-white lg:block">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-5 text-xs text-[#6B6684]">
          <span>TripUniverse</span>
          <div className="flex items-center gap-6">
            <Link to="/" className="hover:text-[#1B1446]">
              Intro Video
            </Link>
            <Link to="/explore/plan" className="hover:text-[#1B1446]">
              Trip Planner
            </Link>
            <Link to="/trips" className="hover:text-[#1B1446]">
              My Trips
            </Link>
            <Link to="/saved" className="hover:text-[#1B1446]">
              Saved
            </Link>
          </div>
        </div>
      </footer>

      {/* Mobile Bottom Tab Bar (under 15% sticky height cap with compact header) */}
      <nav
        aria-label="Mobile navigation"
        className="fixed right-0 bottom-0 left-0 z-30 border-t border-[#E7E5F2] bg-white/95 backdrop-blur-md lg:hidden"
      >
        <div className="grid h-16 grid-cols-5 items-center">
          {NAV_ITEMS.map(({ to, label, Icon, end, matchPrefix }) => {
            const active = matchPrefix
              ? location.pathname.startsWith(matchPrefix)
              : end
                ? location.pathname === '/home'
                : location.pathname.startsWith(to);
            return (
              <NavLink
                key={label}
                to={to}
                className={`flex min-h-[44px] flex-col items-center justify-center gap-0.5 text-[11px] font-medium transition-colors ${
                  active ? 'text-[#6C3FF5]' : 'text-[#6B6684]'
                }`}
              >
                <span
                  className={`flex h-7 w-7 items-center justify-center rounded-full transition-colors ${
                    active ? 'bg-[#6C3FF5] text-white' : 'text-[#6B6684]'
                  }`}
                >
                  <Icon className="h-4 w-4" strokeWidth={active ? 2.2 : 1.8} />
                </span>
                <span className="truncate">{label}</span>
              </NavLink>
            );
          })}
        </div>
      </nav>

      <ToastBanner />
    </div>
  );
};
