import { calculateDaysBetween } from '../data/travelCatalog';
import { isJwtExpired, isJwtFormat, normalizeToken } from '../store/slices/authSlice';

export const SAVE_TRIP_API_URL =
  'https://travel-trip-site.onrender.com/api/ai/travel/save_trip';

export interface SaveTripPlanInfo {
  from: string;
  to: string;
  budget: number;
  startDate: string;
  endDate: string;
  days: number;
  travelers: string;
}

export interface SaveTripFormFallback {
  fromCity?: string;
  toCity?: string;
  fromDate?: string;
  toDate?: string;
  budget?: string;
  travelers?: string;
}

export interface SaveTripRequestBody {
  plan_info: SaveTripPlanInfo[];
  location: unknown[];
  weather: unknown[];
  trains: unknown[];
  flight: unknown[];
  route: unknown[];
  places: unknown[];
  hotel: unknown[];
  budget: unknown[];
  itinerary: unknown[];
  summary: string;
  tips: string[];
}

export function compactPlanForStorage(
  raw: Record<string, unknown>,
  maxRouteCoords = 220,
): Record<string, unknown> {
  try {
    const clone = JSON.parse(JSON.stringify(raw)) as Record<string, unknown>;
    const root = Array.isArray(clone.data)
      ? (clone.data[0] as Record<string, unknown> | undefined)
      : (clone.data as Record<string, unknown> | undefined);
    const routes = root?.route;
    if (Array.isArray(routes)) {
      routes.forEach((rt) => {
        if (rt && typeof rt === 'object') {
          const geom = (rt as Record<string, unknown>).geometry as
            | { coordinates?: unknown[] }
            | undefined;
          if (Array.isArray(geom?.coordinates) && geom.coordinates.length > maxRouteCoords) {
            const step = Math.max(1, Math.floor(geom.coordinates.length / maxRouteCoords));
            geom.coordinates = geom.coordinates.filter(
              (_, i, arr) => i % step === 0 || i === arr.length - 1,
            );
          }
        }
      });
    }
    return clone;
  } catch {
    return raw;
  }
}

function extractSaveErrorMessage(data: unknown, fallback: string): string {
  if (!data || typeof data !== 'object') return fallback;
  const obj = data as Record<string, unknown>;
  if (Array.isArray(obj.errors) && obj.errors.length > 0) {
    const details = obj.errors
      .map((e) => {
        if (typeof e === 'string') return e;
        if (e && typeof e === 'object') {
          const item = e as Record<string, unknown>;
          const field = typeof item.field === 'string' ? item.field : '';
          const msg = typeof item.message === 'string' ? item.message : '';
          return field && msg ? `${field}: ${msg}` : msg || field;
        }
        return '';
      })
      .filter(Boolean)
      .join(', ');
    if (details) return details;
  }
  if (typeof obj.message === 'string' && obj.message.trim()) return obj.message;
  if (typeof obj.error === 'string' && obj.error.trim()) return obj.error;
  if (typeof obj.detail === 'string' && obj.detail.trim()) return obj.detail;
  return fallback;
}

export function buildSaveTripPayload(
  raw: Record<string, unknown>,
  planForm?: SaveTripFormFallback,
): SaveTripRequestBody {
  const root = Array.isArray(raw.data)
    ? ((raw.data[0] as Record<string, unknown>) ?? {})
    : ((raw.data as Record<string, unknown>) ?? raw);

  const rawPlanInfo = Array.isArray(root.plan_info)
    ? ((root.plan_info[0] as Record<string, unknown>) ?? {})
    : root.plan_info && typeof root.plan_info === 'object'
      ? (root.plan_info as Record<string, unknown>)
      : {};

  const budgetArr = Array.isArray(root.budget) ? root.budget : [];
  const budgetFirst =
    budgetArr[0] && typeof budgetArr[0] === 'object'
      ? (budgetArr[0] as Record<string, unknown>)
      : {};

  const startDate = String(rawPlanInfo.startDate ?? planForm?.fromDate ?? '');
  const endDate = String(rawPlanInfo.endDate ?? planForm?.toDate ?? '');
  const rawDays = Number(rawPlanInfo.days ?? budgetFirst.days ?? 0);
  const days =
    Number.isFinite(rawDays) && rawDays > 0
      ? rawDays
      : startDate && endDate
        ? calculateDaysBetween(startDate, endDate)
        : 0;

  const rawBudget = Number(rawPlanInfo.budget ?? budgetFirst.totalBudget ?? planForm?.budget ?? 0);
  const planInfoEntry: SaveTripPlanInfo = {
    from: String(rawPlanInfo.from ?? planForm?.fromCity ?? ''),
    to: String(rawPlanInfo.to ?? planForm?.toCity ?? ''),
    budget: Number.isFinite(rawBudget) ? rawBudget : 0,
    startDate,
    endDate,
    days,
    travelers: String(
      rawPlanInfo.travelers ?? planForm?.travelers ?? budgetFirst.travelers ?? '1',
    ),
  };

  return {
    plan_info: [planInfoEntry],
    location: Array.isArray(root.location) ? root.location : [],
    weather: Array.isArray(root.weather) ? root.weather : [],
    trains: Array.isArray(root.trains) ? root.trains : [],
    flight: Array.isArray(root.flight) ? root.flight : [],
    route: Array.isArray(root.route) ? root.route : [],
    places: Array.isArray(root.places) ? root.places : [],
    hotel: Array.isArray(root.hotel) ? root.hotel : [],
    budget: budgetArr,
    itinerary: Array.isArray(root.itinerary) ? root.itinerary : [],
    summary: typeof root.summary === 'string' ? root.summary : '',
    tips: Array.isArray(root.tips)
      ? root.tips.filter((t): t is string => typeof t === 'string')
      : [],
  };
}

export class SaveTripAuthError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'SaveTripAuthError';
  }
}

export async function saveTripToServer(
  raw: Record<string, unknown>,
  token: string | null,
  planForm?: SaveTripFormFallback,
): Promise<{ syncedRemote: boolean; serverId?: string | number }> {
  const cleanToken = normalizeToken(token);
  if (!cleanToken || !isJwtFormat(cleanToken) || isJwtExpired(cleanToken)) {
    throw new SaveTripAuthError(
      'Session expired or invalid token. Please log in again.',
    );
  }

  const payload = buildSaveTripPayload(raw, planForm);
  const res = await fetch(SAVE_TRIP_API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
      Authorization: `Bearer ${cleanToken}`,
    },
    body: JSON.stringify(payload),
  });

  let json: Record<string, unknown> = {};
  try {
    json = (await res.json()) as Record<string, unknown>;
  } catch {
    json = {};
  }

  if (!res.ok || json.success === false || json.status === false) {
    const message = extractSaveErrorMessage(
      json,
      res.status === 401 || res.status === 403
        ? 'Session expired or unauthorized. Please log in again.'
        : `Save trip failed (${res.status || 'Error'}). Please try again.`,
    );
    if (
      res.status === 401 ||
      res.status === 403 ||
      /jwt|token|expir|unauthori[sz]ed/i.test(message)
    ) {
      throw new SaveTripAuthError('Session expired or invalid token. Please log in again.');
    }
    throw new Error(message);
  }

  const dataNode = Array.isArray(json.data)
    ? (json.data[0] as Record<string, unknown> | undefined)
    : (json.data as Record<string, unknown> | undefined);
  const rawId = json.id ?? json._id ?? dataNode?.id ?? dataNode?._id;
  const serverId =
    typeof rawId === 'string' || typeof rawId === 'number' ? rawId : undefined;

  return { syncedRemote: true, serverId };
}
