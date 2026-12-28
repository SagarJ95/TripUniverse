import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Clock, Navigation, Utensils, Bus, Lightbulb, ChevronDown, ChevronUp, CalendarDays } from 'lucide-react';
import { useAppSelector } from '../../store/hooks';
import { formatINR, formatShortDate } from '../../data/travelCatalog';
import { extractPlanData } from '../../utils/planData';

export const ItineraryPage: React.FC = () => {
  const { planResponse, trips, activeTripId } = useAppSelector((state) => state.trips);
  const activeTrip = trips.find((t) => t.id === activeTripId) ?? trips[0];

  const apiData = useMemo(() => extractPlanData(planResponse), [planResponse]);
  const hasApiItinerary = Boolean(apiData && apiData.itinerary.length > 0);
  const [tipsOpen, setTipsOpen] = useState(false);

  if (!hasApiItinerary || !apiData) {
    return (
      <div className="space-y-5">
        <div className="rounded-3xl border border-[#E7E5F2] bg-white p-6">
          <h1 className="font-display text-2xl font-bold text-[#1B1446]">Trip Itinerary</h1>
          <p className="mt-1 text-sm text-[#5D5878]">Day-by-day schedule from your planned trip</p>
        </div>
        <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-[#DDD6FE] bg-white px-6 py-12 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#F2EDFF] text-[#6C3FF5]">
            <CalendarDays className="h-6 w-6" />
          </div>
          <h2 className="mt-4 font-display text-lg font-bold text-[#1B1446]">
            No itinerary available yet
          </h2>
          <p className="mt-1 max-w-sm text-sm text-[#5D5878]">
            Plan a new trip or open one from My Trips to load your day-by-day itinerary.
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

  const headingTitle = apiData.planInfo
    ? `${apiData.planInfo.from || activeTrip?.fromCity || 'Origin'} → ${apiData.planInfo.to || activeTrip?.toCity || 'Destination'} · ${apiData.itinerary.length} Days`
    : `Trip Itinerary · ${apiData.itinerary.length} Days`;

  const startDate = apiData.planInfo?.startDate ?? activeTrip?.fromDate ?? '';
  const endDate = apiData.planInfo?.endDate ?? activeTrip?.toDate ?? '';
  const dateRangeText =
    startDate && endDate ? `${formatShortDate(startDate)} – ${formatShortDate(endDate)}` : '';

  return (
    <div className="space-y-6">
      <div className="rounded-3xl border border-[#E7E5F2] bg-white p-6">
        <h1 className="font-display text-2xl font-bold text-[#1B1446]">{headingTitle}</h1>
        {dateRangeText && <p className="mt-1 text-sm text-[#5D5878]">{dateRangeText}</p>}

        {apiData.summary && (
          <div className="mt-4 border-t border-[#F0EEF7] pt-4">
            <h2 className="font-display text-sm font-bold text-[#1B1446]">Trip Overview</h2>
            <p className="mt-1.5 text-sm leading-relaxed text-[#5D5878]">{apiData.summary}</p>

            {apiData.tips.length > 0 && (
              <div className="mt-4 border-t border-[#F0EEF7] pt-3">
                <button
                  type="button"
                  onClick={() => setTipsOpen((v) => !v)}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#6C3FF5] hover:underline"
                >
                  <Lightbulb className="h-3.5 w-3.5" />
                  Travel Tips ({apiData.tips.length})
                  {tipsOpen ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
                </button>
                {tipsOpen && (
                  <ul className="mt-2.5 space-y-1.5 text-xs text-[#5D5878] list-disc pl-5">
                    {apiData.tips.map((tip, idx) => (
                      <li key={idx}>{tip}</li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </div>
        )}
      </div>

      <div className="space-y-7">
        {apiData.itinerary.map((dayPlan, dayIdx) => {
          const dayNum = dayPlan.day ?? dayIdx + 1;
          const activities = Array.isArray(dayPlan.activities) ? dayPlan.activities : [];
          const meals = Array.isArray(dayPlan.meals) ? dayPlan.meals : [];

          return (
            <section key={`api-day-${dayNum}`} className="space-y-3">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h2 className="font-display text-lg font-bold text-[#1B1446]">
                  Day {dayNum}
                  {dayPlan.date ? ` · ${dayPlan.date}` : ''}
                  {dayPlan.title ? ` — ${dayPlan.title}` : ''}
                </h2>
              </div>

              <div className="space-y-3">
                {activities.map((act, actIdx) => (
                  <article
                    key={`api-act-${dayNum}-${actIdx}`}
                    className="card-lift rounded-2xl border border-[#E7E5F2] bg-white p-4 sm:p-5 space-y-2.5"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:gap-4 min-w-0">
                        <div className="flex w-28 shrink-0 items-center gap-1.5 font-mono text-xs font-semibold text-[#6C3FF5] tabular-nums">
                          <Clock className="h-3.5 w-3.5 shrink-0" />
                          {act.time || 'Flexible'}
                        </div>
                        <h3 className="font-display text-base font-bold text-[#1B1446]">
                          {act.place || 'Activity'}
                        </h3>
                      </div>
                      {typeof act.estimatedCost === 'number' && act.estimatedCost > 0 && (
                        <span className="font-mono text-sm font-semibold text-[#1B1446] tabular-nums">
                          {formatINR(act.estimatedCost)}
                        </span>
                      )}
                    </div>

                    {act.description && (
                      <p className="text-sm leading-relaxed text-[#5D5878] sm:pl-32">
                        {act.description}
                      </p>
                    )}

                    {act.directions &&
                      (act.directions.from || act.directions.to || act.directions.duration) && (
                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#6B6684] sm:pl-32">
                          <Navigation className="h-3.5 w-3.5 text-[#6C3FF5] shrink-0" />
                          <span>
                            {act.directions.from ? `${act.directions.from} → ` : ''}
                            {act.directions.to || ''}
                          </span>
                          {act.directions.mode && <span>· {act.directions.mode}</span>}
                          {act.directions.duration && (
                            <span className="font-mono tabular-nums">
                              · {act.directions.duration}
                            </span>
                          )}
                          {act.directions.distance && (
                            <span className="font-mono tabular-nums">
                              · {act.directions.distance}
                            </span>
                          )}
                        </div>
                      )}
                  </article>
                ))}
              </div>

              {(meals.length > 0 || dayPlan.localTransport) && (
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {meals.length > 0 && (
                    <div className="rounded-2xl border border-[#E7E5F2] bg-[#FAF9FD] p-4">
                      <h3 className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1B1446]">
                        <Utensils className="h-3.5 w-3.5 text-[#6C3FF5]" />
                        Recommended Meals
                      </h3>
                      <ul className="mt-1.5 space-y-1 text-xs text-[#5D5878]">
                        {meals.map((meal, mIdx) => (
                          <li key={mIdx}>{meal}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                  {dayPlan.localTransport && (
                    <div className="rounded-2xl border border-[#E7E5F2] bg-[#FAF9FD] p-4">
                      <h3 className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1B1446]">
                        <Bus className="h-3.5 w-3.5 text-[#6C3FF5]" />
                        Local Transport
                      </h3>
                      <p className="mt-1.5 text-xs leading-relaxed text-[#5D5878]">
                        {dayPlan.localTransport}
                      </p>
                    </div>
                  )}
                </div>
              )}
            </section>
          );
        })}
      </div>
    </div>
  );
};

