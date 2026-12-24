import React from 'react';
import { ArrowRight, TrainFront } from 'lucide-react';
import { TRAIN_CATALOG } from '../../data/travelCatalog';
import { useAppSelector } from '../../store/hooks';
import { extractPlanData } from '../../utils/planData';

export const TrainsPage: React.FC = () => {
  const { trips, activeTripId, planResponse, planForm } = useAppSelector((state) => state.trips);
  const activeTrip = trips.find((t) => t.id === activeTripId) ?? trips[0];
  const apiData = extractPlanData(planResponse);
  const hasApiTrains = Boolean(apiData && apiData.trains.length > 0);
  const travelerCount =
    apiData?.budget?.travelers ?? (Number(planForm.travelers) || activeTrip?.travelers || 1);

  return (
    <div className="space-y-5">
      <div className="rounded-3xl border border-[#E7E5F2] bg-white p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="font-display text-2xl font-bold text-[#1B1446]">Available Trains</h1>
            <p className="mt-1 flex flex-wrap items-center gap-2 text-sm text-[#5D5878]">
              <span className="inline-flex items-center gap-1.5 font-medium text-[#1B1446]">
                {apiData?.planInfo?.from ?? activeTrip?.fromCity ?? 'Origin'}
                <ArrowRight className="h-3.5 w-3.5" />
                {apiData?.planInfo?.to ?? activeTrip?.toCity ?? 'Destination'}
              </span>
              <span aria-hidden="true">·</span>
              <span>{apiData?.planInfo?.days ?? activeTrip?.days ?? 5} Days</span>
              <span aria-hidden="true">·</span>
              <span>
                {travelerCount} {travelerCount === 1 ? 'Traveler' : 'Travelers'}
              </span>
            </p>
          </div>
          {hasApiTrains && (
            <span className="font-mono text-xs font-medium text-[#6C3FF5] tabular-nums">
              {apiData!.trains.length} trains found
            </span>
          )}
        </div>
      </div>

      <div className="space-y-4">
        {hasApiTrains
          ? apiData!.trains.map((trn, idx) => (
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
          : TRAIN_CATALOG.map((train) => (
              <article
                key={train.id}
                className="card-lift rounded-3xl border border-[#E7E5F2] bg-white p-5 sm:p-6"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F2EDFF] text-[#6C3FF5]">
                      <TrainFront className="h-5 w-5" />
                    </div>
                    <div>
                      <h2 className="font-display text-lg font-bold text-[#1B1446]">{train.name}</h2>
                      <p className="font-mono text-xs text-[#6B6684] tabular-nums">
                        Train #{train.number}
                      </p>
                    </div>
                  </div>
                  <span className="text-xs font-medium text-[#6B6684]">{train.duration}</span>
                </div>

                <div className="mt-5">
                  <div className="flex items-center gap-3 sm:gap-5">
                    <span className="font-mono text-2xl font-bold text-[#1B1446] tabular-nums">
                      {train.departure}
                    </span>
                    <div className="flex flex-1 flex-col items-center">
                      <div className="flex w-full items-center">
                        <span className="h-2 w-2 rounded-full bg-[#6C3FF5]" />
                        <span className="h-[2px] flex-1 bg-gradient-to-r from-[#6C3FF5] via-[#C4B5FD] to-[#6C3FF5]" />
                        <span className="h-2 w-2 rounded-full bg-[#6C3FF5]" />
                      </div>
                    </div>
                    <span className="font-mono text-2xl font-bold text-[#1B1446] tabular-nums">
                      {train.arrival}
                    </span>
                  </div>
                  <div className="mt-2.5 flex items-center justify-between gap-4 text-xs text-[#5D5878]">
                    <span className="font-medium">{train.fromStation}</span>
                    <span className="text-right font-medium">{train.toStation}</span>
                  </div>
                </div>
              </article>
            ))}
      </div>
    </div>
  );
};
