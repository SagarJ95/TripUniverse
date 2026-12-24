import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Briefcase, MapPin, CalendarDays, Users, Send, Loader2 } from 'lucide-react';
import { CITIES, calculateDaysBetween, formatINR } from '../../data/travelCatalog';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { clearPlanError, planTripApi, updatePlanForm } from '../../store/slices/tripSlice';
import { updateTotalBudget } from '../../store/slices/budgetSlice';
import { addNotification, showToast } from '../../store/slices/uiSlice';

export const PlanTripPage: React.FC = () => {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const [searchParams] = useSearchParams();
  const initialTo = searchParams.get('to');
  const { planForm, planLoading, planError } = useAppSelector((state) => state.trips);
  const { fromCity, toCity, fromDate, toDate, budget, travelers } = planForm;
  const [validationError, setValidationError] = useState('');

  useEffect(() => {
    dispatch(clearPlanError());
  }, [dispatch]);

  useEffect(() => {
    if (!initialTo || toCity) return;
    const match = CITIES.find((c) => c.name.toLowerCase() === initialTo.toLowerCase());
    if (match) {
      dispatch(updatePlanForm({ toCity: match.name }));
    }
  }, [initialTo, toCity, dispatch]);

  const durationDays = useMemo(() => {
    if (!fromDate || !toDate) return 0;
    return calculateDaysBetween(fromDate, toDate);
  }, [fromDate, toDate]);

  const handleFieldChange = (patch: Partial<typeof planForm>) => {
    dispatch(updatePlanForm(patch));
    if (validationError) setValidationError('');
    if (planError) dispatch(clearPlanError());
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fromCity) {
      setValidationError('Please select a departure city.');
      return;
    }
    if (!toCity) {
      setValidationError('Please select a destination city.');
      return;
    }
    if (fromCity === toCity) {
      setValidationError('Departure and destination cities must be different.');
      return;
    }
    if (!fromDate || !toDate) {
      setValidationError('Please select both From Date and To Date.');
      return;
    }
    const numericBudget = Number(budget);
    if (!budget.trim() || Number.isNaN(numericBudget) || numericBudget < 1000) {
      setValidationError('Please enter a valid budget (minimum ₹1,000).');
      return;
    }
    const numericTravelers = Math.max(1, Number(travelers) || 1);
    setValidationError('');

    const resultAction = await dispatch(
      planTripApi({
        fromCity,
        toCity,
        fromDate,
        toDate,
        budget: numericBudget,
        travelers: numericTravelers,
      }),
    );

    if (planTripApi.fulfilled.match(resultAction)) {
      dispatch(updateTotalBudget(numericBudget));
      dispatch(
        addNotification({
          title: `New trip planned: ${fromCity} to ${toCity}`,
          detail: `${durationDays} days · ${numericTravelers} travelers · ${formatINR(numericBudget)} budget`,
          linkTo: '/explore/trains',
        }),
      );
      dispatch(
        showToast({
          message: `Trip plan ready: ${fromCity} to ${toCity} (${durationDays} days)`,
          tone: 'success',
          linkLabel: 'View Flights',
          linkTo: '/explore/flights',
        }),
      );
      navigate('/explore/trains');
    } else if (planTripApi.rejected.match(resultAction)) {
      const errMsg = resultAction.payload || 'Unable to generate trip plan.';
      if (/session|token|jwt|log in/i.test(errMsg)) {
        dispatch(
          showToast({
            message: errMsg,
            tone: 'warning',
          }),
        );
      }
    }
  };

  const displayError = validationError || planError;

  return (
    <div className="mx-auto max-w-3xl">
      <div className="rounded-3xl border border-[#E7E5F2] bg-white p-6 sm:p-8">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#F2EDFF] text-[#6C3FF5]">
              <Briefcase className="h-5 w-5" />
            </div>
            <div>
              <h1 className="font-display text-2xl font-bold text-[#1B1446]">Plan Your Trip</h1>
              <p className="text-xs text-[#6B6684]">
                Submit your trip details to unlock Trains, Flights, Weather, Hotels, and more
              </p>
            </div>
          </div>
          {durationDays > 0 && (
            <span className="font-mono text-sm font-semibold text-[#1B1446] tabular-nums">
              {durationDays} {durationDays === 1 ? 'Day' : 'Days'}
            </span>
          )}
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="plan-from" className="mb-1.5 block text-sm font-semibold text-[#1B1446]">
                From
              </label>
              <div className="flex items-center rounded-xl border border-[#E2DDF0] bg-white px-3 focus-within:border-[#6C3FF5] focus-within:ring-2 focus-within:ring-[#6C3FF5]/15">
                <MapPin className="h-4 w-4 shrink-0 text-[#6C3FF5]" />
                <select
                  id="plan-from"
                  value={fromCity}
                  disabled={planLoading}
                  onChange={(e) => handleFieldChange({ fromCity: e.target.value })}
                  className="w-full bg-transparent px-2.5 py-3 text-sm text-[#1B1446] focus:outline-none"
                >
                  <option value="">Select departure city</option>
                  {CITIES.map((city) => (
                    <option key={city.code} value={city.name}>
                      {city.name} ({city.code})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label htmlFor="plan-to" className="mb-1.5 block text-sm font-semibold text-[#1B1446]">
                To
              </label>
              <div className="flex items-center rounded-xl border border-[#E2DDF0] bg-white px-3 focus-within:border-[#6C3FF5] focus-within:ring-2 focus-within:ring-[#6C3FF5]/15">
                <MapPin className="h-4 w-4 shrink-0 text-[#6C3FF5]" />
                <select
                  id="plan-to"
                  value={toCity}
                  disabled={planLoading}
                  onChange={(e) => handleFieldChange({ toCity: e.target.value })}
                  className="w-full bg-transparent px-2.5 py-3 text-sm text-[#1B1446] focus:outline-none"
                >
                  <option value="">Select destination city</option>
                  {CITIES.map((city) => (
                    <option key={city.code} value={city.name}>
                      {city.name} ({city.code})
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="plan-start" className="mb-1.5 block text-sm font-semibold text-[#1B1446]">
                From Date
              </label>
              <div className="flex items-center rounded-xl border border-[#E2DDF0] bg-white px-3 focus-within:border-[#6C3FF5] focus-within:ring-2 focus-within:ring-[#6C3FF5]/15">
                <CalendarDays className="h-4 w-4 shrink-0 text-[#6C3FF5]" />
                <input
                  id="plan-start"
                  type="date"
                  value={fromDate}
                  disabled={planLoading}
                  onChange={(e) => {
                    const nextFrom = e.target.value;
                    handleFieldChange({
                      fromDate: nextFrom,
                      ...(toDate && nextFrom && toDate < nextFrom ? { toDate: nextFrom } : {}),
                    });
                  }}
                  className="w-full bg-transparent px-2.5 py-3 text-sm text-[#1B1446] focus:outline-none tabular-nums"
                />
              </div>
            </div>

            <div>
              <label htmlFor="plan-end" className="mb-1.5 block text-sm font-semibold text-[#1B1446]">
                To Date
              </label>
              <div className="flex items-center rounded-xl border border-[#E2DDF0] bg-white px-3 focus-within:border-[#6C3FF5] focus-within:ring-2 focus-within:ring-[#6C3FF5]/15">
                <CalendarDays className="h-4 w-4 shrink-0 text-[#6C3FF5]" />
                <input
                  id="plan-end"
                  type="date"
                  value={toDate}
                  min={fromDate || undefined}
                  disabled={planLoading}
                  onChange={(e) => handleFieldChange({ toDate: e.target.value })}
                  className="w-full bg-transparent px-2.5 py-3 text-sm text-[#1B1446] focus:outline-none tabular-nums"
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="plan-budget" className="mb-1.5 block text-sm font-semibold text-[#1B1446]">
                Budget (₹)
              </label>
              <div className="flex items-center rounded-xl border border-[#E2DDF0] bg-white px-3 focus-within:border-[#6C3FF5] focus-within:ring-2 focus-within:ring-[#6C3FF5]/15">
                <span className="font-mono text-sm font-bold text-[#6C3FF5]">₹</span>
                <input
                  id="plan-budget"
                  type="number"
                  min={1000}
                  step={500}
                  value={budget}
                  disabled={planLoading}
                  onChange={(e) => handleFieldChange({ budget: e.target.value })}
                  placeholder="Enter your budget (₹)"
                  className="w-full bg-transparent px-2.5 py-3 text-sm text-[#1B1446] focus:outline-none tabular-nums"
                />
              </div>
            </div>

            <div>
              <label htmlFor="plan-travelers" className="mb-1.5 block text-sm font-semibold text-[#1B1446]">
                Travelers No.
              </label>
              <div className="flex items-center rounded-xl border border-[#E2DDF0] bg-white px-3 focus-within:border-[#6C3FF5] focus-within:ring-2 focus-within:ring-[#6C3FF5]/15">
                <Users className="h-4 w-4 shrink-0 text-[#6C3FF5]" />
                <select
                  id="plan-travelers"
                  value={travelers}
                  disabled={planLoading}
                  onChange={(e) => handleFieldChange({ travelers: e.target.value })}
                  className="w-full bg-transparent px-2.5 py-3 text-sm text-[#1B1446] focus:outline-none"
                >
                  {[1, 2, 3, 4, 5, 6, 8].map((n) => (
                    <option key={n} value={String(n)}>
                      {n} {n === 1 ? 'Traveler' : 'Travelers'}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          <p className="pt-1 text-center text-sm font-medium text-emerald-700">
            {durationDays > 0
              ? `Duration: ${durationDays} ${durationDays === 1 ? 'Day' : 'Days'} (calculated based on selected dates)`
              : 'Select departure, destination, dates, and budget to plan your trip.'}
          </p>

          {displayError && (
            <div
              className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-center text-xs font-medium text-rose-700"
              role="alert"
            >
              {displayError}
            </div>
          )}

          <button
            type="submit"
            disabled={planLoading}
            className="btn-brand-gradient flex w-full items-center justify-center gap-2 rounded-2xl py-3.5 text-sm font-semibold text-white disabled:opacity-65 disabled:cursor-not-allowed"
          >
            {planLoading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Planning Your Trip...
              </>
            ) : (
              <>
                <Send className="h-4 w-4" />
                Submit
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
};
