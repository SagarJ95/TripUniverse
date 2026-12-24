import React, { useMemo, useState } from 'react';
import { ArrowRight, Plane } from 'lucide-react';
import { FLIGHT_CATALOG } from '../../data/travelCatalog';
import { useAppSelector } from '../../store/hooks';
import { extractPlanData, formatIsoTime, formatMinutes } from '../../utils/planData';

function AirlineBadge({ logo, airline }: { logo?: string; airline: string }) {
  const [failed, setFailed] = useState(false);
  if (logo && !failed) {
    return (
      <img
        src={logo}
        alt={airline}
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className="h-9 w-9 rounded-xl object-contain bg-white border border-[#ECEAF6] p-1"
      />
    );
  }
  return (
    <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#F2EDFF] text-[#6C3FF5]">
      <Plane className="h-4.5 w-4.5" />
    </div>
  );
}

export const FlightsPage: React.FC = () => {
  const { trips, activeTripId, planResponse, planForm } = useAppSelector((state) => state.trips);
  const activeTrip = trips.find((t) => t.id === activeTripId) ?? trips[0];
  const apiData = extractPlanData(planResponse);
  const hasApiFlights = Boolean(apiData && apiData.flights.length > 0);
  const travelerCount =
    apiData?.budget?.travelers ?? (Number(planForm.travelers) || activeTrip?.travelers || 1);

  const [airlineFilter, setAirlineFilter] = useState('All');
  const [visibleCount, setVisibleCount] = useState(20);

  const airlines = useMemo(() => {
    if (!hasApiFlights) return [];
    const set = new Set<string>();
    apiData!.flights.forEach((f) => {
      if (f.airline) set.add(f.airline);
    });
    return ['All', ...Array.from(set).sort()];
  }, [hasApiFlights, apiData]);

  const filteredApiFlights = useMemo(() => {
    if (!hasApiFlights) return [];
    if (airlineFilter === 'All') return apiData!.flights;
    return apiData!.flights.filter((f) => f.airline === airlineFilter);
  }, [hasApiFlights, apiData, airlineFilter]);

  return (
    <div className="space-y-5">
      <div className="rounded-3xl border border-[#E7E5F2] bg-white p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="font-display text-2xl font-bold text-[#1B1446]">Available Flights</h1>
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
          {hasApiFlights && (
            <span className="font-mono text-xs font-medium text-[#6C3FF5] tabular-nums">
              {filteredApiFlights.length} flights
            </span>
          )}
        </div>

        {hasApiFlights && airlines.length > 2 && (
          <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto pb-1">
            {airlines.map((air) => (
              <button
                key={air}
                type="button"
                onClick={() => {
                  setAirlineFilter(air);
                  setVisibleCount(20);
                }}
                className={`shrink-0 rounded-lg border px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                  airlineFilter === air
                    ? 'border-[#6C3FF5] bg-[#F2EDFF] text-[#6C3FF5]'
                    : 'border-[#E2DDF0] bg-white text-[#5D5878] hover:border-[#C4B5FD]'
                }`}
              >
                {air}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="space-y-4">
        {hasApiFlights
          ? filteredApiFlights.slice(0, visibleCount).map((flt, idx) => {
              const dep = formatIsoTime(flt.departureTime);
              const arr = formatIsoTime(flt.arrivalTime);
              const dur = formatMinutes(flt.duration?.minutes);
              const stopsText =
                flt.stopCount === 0
                  ? 'Non-stop'
                  : flt.stopCount
                    ? `${flt.stopCount} stop`
                    : 'Non-stop';

              return (
                <article
                  key={`api-flt-${flt.flightNumber ?? idx}-${idx}`}
                  className="card-lift rounded-3xl border border-[#E7E5F2] bg-white p-5 sm:p-6"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <AirlineBadge logo={flt.airlineLogo} airline={flt.airline || 'Airline'} />
                      <div>
                        <h2 className="font-display text-lg font-bold text-[#1B1446]">
                          {flt.airline || 'Airline'}
                        </h2>
                        <p className="font-mono text-xs text-[#6B6684]">
                          {flt.flightNumber || '—'} · {stopsText}
                        </p>
                      </div>
                    </div>
                    {flt.operatingAirline && flt.operatingAirline !== flt.airline && (
                      <span className="text-xs text-[#7C7796]">
                        Operated by {flt.operatingAirline}
                      </span>
                    )}
                  </div>

                  <div className="mt-5">
                    <div className="flex items-center gap-3 sm:gap-5">
                      <div className="min-w-[68px]">
                        <span className="font-mono text-2xl font-bold text-[#1B1446] tabular-nums">
                          {dep}
                        </span>
                      </div>
                      <div className="flex flex-1 flex-col items-center">
                        <span className="text-xs font-medium text-[#6B6684] tabular-nums">{dur}</span>
                        <div className="mt-1.5 flex w-full items-center">
                          <span className="h-2 w-2 rounded-full bg-[#6C3FF5]" />
                          <span className="h-[2px] flex-1 bg-gradient-to-r from-[#6C3FF5] via-[#C4B5FD] to-[#6C3FF5]" />
                          <span className="h-2 w-2 rounded-full bg-[#6C3FF5]" />
                        </div>
                      </div>
                      <div className="min-w-[68px] text-right">
                        <span className="font-mono text-2xl font-bold text-[#1B1446] tabular-nums">
                          {arr}
                        </span>
                      </div>
                    </div>
                    <div className="mt-2.5 flex items-center justify-between gap-4 text-xs text-[#5D5878]">
                      <span className="font-medium">
                        {flt.originCode} {flt.originName ? `· ${flt.originName}` : ''}
                      </span>
                      <span className="text-right font-medium">
                        {flt.destinationCode} {flt.destinationName ? `· ${flt.destinationName}` : ''}
                      </span>
                    </div>
                  </div>
                </article>
              );
            })
          : FLIGHT_CATALOG.map((flight) => (
              <article
                key={flight.id}
                className="card-lift rounded-3xl border border-[#E7E5F2] bg-white p-5 sm:p-6"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <AirlineBadge airline={flight.airline} />
                    <div>
                      <h2 className="font-display text-lg font-bold text-[#1B1446]">
                        {flight.airline}
                      </h2>
                      <p className="font-mono text-xs text-[#6B6684]">
                        {flight.flightNumber} · {flight.stops}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="mt-5">
                  <div className="flex items-center gap-3 sm:gap-5">
                    <span className="font-mono text-2xl font-bold text-[#1B1446] tabular-nums">
                      {flight.departure}
                    </span>
                    <div className="flex flex-1 flex-col items-center">
                      <span className="text-xs font-medium text-[#6B6684]">{flight.duration}</span>
                      <div className="mt-1.5 flex w-full items-center">
                        <span className="h-2 w-2 rounded-full bg-[#6C3FF5]" />
                        <span className="h-[2px] flex-1 bg-gradient-to-r from-[#6C3FF5] via-[#C4B5FD] to-[#6C3FF5]" />
                        <span className="h-2 w-2 rounded-full bg-[#6C3FF5]" />
                      </div>
                    </div>
                    <span className="font-mono text-2xl font-bold text-[#1B1446] tabular-nums">
                      {flight.arrival}
                    </span>
                  </div>
                  <div className="mt-2.5 flex items-center justify-between gap-4 text-xs text-[#5D5878]">
                    <span className="font-medium">{flight.fromAirport}</span>
                    <span className="text-right font-medium">{flight.toAirport}</span>
                  </div>
                </div>
              </article>
            ))}

        {hasApiFlights && filteredApiFlights.length > visibleCount && (
          <div className="flex justify-center pt-2">
            <button
              type="button"
              onClick={() => setVisibleCount((prev) => prev + 20)}
              className="rounded-xl border border-[#DDD8EE] bg-white px-6 py-2.5 text-sm font-semibold text-[#6C3FF5] transition-colors hover:bg-[#F7F5FD]"
            >
              Show More Flights ({filteredApiFlights.length - visibleCount} remaining)
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
