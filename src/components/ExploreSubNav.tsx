import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  Briefcase,
  TrainFront,
  Plane,
  CloudSun,
  Building2,
  MapPin,
  CalendarDays,
  Wallet,
  Map,
  Navigation,
  BookmarkCheck,
  BookmarkPlus,
  Loader2,
} from 'lucide-react';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { saveTripPlan } from '../store/slices/tripSlice';
import { addNotification, showToast } from '../store/slices/uiSlice';

const EXPLORE_TABS = [
  { to: '/explore/plan', label: 'Plan', Icon: Briefcase },
  { to: '/explore/trains', label: 'Trains', Icon: TrainFront },
  { to: '/explore/flights', label: 'Flight', Icon: Plane },
  { to: '/explore/weather', label: 'Weather', Icon: CloudSun },
  { to: '/explore/hotels', label: 'Hotel', Icon: Building2 },
  { to: '/explore/places', label: 'Places', Icon: MapPin },
  { to: '/explore/itinerary', label: 'Itinerary', Icon: CalendarDays },
  { to: '/explore/budget', label: 'Budget', Icon: Wallet },
  { to: '/explore/route', label: 'Route', Icon: Map },
  { to: '/explore/location', label: 'Location', Icon: Navigation },
];

export const ExploreSubNav: React.FC = () => {
  const dispatch = useAppDispatch();
  const { planResponse, saveLoading, lastPlannedAt, lastSavedPlannedAt, openedFromMyTrips } =
    useAppSelector((state) => state.trips);
  const hasPlanResponse = Boolean(planResponse);
  const hidePlanTab = openedFromMyTrips && hasPlanResponse;
  const visibleTabs = hidePlanTab
    ? EXPLORE_TABS.filter((tab) => tab.to !== '/explore/plan')
    : EXPLORE_TABS;
  const isCurrentSaved = Boolean(lastPlannedAt && lastSavedPlannedAt === lastPlannedAt);

  const handleSaveTrip = async () => {
    if (!hasPlanResponse || saveLoading || isCurrentSaved) return;
    const result = await dispatch(saveTripPlan());
    if (saveTripPlan.fulfilled.match(result)) {
      dispatch(
        addNotification({
          title: `Trip saved: ${result.payload.title}`,
          detail: result.payload.syncedRemote
            ? 'All trip plan data saved to your account.'
            : 'All trip plan data saved to My Trips.',
          linkTo: '/trips',
        }),
      );
      dispatch(
        showToast({
          message: result.payload.syncedRemote
            ? 'Trip plan saved to server & My Trips'
            : 'Trip plan saved to My Trips',
          tone: 'success',
          linkLabel: 'View My Trips',
          linkTo: '/trips',
        }),
      );
    } else if (saveTripPlan.rejected.match(result)) {
      dispatch(
        showToast({
          message: result.payload || 'Failed to save trip plan',
          tone: 'warning',
        }),
      );
    }
  };

  return (
    <div className="sticky top-16 z-20 border-b border-[#E7E5F2] bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center gap-2 px-3 sm:px-6">
        <nav
          aria-label="Explore sections"
          className="no-scrollbar flex flex-1 items-center gap-1 overflow-x-auto sm:gap-1.5"
        >
          {visibleTabs.map(({ to, label, Icon }) => {
            const isPlanTab = to === '/explore/plan';
            const isDisabled = !isPlanTab && !hasPlanResponse;

            if (isDisabled) {
              return (
                <button
                  key={to}
                  type="button"
                  disabled
                  aria-disabled="true"
                  title="Submit your trip plan first to unlock this tab"
                  className="relative flex min-w-[64px] shrink-0 cursor-not-allowed flex-col items-center justify-center gap-1 px-2 py-2.5 text-[11px] font-medium whitespace-nowrap text-[#9B96B3] opacity-40"
                >
                  <Icon className="h-[18px] w-[18px] text-[#9B96B3]" strokeWidth={1.6} />
                  <span>{label}</span>
                </button>
              );
            }

            return (
              <NavLink
                key={to}
                to={to}
                className={({ isActive }) =>
                  `group relative flex min-w-[64px] shrink-0 flex-col items-center justify-center gap-1 px-2 py-2.5 text-[11px] font-medium whitespace-nowrap transition-all duration-150 ${
                    isActive
                      ? 'text-[#6C3FF5]'
                      : 'text-[#6B6684] hover:text-[#1B1446]'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <Icon
                      className={`h-[18px] w-[18px] transition-transform duration-150 group-hover:-translate-y-0.5 ${
                        isActive ? 'text-[#6C3FF5]' : 'text-[#7C7796] group-hover:text-[#1B1446]'
                      }`}
                      strokeWidth={isActive ? 2.2 : 1.75}
                    />
                    <span>{label}</span>
                    {isActive && (
                      <span
                        className="absolute right-2 bottom-0 left-2 h-[2.5px] rounded-t-full bg-[#6C3FF5] transition-all"
                        aria-hidden="true"
                      />
                    )}
                  </>
                )}
              </NavLink>
            );
          })}
        </nav>

        {hasPlanResponse && (
          <button
            type="button"
            onClick={handleSaveTrip}
            disabled={saveLoading || isCurrentSaved}
            className={`shrink-0 inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold whitespace-nowrap transition-all ${
              isCurrentSaved
                ? 'border border-emerald-200 bg-emerald-50 text-emerald-700 cursor-default'
                : 'btn-brand-gradient text-white disabled:opacity-65'
            }`}
          >
            {saveLoading ? (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                <span className="hidden sm:inline">Saving…</span>
              </>
            ) : isCurrentSaved ? (
              <>
                <BookmarkCheck className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Saved</span>
              </>
            ) : (
              <>
                <BookmarkPlus className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Save Trip</span>
                <span className="sm:hidden">Save</span>
              </>
            )}
          </button>
        )}
      </div>
    </div>
  );
};
