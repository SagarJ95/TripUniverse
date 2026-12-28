import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, TrainFront } from 'lucide-react';
import { useAppSelector } from '../../store/hooks';
import { extractPlanData } from '../../utils/planData';

export const TrainsPage: React.FC = () => {
  const { trips, activeTripId, planResponse, planForm } = useAppSelector((state) => state.trips);
  const activeTrip = trips.find((t) => t.id === activeTripId) ?? trips[0];
  const apiData = extractPlanData(planResponse);
  const hasApiTrains = Boolean(apiData && apiData.trains.length > 0);
  const travelerCount =
    apiData?.budget?.travelers ?? (Number(planForm.travelers) || activeTrip?.travelers || 1);
  const originLabel = apiData?.planInfo?.from ?? activeTrip?.fromCity;
  const destLabel = apiData?.planInfo?.to ?? activeTrip?.toCity;
  const daysCount = apiData?.planInfo?.days ?? activeTrip?.days;

  return (
    <div className="space-y-5">
      <div className="rounded-3xl border border-[#E7E5F2] bg-white p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="font-display text-2xl font-bold text-[#1B1446]">Available Trains</h1>
            {originLabel && destLabel ? (
              <p className="mt-1 flex flex-wrap items-center gap-2 text-sm text-[#5D5878]">
                <span className="inline-flex items-center gap-1.5 font-medium text-[#1B1446]">
                  {originLabel}
                  <ArrowRight className="h-3.5 w-3.5" />
                  {destLabel}
                </span>
                {typeof daysCount === 'number' && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span>{daysCount} Days</span>
                  </>
                )}
                <span aria-hidden="true">·</span>
                <span>
                  {travelerCount} {travelerCount === 1 ? 'Traveler' : 'Travelers'}
                </span>
              </p>
            ) : (
              <p className="mt-1 text-sm text-[#5D5878]">
                Live rail options from your planned trip.
              </p>
            )}
          </div>
          {hasApiTrains && (
            <span className="font-mono text-xs font-medium text-[#6C3FF5] tabular-nums">
              {apiData!.trains.length} trains found
            </span>
          )}
        </div>
      </div>

      <div className="space-y-4">
        {hasApiTrains ? (
          apiData!.trains.map((trn, idx) => (
            <article
              key={`api-trn-${trn.trainNumber ?? idx}`}
              className="card-lift rounded-3xl border border-[#E7E5F2] bg-white p-5 sm:p-6"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F2EDFF] text-[#6C3FF5]">
                    <TrainFront className="h-5 w-5" />
                  </div>
                  <div>
                    <h2 className="font-display text-lg font-bold text-[#1B1446]">
                      {trn.trainName || 'Express Train'}
                    </h2>
                    <p className="font-mono text-xs text-[#6B6684] tabular-nums">
                      Train #{trn.trainNumber || '—'}
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-5">
                <div className="flex items-center gap-3 sm:gap-5">
                  <div className="min-w-[68px]">
                    <span className="font-mono text-2xl font-bold text-[#1B1446] tabular-nums">
                      {trn.departureTime || '--:--'}
                    </span>
                  </div>
                  <div className="flex flex-1 flex-col items-center">
                    <span className="text-xs font-medium text-[#6B6684]">Direct Rail</span>
                    <div className="mt-1.5 flex w-full items-center">
                      <span className="h-2 w-2 rounded-full bg-[#6C3FF5]" />
                      <span className="h-[2px] flex-1 bg-gradient-to-r from-[#6C3FF5] via-[#C4B5FD] to-[#6C3FF5]" />
                      <span className="h-2 w-2 rounded-full bg-[#6C3FF5]" />
                    </div>
                  </div>
                  <div className="min-w-[68px] text-right">
                    <span className="font-mono text-2xl font-bold text-[#1B1446] tabular-nums">
                      {trn.arrivalTime || '--:--'}
                    </span>
                  </div>
                </div>
                <div className="mt-2.5 flex items-center justify-between gap-4 text-xs text-[#5D5878]">
                  <span className="font-medium">{trn.fromStation || 'Departure Station'}</span>
                  <span className="text-right font-medium">{trn.toStation || 'Arrival Station'}</span>
                </div>
              </div>
            </article>
          ))
        ) : (
          <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-[#DDD6FE] bg-white px-6 py-12 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#F2EDFF] text-[#6C3FF5]">
              <TrainFront className="h-6 w-6" />
            </div>
            <h2 className="mt-4 font-display text-lg font-bold text-[#1B1446]">
              No train results available
            </h2>
            <p className="mt-1 max-w-sm text-sm text-[#5D5878]">
              Plan a new trip or open one from My Trips to load live train schedules.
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
        )}
      </div>
    </div>
  );
};

