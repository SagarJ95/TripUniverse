import React, { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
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

  const handleOpenRoute = () => {
    dispatch(setRoutePoints({ origin: currentFrom, destination: currentTo }));
    navigate('/explore/route');
  };

  const tripTitle = apiData?.planInfo
    ? `${apiData.planInfo.from || activeTrip?.fromCity || 'Origin'} → ${apiData.planInfo.to || activeTrip?.toCity || 'Destination'}`
    : activeTrip?.title ?? 'Trip Locations';

  const tripDates =
    apiData?.planInfo?.startDate && apiData?.planInfo?.endDate
      ? `${formatShortDate(apiData.planInfo.startDate)} – ${formatShortDate(apiData.planInfo.endDate)}`
      : `${formatShortDate(activeTrip?.fromDate ?? '2026-10-12')} – ${formatShortDate(activeTrip?.toDate ?? '2026-10-14')}`;

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <div>
        <h1 className="font-display text-2xl font-bold text-[#1B1446]">{tripTitle}</h1>
        <p className="mt-1 text-sm text-[#6B6684]">{tripDates}</p>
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
