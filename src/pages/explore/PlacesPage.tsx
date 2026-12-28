import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bookmark, Search, MapPin, Compass } from 'lucide-react';
import { type ArtworkKey } from '../../data/travelCatalog';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { toggleSaved } from '../../store/slices/savedSlice';
import { showToast } from '../../store/slices/uiSlice';
import { TravelArtwork } from '../../components/TravelArtwork';
import { extractPlanData, isUsablePhotoUrl } from '../../utils/planData';

function pickArtworkForTag(tag: string | null | undefined, index: number): ArtworkKey {
  const lower = (tag ?? '').toLowerCase();
  if (lower.includes('park') || lower.includes('garden') || lower.includes('nature')) return 'lodhi-garden';
  if (lower.includes('market') || lower.includes('mall') || lower.includes('shop')) return 'chandni-chowk';
  if (lower.includes('temple') || lower.includes('worship') || lower.includes('mosque') || lower.includes('church')) return 'lotus-temple';
  if (lower.includes('fort') || lower.includes('castle') || lower.includes('museum') || lower.includes('heritage')) return 'red-fort';
  const fallbacks: ArtworkKey[] = ['india-gate', 'humayun-tomb', 'qutub-minar', 'connaught-place'];
  return fallbacks[index % fallbacks.length];
}

function formatTagLabel(tag?: string | null): string {
  if (!tag || !tag.trim()) return 'Attraction';
  return tag
    .replace(/[_-]+/g, ' ')
    .replace(/\b\w/g, (ch) => ch.toUpperCase());
}

const PAGE_SIZE = 15;

export const PlacesPage: React.FC = () => {
  const dispatch = useAppDispatch();
  const savedItems = useAppSelector((state) => state.saved.items);
  const { planResponse, trips, activeTripId } = useAppSelector((state) => state.trips);
  const activeTrip = trips.find((t) => t.id === activeTripId) ?? trips[0];

  const apiData = useMemo(() => extractPlanData(planResponse), [planResponse]);
  const hasApiPlaces = Boolean(apiData && apiData.places.length > 0);

  const [category, setCategory] = useState<string>('All');
  const [query, setQuery] = useState('');
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const normalizedPlaces = useMemo(() => {
    if (!hasApiPlaces || !apiData) return [];
    const destCity = apiData.planInfo?.to || activeTrip?.toCity || 'Destination';
    return apiData.places.map((p, idx) => {
      const label = p.name?.trim() || `Place ${idx + 1}`;
      const tagLabel = formatTagLabel(p.tag);
      const area = p.short_add?.trim() || p.address?.trim() || destCity;
      const artwork = pickArtworkForTag(p.tag, idx);
      const id = `api-place-${idx}-${label.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;
      const usablePhoto = isUsablePhotoUrl(p.thumbnail) ? p.thumbnail!.trim() : null;
      return {
        id,
        name: label,
        area,
        address: p.address?.trim() || area,
        category: tagLabel,
        city: destCity,
        summary: p.address?.trim() || `Located near ${destCity}`,
        artwork,
        photoUrl: usablePhoto,
        lat: p.latitude,
        lng: p.longitude,
      };
    });
  }, [hasApiPlaces, apiData, activeTrip?.toCity]);

  const categories = useMemo(() => {
    if (!hasApiPlaces) return [];
    const unique = Array.from(new Set(normalizedPlaces.map((p) => p.category)));
    return ['All', ...unique.slice(0, 5)];
  }, [hasApiPlaces, normalizedPlaces]);

  const activeCategory = categories.includes(category) ? category : 'All';

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return normalizedPlaces.filter((place) => {
      const matchesCat = activeCategory === 'All' || place.category === activeCategory;
      const matchesQuery =
        !q ||
        place.name.toLowerCase().includes(q) ||
        place.area.toLowerCase().includes(q) ||
        place.address.toLowerCase().includes(q) ||
        place.category.toLowerCase().includes(q);
      return matchesCat && matchesQuery;
    });
  }, [normalizedPlaces, activeCategory, query]);

  const displayed = filtered.slice(0, visibleCount);
  const destinationTitle = hasApiPlaces
    ? `${apiData?.planInfo?.to || activeTrip?.toCity || 'Destination'} & nearby`
    : 'Places to Visit';

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#E7E5F2] bg-white px-5 py-4">
        <div className="flex flex-wrap items-baseline gap-2.5">
          <h1 className="font-display text-lg font-bold text-[#1B1446]">{destinationTitle}</h1>
          {hasApiPlaces && (
            <span className="text-xs text-[#6B6684] tabular-nums">
              {filtered.length} {filtered.length === 1 ? 'Place' : 'Places'}
            </span>
          )}
        </div>

        {hasApiPlaces && (
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center rounded-xl border border-[#E2DDF0] bg-[#F8F7FC] px-3 py-1.5">
              <Search className="h-4 w-4 text-[#7C7796]" />
              <input
                type="text"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setVisibleCount(PAGE_SIZE);
                }}
                placeholder="Search places"
                className="w-40 bg-transparent px-2 text-xs text-[#1B1446] placeholder:text-[#8E88A8] focus:outline-none"
              />
            </div>
            {categories.length > 1 && (
              <div className="flex flex-wrap items-center gap-1 rounded-xl bg-[#ECEAF6] p-1">
                {categories.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => {
                      setCategory(cat);
                      setVisibleCount(PAGE_SIZE);
                    }}
                    className={`rounded-lg px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
                      activeCategory === cat
                        ? 'bg-white text-[#1B1446] shadow-xs'
                        : 'text-[#5D5878] hover:text-[#1B1446]'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {!hasApiPlaces ? (
        <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-[#DDD6FE] bg-white px-6 py-12 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#F2EDFF] text-[#6C3FF5]">
            <Compass className="h-6 w-6" />
          </div>
          <h2 className="mt-4 font-display text-lg font-bold text-[#1B1446]">
            No places available yet
          </h2>
          <p className="mt-1 max-w-sm text-sm text-[#5D5878]">
            Plan a new trip or open one from My Trips to load recommended attractions.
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
      ) : (
        <div className="space-y-3">
          {displayed.map((place) => {
            const isSaved = savedItems.some((s) => s.id === place.id);
            const showPhoto = Boolean(place.photoUrl && !failedImages[place.id]);

            return (
              <article
                key={place.id}
                className="card-lift flex flex-col gap-4 rounded-2xl border border-[#E7E5F2] bg-white p-3.5 sm:flex-row sm:items-center sm:p-4"
              >
                <div className="h-32 w-full shrink-0 overflow-hidden rounded-xl bg-[#F4F1FD] sm:h-20 sm:w-32">
                  {showPhoto ? (
                    <img
                      src={place.photoUrl!}
                      alt={place.name}
                      referrerPolicy="no-referrer"
                      onError={() =>
                        setFailedImages((prev) => ({
                          ...prev,
                          [place.id]: true,
                        }))
                      }
                      className="h-full w-full object-cover transition-transform duration-300 hover:scale-105"
                    />
                  ) : (
                    <TravelArtwork variant={place.artwork} className="h-full w-full" label={place.name} />
                  )}
                </div>

                <div className="grid flex-1 grid-cols-1 gap-2 sm:grid-cols-12 sm:items-center min-w-0">
                  <div className="sm:col-span-5 min-w-0">
                    <h2 className="font-display text-base font-bold text-[#1B1446] truncate">
                      {place.name}
                    </h2>
                    <p className="text-xs text-[#5D5878] truncate">
                      {place.area} · <span className="font-medium text-[#6C3FF5]">{place.category}</span>
                    </p>
                  </div>

                  <div className="sm:col-span-6 min-w-0">
                    {typeof place.lat === 'number' && typeof place.lng === 'number' && (
                      <p className="inline-flex items-center gap-1 font-mono text-[11px] text-[#7C7796] tabular-nums">
                        <MapPin className="h-3 w-3 shrink-0" />
                        {place.lat.toFixed(4)}° N, {place.lng.toFixed(4)}° E
                      </p>
                    )}
                    <p className="mt-1 text-xs text-[#5D5878] line-clamp-2">{place.summary}</p>
                  </div>

                  <div className="flex items-center justify-end sm:col-span-1">
                    <button
                      type="button"
                      onClick={() => {
                        dispatch(
                          toggleSaved({
                            id: place.id,
                            kind: 'place',
                            title: place.name,
                            subtitle: place.area,
                            meta: `${place.category} · ${place.city}`,
                            artwork: place.artwork,
                            routeTarget: '/explore/places',
                            city: place.city,
                          }),
                        );
                        dispatch(
                          showToast({
                            message: isSaved ? `Removed ${place.name}` : `Saved ${place.name}`,
                            tone: 'info',
                          }),
                        );
                      }}
                      aria-label={isSaved ? `Remove ${place.name} from saved` : `Save ${place.name}`}
                      className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#E2DDF0] text-[#5D5878] transition-colors hover:border-[#C4B5FD] hover:text-[#6C3FF5]"
                    >
                      <Bookmark
                        className={`h-4 w-4 ${isSaved ? 'fill-[#6C3FF5] text-[#6C3FF5]' : ''}`}
                      />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}

          {filtered.length === 0 && (
            <div className="rounded-2xl border border-[#E7E5F2] bg-white p-10 text-center text-sm text-[#5D5878]">
              No places match your filter. Try clearing the search query.
            </div>
          )}

          {filtered.length > visibleCount && (
            <div className="pt-2 text-center">
              <button
                type="button"
                onClick={() => setVisibleCount((c) => c + PAGE_SIZE)}
                className="rounded-xl border border-[#E2DDF0] bg-white px-5 py-2.5 text-sm font-semibold text-[#1B1446] transition-colors hover:border-[#C4B5FD] hover:text-[#6C3FF5]"
              >
                Show More ({filtered.length - visibleCount} remaining)
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

