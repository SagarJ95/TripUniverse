import React, { useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { MapPin, ArrowDown, ArrowRight } from 'lucide-react';
import { formatShortDate } from '../../data/travelCatalog';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { setRoutePoints, type GeoPoint } from '../../store/slices/locationSlice';
import { extractPlanData } from '../../utils/planData';

export const LocationPage: React.FC = () => {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { origin, destination } = useAppSelector((state) => state.location);
  const { planResponse, trips, activeTripId } = useAppSelector((state) => state.trips);
  const activeTrip = trips.find((t) => t.id === activeTripId) ?? trips[0];

  const apiData = useMemo(() => extractPlanData(planResponse), [planResponse]);
  const apiLoc = apiData?.location?.[0];
  const apiFrom = apiLoc?.from?.value;
  const apiTo = apiLoc?.to?.value;

  const hasApiFrom = Boolean(
    apiFrom && typeof apiFrom.latitude === 'number' && typeof apiFrom.longitude === 'number',
  );
  const hasApiTo = Boolean(
    apiTo && typeof apiTo.latitude === 'number' && typeof apiTo.longitude === 'number',
  );
  const hasStoredCoords = Boolean(origin.address && destination.address);

  const currentFrom: GeoPoint = useMemo(() => {
    if (apiFrom && typeof apiFrom.latitude === 'number' && typeof apiFrom.longitude === 'number') {
      const name = apiFrom.city || apiData?.planInfo?.from || 'Origin';
      return {
        name,
        address: [apiFrom.city, apiFrom.country].filter(Boolean).join(', ') || name,
        lat: apiFrom.latitude,
        lng: apiFrom.longitude,
      };
    }
    return origin;
  }, [apiFrom, apiData?.planInfo?.from, origin]);

  const currentTo: GeoPoint = useMemo(() => {
    if (apiTo && typeof apiTo.latitude === 'number' && typeof apiTo.longitude === 'number') {
      const name = apiTo.city || apiData?.planInfo?.to || 'Destination';
      return {
        name,
        address: [apiTo.city, apiTo.country].filter(Boolean).join(', ') || name,
        lat: apiTo.latitude,
        lng: apiTo.longitude,
      };
    }
    return destination;
  }, [apiTo, apiData?.planInfo?.to, destination]);

  if (!hasApiFrom && !hasApiTo && !hasStoredCoords) {
    return (
      <div className="mx-auto max-w-2xl space-y-5">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#1B1446]">Trip Locations</h1>
          <p className="mt-1 text-sm text-[#6B6684]">Origin and destination coordinates from your planned trip</p>
        </div>
        <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-[#DDD6FE] bg-white px-6 py-12 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#F2EDFF] text-[#6C3FF5]">
            <MapPin className="h-6 w-6" />
          </div>
          <h2 className="mt-4 font-display text-lg font-bold text-[#1B1446]">
            No location coordinates available
          </h2>
          <p className="mt-1 max-w-sm text-sm text-[#5D5878]">
            Plan a new trip or open one from My Trips to view coordinates and routes.
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-3">
            <Link
              to="/explore/plan"
              className="btn-brand-gradient rounded-xl px-5 py-2.5 text-sm font-semibold text-white"
            >
              Plan a Trip
            </Link>
            <Link
              to="/trips"
              className="rounded-xl border border-[#DDD8EE] bg-white px-5 py-2.5 text-sm font-semibold text-[#1B1446] hover:border-[#C4B5FD]"
            >
              Open My Trips
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const handleOpenRoute = () => {
    dispatch(setRoutePoints({ origin: currentFrom, destination: currentTo }));
    navigate('/explore/route');
  };

  const tripTitle = apiData?.planInfo
    ? `${apiData.planInfo.from || activeTrip?.fromCity || 'Origin'} → ${apiData.planInfo.to || activeTrip?.toCity || 'Destination'}`
    : activeTrip?.title ?? 'Trip Locations';

  const startDate = apiData?.planInfo?.startDate ?? activeTrip?.fromDate ?? '';
  const endDate = apiData?.planInfo?.endDate ?? activeTrip?.toDate ?? '';
  const tripDates =
    startDate && endDate ? `${formatShortDate(startDate)} – ${formatShortDate(endDate)}` : '';

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <div>
        <h1 className="font-display text-2xl font-bold text-[#1B1446]">{tripTitle}</h1>
        {tripDates && <p className="mt-1 text-sm text-[#6B6684]">{tripDates}</p>}
      </div>

      {/* From Location Card (Click redirects directly to Route) */}
      <button
        type="button"
        onClick={handleOpenRoute}
        className="card-lift block w-full rounded-3xl border border-[#E7E5F2] bg-white p-6 text-left hover:border-[#C4B5FD]"
      >
        <div className="mb-2 flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-700">
            <MapPin className="h-4 w-4" />
            From
          </span>
          <span className="inline-flex items-center gap-1 text-xs font-medium text-[#6C3FF5]">
            Open Route
            <ArrowRight className="h-3.5 w-3.5" />
          </span>
        </div>
        <h2 className="font-display text-xl font-bold text-[#1B1446]">{currentFrom.address}</h2>
        <div className="mt-3 flex flex-wrap gap-4 font-mono text-sm text-[#5D5878] tabular-nums">
          <span>{currentFrom.lat.toFixed(4)}° N</span>
          <span>{currentFrom.lng.toFixed(4)}° E</span>
        </div>
      </button>

      <div className="flex items-center justify-center">
        <div className="flex h-10 w-10 items-center justify-center rounded-full border border-[#E7E5F2] bg-white text-[#6C3FF5]">
          <ArrowDown className="h-4 w-4" />
        </div>
      </div>

      {/* To Location Card (Click redirects directly to Route) */}
      <button
        type="button"
        onClick={handleOpenRoute}
        className="card-lift block w-full rounded-3xl border border-[#E7E5F2] bg-white p-6 text-left hover:border-[#C4B5FD]"
      >
        <div className="mb-2 flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-rose-600">
            <MapPin className="h-4 w-4" />
            To
          </span>
          <span className="inline-flex items-center gap-1 text-xs font-medium text-[#6C3FF5]">
            Open Route
            <ArrowRight className="h-3.5 w-3.5" />
          </span>
        </div>
        <h2 className="font-display text-xl font-bold text-[#1B1446]">{currentTo.address}</h2>
        <div className="mt-3 flex flex-wrap gap-4 font-mono text-sm text-[#5D5878] tabular-nums">
          <span>{currentTo.lat.toFixed(4)}° N</span>
          <span>{currentTo.lng.toFixed(4)}° E</span>
        </div>
      </button>

      <button
        type="button"
        onClick={handleOpenRoute}
        className="btn-brand-gradient flex w-full items-center justify-center gap-2 rounded-2xl py-4 text-base font-semibold text-white"
      >
        View Route Map
        <ArrowRight className="h-5 w-5" />
      </button>
    </div>
  );
};

