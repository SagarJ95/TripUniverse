import React, { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Trash2,
  Plus,
  ArrowRight,
  CalendarDays,
  BookmarkCheck,
  Users,
  RefreshCw,
  AlertCircle,
  Compass,
  MapPin,
  Loader2,
  CheckCircle2,
  XCircle,
} from 'lucide-react';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import {
  artworkForCity,
  fetchMyTrips,
  fetchTripDetails,
  loadSavedPlan,
  deleteSavedPlan,
  setRemoteTripStatus,
  setSavedPlanStatus,
} from '../store/slices/tripSlice';
import { showToast } from '../store/slices/uiSlice';
import { formatINR, formatShortDate } from '../data/travelCatalog';
import { TravelArtwork } from '../components/TravelArtwork';
import {
  formatTripFullDate,
  getEffectiveTripStatus,
  getTripDurationDays,
  getTripStableKey,
  getTripStatusMeta,
} from '../services/myTripsApi';

export const TripsPage: React.FC = () => {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const {
    remoteTrips,
    remoteTripsLoading,
    remoteTripsError,
    remoteTripsLoaded,
    tripDetailsLoadingId,
    savedPlans,
    tripStatusOverrides,
  } = useAppSelector((state) => state.trips);

  useEffect(() => {
    void dispatch(fetchMyTrips());
  }, [dispatch]);

  const handleRefresh = () => {
    void dispatch(fetchMyTrips());
  };

  const handlePlanThisRoute = async (
    trip: (typeof remoteTrips)[number],
    idx: number,
  ) => {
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
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#1B1446] sm:text-3xl">
            My Trips
          </h1>
          <p className="mt-1 text-sm text-[#5D5878]">
            View your live trips synced from your account and reopen saved trip plans.
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={handleRefresh}
            disabled={remoteTripsLoading}
            className="inline-flex items-center gap-2 rounded-xl border border-[#DDD8EE] bg-white px-4 py-2.5 text-sm font-medium text-[#1B1446] transition-colors hover:border-[#C4B5FD] hover:bg-[#F9F7FF] disabled:opacity-60 whitespace-nowrap"
          >
            <RefreshCw className={`h-4 w-4 ${remoteTripsLoading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
          <Link
            to="/explore/plan"
            className="btn-brand-gradient inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-white whitespace-nowrap"
          >
            <Plus className="h-4 w-4" />
            New Trip
          </Link>
        </div>
      </div>

      {/* Live API Trips Section */}
      <section className="space-y-4">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Compass className="h-5 w-5 text-[#6C3FF5]" />
            <h2 className="font-display text-lg font-bold text-[#1B1446]">Your Trips</h2>
            {!remoteTripsLoading && remoteTrips.length > 0 && (
              <span className="font-mono text-xs font-semibold text-[#6B6684] tabular-nums">
                ({remoteTrips.length})
              </span>
            )}
          </div>
        </div>

        {/* Loading Skeleton */}
        {remoteTripsLoading && remoteTrips.length === 0 && (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {[0, 1, 2].map((i) => (
              <div
                key={i}
                className="overflow-hidden rounded-2xl border border-[#E7E5F2] bg-white animate-pulse"
              >
                <div className="h-36 bg-[#EFECF8]" />
                <div className="space-y-3 p-4">
                  <div className="h-4 w-2/3 rounded bg-[#EFECF8]" />
                  <div className="h-3.5 w-1/2 rounded bg-[#EFECF8]" />
                  <div className="h-9 w-full rounded-xl bg-[#EFECF8]" />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Error Banner */}
        {remoteTripsError && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3.5 text-rose-900">
            <div className="flex items-start gap-2.5 text-sm">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
              <div>
                <p className="font-semibold">Unable to load trips from server</p>
                <p className="mt-0.5 text-xs text-rose-800">{remoteTripsError}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={handleRefresh}
              className="rounded-xl bg-rose-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-rose-700"
            >
              Retry
            </button>
          </div>
        )}

        {/* Actual API Trip Cards */}
        {remoteTrips.length > 0 && (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {remoteTrips.map((trip, idx) => {
              const fromCity = trip.from_station_city || 'Origin';
              const toCity = trip.to_station_city || 'Destination';
              const startFormatted = formatTripFullDate(trip.start_date);
              const endFormatted = formatTripFullDate(trip.to_date);
              const days = getTripDurationDays(trip.start_date, trip.to_date);
              const travellersNum = Number(trip.travellers) || 1;
              const stableKey = getTripStableKey(trip, idx);
              const effectiveStatus = getEffectiveTripStatus(trip, idx, tripStatusOverrides);
              const isConfirmed = effectiveStatus === '2';
              const isCancelled = effectiveStatus === '0';
              const statusMeta = getTripStatusMeta(effectiveStatus);
              const key = `${stableKey}-${idx}`;

              return (
                <div
                  key={key}
                  className="card-lift overflow-hidden rounded-2xl border border-[#E7E5F2] bg-white"
                >
                  <div className="relative h-40">
                    <TravelArtwork
                      variant={artworkForCity(toCity)}
                      className="h-full w-full"
                      label={`${fromCity} to ${toCity}`}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#1B1446]/80 via-[#1B1446]/25 to-transparent" />
                    <div className="absolute top-3 right-3">
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold backdrop-blur-sm ${statusMeta.badgeClass}`}
                      >
                        <span className={`h-1.5 w-1.5 rounded-full ${statusMeta.dotClass}`} />
                        {statusMeta.label}
                      </span>
                    </div>
                    <div className="absolute right-4 bottom-3 left-4 text-white">
                      <p className="inline-flex items-center gap-1 text-[11px] font-medium text-white/85">
                        <MapPin className="h-3 w-3" />
                        {days > 0 ? `${days} ${days === 1 ? 'Day' : 'Days'}` : 'Scheduled Trip'}
                      </p>
                      <h3 className="font-display text-lg font-bold leading-tight">
                        {fromCity} → {toCity}
                      </h3>
                    </div>
                  </div>

                  <div className="space-y-3.5 p-4">
                    <div className="grid grid-cols-2 gap-2.5 text-xs">
                      <div className="rounded-xl border border-[#ECEAF6] bg-[#FAF9FD] px-3 py-2">
                        <p className="text-[10px] font-medium uppercase tracking-wide text-[#6B6684]">
                          From
                        </p>
                        <p className="mt-0.5 truncate font-semibold text-[#1B1446]">{fromCity}</p>
                      </div>
                      <div className="rounded-xl border border-[#ECEAF6] bg-[#FAF9FD] px-3 py-2">
                        <p className="text-[10px] font-medium uppercase tracking-wide text-[#6B6684]">
                          To
                        </p>
                        <p className="mt-0.5 truncate font-semibold text-[#1B1446]">{toCity}</p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#5D5878]">
                      <span className="inline-flex items-center gap-1.5">
                        <CalendarDays className="h-3.5 w-3.5 text-[#6C3FF5]" />
                        {startFormatted} – {endFormatted}
                      </span>
                      <span className="inline-flex items-center gap-1 font-semibold text-[#1B1446]">
                        <Users className="h-3.5 w-3.5 text-[#6C3FF5]" />
                        {travellersNum} {travellersNum === 1 ? 'Traveller' : 'Travellers'}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          dispatch(setRemoteTripStatus({ key: stableKey, status: '2' }));
                          dispatch(
                            showToast({
                              message: `${fromCity} → ${toCity} marked as Confirmed`,
                              tone: 'success',
                            }),
                          );
                        }}
                        className={`inline-flex items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition-all ${
                          isConfirmed
                            ? 'border-emerald-600 bg-emerald-600 text-white shadow-xs'
                            : 'border-emerald-200 bg-emerald-50 text-emerald-700 hover:border-emerald-300 hover:bg-emerald-100'
                        }`}
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Confirmed
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          dispatch(setRemoteTripStatus({ key: stableKey, status: '0' }));
                          dispatch(
                            showToast({
                              message: `${fromCity} → ${toCity} marked as Cancelled`,
                              tone: 'warning',
                            }),
                          );
                        }}
                        className={`inline-flex items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition-all ${
                          isCancelled
                            ? 'border-rose-600 bg-rose-600 text-white shadow-xs'
                            : 'border-rose-200 bg-rose-50 text-rose-700 hover:border-rose-300 hover:bg-rose-100'
                        }`}
                      >
                        <XCircle className="h-3.5 w-3.5" />
                        Cancelled
                      </button>
                    </div>

                    <button
                      type="button"
                      disabled={tripDetailsLoadingId !== null}
                      onClick={() => void handlePlanThisRoute(trip, idx)}
                      className="btn-brand-gradient flex w-full items-center justify-center gap-1.5 rounded-xl py-2.5 text-xs font-semibold text-white disabled:opacity-65"
                    >
                      {tripDetailsLoadingId !== null &&
                      tripDetailsLoadingId ===
                        (trip.id !== undefined && trip.id !== null && String(trip.id).trim() !== ''
                          ? trip.id
                          : idx + 1) ? (
                        <>
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          Loading Trip…
                        </>
                      ) : (
                        <>
                          Plan This Route
                          <ArrowRight className="h-3.5 w-3.5" />
                        </>
                      )}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Empty State */}
        {!remoteTripsLoading &&
          !remoteTripsError &&
          remoteTripsLoaded &&
          remoteTrips.length === 0 && (
          <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-[#DDD6FE] bg-[#FAF9FD] px-6 py-12 text-center">
            <Compass className="h-9 w-9 text-[#6C3FF5]" />
            <h3 className="mt-3 font-display text-lg font-bold text-[#1B1446]">
              No trips found yet
            </h3>
            <p className="mt-1 max-w-sm text-sm text-[#5D5878]">
              Plan a new trip and save it to see all your trips right here.
            </p>
            <Link
              to="/explore/plan"
              className="btn-brand-gradient mt-5 inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold text-white"
            >
              <Plus className="h-4 w-4" />
              Plan New Trip
            </Link>
          </div>
        )}
      </section>

      {/* Saved Full API Trip Plans (quick offline/reopen snapshots) */}
      {savedPlans.length > 0 && (
        <section className="space-y-3">
          <div className="flex items-center gap-2">
            <BookmarkCheck className="h-5 w-5 text-[#6C3FF5]" />
            <h2 className="font-display text-lg font-bold text-[#1B1446]">Saved Plan Snapshots</h2>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {savedPlans.map((plan) => (
              <div
                key={plan.id}
                className="card-lift overflow-hidden rounded-2xl border border-[#DDD6FE] bg-white"
              >
                <div className="relative h-36">
                  <TravelArtwork variant={plan.artwork} className="h-full w-full" />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#1B1446]/75 to-transparent" />
                  <div className="absolute right-4 bottom-3 left-4 text-white">
                    <p className="text-[11px] font-medium text-white/85">
                      {plan.syncedRemote ? 'Saved to cloud' : 'Saved'} · {plan.days} Days ·{' '}
                      {plan.travelers} {plan.travelers === 1 ? 'Traveler' : 'Travelers'}
                    </p>
                    <h3 className="font-display text-lg font-bold">{plan.title}</h3>
                  </div>
                </div>
                <div className="space-y-3 p-4">
                  <div className="flex items-center justify-between text-xs text-[#5D5878]">
                    <span className="inline-flex items-center gap-1.5">
                      <CalendarDays className="h-3.5 w-3.5" />
                      {plan.startDate && plan.endDate
                        ? `${formatShortDate(plan.startDate)} – ${formatShortDate(plan.endDate)}`
                        : `${plan.days} Days`}
                    </span>
                    <span className="font-mono font-semibold text-[#1B1446] tabular-nums">
                      {formatINR(plan.budget)}
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        dispatch(setSavedPlanStatus({ id: plan.id, status: '2' }));
                        dispatch(
                          showToast({
                            message: `${plan.title} marked as Confirmed`,
                            tone: 'success',
                          }),
                        );
                      }}
                      className={`inline-flex items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition-all ${
                        plan.status === '2'
                          ? 'border-emerald-600 bg-emerald-600 text-white shadow-xs'
                          : 'border-emerald-200 bg-emerald-50 text-emerald-700 hover:border-emerald-300 hover:bg-emerald-100'
                      }`}
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Confirmed
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        dispatch(setSavedPlanStatus({ id: plan.id, status: '0' }));
                        dispatch(
                          showToast({
                            message: `${plan.title} marked as Cancelled`,
                            tone: 'warning',
                          }),
                        );
                      }}
                      className={`inline-flex items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition-all ${
                        plan.status === '0'
                          ? 'border-rose-600 bg-rose-600 text-white shadow-xs'
                          : 'border-rose-200 bg-rose-50 text-rose-700 hover:border-rose-300 hover:bg-rose-100'
                      }`}
                    >
                      <XCircle className="h-3.5 w-3.5" />
                      Cancelled
                    </button>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        dispatch(loadSavedPlan(plan.id));
                        navigate('/explore/trains');
                      }}
                      className="btn-brand-gradient flex flex-1 items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-semibold text-white"
                    >
                      Open Saved Plan
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        dispatch(deleteSavedPlan(plan.id));
                        dispatch(showToast({ message: `Removed ${plan.title}`, tone: 'info' }));
                      }}
                      aria-label={`Delete saved plan ${plan.title}`}
                      className="flex h-8 w-8 items-center justify-center rounded-xl border border-[#E7E5F2] text-[#6B6684] hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
