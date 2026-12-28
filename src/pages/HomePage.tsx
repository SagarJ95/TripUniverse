import React, { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Compass, Loader2, Play } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import {
  artworkForCity,
  fetchMyTrips,
  fetchTripDetails,
} from '../store/slices/tripSlice';
import { showToast } from '../store/slices/uiSlice';
import {
  formatTripFullDate,
  getEffectiveTripStatus,
  getTripDurationDays,
  getTripStableKey,
  getTripStatusMeta,
} from '../services/myTripsApi';
import { TravelArtwork } from '../components/TravelArtwork';

export const HomePage: React.FC = () => {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const user = useAppSelector((state) => state.auth.user);
  const {
    remoteTrips,
    remoteTripsLoading,
    remoteTripsLoaded,
    tripDetailsLoadingId,
    tripStatusOverrides,
  } = useAppSelector((state) => state.trips);

  useEffect(() => {
    if (!remoteTripsLoaded && !remoteTripsLoading) {
      void dispatch(fetchMyTrips());
    }
  }, [dispatch, remoteTripsLoaded, remoteTripsLoading]);

  const latestTrip = remoteTrips[0];
  const latestFrom = latestTrip?.from_station_city || '';
  const latestTo = latestTrip?.to_station_city || '';
  const latestDays = latestTrip ? getTripDurationDays(latestTrip.start_date, latestTrip.to_date) : 0;

  const handleOpenRemoteTrip = async (trip: (typeof remoteTrips)[number], idx: number) => {
    const resolvedId =
      trip.id !== undefined && trip.id !== null && String(trip.id).trim() !== ''
        ? trip.id
        : idx + 1;

    const result = await dispatch(fetchTripDetails({ id: resolvedId, fallbackTrip: trip }));
    if (fetchTripDetails.fulfilled.match(result)) {
      navigate('/explore/trains');
    } else if (fetchTripDetails.rejected.match(result)) {
      dispatch(
        showToast({
          message: result.payload || 'Unable to load trip details from server.',
          tone: 'warning',
        }),
      );
    }
  };

  return (
    <div className="space-y-8">
      {/* Greeting & Latest API Trip Split Hero */}
      <section className="grid grid-cols-1 gap-5 lg:grid-cols-12 items-stretch">
        <div className="flex flex-col justify-between rounded-3xl border border-[#E7E5F2] bg-white p-6 sm:p-8 lg:col-span-7">
          <div>
            {latestTo && (
              <p className="text-xs font-medium text-[#6C3FF5]">
                Latest trip · {latestTo}
              </p>
            )}
            <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#1B1446] sm:text-4xl text-balance">
              {user.firstName ? `Welcome Back, ${user.firstName}` : 'Welcome Back'}
            </h1>
            <p className="mt-2 max-w-lg text-sm leading-relaxed text-[#5D5878] sm:text-base">
              Ready for your next adventure? Plan a new route or jump straight into your synced trips.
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
              to="/trips"
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#DDD8EE] bg-white px-4 py-2.5 text-sm font-medium text-[#1B1446] transition-colors hover:border-[#C4B5FD] hover:text-[#6C3FF5] whitespace-nowrap"
            >
              My Trips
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
          {latestTrip ? (
            <button
              type="button"
              disabled={tripDetailsLoadingId !== null}
              onClick={() => void handleOpenRemoteTrip(latestTrip, 0)}
              className="relative block h-full min-h-[200px] w-full overflow-hidden text-left disabled:opacity-75"
            >
              <TravelArtwork
                variant={artworkForCity(latestTo)}
                className="h-full w-full"
                label={`${latestFrom} to ${latestTo}`}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#1B1446]/80 via-[#1B1446]/25 to-transparent" />
              <div className="absolute right-5 bottom-5 left-5 text-white">
                <p className="text-xs text-white/85">
                  {formatTripFullDate(latestTrip.start_date)} – {formatTripFullDate(latestTrip.to_date)}
                  {latestDays > 0 ? ` · ${latestDays} ${latestDays === 1 ? 'Day' : 'Days'}` : ''}
                </p>
                <h2 className="mt-0.5 font-display text-2xl font-bold">
                  {latestFrom} → {latestTo}
                </h2>
              </div>
            </button>
          ) : (
            <div className="flex h-full min-h-[200px] flex-col items-center justify-center bg-[#FAF9FD] p-6 text-center">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#F2EDFF] text-[#6C3FF5]">
                {remoteTripsLoading ? (
                  <Loader2 className="h-5 w-5 animate-spin" />
                ) : (
                  <Compass className="h-5 w-5" />
                )}
              </div>
              <h2 className="mt-3 font-display text-base font-bold text-[#1B1446]">
                {remoteTripsLoading ? 'Loading your trips…' : 'No active trips yet'}
              </h2>
              <p className="mt-1 max-w-xs text-xs text-[#5D5878]">
                {remoteTripsLoading
                  ? 'Syncing trips from your account.'
                  : 'Create your first trip plan to see live trains, flights, hotels, and weather.'}
              </p>
            </div>
          )}
        </div>
      </section>

      {/* Synced Account Trips */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-xl font-bold text-[#1B1446]">Your Trips</h2>
          <Link to="/trips" className="text-sm font-medium text-[#6C3FF5] hover:underline">
            View all
          </Link>
        </div>

        {remoteTripsLoading && remoteTrips.length === 0 ? (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {[0, 1, 2].map((i) => (
              <div
                key={i}
                className="flex items-center justify-between gap-4 rounded-2xl border border-[#E7E5F2] bg-white p-4 animate-pulse"
              >
                <div className="flex-1 space-y-2">
                  <div className="h-3 w-20 rounded bg-[#EFECF8]" />
                  <div className="h-4 w-3/4 rounded bg-[#EFECF8]" />
                  <div className="h-3 w-1/2 rounded bg-[#EFECF8]" />
                </div>
                <div className="h-20 w-24 shrink-0 rounded-xl bg-[#EFECF8]" />
              </div>
            ))}
          </div>
        ) : remoteTrips.length > 0 ? (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {remoteTrips.slice(0, 3).map((trip, idx) => {
              const fromCity = trip.from_station_city || 'Origin';
              const toCity = trip.to_station_city || 'Destination';
              const days = getTripDurationDays(trip.start_date, trip.to_date);
              const stableKey = getTripStableKey(trip, idx);
              const statusMeta = getTripStatusMeta(
                getEffectiveTripStatus(trip, idx, tripStatusOverrides),
              );

              return (
                <button
                  key={`${stableKey}-${idx}`}
                  type="button"
                  disabled={tripDetailsLoadingId !== null}
                  onClick={() => void handleOpenRemoteTrip(trip, idx)}
                  className="group flex items-center justify-between gap-4 overflow-hidden rounded-2xl border border-[#E7E5F2] bg-white p-4 text-left transition-all hover:border-[#C4B5FD] hover:shadow-[0_10px_28px_-14px_rgba(27,20,70,0.2)] disabled:opacity-70"
                >
                  <div className="min-w-0">
                    <p className="text-xs text-[#6B6684]">
                      {statusMeta.label}
                      {days > 0 ? ` · ${days} ${days === 1 ? 'Day' : 'Days'}` : ''}
                    </p>
                    <h3 className="mt-1 truncate font-display text-base font-bold text-[#1B1446] group-hover:text-[#6C3FF5]">
                      {fromCity} → {toCity}
                    </h3>
                    <p className="mt-1 font-mono text-xs text-[#5D5878] tabular-nums">
                      {formatTripFullDate(trip.start_date)} – {formatTripFullDate(trip.to_date)}
                    </p>
                  </div>
                  <div className="h-20 w-24 shrink-0 overflow-hidden rounded-xl">
                    <TravelArtwork variant={artworkForCity(toCity)} className="h-full w-full" />
                  </div>
                </button>
              );
            })}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-[#DDD6FE] bg-white px-6 py-10 text-center">
            <Compass className="h-8 w-8 text-[#6C3FF5]" />
            <h3 className="mt-3 font-display text-base font-bold text-[#1B1446]">
              No trips synced yet
            </h3>
            <p className="mt-1 max-w-sm text-sm text-[#5D5878]">
              Plan your first trip and save it to access it from anywhere.
            </p>
            <Link
              to="/explore/plan"
              className="btn-brand-gradient mt-4 inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold text-white"
            >
              Plan New Trip
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        )}
      </section>
    </div>
  );
};

