import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Bookmark,
  Play,
} from 'lucide-react';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { selectActiveTrip } from '../store/slices/tripSlice';
import { toggleSaved } from '../store/slices/savedSlice';
import { showToast } from '../store/slices/uiSlice';
import { POPULAR_DESTINATIONS, formatINR, formatShortDate } from '../data/travelCatalog';
import { TravelArtwork } from '../components/TravelArtwork';

export const HomePage: React.FC = () => {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const user = useAppSelector((state) => state.auth.user);
  const { trips, activeTripId } = useAppSelector((state) => state.trips);
  const savedItems = useAppSelector((state) => state.saved.items);

  const activeTrip = trips.find((t) => t.id === activeTripId) ?? trips[0];

  const handleOpenTrip = (id: string) => {
    dispatch(selectActiveTrip(id));
    navigate('/explore/itinerary');
  };

  return (
    <div className="space-y-8">
      {/* Greeting & Active Trip Split Hero */}
      <section className="grid grid-cols-1 gap-5 lg:grid-cols-12 items-stretch">
        <div className="flex flex-col justify-between rounded-3xl border border-[#E7E5F2] bg-white p-6 sm:p-8 lg:col-span-7">
          <div>
            <p className="text-xs font-medium text-[#6C3FF5]">
              Active trip · {activeTrip?.toCity ?? 'New Delhi'}
            </p>
            <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#1B1446] sm:text-4xl text-balance">
              Welcome Back, {user.firstName}
            </h1>
            <p className="mt-2 max-w-lg text-sm leading-relaxed text-[#5D5878] sm:text-base">
              Ready for your next adventure? Pick up where you left off across bookings, weather, places, and day-by-day plans.
            </p>
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <Link
              to="/explore/plan"
              className="btn-brand-gradient inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold text-white whitespace-nowrap"
            >
              Plan New Trip
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 px-3 py-2.5 text-sm font-medium text-[#5D5878] transition-colors hover:text-[#6C3FF5] whitespace-nowrap"
            >
              <Play className="h-3.5 w-3.5 fill-current" />
              Watch Intro
            </Link>
          </div>
        </div>

        {/* Summary Snapshot Card */}
        <div className="overflow-hidden rounded-3xl border border-[#E7E5F2] bg-white lg:col-span-5">
          <div className="relative h-full min-h-[200px] w-full overflow-hidden">
            <TravelArtwork
              variant={activeTrip?.artwork ?? 'india-gate'}
              className="h-full w-full"
              label={activeTrip?.title}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#1B1446]/80 via-[#1B1446]/25 to-transparent" />
            <div className="absolute right-5 bottom-5 left-5 text-white">
              <p className="text-xs text-white/85">
                {formatShortDate(activeTrip?.fromDate ?? '')} – {formatShortDate(activeTrip?.toDate ?? '')} · {activeTrip?.days ?? 3} Days
              </p>
              <h2 className="mt-0.5 font-display text-2xl font-bold">{activeTrip?.title}</h2>
            </div>
          </div>
        </div>
      </section>

      {/* Upcoming Trips */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-xl font-bold text-[#1B1446]">Upcoming Trips</h2>
          <Link to="/trips" className="text-sm font-medium text-[#6C3FF5] hover:underline">
            View all
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {trips.slice(0, 3).map((trip) => (
            <button
              key={trip.id}
              type="button"
              onClick={() => handleOpenTrip(trip.id)}
              className={`group flex items-center justify-between gap-4 overflow-hidden rounded-2xl border bg-white p-4 text-left transition-all hover:shadow-[0_10px_28px_-14px_rgba(27,20,70,0.2)] ${
                trip.id === activeTripId
                  ? 'border-[#C4B5FD]'
                  : 'border-[#E7E5F2] hover:border-[#C4B5FD]'
              }`}
            >
              <div className="min-w-0">
                <p className="text-xs text-[#6B6684]">
                  {trip.id === activeTripId ? 'Active trip' : 'Upcoming'} · {trip.days} Days
                </p>
                <h3 className="mt-1 truncate font-display text-base font-bold text-[#1B1446] group-hover:text-[#6C3FF5]">
                  {trip.title}
                </h3>
                <p className="mt-1 font-mono text-xs text-[#5D5878] tabular-nums">
                  {formatShortDate(trip.fromDate)} – {formatShortDate(trip.toDate)}
                </p>
              </div>
              <div className="h-20 w-24 shrink-0 overflow-hidden rounded-xl">
                <TravelArtwork variant={trip.artwork} className="h-full w-full" />
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Popular Destinations */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-xl font-bold text-[#1B1446]">Popular Destinations</h2>
          <Link to="/explore/places" className="text-sm font-medium text-[#6C3FF5] hover:underline">
            Explore places
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {POPULAR_DESTINATIONS.map((dest) => {
            const isSaved = savedItems.some((s) => s.id === dest.id);
            return (
              <div
                key={dest.id}
                className="group overflow-hidden rounded-2xl border border-[#E7E5F2] bg-white transition-all hover:shadow-[0_12px_30px_-14px_rgba(27,20,70,0.2)]"
              >
                <div className="relative h-40 overflow-hidden">
                  <TravelArtwork
                    variant={dest.artwork}
                    className="h-full w-full transition-transform duration-300 group-hover:scale-[1.03]"
                    label={dest.name}
                  />
                  <button
                    type="button"
                    onClick={() => {
                      dispatch(
                        toggleSaved({
                          id: dest.id,
                          kind: 'destination',
                          title: dest.name,
                          subtitle: dest.country,
                          meta: `Best ${dest.bestSeason}`,
                          artwork: dest.artwork,
                          routeTarget: `/explore/plan?to=${encodeURIComponent(dest.city)}`,
                          city: dest.city,
                        }),
                      );
                      dispatch(
                        showToast({
                          message: isSaved
                            ? `Removed ${dest.name} from saved`
                            : `Saved ${dest.name}`,
                          tone: 'info',
                          linkLabel: isSaved ? undefined : 'View Saved',
                          linkTo: isSaved ? undefined : '/saved',
                        }),
                      );
                    }}
                    aria-label={isSaved ? `Remove ${dest.name} from saved` : `Save ${dest.name}`}
                    className="absolute top-3 right-3 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-[#1B1446] backdrop-blur-sm transition-colors hover:bg-white"
                  >
                    <Bookmark
                      className={`h-4 w-4 ${isSaved ? 'fill-[#6C3FF5] text-[#6C3FF5]' : ''}`}
                    />
                  </button>
                </div>
                <div className="p-4">
                  <p className="text-xs text-[#6B6684]">
                    {dest.country} · {dest.bestSeason}
                  </p>
                  <h3 className="mt-1 font-display text-base font-bold text-[#1B1446]">
                    {dest.name}
                  </h3>
                  <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[#5D5878]">
                    {dest.tagline}
                  </p>
                  <div className="mt-3 flex items-center justify-between pt-2 border-t border-[#F1EFF8]">
                    <span className="font-mono text-xs font-medium text-[#1B1446] tabular-nums">
                      Avg {formatINR(dest.avgBudget)}
                    </span>
                    <Link
                      to={`/explore/plan?to=${encodeURIComponent(dest.city)}`}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[#6C3FF5] hover:underline"
                    >
                      Plan
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
