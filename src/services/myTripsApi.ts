import { isJwtFormat, normalizeToken } from '../store/slices/authSlice';

export const MY_TRIPS_API_URL =
  'https://travel-trip-site.onrender.com/api/ai/travel/trip_list_api';

export const TRIP_DETAILS_API_URL =
  'https://travel-trip-site.onrender.com/api/ai/travel/trip_list_api_based_id';

export interface ApiMyTripRecord {
  id?: string | number;
  from_station_city: string;
  to_station_city: string;
  start_date: string;
  to_date: string;
  travellers: number | string;
  status: string | number;
}

export interface NormalizedTripDetailsResult {
  planResponse: Record<string, unknown>;
  planForm: {
    fromCity: string;
    toCity: string;
    fromDate: string;
    toDate: string;
    budget: string;
    travelers: string;
  };
}

export class MyTripsAuthError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'MyTripsAuthError';
  }
}

export function extractIsoDatePart(iso: string): string {
  if (!iso) return '';
  const match = iso.match(/^(\d{4}-\d{2}-\d{2})/);
  if (match) return match[1];
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return d.toISOString().slice(0, 10);
}

export function formatTripFullDate(iso: string): string {
  const datePart = extractIsoDatePart(iso);
  if (!datePart) return iso || '—';
  const [y, m, d] = datePart.split('-').map(Number);
  const utc = new Date(Date.UTC(y, (m || 1) - 1, d || 1));
  if (Number.isNaN(utc.getTime())) return datePart;
  return utc.toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

export function getTripDurationDays(startIso: string, endIso: string): number {
  const s = extractIsoDatePart(startIso);
  const e = extractIsoDatePart(endIso);
  if (!s || !e) return 0;
  const startMs = Date.parse(`${s}T00:00:00Z`);
  const endMs = Date.parse(`${e}T00:00:00Z`);
  if (Number.isNaN(startMs) || Number.isNaN(endMs)) return 0;
  const diff = Math.round((endMs - startMs) / (1000 * 60 * 60 * 24));
  return diff > 0 ? diff : 1;
}

export function getTripStatusMeta(status: string | number): {
  label: string;
  badgeClass: string;
  dotClass: string;
} {
  const code = String(status ?? '').trim();
  switch (code) {
    case '0':
      return {
        label: 'Cancelled',
        badgeClass: 'border-rose-200 bg-rose-50 text-rose-700',
        dotClass: 'bg-rose-500',
      };
    case '1':
      return {
        label: 'Planned',
        badgeClass: 'border-amber-200 bg-amber-50 text-amber-700',
        dotClass: 'bg-amber-500',
      };
    case '2':
      return {
        label: 'Confirmed',
        badgeClass: 'border-emerald-200 bg-emerald-50 text-emerald-700',
        dotClass: 'bg-emerald-500',
      };
    case '3':
      return {
        label: 'Completed',
        badgeClass: 'border-indigo-200 bg-indigo-50 text-indigo-700',
        dotClass: 'bg-indigo-500',
      };
    default:
      return {
        label: code || 'Active',
        badgeClass: 'border-[#DDD6FE] bg-[#F2EDFF] text-[#6C3FF5]',
        dotClass: 'bg-[#6C3FF5]',
      };
  }
}

export function getTripStableKey(trip: ApiMyTripRecord, idx: number): string {
  if (trip.id !== undefined && trip.id !== null && String(trip.id).trim() !== '') {
    return `id:${String(trip.id).trim()}`;
  }
  return `meta:${trip.from_station_city}|${trip.to_station_city}|${extractIsoDatePart(trip.start_date)}|${extractIsoDatePart(trip.to_date)}|${idx}`;
}

export function getEffectiveTripStatus(
  trip: ApiMyTripRecord,
  idx: number,
  overrides: Record<string, string> | undefined,
): string {
  const key = getTripStableKey(trip, idx);
  if (overrides && overrides[key]) {
    return overrides[key];
  }
  return String(trip.status ?? '').trim();
}

function stripHtml(text: string): string {
  return text.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
}

function extractMyTripsError(data: unknown, rawText: string, fallback: string): string {
  if (data && typeof data === 'object' && !Array.isArray(data)) {
    const obj = data as Record<string, unknown>;
    if (obj.error && typeof obj.error === 'object') {
      const errObj = obj.error as Record<string, unknown>;
      if (typeof errObj.message === 'string' && errObj.message.trim()) {
        return errObj.message;
      }
    }
    if (typeof obj.message === 'string' && obj.message.trim()) return obj.message;
    if (typeof obj.msg === 'string' && obj.msg.trim()) return obj.msg;
    if (typeof obj.error === 'string' && obj.error.trim()) return obj.error;
    if (typeof obj.detail === 'string' && obj.detail.trim()) return obj.detail;
    if (Array.isArray(obj.errors) && obj.errors.length > 0) {
      const joined = obj.errors
        .map((e) => (typeof e === 'string' ? e : ''))
        .filter(Boolean)
        .join(', ');
      if (joined) return joined;
    }
  }
  const cleanText = stripHtml(rawText);
  if (cleanText) {
    return cleanText.slice(0, 180);
  }
  return fallback;
}

function isRouteMismatch404(data: Record<string, unknown> | null, rawText: string): boolean {
  const errObj =
    data?.error && typeof data.error === 'object'
      ? (data.error as Record<string, unknown>)
      : null;
  if (errObj?.code === 'ROUTE_NOT_FOUND') return true;
  return /Cannot\s+(GET|POST)\s+/i.test(rawText) || /Route not found/i.test(rawText);
}

function normalizeTripRows(rows: unknown[]): ApiMyTripRecord[] {
  return rows
    .filter((item): item is Record<string, unknown> => Boolean(item && typeof item === 'object'))
    .map((item) => {
      const rawId = item.id ?? item.trip_id ?? item.tripId ?? item._id ?? item.plan_id;
      return {
        id:
          typeof rawId === 'string' || typeof rawId === 'number'
            ? rawId
            : undefined,
        from_station_city: String(item.from_station_city ?? item.from ?? '').trim(),
        to_station_city: String(item.to_station_city ?? item.to ?? '').trim(),
        start_date: String(item.start_date ?? item.startDate ?? '').trim(),
        to_date: String(item.to_date ?? item.endDate ?? '').trim(),
        travellers:
          typeof item.travellers === 'number' || typeof item.travellers === 'string'
            ? item.travellers
            : typeof item.travelers === 'number' || typeof item.travelers === 'string'
              ? item.travelers
              : 1,
        status:
          typeof item.status === 'string' || typeof item.status === 'number'
            ? item.status
            : '',
      };
    });
}

function wmoCodeToCondition(code?: number): string {
  if (code === undefined || code === null) return 'Clear';
  if (code === 0) return 'Clear';
  if (code >= 1 && code <= 3) return 'Partly Cloudy';
  if (code === 45 || code === 48) return 'Fog';
  if (code >= 51 && code <= 57) return 'Drizzle';
  if ((code >= 61 && code <= 67) || (code >= 80 && code <= 82)) return 'Rain';
  if ((code >= 71 && code <= 77) || (code >= 85 && code <= 86)) return 'Snow';
  if (code >= 95) return 'Thunderstorm';
  return 'Partly Cloudy';
}

function normalizeWeatherData(rawItems: unknown[]): unknown[] {
  const normalized: unknown[] = [];
  for (const item of rawItems) {
    if (!item || typeof item !== 'object') continue;
    const obj = item as Record<string, unknown>;
    if ('temperature' in obj || 'condition' in obj) {
      normalized.push(obj);
      continue;
    }
    const current =
      obj.current && typeof obj.current === 'object'
        ? (obj.current as Record<string, unknown>)
        : null;
    const daily =
      obj.daily && typeof obj.daily === 'object'
        ? (obj.daily as Record<string, unknown>)
        : null;
    const times = Array.isArray(daily?.time) ? daily.time : [];
    const maxTemps = Array.isArray(daily?.temperature_2m_max) ? daily.temperature_2m_max : [];
    const minTemps = Array.isArray(daily?.temperature_2m_min) ? daily.temperature_2m_min : [];
    const precipProbs = Array.isArray(daily?.precipitation_probability_max)
      ? daily.precipitation_probability_max
      : [];

    if (times.length > 0) {
      const currentTemp =
        typeof current?.temperature_2m === 'number' ? Math.round(current.temperature_2m) : null;
      const currentCode =
        typeof current?.weather_code === 'number' ? current.weather_code : undefined;
      const currentPrecip =
        typeof current?.precipitation === 'number' ? current.precipitation : 0;

      times.forEach((dateVal, idx) => {
        const hi = typeof maxTemps[idx] === 'number' ? maxTemps[idx] : undefined;
        const lo = typeof minTemps[idx] === 'number' ? minTemps[idx] : undefined;
        const prob = typeof precipProbs[idx] === 'number' ? precipProbs[idx] : 0;
        const temp =
          idx === 0 && currentTemp !== null
            ? currentTemp
            : hi !== undefined && lo !== undefined
              ? Math.round((hi + lo) / 2)
              : hi ?? lo;
        const isRain = prob >= 40 || (idx === 0 && currentPrecip > 0);
        normalized.push({
          date: String(dateVal),
          temperature: temp,
          condition:
            idx === 0 && currentCode !== undefined
              ? wmoCodeToCondition(currentCode)
              : isRain
                ? 'Rain'
                : 'Sunny',
          precipitation: idx === 0 ? currentPrecip : prob,
          rain: isRain,
        });
      });
    } else if (current) {
      const currentPrecip =
        typeof current.precipitation === 'number' ? current.precipitation : 0;
      normalized.push({
        date: typeof current.time === 'string' ? extractIsoDatePart(current.time) : '',
        temperature:
          typeof current.temperature_2m === 'number' ? Math.round(current.temperature_2m) : undefined,
        condition: wmoCodeToCondition(
          typeof current.weather_code === 'number' ? current.weather_code : undefined,
        ),
        precipitation: currentPrecip,
        rain: currentPrecip > 0,
      });
    }
  }
  return normalized;
}

export function normalizeTripDetailsResponse(
  raw: unknown,
  fallbackTrip?: ApiMyTripRecord,
): NormalizedTripDetailsResult {
  const rootObj =
    raw && typeof raw === 'object' && !Array.isArray(raw)
      ? (raw as Record<string, unknown>)
      : {};
  const dataNode = rootObj.data;

  let tripInfoRow: Record<string, unknown> | null = null;
  let trains: unknown[] = [];
  let flight: unknown[] = [];
  let weather: unknown[] = [];
  let hotel: unknown[] = [];
  let places: unknown[] = [];
  let budget: unknown[] = [];
  let itinerary: unknown[] = [];
  let location: unknown[] = [];
  let route: unknown[] = [];
  let summary = '';
  let tips: string[] = [];

  const inspectBucket = (bucket: unknown) => {
    if (!bucket) return;
    const entries = Array.isArray(bucket) ? bucket : [bucket];
    for (const entry of entries) {
      if (!entry || typeof entry !== 'object' || Array.isArray(entry)) continue;
      const obj = entry as Record<string, unknown>;
      if ('from_station_city' in obj || 'to_station_city' in obj) {
        tripInfoRow = obj;
      }
      if (Array.isArray(obj.train_data)) trains = obj.train_data;
      if (Array.isArray(obj.flight_data)) flight = obj.flight_data;
      if (Array.isArray(obj.weather_data)) weather = normalizeWeatherData(obj.weather_data);
      if (Array.isArray(obj.hotel_data)) hotel = obj.hotel_data;
      if (Array.isArray(obj.place_data)) places = obj.place_data;
      if (Array.isArray(obj.budget_data)) budget = obj.budget_data;
      if (Array.isArray(obj.itinerary_data)) itinerary = obj.itinerary_data;
      if (Array.isArray(obj.location_data)) location = obj.location_data;
      if (Array.isArray(obj.route_data)) route = obj.route_data;
      if (typeof obj.summary_data === 'string') summary = obj.summary_data;
      if (Array.isArray(obj.tips_data)) {
        tips = obj.tips_data.filter((t): t is string => typeof t === 'string');
      }
    }
  };

  if (Array.isArray(dataNode)) {
    for (const bucket of dataNode) {
      inspectBucket(bucket);
    }
  } else if (dataNode && typeof dataNode === 'object') {
    inspectBucket(dataNode);
  }

  const budgetFirst =
    budget[0] && typeof budget[0] === 'object' ? (budget[0] as Record<string, unknown>) : null;
  const info = tripInfoRow as Record<string, unknown> | null;

  const fromCity = String(
    info?.from_station_city ?? fallbackTrip?.from_station_city ?? '',
  ).trim();
  const toCity = String(info?.to_station_city ?? fallbackTrip?.to_station_city ?? '').trim();
  const startRaw = String(info?.start_date ?? fallbackTrip?.start_date ?? '');
  const endRaw = String(info?.to_date ?? fallbackTrip?.to_date ?? '');
  const fromDate = extractIsoDatePart(startRaw);
  const toDate = extractIsoDatePart(endRaw);
  const days =
    getTripDurationDays(startRaw, endRaw) || Number(budgetFirst?.days ?? 0) || itinerary.length || 0;
  const totalBudget = Number(budgetFirst?.totalBudget ?? 0);
  const travelers = String(
    info?.travellers ?? fallbackTrip?.travellers ?? budgetFirst?.travelers ?? '1',
  );

  const normalizedPlan = {
    success: true,
    data: [
      {
        plan_info: {
          from: fromCity,
          to: toCity,
          startDate: fromDate,
          endDate: toDate,
          days,
          budget: Number.isFinite(totalBudget) ? totalBudget : 0,
          travelers,
        },
        ...(location.length > 0 ? { location } : {}),
        weather,
        trains,
        flight,
        hotel,
        places,
        route,
        budget,
        itinerary,
        summary,
        tips,
      },
    ],
  };

  return {
    planResponse: normalizedPlan,
    planForm: {
      fromCity,
      toCity,
      fromDate,
      toDate,
      budget: totalBudget > 0 ? String(totalBudget) : '',
      travelers,
    },
  };
}

export async function fetchMyTripsFromServer(
  token: string | null,
): Promise<ApiMyTripRecord[]> {
  const cleanToken = normalizeToken(token);
  if (!cleanToken || !isJwtFormat(cleanToken)) {
    throw new MyTripsAuthError(
      'Your session token is missing or invalid. Please log in again to view your trips.',
    );
  }

  const res = await fetch(MY_TRIPS_API_URL, {
    method: 'GET',
    headers: {
      Accept: 'application/json',
      Authorization: `Bearer ${cleanToken}`,
    },
  });

  const rawText = await res.text();
  let parsed: unknown = null;
  if (rawText) {
    try {
      parsed = JSON.parse(rawText);
    } catch {
      parsed = null;
    }
  }

  const json =
    parsed && typeof parsed === 'object' && !Array.isArray(parsed)
      ? (parsed as Record<string, unknown>)
      : null;

  if (res.status === 404 && !isRouteMismatch404(json, rawText)) {
    const emptyData = Array.isArray(json?.data) && json.data.length === 0;
    const msgText = extractMyTripsError(json, rawText, '');
    if (emptyData || /no\s+trip|not\s+found|empty/i.test(msgText)) {
      return [];
    }
  }

  if (!res.ok || json?.success === false || json?.status === false) {
    const message = extractMyTripsError(
      json,
      rawText,
      res.status === 401 || res.status === 403
        ? 'Session expired or unauthorized. Please log in again.'
        : `Failed to load trips (${res.status || 'Error'}). Please try again.`,
    );
    if (
      res.status === 401 ||
      res.status === 403 ||
      /jwt|token|invalid token|unauthori[sz]ed/i.test(message)
    ) {
      throw new MyTripsAuthError('Session expired or invalid token. Please log in again.');
    }
    throw new Error(message);
  }

  const rows = Array.isArray(parsed)
    ? parsed
    : Array.isArray(json?.data)
      ? json.data
      : [];
  return normalizeTripRows(rows);
}

export async function fetchTripDetailsById(
  tripId: string | number,
  token: string | null,
  fallbackTrip?: ApiMyTripRecord,
): Promise<NormalizedTripDetailsResult> {
  const cleanToken = normalizeToken(token);
  if (!cleanToken || !isJwtFormat(cleanToken)) {
    throw new MyTripsAuthError(
      'Your session token is missing or invalid. Please log in again to view trip details.',
    );
  }

  const numericId =
    typeof tripId === 'number'
      ? tripId
      : /^\d+$/.test(String(tripId).trim())
        ? Number(tripId)
        : tripId;

  const parseResponse = async (response: Response) => {
    const rawText = await response.text();
    let parsed: unknown = null;
    if (rawText) {
      try {
        parsed = JSON.parse(rawText);
      } catch {
        parsed = null;
      }
    }
    const json =
      parsed && typeof parsed === 'object' && !Array.isArray(parsed)
        ? (parsed as Record<string, unknown>)
        : null;
    return { res: response, rawText, parsed, json };
  };

  let attempt = await parseResponse(
    await fetch(TRIP_DETAILS_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        Authorization: `Bearer ${cleanToken}`,
      },
      body: JSON.stringify({ id: numericId }),
    }),
  );

  // Fallback to GET query param or path param if POST is not matched by backend route.
  if (
    (attempt.res.status === 404 || attempt.res.status === 405) &&
    isRouteMismatch404(attempt.json, attempt.rawText)
  ) {
    const queryAttempt = await parseResponse(
      await fetch(`${TRIP_DETAILS_API_URL}?id=${encodeURIComponent(String(numericId))}`, {
        method: 'GET',
        headers: {
          Accept: 'application/json',
          Authorization: `Bearer ${cleanToken}`,
        },
      }),
    );
    if (queryAttempt.res.ok || !isRouteMismatch404(queryAttempt.json, queryAttempt.rawText)) {
      attempt = queryAttempt;
    } else {
      const pathAttempt = await parseResponse(
        await fetch(`${TRIP_DETAILS_API_URL}/${encodeURIComponent(String(numericId))}`, {
          method: 'GET',
          headers: {
            Accept: 'application/json',
            Authorization: `Bearer ${cleanToken}`,
          },
        }),
      );
      if (pathAttempt.res.ok || !isRouteMismatch404(pathAttempt.json, pathAttempt.rawText)) {
        attempt = pathAttempt;
      }
    }
  }

  const { res, rawText, parsed, json } = attempt;

  if (!res.ok || json?.success === false || json?.status === false) {
    const message = extractMyTripsError(
      json,
      rawText,
      res.status === 401 || res.status === 403
        ? 'Session expired or unauthorized. Please log in again.'
        : `Failed to load trip details (${res.status || 'Error'}). Please try again.`,
    );
    if (
      res.status === 401 ||
      res.status === 403 ||
      /jwt|token|invalid token|unauthori[sz]ed/i.test(message)
    ) {
      throw new MyTripsAuthError('Session expired or invalid token. Please log in again.');
    }
    throw new Error(message);
  }

  return normalizeTripDetailsResponse(parsed, fallbackTrip);
}
