export type ArtworkKey =
  | 'beach'
  | 'mountains'
  | 'skyline'
  | 'desert'
  | 'paris'
  | 'goa'
  | 'the-lodhi'
  | 'taj-palace'
  | 'itc-maurya'
  | 'lemon-tree'
  | 'india-gate'
  | 'red-fort'
  | 'qutub-minar'
  | 'lotus-temple'
  | 'humayun-tomb'
  | 'chandni-chowk'
  | 'akshardham'
  | 'lodhi-garden'
  | 'jama-masjid'
  | 'connaught-place';

export interface CityInfo {
  name: string;
  code: string;
  airportCode: string;
  stationCode: string;
  country: string;
  lat: number;
  lng: number;
}

export const CITIES: CityInfo[] = [
  {
    name: 'New Delhi',
    code: 'DEL',
    airportCode: 'New Delhi (DEL)',
    stationCode: 'New Delhi (NDLS)',
    country: 'India',
    lat: 28.6139,
    lng: 77.209,
  },
  {
    name: 'Mumbai',
    code: 'BOM',
    airportCode: 'Mumbai (BOM)',
    stationCode: 'Mumbai Central (BCT)',
    country: 'India',
    lat: 19.076,
    lng: 72.8777,
  },
  {
    name: 'Goa',
    code: 'GOI',
    airportCode: 'Goa (GOI)',
    stationCode: 'Madgaon (MAO)',
    country: 'India',
    lat: 15.2993,
    lng: 74.124,
  },
  {
    name: 'Jaipur',
    code: 'JAI',
    airportCode: 'Jaipur (JAI)',
    stationCode: 'Jaipur Jn (JP)',
    country: 'India',
    lat: 26.9124,
    lng: 75.7873,
  },
  {
    name: 'Paris',
    code: 'CDG',
    airportCode: 'Paris (CDG)',
    stationCode: 'Gare de Lyon',
    country: 'France',
    lat: 48.8566,
    lng: 2.3522,
  },
  {
    name: 'Dubai',
    code: 'DXB',
    airportCode: 'Dubai (DXB)',
    stationCode: 'Dubai Central',
    country: 'UAE',
    lat: 25.2048,
    lng: 55.2708,
  },
];

export function formatINR(amount: number): string {
  return `₹${Math.round(amount).toLocaleString('en-IN')}`;
}

export function calculateDaysBetween(fromDate: string, toDate: string): number {
  if (!fromDate || !toDate) return 5;
  const start = new Date(fromDate);
  const end = new Date(toDate);
  const diff = Math.round((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
  return diff > 0 ? diff : 1;
}

export function formatShortDate(iso: string): string {
  if (!iso) return '';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
}
