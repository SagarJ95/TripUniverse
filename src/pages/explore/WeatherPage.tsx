import React, { useState } from 'react';
import { Sun, Cloud, CloudRain, Droplets, Wind, ShieldAlert, CloudFog } from 'lucide-react';
import { WEATHER_BY_CITY } from '../../data/travelCatalog';
import { useAppSelector } from '../../store/hooks';
import { extractPlanData, toWeekdayShort } from '../../utils/planData';

const CITY_KEYS = Object.keys(WEATHER_BY_CITY);

function WeatherGlyph({ condition, rain, size = 'md' }: { condition: string; rain?: boolean; size?: 'lg' | 'md' }) {
  const dim = size === 'lg' ? 'h-24 w-24' : 'h-8 w-8';
  const lower = condition.toLowerCase();
  if (rain || lower.includes('rain') || lower.includes('shower')) {
    return <CloudRain className={`${dim} text-sky-500`} strokeWidth={1.6} />;
  }
  if (lower.includes('haze') || lower.includes('fog') || lower.includes('mist') || lower.includes('smoke')) {
    return <CloudFog className={`${dim} text-slate-400`} strokeWidth={1.6} />;
  }
  if (lower.includes('cloud') || lower.includes('overcast')) {
    return <Cloud className={`${dim} text-slate-400 fill-slate-200`} strokeWidth={1.6} />;
  }
  return <Sun className={`${dim} text-amber-400 fill-amber-400`} strokeWidth={1.6} />;
}

export const WeatherPage: React.FC = () => {
  const { trips, activeTripId, planResponse } = useAppSelector((state) => state.trips);
  const apiData = extractPlanData(planResponse);
  const hasApiWeather = Boolean(apiData && apiData.weather.length > 0);

  const activeTrip = trips.find((t) => t.id === activeTripId);
  const defaultCity =
    activeTrip && WEATHER_BY_CITY[activeTrip.toCity] ? activeTrip.toCity : 'New Delhi';
  const [city, setCity] = useState(defaultCity);

  if (hasApiWeather) {
    const today = apiData!.weather[0];
    const targetCity =
      apiData?.planInfo?.to ||
      apiData?.location?.[0]?.to?.value?.city ||
      activeTrip?.toCity ||
      'Destination';

    return (
      <div className="space-y-5">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#1B1446]">Weather Forecast</h1>
          <p className="text-sm text-[#5D5878]">Live forecast for your planned trip to {targetCity}</p>
        </div>

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <div className="rounded-3xl border border-[#E7E5F2] bg-white p-6 sm:p-8 lg:col-span-6">
            <h2 className="font-display text-xl font-bold text-[#1B1446]">{targetCity}</h2>
            <p className="mt-0.5 text-xs text-[#6B6684]">{toWeekdayShort(today.date)}</p>
            <div className="my-8 flex items-center justify-center gap-8 sm:gap-12">
              <WeatherGlyph condition={today.condition || 'Sunny'} rain={today.rain} size="lg" />
              <div>
                <p className="font-display text-5xl font-bold tracking-tight text-[#1B1446] tabular-nums sm:text-6xl">
                  {today.temperature ?? '--'}°C
                </p>
                <p className="mt-1 text-xl font-medium text-[#5D5878]">
                  {today.condition || 'Clear'}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 divide-x divide-[#ECEAF6] rounded-2xl bg-[#F8F7FC] py-4">
              <div className="flex flex-col items-center gap-1">
                <Droplets className="h-4 w-4 text-sky-500" />
                <span className="font-mono text-sm font-bold text-[#1B1446] tabular-nums">
                  {today.precipitation ?? 0} mm
                </span>
                <span className="text-[11px] text-[#6B6684]">Precipitation</span>
              </div>
              <div className="flex flex-col items-center gap-1">
                <CloudRain className="h-4 w-4 text-[#6C3FF5]" />
                <span className="text-sm font-bold text-[#1B1446]">
                  {today.rain ? 'Rain Expected' : 'Dry'}
                </span>
                <span className="text-[11px] text-[#6B6684]">Rain Status</span>
              </div>
            </div>
          </div>

          <div className="rounded-3xl border border-[#E7E5F2] bg-white p-6 sm:p-8 lg:col-span-6">
            <h2 className="mb-4 font-display text-lg font-bold text-[#1B1446]">
              Upcoming Days
            </h2>
            <div className="divide-y divide-[#ECEAF6]">
              {apiData!.weather.map((entry, idx) => (
                <div key={`${entry.date}-${idx}`} className="flex items-center justify-between py-4">
                  <div>
                    <p className="font-display text-base font-semibold text-[#1B1446]">
                      {toWeekdayShort(entry.date)}
                    </p>
                    <p className="text-xs text-[#6B6684]">{entry.date}</p>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <WeatherGlyph condition={entry.condition || 'Sunny'} rain={entry.rain} />
                    <span className="text-xs text-[#5D5878]">{entry.condition || 'Clear'}</span>
                  </div>
                  <div className="text-right font-mono text-base font-semibold text-[#1B1446] tabular-nums">
                    {entry.temperature ?? '--'}°C
                    <p className="text-[11px] font-normal text-[#6B6684]">
                      {entry.precipitation ?? 0} mm
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  const data = WEATHER_BY_CITY[city] ?? WEATHER_BY_CITY['New Delhi'];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#1B1446]">Weather Forecast</h1>
          <p className="text-sm text-[#5D5878]">5-day outlook for your destination</p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 rounded-xl bg-[#ECEAF6] p-1">
          {CITY_KEYS.map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => setCity(key)}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                city === key
                  ? 'bg-white text-[#1B1446] shadow-xs'
                  : 'text-[#5D5878] hover:text-[#1B1446]'
              }`}
            >
              {key}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="rounded-3xl border border-[#E7E5F2] bg-white p-6 sm:p-8 lg:col-span-6">
          <h2 className="font-display text-xl font-bold text-[#1B1446]">{data.city}</h2>
          <div className="my-8 flex items-center justify-center gap-8 sm:gap-12">
            <WeatherGlyph condition={data.condition} size="lg" />
            <div>
              <p className="font-display text-6xl font-bold tracking-tight text-[#1B1446] tabular-nums sm:text-7xl">
                {data.tempC}°C
              </p>
              <p className="mt-1 text-xl font-medium text-[#5D5878]">{data.condition}</p>
            </div>
          </div>

          <div className="grid grid-cols-3 divide-x divide-[#ECEAF6] rounded-2xl bg-[#F8F7FC] py-4">
            <div className="flex flex-col items-center gap-1">
              <Droplets className="h-4 w-4 text-sky-500" />
              <span className="font-mono text-sm font-bold text-[#1B1446] tabular-nums">
                {data.humidity}%
              </span>
              <span className="text-[11px] text-[#6B6684]">Humidity</span>
            </div>
            <div className="flex flex-col items-center gap-1">
              <Wind className="h-4 w-4 text-[#6C3FF5]" />
              <span className="font-mono text-sm font-bold text-[#1B1446] tabular-nums">
                {data.windKmh} km/h
              </span>
              <span className="text-[11px] text-[#6B6684]">Wind</span>
            </div>
            <div className="flex flex-col items-center gap-1">
              <ShieldAlert className="h-4 w-4 text-amber-500" />
              <span className="text-sm font-bold text-[#1B1446]">{data.uvIndex}</span>
              <span className="text-[11px] text-[#6B6684]">UV Index</span>
            </div>
          </div>

          <p className="mt-5 text-sm leading-relaxed text-[#5D5878]">{data.tip}</p>
        </div>

        <div className="rounded-3xl border border-[#E7E5F2] bg-white p-6 sm:p-8 lg:col-span-6">
          <h2 className="mb-4 font-display text-lg font-bold text-[#1B1446]">
            5-Day Forecast
          </h2>
          <div className="divide-y divide-[#ECEAF6]">
            {data.forecast.map((entry) => (
              <div key={entry.day} className="flex items-center justify-between py-4">
                <span className="w-16 font-display text-base font-semibold text-[#1B1446]">
                  {entry.day}
                </span>
                <div className="flex items-center gap-2.5">
                  <WeatherGlyph condition={entry.condition} />
                  <span className="text-xs text-[#6B6684]">{entry.condition}</span>
                </div>
                <div className="font-mono text-base font-semibold tabular-nums">
                  <span className="text-[#1B1446]">{entry.high}°C</span>
                  <span className="mx-1.5 text-[#A19CBA]">/</span>
                  <span className="text-[#6B6684]">{entry.low}°C</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
