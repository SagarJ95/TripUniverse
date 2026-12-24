import React, { useMemo, useState } from 'react';
import { Clock, Navigation, Utensils, Bus, Lightbulb, ChevronDown, ChevronUp } from 'lucide-react';
import { useAppSelector } from '../../store/hooks';
import { formatINR, formatShortDate } from '../../data/travelCatalog';
import { TravelArtwork } from '../../components/TravelArtwork';
import { extractPlanData } from '../../utils/planData';

export const ItineraryPage: React.FC = () => {
  const items = useAppSelector((state) => state.itinerary.items);
  const { planResponse, trips, activeTripId } = useAppSelector((state) => state.trips);
  const activeTrip = trips.find((t) => t.id === activeTripId) ?? trips[0];

  const apiData = useMemo(() => extractPlanData(planResponse), [planResponse]);
  const hasApiItinerary = Boolean(apiData && apiData.itinerary.length > 0);
  const [tipsOpen, setTipsOpen] = useState(false);

  const groupedByDay = useMemo(() => {
    const map = new Map<number, typeof items>();
    items.forEach((item) => {
      const list = map.get(item.day) ?? [];
      list.push(item);
      map.set(item.day, list);
    });
    return Array.from(map.entries()).sort((a, b) => a[0] - b[0]);
  }, [items]);

  const headingTitle =
    hasApiItinerary && apiData?.planInfo
      ? `${apiData.planInfo.from || activeTrip?.fromCity || 'Origin'} → ${apiData.planInfo.to || activeTrip?.toCity || 'Destination'} · ${apiData.itinerary.length} Days`
      : `${activeTrip?.title ?? 'New Delhi Trip'} · ${groupedByDay.length} Days`;

  const dateRangeText =
    hasApiItinerary && apiData?.planInfo?.startDate && apiData?.planInfo?.endDate
      ? `${formatShortDate(apiData.planInfo.startDate)} – ${formatShortDate(apiData.planInfo.endDate)}`
      : `${formatShortDate(activeTrip?.fromDate ?? '2026-10-12')} – ${formatShortDate(activeTrip?.toDate ?? '2026-10-14')}`;

  return (
    <div className="space-y-6">
      <div className="rounded-3xl border border-[#E7E5F2] bg-white p-6">
        <h1 className="font-display text-2xl font-bold text-[#1B1446]">{headingTitle}</h1>
        <p className="mt-1 text-sm text-[#5D5878]">{dateRangeText}</p>

        {hasApiItinerary && apiData?.summary && (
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

      {hasApiItinerary && apiData ? (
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
      ) : (
        <div className="space-y-6">
          {groupedByDay.map(([dayNumber, dayItems]) => (
            <section key={dayNumber} className="space-y-3">
              <h2 className="font-display text-lg font-bold text-[#1B1446]">
                Day {dayNumber} · {11 + dayNumber} Oct
              </h2>

              <div className="space-y-3">
                {dayItems.map((stop) => (
                  <article
                    key={stop.id}
                    className="card-lift flex flex-col gap-3 rounded-2xl border border-[#E7E5F2] bg-white p-4 sm:flex-row sm:items-center"
                  >
                    <div className="flex w-28 shrink-0 items-center gap-1.5 font-mono text-sm font-medium text-[#5D5878] tabular-nums">
                      <Clock className="h-3.5 w-3.5 text-[#8B85A6]" />
                      {stop.time}
                    </div>
                    <div className="h-24 w-full shrink-0 overflow-hidden rounded-xl sm:h-16 sm:w-28">
                      <TravelArtwork variant={stop.artwork} className="h-full w-full" label={stop.title} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <h3 className="font-display text-base font-bold text-[#1B1446]">
                        {stop.title}
                      </h3>
                      <p className="text-xs text-[#5D5878]">
                        {stop.location} ·{' '}
                        <span className="font-medium text-[#6C3FF5]">{stop.category}</span>
                      </p>
                      <p className="mt-0.5 text-xs text-[#6B6684]">{stop.note}</p>
                    </div>
                  </article>
                ))}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
};
