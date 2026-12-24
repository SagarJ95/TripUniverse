export interface ApiPlanInfo {
  from?: string;
  to?: string;
  days?: number;
  budget?: number;
  startDate?: string;
  endDate?: string;
}

export interface ApiLocationSide {
  status?: string;
  value?: {
    city?: string;
    country?: string;
    latitude?: number;
    longitude?: number;
  };
}

export interface ApiWeatherItem {
  date?: string;
  temperature?: number;
  condition?: string;
  precipitation?: number;
  rain?: boolean;
}

export interface ApiTrainItem {
  trainNumber?: string;
  trainName?: string;
  fromStation?: string;
  departureTime?: string;
  toStation?: string;
  arrivalTime?: string;
}

export interface ApiFlightItem {
  flightNumber?: string;
  airline?: string;
  operatingAirline?: string;
  airlineLogo?: string;
  originCode?: string;
  originName?: string;
  destinationCode?: string;
  destinationName?: string;
  departureTime?: string;
  arrivalTime?: string;
  duration?: {
    iso8601?: string;
    minutes?: number;
  };
  stopCount?: number;
  direction?: string;
}

export interface ApiHotelItem {
  id?: string;
  name?: string;
  main_photo?: string;
  address?: string;
  city_name?: string;
  latitude?: number;
  longitude?: number;
  rating?: number;
  stars?: number;
}

export interface ApiPlaceItem {
  name?: string;
  latitude?: number;
  longitude?: number;
  address?: string;
  tag?: string | null;
  short_add?: string;
  thumbnail?: string;
}

export interface ApiRouteItem {
  distance?: number;
  duration?: number;
  geometry?: {
    type?: string;
    coordinates?: [number, number][];
  };
}

export interface ApiBudgetItem {
  totalBudget?: number;
  days?: number;
  travelers?: number;
  perTravelerBudget?: number;
  transport?: number;
  hotel?: number;
  food?: number;
  activities?: number;
  emergency?: number;
  perDay?: number;
  perTravelerPerDay?: number;
}

export interface ApiItineraryActivity {
  time?: string;
  place?: string;
  description?: string;
  estimatedCost?: number;
  location?: { latitude?: number; longitude?: number };
  distance?: { value?: number; unit?: string };
  directions?: {
    from?: string;
    to?: string;
    mode?: string;
    duration?: string;
    distance?: string;
  };
}

export interface ApiItineraryDay {
  day?: number;
  date?: string;
  title?: string;
  activities?: ApiItineraryActivity[];
  meals?: string[];
  localTransport?: string;
}

export interface ParsedPlanData {
  planInfo?: ApiPlanInfo;
  location?: { from?: ApiLocationSide; to?: ApiLocationSide }[];
  weather: ApiWeatherItem[];
  trains: ApiTrainItem[];
  flights: ApiFlightItem[];
  hotels: ApiHotelItem[];
  places: ApiPlaceItem[];
  routes: ApiRouteItem[];
  budget?: ApiBudgetItem;
  itinerary: ApiItineraryDay[];
  summary?: string;
  tips: string[];
}

export function extractPlanData(raw: Record<string, unknown> | null): ParsedPlanData | null {
  if (!raw || typeof raw !== 'object') return null;
  const root = Array.isArray(raw.data)
    ? raw.data[0] && typeof raw.data[0] === 'object'
      ? (raw.data[0] as Record<string, unknown>)
      : raw
    : raw.data && typeof raw.data === 'object'
      ? (raw.data as Record<string, unknown>)
      : raw;

  return {
    planInfo:
      root.plan_info && typeof root.plan_info === 'object'
        ? (root.plan_info as ApiPlanInfo)
        : undefined,
    location: Array.isArray(root.location) ? root.location : undefined,
    weather: Array.isArray(root.weather) ? root.weather : [],
    trains: Array.isArray(root.trains) ? root.trains : [],
    flights: Array.isArray(root.flight)
      ? root.flight
      : Array.isArray(root.flights)
        ? root.flights
        : [],
    hotels: Array.isArray(root.hotel)
      ? root.hotel
      : Array.isArray(root.hotels)
        ? root.hotels
        : [],
    places: Array.isArray(root.places) ? root.places : [],
    routes: Array.isArray(root.route)
      ? root.route
      : Array.isArray(root.routes)
        ? root.routes
        : [],
    budget:
      Array.isArray(root.budget) && root.budget[0] && typeof root.budget[0] === 'object'
        ? (root.budget[0] as ApiBudgetItem)
        : root.budget && typeof root.budget === 'object' && !Array.isArray(root.budget)
          ? (root.budget as ApiBudgetItem)
          : undefined,
    itinerary: Array.isArray(root.itinerary) ? root.itinerary : [],
    summary: typeof root.summary === 'string' ? root.summary : undefined,
    tips: Array.isArray(root.tips)
      ? root.tips.filter((t): t is string => typeof t === 'string')
      : [],
  };
}

export function formatIsoTime(iso?: string): string {
  if (!iso) return '--:--';
  if (/^\d{2}:\d{2}/.test(iso)) return iso.slice(0, 5);
  const match = iso.match(/T(\d{2}:\d{2})/);
  if (match) return match[1];
  return iso;
}

export function formatMinutes(minutes?: number): string {
  if (!minutes || minutes <= 0) return '—';
  const hrs = Math.floor(minutes / 60);
  const mins = minutes % 60;
  if (hrs === 0) return `${mins}m`;
  if (mins === 0) return `${hrs}h`;
  return `${hrs}h ${mins}m`;
}

export function formatDurationSeconds(seconds?: number): string {
  if (!seconds || seconds <= 0) return '—';
  const totalMin = Math.round(seconds / 60);
  const hrs = Math.floor(totalMin / 60);
  const mins = totalMin % 60;
  if (hrs === 0) return `${mins} min`;
  return `${hrs} hr ${mins} min`;
}

export function isUsablePhotoUrl(url?: string): boolean {
  if (!url || typeof url !== 'string') return false;
  const trimmed = url.trim();
  if (!trimmed.startsWith('http')) return false;
  if (trimmed.includes('placehold.co')) return false;
  return true;
}

export function toWeekdayShort(isoDate?: string): string {
  if (!isoDate) return 'Day';
  const d = new Date(isoDate);
  if (Number.isNaN(d.getTime())) return isoDate;
  return d.toLocaleDateString('en-US', { weekday: 'short', day: 'numeric', month: 'short' });
}
