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

export interface DestinationCard {
  id: string;
  name: string;
  country: string;
  city: string;
  tagline: string;
  bestSeason: string;
  avgBudget: number;
  artwork: ArtworkKey;
}

export interface TrainOption {
  id: string;
  name: string;
  number: string;
  fromCity: string;
  fromStation: string;
  toCity: string;
  toStation: string;
  departure: string;
  arrival: string;
  duration: string;
  classes: {
    code: '1A' | '2A' | '3A';
    label: string;
    price: number;
    seatsLeft: number;
  }[];
}

export interface FlightOption {
  id: string;
  airline: string;
  flightNumber: string;
  fromCity: string;
  fromAirport: string;
  toCity: string;
  toAirport: string;
  departure: string;
  arrival: string;
  duration: string;
  stops: string;
  cabins: {
    code: '1A' | '2A' | '3A';
    label: string;
    price: number;
  }[];
}

export interface HotelOption {
  id: string;
  name: string;
  city: string;
  area: string;
  address: string;
  rating: number;
  pricePerNight: number;
  amenities: ('wifi' | 'pool' | 'breakfast')[];
  artwork: ArtworkKey;
  lat: number;
  lng: number;
  description: string;
}

export interface PlaceOption {
  id: string;
  name: string;
  city: string;
  area: string;
  category: 'Monument' | 'Temple' | 'Market' | 'Park';
  rating: number;
  summary: string;
  bestTime: string;
  entryFee: number;
  artwork: ArtworkKey;
  lat: number;
  lng: number;
}

export interface CityWeather {
  city: string;
  tempC: number;
  condition: 'Sunny' | 'Partly Cloudy' | 'Cloudy' | 'Rain';
  humidity: number;
  windKmh: number;
  uvIndex: string;
  tip: string;
  forecast: {
    day: string;
    condition: 'Sunny' | 'Cloudy' | 'Rain';
    high: number;
    low: number;
  }[];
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

export const POPULAR_DESTINATIONS: DestinationCard[] = [
  {
    id: 'dest-goa',
    name: 'Coastal Goa',
    country: 'India',
    city: 'Goa',
    tagline: 'Palm-lined beaches, heritage forts, and sunset cafes',
    bestSeason: 'Nov – Feb',
    avgBudget: 32000,
    artwork: 'beach',
  },
  {
    id: 'dest-mountains',
    name: 'Himalayan Peaks',
    country: 'India',
    city: 'New Delhi',
    tagline: 'Alpine vistas, crisp mountain trails, and serene valleys',
    bestSeason: 'Mar – Jun',
    avgBudget: 48000,
    artwork: 'mountains',
  },
  {
    id: 'dest-dubai',
    name: 'Dubai Skyline',
    country: 'UAE',
    city: 'Dubai',
    tagline: 'Modern waterfront towers, dining districts, and night cruises',
    bestSeason: 'Oct – Apr',
    avgBudget: 95000,
    artwork: 'skyline',
  },
  {
    id: 'dest-jaipur',
    name: 'Desert Dunes',
    country: 'India',
    city: 'Jaipur',
    tagline: 'Golden horizons, royal palaces, and warm twilight camps',
    bestSeason: 'Oct – Mar',
    avgBudget: 28000,
    artwork: 'desert',
  },
];

export const TRAIN_CATALOG: TrainOption[] = [
  {
    id: 'trn-12952',
    name: 'Rajdhani Express',
    number: '12952',
    fromCity: 'New Delhi',
    fromStation: 'New Delhi (NDLS)',
    toCity: 'Mumbai',
    toStation: 'Mumbai Central (BCT)',
    departure: '16:55',
    arrival: '08:25',
    duration: '15h 30m',
    classes: [
      { code: '1A', label: 'First AC', price: 3450, seatsLeft: 6 },
      { code: '2A', label: 'Second AC', price: 2490, seatsLeft: 14 },
      { code: '3A', label: 'Third AC', price: 1790, seatsLeft: 28 },
    ],
  },
  {
    id: 'trn-12001',
    name: 'Shatabdi Express',
    number: '12001',
    fromCity: 'New Delhi',
    fromStation: 'New Delhi (NDLS)',
    toCity: 'Mumbai',
    toStation: 'Mumbai CST (CSMT)',
    departure: '06:00',
    arrival: '23:15',
    duration: '17h 15m',
    classes: [
      { code: '1A', label: 'Exec Chair', price: 2650, seatsLeft: 9 },
      { code: '2A', label: 'AC Chair', price: 1850, seatsLeft: 18 },
      { code: '3A', label: 'Standard', price: 1320, seatsLeft: 32 },
    ],
  },
  {
    id: 'trn-12264',
    name: 'Duronto Express',
    number: '12264',
    fromCity: 'New Delhi',
    fromStation: 'Hazrat Nizamuddin (NZM)',
    toCity: 'Mumbai',
    toStation: 'Mumbai Central (BCT)',
    departure: '23:30',
    arrival: '16:00',
    duration: '16h 30m',
    classes: [
      { code: '1A', label: 'First AC', price: 2980, seatsLeft: 4 },
      { code: '2A', label: 'Second AC', price: 2040, seatsLeft: 11 },
      { code: '3A', label: 'Third AC', price: 1200, seatsLeft: 25 },
    ],
  },
];

export const FLIGHT_CATALOG: FlightOption[] = [
  {
    id: 'flt-6e452',
    airline: 'IndiGo',
    flightNumber: '6E 452',
    fromCity: 'New Delhi',
    fromAirport: 'New Delhi (DEL)',
    toCity: 'Mumbai',
    toAirport: 'Mumbai (BOM)',
    departure: '08:00',
    arrival: '10:15',
    duration: '2h 15m',
    stops: 'Non-stop',
    cabins: [
      { code: '1A', label: 'Stretch', price: 7800 },
      { code: '2A', label: 'Flexi', price: 5400 },
      { code: '3A', label: 'Saver', price: 4500 },
    ],
  },
  {
    id: 'flt-ai101',
    airline: 'Air India',
    flightNumber: 'AI 101',
    fromCity: 'New Delhi',
    fromAirport: 'New Delhi (DEL)',
    toCity: 'Mumbai',
    toAirport: 'Mumbai (BOM)',
    departure: '09:30',
    arrival: '11:40',
    duration: '2h 10m',
    stops: 'Non-stop',
    cabins: [
      { code: '1A', label: 'Business', price: 9600 },
      { code: '2A', label: 'Premium', price: 6400 },
      { code: '3A', label: 'Economy', price: 5200 },
    ],
  },
  {
    id: 'flt-sg304',
    airline: 'SpiceJet',
    flightNumber: 'SG 304',
    fromCity: 'New Delhi',
    fromAirport: 'New Delhi (DEL)',
    toCity: 'Mumbai',
    toAirport: 'Mumbai (BOM)',
    departure: '18:00',
    arrival: '20:20',
    duration: '2h 20m',
    stops: 'Non-stop',
    cabins: [
      { code: '1A', label: 'SpiceMax', price: 6200 },
      { code: '2A', label: 'Standard', price: 4700 },
      { code: '3A', label: 'Saver', price: 3800 },
    ],
  },
];

export const HOTEL_CATALOG: HotelOption[] = [
  {
    id: 'htl-lodhi',
    name: 'The Lodhi',
    city: 'New Delhi',
    area: 'Lodhi Road, New Delhi',
    address: 'The Lodhi, Lodhi Road, New Delhi',
    rating: 5,
    pricePerNight: 18500,
    amenities: ['wifi', 'pool', 'breakfast'],
    artwork: 'the-lodhi',
    lat: 28.5916,
    lng: 77.2295,
    description: 'Calm courtyard luxury hotel with private plunge balconies and lap pool.',
  },
  {
    id: 'htl-taj-palace',
    name: 'Taj Palace',
    city: 'New Delhi',
    area: 'Diplomatic Enclave, New Delhi',
    address: 'Taj Palace, Sardar Patel Marg, New Delhi',
    rating: 5,
    pricePerNight: 15000,
    amenities: ['wifi', 'pool', 'breakfast'],
    artwork: 'taj-palace',
    lat: 28.5951,
    lng: 77.1704,
    description: 'Grand heritage architecture surrounded by six acres of landscaped gardens.',
  },
  {
    id: 'htl-itc-maurya',
    name: 'ITC Maurya',
    city: 'New Delhi',
    area: 'Sardar Patel Marg, New Delhi',
    address: 'ITC Maurya, Diplomatic Enclave, New Delhi',
    rating: 5,
    pricePerNight: 12000,
    amenities: ['wifi', 'pool', 'breakfast'],
    artwork: 'itc-maurya',
    lat: 28.5974,
    lng: 77.1737,
    description: 'Celebrated dining destination with tranquil reflection pools and spacious suites.',
  },
  {
    id: 'htl-lemon-tree',
    name: 'Lemon Tree Premier',
    city: 'New Delhi',
    area: 'Aerocity, New Delhi',
    address: 'Lemon Tree Premier, Aerocity, New Delhi',
    rating: 4,
    pricePerNight: 9500,
    amenities: ['wifi', 'pool', 'breakfast'],
    artwork: 'lemon-tree',
    lat: 28.5515,
    lng: 77.1219,
    description: 'Contemporary city hotel with rooftop pool and seamless airport connectivity.',
  },
];

export const PLACE_CATALOG: PlaceOption[] = [
  {
    id: 'plc-india-gate',
    name: 'India Gate',
    city: 'New Delhi',
    area: 'Rajpath, New Delhi',
    category: 'Monument',
    rating: 5,
    summary: 'Iconic war memorial arch framed by broad evening promenades.',
    bestTime: 'Morning',
    entryFee: 0,
    artwork: 'india-gate',
    lat: 28.6129,
    lng: 77.2295,
  },
  {
    id: 'plc-red-fort',
    name: 'Red Fort',
    city: 'New Delhi',
    area: 'Old Delhi',
    category: 'Monument',
    rating: 5,
    summary: 'Historic red sandstone fort complex and UNESCO World Heritage site.',
    bestTime: 'Morning',
    entryFee: 550,
    artwork: 'red-fort',
    lat: 28.6562,
    lng: 77.241,
  },
  {
    id: 'plc-qutub-minar',
    name: 'Qutub Minar',
    city: 'New Delhi',
    area: 'Mehrauli, New Delhi',
    category: 'Monument',
    rating: 5,
    summary: 'Tallest brick minaret in the world surrounded by carved courtyards.',
    bestTime: 'Morning',
    entryFee: 600,
    artwork: 'qutub-minar',
    lat: 28.5245,
    lng: 77.1855,
  },
  {
    id: 'plc-lotus-temple',
    name: 'Lotus Temple',
    city: 'New Delhi',
    area: 'Nehru Place, New Delhi',
    category: 'Temple',
    rating: 5,
    summary: 'Unique marble lotus-shaped house of worship set amidst still pools.',
    bestTime: 'Afternoon',
    entryFee: 0,
    artwork: 'lotus-temple',
    lat: 28.5535,
    lng: 77.2588,
  },
  {
    id: 'plc-humayun-tomb',
    name: "Humayun's Tomb",
    city: 'New Delhi',
    area: 'Nizamuddin, New Delhi',
    category: 'Monument',
    rating: 5,
    summary: 'Mughal architectural masterpiece framed by symmetrical charbagh gardens.',
    bestTime: 'Evening',
    entryFee: 600,
    artwork: 'humayun-tomb',
    lat: 28.5933,
    lng: 77.2507,
  },
  {
    id: 'plc-chandni-chowk',
    name: 'Chandni Chowk',
    city: 'New Delhi',
    area: 'Old Delhi',
    category: 'Market',
    rating: 4,
    summary: 'Vibrant historic spice bazaar and iconic street food corridor.',
    bestTime: 'Lunch',
    entryFee: 0,
    artwork: 'chandni-chowk',
    lat: 28.6506,
    lng: 77.2303,
  },
  {
    id: 'plc-akshardham',
    name: 'Akshardham Temple',
    city: 'New Delhi',
    area: 'Noida Link Rd, New Delhi',
    category: 'Temple',
    rating: 5,
    summary: 'Intricately carved stone architecture with peaceful evening water show.',
    bestTime: 'Afternoon',
    entryFee: 250,
    artwork: 'akshardham',
    lat: 28.6127,
    lng: 77.2773,
  },
  {
    id: 'plc-lodhi-garden',
    name: 'Lodhi Garden',
    city: 'New Delhi',
    area: 'Lodhi Road, New Delhi',
    category: 'Park',
    rating: 5,
    summary: 'Serene historic park dotted with fifteenth-century sandstone domes.',
    bestTime: 'Morning',
    entryFee: 0,
    artwork: 'lodhi-garden',
    lat: 28.5931,
    lng: 77.2197,
  },
  {
    id: 'plc-jama-masjid',
    name: 'Jama Masjid',
    city: 'New Delhi',
    area: 'Old Delhi',
    category: 'Temple',
    rating: 4,
    summary: 'One of the largest historic mosques in India overlooking Old Delhi.',
    bestTime: 'Evening',
    entryFee: 0,
    artwork: 'jama-masjid',
    lat: 28.6507,
    lng: 77.2334,
  },
  {
    id: 'plc-connaught-place',
    name: 'Connaught Place',
    city: 'New Delhi',
    area: 'Central Delhi',
    category: 'Market',
    rating: 4,
    summary: 'Georgian colonnaded hub with independent cafes, bookstores, and dining.',
    bestTime: 'Dinner',
    entryFee: 0,
    artwork: 'connaught-place',
    lat: 28.6315,
    lng: 77.2167,
  },
];

export const WEATHER_BY_CITY: Record<string, CityWeather> = {
  'New Delhi': {
    city: 'New Delhi',
    tempC: 32,
    condition: 'Sunny',
    humidity: 44,
    windKmh: 12,
    uvIndex: 'High',
    tip: 'Carry light cotton layers, sunglasses, and refillable water for afternoon monument walks.',
    forecast: [
      { day: 'Mon', condition: 'Cloudy', high: 35, low: 24 },
      { day: 'Tue', condition: 'Cloudy', high: 34, low: 24 },
      { day: 'Wed', condition: 'Rain', high: 30, low: 22 },
      { day: 'Thu', condition: 'Sunny', high: 33, low: 23 },
      { day: 'Fri', condition: 'Sunny', high: 35, low: 24 },
    ],
  },
  Mumbai: {
    city: 'Mumbai',
    tempC: 29,
    condition: 'Partly Cloudy',
    humidity: 72,
    windKmh: 18,
    uvIndex: 'Moderate',
    tip: 'Expect a warm coastal breeze near Marine Drive and light humidity after sunset.',
    forecast: [
      { day: 'Mon', condition: 'Cloudy', high: 30, low: 26 },
      { day: 'Tue', condition: 'Rain', high: 28, low: 25 },
      { day: 'Wed', condition: 'Rain', high: 27, low: 24 },
      { day: 'Thu', condition: 'Cloudy', high: 29, low: 25 },
      { day: 'Fri', condition: 'Sunny', high: 31, low: 26 },
    ],
  },
  Goa: {
    city: 'Goa',
    tempC: 30,
    condition: 'Sunny',
    humidity: 66,
    windKmh: 15,
    uvIndex: 'High',
    tip: 'Clear beach skies all week—plan fort visits before 10 AM and evening sails at dusk.',
    forecast: [
      { day: 'Mon', condition: 'Sunny', high: 31, low: 24 },
      { day: 'Tue', condition: 'Sunny', high: 31, low: 25 },
      { day: 'Wed', condition: 'Cloudy', high: 29, low: 24 },
      { day: 'Thu', condition: 'Sunny', high: 30, low: 24 },
      { day: 'Fri', condition: 'Sunny', high: 31, low: 25 },
    ],
  },
  Paris: {
    city: 'Paris',
    tempC: 17,
    condition: 'Partly Cloudy',
    humidity: 58,
    windKmh: 14,
    uvIndex: 'Low',
    tip: 'Crisp autumn afternoons—pack a light trench jacket for Seine walks after dusk.',
    forecast: [
      { day: 'Mon', condition: 'Cloudy', high: 17, low: 10 },
      { day: 'Tue', condition: 'Sunny', high: 19, low: 11 },
      { day: 'Wed', condition: 'Rain', high: 15, low: 9 },
      { day: 'Thu', condition: 'Cloudy', high: 16, low: 10 },
      { day: 'Fri', condition: 'Sunny', high: 18, low: 11 },
    ],
  },
  Jaipur: {
    city: 'Jaipur',
    tempC: 31,
    condition: 'Sunny',
    humidity: 36,
    windKmh: 11,
    uvIndex: 'High',
    tip: 'Dry sunny weather ideal for Amber Fort mornings and rooftop sunset views.',
    forecast: [
      { day: 'Mon', condition: 'Sunny', high: 33, low: 21 },
      { day: 'Tue', condition: 'Sunny', high: 34, low: 22 },
      { day: 'Wed', condition: 'Cloudy', high: 31, low: 21 },
      { day: 'Thu', condition: 'Sunny', high: 32, low: 20 },
      { day: 'Fri', condition: 'Sunny', high: 33, low: 21 },
    ],
  },
  Dubai: {
    city: 'Dubai',
    tempC: 33,
    condition: 'Sunny',
    humidity: 48,
    windKmh: 16,
    uvIndex: 'Very High',
    tip: 'Schedule outdoor marina and desert drives for late afternoon when light turns golden.',
    forecast: [
      { day: 'Mon', condition: 'Sunny', high: 34, low: 25 },
      { day: 'Tue', condition: 'Sunny', high: 35, low: 26 },
      { day: 'Wed', condition: 'Sunny', high: 34, low: 25 },
      { day: 'Thu', condition: 'Cloudy', high: 32, low: 24 },
      { day: 'Fri', condition: 'Sunny', high: 33, low: 25 },
    ],
  },
};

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
