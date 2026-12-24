import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { BookmarkMinus } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { removeSaved } from '../store/slices/savedSlice';
import { showToast } from '../store/slices/uiSlice';
import { TravelArtwork } from '../components/TravelArtwork';

export const SavedPage: React.FC = () => {
  const dispatch = useAppDispatch();
  const savedItems = useAppSelector((state) => state.saved.items);
  const [tab, setTab] = useState<'all' | 'hotel' | 'place' | 'destination'>('all');

  const filtered = tab === 'all' ? savedItems : savedItems.filter((i) => i.kind === tab);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#1B1446] sm:text-3xl">Saved</h1>
          <p className="mt-1 text-sm text-[#5D5878]">
            Shortlisted hotels, places, and destinations ready to add to your next trip.
          </p>
        </div>

        <div className="flex items-center gap-1 rounded-xl bg-[#ECEAF6] p-1">
          {(['all', 'hotel', 'place', 'destination'] as const).map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => setTab(key)}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium capitalize transition-colors ${
                tab === key
                  ? 'bg-white text-[#1B1446] shadow-xs'
                  : 'text-[#5D5878] hover:text-[#1B1446]'
              }`}
            >
              {key}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-[#E7E5F2] bg-white p-12 text-center">
          <p className="font-display text-base font-semibold text-[#1B1446]">
            No saved items in this filter
          </p>
          <p className="mt-1 text-sm text-[#5D5878]">
            Bookmark hotels, monuments, or destinations while browsing Explore.
          </p>
          <div className="mt-5 flex justify-center gap-3">
            <Link
              to="/explore/hotels"
              className="btn-brand-gradient rounded-xl px-4 py-2 text-xs font-semibold text-white"
            >
              Explore Hotels
            </Link>
            <Link
              to="/explore/places"
              className="rounded-xl border border-[#DDD8EE] bg-white px-4 py-2 text-xs font-semibold text-[#1B1446]"
            >
              Explore Places
            </Link>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((item) => (
            <article
              key={item.id}
              className="overflow-hidden rounded-2xl border border-[#E7E5F2] bg-white transition-all hover:shadow-[0_12px_28px_-14px_rgba(27,20,70,0.18)]"
            >
              <div className="h-40 w-full overflow-hidden">
                <TravelArtwork variant={item.artwork} className="h-full w-full" label={item.title} />
              </div>
              <div className="p-4">
                <p className="text-xs text-[#6B6684] capitalize">
                  {item.kind} · {item.city}
                </p>
                <h2 className="mt-1 font-display text-base font-bold text-[#1B1446]">
                  {item.title}
                </h2>
                <p className="mt-0.5 text-xs text-[#5D5878]">{item.subtitle}</p>
                <div className="mt-3 flex items-center justify-between border-t border-[#F1EFF8] pt-3">
                  <span className="font-mono text-xs font-semibold text-[#1B1446] tabular-nums">
                    {item.meta}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      dispatch(removeSaved(item.id));
                      dispatch(showToast({ message: `Removed ${item.title}`, tone: 'info' }));
                    }}
                    aria-label={`Remove ${item.title}`}
                    className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#E7E5F2] text-[#6B6684] hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600"
                  >
                    <BookmarkMinus className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
};
