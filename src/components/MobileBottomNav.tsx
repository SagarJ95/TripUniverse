import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { Home, Briefcase, Compass, Bookmark, User } from 'lucide-react';

interface NavItem {
  to: string;
  label: string;
  Icon: React.FC<{ className?: string; strokeWidth?: number }>;
  end?: boolean;
  matchPrefix?: string;
}

const MOBILE_NAV_ITEMS: NavItem[] = [
  { to: '/home', label: 'Home', Icon: Home, end: true },
  { to: '/trips', label: 'My Trips', Icon: Briefcase },
  { to: '/explore/plan', label: 'Explore', Icon: Compass, matchPrefix: '/explore' },
  { to: '/saved', label: 'Saved', Icon: Bookmark },
  { to: '/profile', label: 'Profile', Icon: User },
];

export const MobileBottomNav: React.FC = () => {
  const location = useLocation();

  const activeIndex = Math.max(
    0,
    MOBILE_NAV_ITEMS.findIndex(({ to, end, matchPrefix }) =>
      matchPrefix
        ? location.pathname.startsWith(matchPrefix)
        : end
          ? location.pathname === '/home'
          : location.pathname.startsWith(to),
    ),
  );

  const ActiveIcon = MOBILE_NAV_ITEMS[activeIndex].Icon;
  // Backdrop inner row is 300% wide, centered at -100% (so index 2 sits at exact center).
  // Shifting by 20% of the bar width equals 20/3 = 6.6667% of the 300% inner track.
  const notchShiftPct = ((activeIndex - 2) * 20) / 3;

  return (
    <nav
      aria-label="Mobile navigation"
      className="fixed right-0 bottom-0 left-0 z-30 lg:hidden"
    >
      <div className="relative mx-auto w-full max-w-lg px-2 sm:px-3">
        {/* Outer shadow traces the curved notch silhouette */}
        <div
          className="relative h-[58px] w-full filter drop-shadow-[0_-5px_14px_rgba(27,20,70,0.09)]"
          aria-hidden="true"
        >
          {/* Rounded white bar with sliding concave cutout notch */}
          <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-t-[22px]">
            <div
              className="absolute top-0 bottom-0 left-[-100%] flex w-[300%] items-stretch transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform"
              style={{ transform: `translateX(${notchShiftPct}%)` }}
            >
              <div className="flex-1 bg-white" />
              <svg
                width="84"
                height="58"
                viewBox="0 0 84 58"
                fill="none"
                preserveAspectRatio="none"
                className="h-full w-[84px] shrink-0"
              >
                <path
                  d="M0 0C14 0 14 32 42 32C70 32 70 0 84 0V58H0V0Z"
                  fill="#FFFFFF"
                />
              </svg>
              <div className="flex-1 bg-white" />
            </div>
          </div>
        </div>

        {/* Floating active circular badge gliding smoothly above the notch */}
        <div
          className="pointer-events-none absolute -top-[19px] left-2 right-2 sm:left-3 sm:right-3"
          aria-hidden="true"
        >
          <div
            className="flex w-1/5 items-center justify-center transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform"
            style={{ transform: `translateX(${activeIndex * 100}%)` }}
          >
            <div className="flex h-[46px] w-[46px] items-center justify-center rounded-full bg-gradient-to-br from-[#6C3FF5] to-[#4A1FF2] p-[3px] shadow-[0_6px_16px_-5px_rgba(74,31,242,0.48)]">
              <div className="flex h-full w-full items-center justify-center rounded-full bg-white">
                <ActiveIcon
                  className="h-[19px] w-[19px] text-[#5322F5] fill-[#6C3FF5]/25"
                  strokeWidth={2}
                />
              </div>
            </div>
          </div>
        </div>

        {/* 5 interactive navigation slots */}
        <div className="absolute inset-x-2 top-0 grid h-[58px] grid-cols-5 sm:inset-x-3">
          {MOBILE_NAV_ITEMS.map(({ to, label, Icon }, idx) => {
            const isActive = idx === activeIndex;
            return (
              <NavLink
                key={label}
                to={to}
                aria-label={label}
                aria-current={isActive ? 'page' : undefined}
                className="group relative flex h-full flex-col items-center justify-end pb-2 focus-visible:outline-none"
              >
                <span
                  className={`mb-1 flex h-5 w-5 items-center justify-center transition-all duration-200 ${
                    isActive
                      ? 'translate-y-[-12px] scale-75 opacity-0'
                      : 'translate-y-0 scale-100 opacity-100 group-active:scale-90'
                  }`}
                >
                  <Icon
                    className="h-[19px] w-[19px] text-[#4E4968] transition-colors group-hover:text-[#6C3FF5]"
                    strokeWidth={1.75}
                  />
                </span>
                <span
                  className={`whitespace-nowrap text-[10px] leading-none transition-colors duration-200 ${
                    isActive
                      ? 'font-bold text-[#1B1446]'
                      : 'font-medium text-[#6B6684]'
                  }`}
                >
                  {label}
                </span>
              </NavLink>
            );
          })}
        </div>
      </div>

      {/* Seamless safe-area fill beneath rounded bar on notched phones */}
      <div className="h-[env(safe-area-inset-bottom)] w-full bg-white" aria-hidden="true" />
    </nav>
  );
};
