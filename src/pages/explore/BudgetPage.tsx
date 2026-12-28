import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  Building2,
  Utensils,
  Bus,
  Ticket,
  ShieldAlert,
  CalendarDays,
  Users,
  Wallet,
} from 'lucide-react';
import { useAppSelector } from '../../store/hooks';
import { formatINR, formatShortDate } from '../../data/travelCatalog';
import { extractPlanData } from '../../utils/planData';

interface BreakdownRow {
  key: string;
  label: string;
  amount: number;
  barColor: string;
  iconBg: string;
  iconColor: string;
  Icon: React.ComponentType<{ className?: string }>;
}

export const BudgetPage: React.FC = () => {
  const { planResponse, trips, activeTripId } = useAppSelector((state) => state.trips);
  const activeTrip = trips.find((t) => t.id === activeTripId) ?? trips[0];

  const apiData = useMemo(() => extractPlanData(planResponse), [planResponse]);
  const apiBudget = apiData?.budget;

  const totalBudget = apiBudget?.totalBudget ?? activeTrip?.budget ?? 0;
  const days = Math.max(1, apiBudget?.days ?? apiData?.planInfo?.days ?? activeTrip?.days ?? 1);
  const travelers = Math.max(1, apiBudget?.travelers ?? activeTrip?.travelers ?? 1);
  const perTravelerBudget = apiBudget?.perTravelerBudget ?? Math.round(totalBudget / travelers);
  const perDay = apiBudget?.perDay ?? Math.round(totalBudget / days);
  const perTravelerPerDay = apiBudget?.perTravelerPerDay ?? Math.round(perDay / travelers);

  const categories: BreakdownRow[] = useMemo(
    () => [
      {
        key: 'transport',
        label: 'Transport',
        amount: apiBudget?.transport ?? Math.round(totalBudget * 0.3),
        barColor: 'bg-[#6C3FF5]',
        iconBg: 'bg-[#F2EDFF]',
        iconColor: 'text-[#6C3FF5]',
        Icon: Bus,
      },
      {
        key: 'hotel',
        label: 'Hotel & Stay',
        amount: apiBudget?.hotel ?? Math.round(totalBudget * 0.3),
        barColor: 'bg-[#3B82F6]',
        iconBg: 'bg-[#EFF6FF]',
        iconColor: 'text-[#2563EB]',
        Icon: Building2,
      },
      {
        key: 'food',
        label: 'Food & Dining',
        amount: apiBudget?.food ?? Math.round(totalBudget * 0.2),
        barColor: 'bg-[#F59E0B]',
        iconBg: 'bg-[#FFFBEB]',
        iconColor: 'text-[#D97706]',
        Icon: Utensils,
      },
      {
        key: 'activities',
        label: 'Activities & Sightseeing',
        amount: apiBudget?.activities ?? Math.round(totalBudget * 0.1),
        barColor: 'bg-[#10B981]',
        iconBg: 'bg-[#ECFDF5]',
        iconColor: 'text-[#059669]',
        Icon: Ticket,
      },
      {
        key: 'emergency',
        label: 'Emergency Reserve',
        amount: apiBudget?.emergency ?? Math.round(totalBudget * 0.1),
        barColor: 'bg-[#F43F5E]',
        iconBg: 'bg-[#FFF1F2]',
        iconColor: 'text-[#E11D48]',
        Icon: ShieldAlert,
      },
    ],
    [apiBudget, totalBudget],
  );

  const allocatedSum = categories.reduce((sum, c) => sum + c.amount, 0) || Math.max(1, totalBudget);

  if (!apiBudget && totalBudget <= 0) {
    return (
      <div className="space-y-5">
        <div className="rounded-3xl border border-[#E7E5F2] bg-white p-6">
          <h1 className="font-display text-2xl font-bold text-[#1B1446]">Trip Budget</h1>
          <p className="mt-1 text-sm text-[#5D5878]">Cost breakdown from your planned trip</p>
        </div>
        <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-[#DDD6FE] bg-white px-6 py-12 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#F2EDFF] text-[#6C3FF5]">
            <Wallet className="h-6 w-6" />
          </div>
          <h2 className="mt-4 font-display text-lg font-bold text-[#1B1446]">
            No budget breakdown available
          </h2>
          <p className="mt-1 max-w-sm text-sm text-[#5D5878]">
            Plan a new trip or open one from My Trips to view the estimated budget breakdown.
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

  const tripTitle = apiData?.planInfo
    ? `${apiData.planInfo.from || activeTrip?.fromCity || 'Origin'} → ${apiData.planInfo.to || activeTrip?.toCity || 'Destination'}`
    : activeTrip?.title ?? 'Trip Budget';

  const startDate = apiData?.planInfo?.startDate ?? activeTrip?.fromDate ?? '';
  const endDate = apiData?.planInfo?.endDate ?? activeTrip?.toDate ?? '';
  const tripDates =
    startDate && endDate ? `${formatShortDate(startDate)} – ${formatShortDate(endDate)}` : '';

  return (
    <div className="space-y-6">
      {/* Hero Summary Card */}
      <div className="rounded-3xl border border-[#E7E5F2] bg-white p-6 sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="font-display text-2xl font-bold text-[#1B1446]">{tripTitle}</h1>
            <p className="mt-1 flex flex-wrap items-center gap-3 text-sm text-[#5D5878]">
              <span className="inline-flex items-center gap-1.5">
                <CalendarDays className="h-4 w-4 text-[#6C3FF5]" />
                {tripDates} · {days} {days === 1 ? 'Day' : 'Days'}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Users className="h-4 w-4 text-[#6C3FF5]" />
                {travelers} {travelers === 1 ? 'Traveler' : 'Travelers'}
              </span>
            </p>
          </div>
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#F2EDFF] text-[#6C3FF5]">
            <Wallet className="h-5 w-5" />
          </div>
        </div>

        {/* Key Budget Metrics */}
        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-2xl border border-[#ECEAF6] bg-[#FAF9FD] p-4">
            <p className="text-xs font-medium text-[#6B6684]">Total Budget</p>
            <p className="mt-1 font-display text-2xl font-bold text-[#1B1446] tabular-nums">
              {formatINR(totalBudget)}
            </p>
          </div>

          <div className="rounded-2xl border border-[#ECEAF6] bg-[#FAF9FD] p-4">
            <p className="text-xs font-medium text-[#6B6684]">Per Traveler</p>
            <p className="mt-1 font-display text-2xl font-bold text-[#1B1446] tabular-nums">
              {formatINR(perTravelerBudget)}
            </p>
          </div>

          <div className="rounded-2xl border border-[#DDD6FE] bg-[#F5F2FF] p-4">
            <p className="text-xs font-medium text-[#5A2DE0]">Per Day (All Travelers)</p>
            <p className="mt-1 font-display text-2xl font-bold text-[#1B1446] tabular-nums">
              {formatINR(perDay)}
            </p>
          </div>

          <div className="rounded-2xl border border-[#DDD6FE] bg-[#F5F2FF] p-4">
            <p className="text-xs font-medium text-[#5A2DE0]">Per Traveler / Day</p>
            <p className="mt-1 font-display text-2xl font-bold text-[#1B1446] tabular-nums">
              {formatINR(perTravelerPerDay)}
            </p>
          </div>
        </div>

        {/* Combined Allocation Bar */}
        <div className="mt-6">
          <div className="mb-2 flex items-center justify-between text-xs text-[#6B6684]">
            <span className="font-medium text-[#1B1446]">Budget Allocation Share</span>
            <span className="font-mono tabular-nums">{formatINR(allocatedSum)} total</span>
          </div>
          <div className="flex h-3.5 w-full overflow-hidden rounded-full bg-[#ECEAF6]">
            {categories.map((cat) => {
              const widthPct = (cat.amount / allocatedSum) * 100;
              return (
                <div
                  key={cat.key}
                  className={`${cat.barColor} h-full transition-all duration-500`}
                  style={{ width: `${widthPct}%` }}
                  title={`${cat.label}: ${formatINR(cat.amount)} (${Math.round(widthPct)}%)`}
                />
              );
            })}
          </div>
        </div>
      </div>

      {/* Category Breakdown with Per-Day & Per-Traveler Figures */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {categories.map((cat) => {
          const { Icon } = cat;
          const sharePct = Math.round((cat.amount / allocatedSum) * 100);
          const catPerDay = Math.round(cat.amount / days);
          const catPerTraveler = Math.round(cat.amount / travelers);
          const catPerTravelerPerDay = Math.round(catPerDay / travelers);

          return (
            <article
              key={cat.key}
              className="card-lift flex flex-col gap-4 rounded-2xl border border-[#E7E5F2] bg-white p-5"
            >
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3.5">
                  <div
                    className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ${cat.iconBg} ${cat.iconColor}`}
                  >
                    <Icon className="h-6 w-6" />
                  </div>
                  <div>
                    <h2 className="font-display text-base font-bold text-[#1B1446]">
                      {cat.label}
                    </h2>
                    <p className="text-xs text-[#6B6684] tabular-nums">{sharePct}% of total budget</p>
                  </div>
                </div>
                <p className="font-mono text-xl font-bold text-[#1B1446] tabular-nums">
                  {formatINR(cat.amount)}
                </p>
              </div>

              <div className="h-2 w-full overflow-hidden rounded-full bg-[#ECEAF6]">
                <div
                  className={`${cat.barColor} h-full rounded-full transition-all duration-500`}
                  style={{ width: `${sharePct}%` }}
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#F0EEF7] pt-3 text-xs text-[#5D5878] tabular-nums">
                <span>
                  Per day:{' '}
                  <strong className="font-mono text-[#1B1446]">{formatINR(catPerDay)}</strong>
                </span>
                <span>
                  Per traveler:{' '}
                  <strong className="font-mono text-[#1B1446]">{formatINR(catPerTraveler)}</strong>
                </span>
                {travelers > 1 && (
                  <span>
                    Per traveler/day:{' '}
                    <strong className="font-mono text-[#1B1446]">
                      {formatINR(catPerTravelerPerDay)}
                    </strong>
                  </span>
                )}
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
};
