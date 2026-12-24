import React, { useState } from 'react';
import { Wifi, Waves, Coffee, Star, Bookmark, CheckCircle2 } from 'lucide-react';
import { HOTEL_CATALOG, formatINR, formatShortDate, type ArtworkKey } from '../../data/travelCatalog';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { addBooking } from '../../store/slices/bookingsSlice';
import { addExpense } from '../../store/slices/budgetSlice';
import { toggleSaved } from '../../store/slices/savedSlice';
import { addNotification, showToast } from '../../store/slices/uiSlice';
import { TravelArtwork } from '../../components/TravelArtwork';
import { extractPlanData, isUsablePhotoUrl } from '../../utils/planData';

function HotelPhoto({
  src,
  alt,
  fallback,
}: {
  src?: string;
  alt: string;
  fallback: ArtworkKey;
}) {
  const [failed, setFailed] = useState(false);
  if (isUsablePhotoUrl(src) && !failed) {
    return (
      <img
        src={src}
        alt={alt}
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className="h-full w-full object-cover"
      />
    );
  }
  return <TravelArtwork variant={fallback} className="h-full w-full" label={alt} />;
}

export const HotelsPage: React.FC = () => {
  const dispatch = useAppDispatch();
  const { trips, activeTripId, planResponse } = useAppSelector((state) => state.trips);
  const savedItems = useAppSelector((state) => state.saved.items);
  const bookedItems = useAppSelector((state) => state.bookings.items);
  const activeTrip = trips.find((t) => t.id === activeTripId) ?? trips[0];
  const apiData = extractPlanData(planResponse);
  const hasApiHotels = Boolean(apiData && apiData.hotels.length > 0);
  const [visibleCount, setVisibleCount] = useState(12);

  const handleBookHotel = (hotel: {
    id: string;
    name: string;
    area: string;
    pricePerNight: number;
  }) => {
    const nights = Math.max(1, apiData?.planInfo?.days ?? activeTrip?.days ?? 2);
    const total = hotel.pricePerNight * nights;
    const bookingId = `bk-${hotel.id}-${Date.now()}`;

    dispatch(
      addBooking({
        id: bookingId,
        tripId: activeTrip?.id ?? 'trip-active',
        type: 'hotel',
        title: hotel.name,
        subtitle: hotel.area,
        dateLabel: `${formatShortDate(apiData?.planInfo?.startDate ?? activeTrip?.fromDate ?? '')} – ${formatShortDate(apiData?.planInfo?.endDate ?? activeTrip?.toDate ?? '')} · ${nights} nights`,
        tierLabel: 'Deluxe Room',
        amount: total,
      }),
    );
    dispatch(
      addExpense({
        categoryId: 'hotels',
        title: `${hotel.name} (${nights} nights)`,
        amount: total,
        linkedBookingId: bookingId,
      }),
    );
    dispatch(
      addNotification({
        title: `Hotel reserved: ${hotel.name}`,
        detail: `${nights} nights booked for ${formatINR(total)}.`,
        linkTo: '/explore/budget',
      }),
    );
    dispatch(
      showToast({
        message: `Booked ${hotel.name} for ${nights} nights`,
        tone: 'success',
        linkLabel: 'View Budget',
        linkTo: '/explore/budget',
      }),
    );
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#E7E5F2] bg-white px-5 py-4">
        <span className="font-display text-base font-bold text-[#1B1446]">
          {apiData?.planInfo?.to ?? activeTrip?.toCity ?? 'New Delhi'}
        </span>
        <span className="text-sm text-[#5D5878] tabular-nums">
          {formatShortDate(apiData?.planInfo?.startDate ?? activeTrip?.fromDate ?? '2026-10-12')} –{' '}
          {formatShortDate(apiData?.planInfo?.endDate ?? activeTrip?.toDate ?? '2026-10-15')}
        </span>
        <span className="font-mono text-xs font-medium text-[#6C3FF5] tabular-nums">
          {hasApiHotels ? `${apiData!.hotels.length} hotels` : `${activeTrip?.travelers ?? 2} Guests`}
        </span>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {hasApiHotels
          ? apiData!.hotels.slice(0, visibleCount).map((htl, idx) => {
              const id = htl.id || `api-htl-${idx}`;
              const name = htl.name || 'Hotel';
              const city = htl.city_name || apiData?.planInfo?.to || 'Mumbai';
              const area = htl.address || city;
              const starCount = Math.max(1, Math.min(5, Math.round(htl.stars || 4)));
              const estNightly =
                starCount >= 5 ? 9500 : starCount === 4 ? 5800 : 3400;
              const isSaved = savedItems.some((i) => i.id === id);
              const isBooked = bookedItems.some((b) => b.type === 'hotel' && b.title === name);

              return (
                <article
                  key={id}
                  className="flex flex-col gap-4 rounded-3xl border border-[#E7E5F2] bg-white p-4 sm:flex-row sm:p-5 transition-shadow hover:shadow-[0_12px_28px_-16px_rgba(27,20,70,0.2)]"
                >
                  <div className="relative h-44 w-full shrink-0 overflow-hidden rounded-2xl bg-[#EEF1F6] sm:h-40 sm:w-40">
                    <HotelPhoto src={htl.main_photo} alt={name} fallback="taj-palace" />
                    <button
                      type="button"
                      onClick={() => {
                        dispatch(
                          toggleSaved({
                            id,
                            kind: 'hotel',
                            title: name,
                            subtitle: area,
                            meta: htl.rating ? `Rating ${htl.rating}/10` : `${starCount}★ Hotel`,
                            artwork: 'taj-palace',
                            routeTarget: '/explore/hotels',
                            city,
                          }),
                        );
                        dispatch(
                          showToast({
                            message: isSaved ? `Removed ${name}` : `Saved ${name}`,
                            tone: 'info',
                          }),
                        );
                      }}
                      aria-label={isSaved ? `Remove ${name}` : `Save ${name}`}
                      className="absolute top-2.5 right-2.5 flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-[#1B1446] backdrop-blur-sm"
                    >
                      <Bookmark
                        className={`h-4 w-4 ${isSaved ? 'fill-[#6C3FF5] text-[#6C3FF5]' : ''}`}
                      />
                    </button>
                  </div>

                  <div className="flex flex-1 flex-col justify-between min-w-0">
                    <div>
                      <h2 className="line-clamp-2 font-display text-base font-bold text-[#1B1446]">
                        {name}
                      </h2>
                      <div className="mt-1 flex items-center gap-2">
                        <div className="flex items-center gap-0.5 text-amber-400">
                          {Array.from({ length: starCount }).map((_, i) => (
                            <Star key={i} className="h-3.5 w-3.5 fill-current" />
                          ))}
                        </div>
                        {typeof htl.rating === 'number' && htl.rating > 0 && (
                          <span className="font-mono text-xs font-semibold text-[#5D5878] tabular-nums">
                            {htl.rating}/10
                          </span>
                        )}
                      </div>
                      <p className="mt-1 line-clamp-2 text-xs text-[#5D5878]">{area}</p>
                      <div className="mt-2.5 flex items-center gap-3 text-[#6B6684]">
                        <Wifi className="h-4 w-4" aria-label="Free Wi-Fi" />
                        <Waves className="h-4 w-4" aria-label="Pool" />
                        <Coffee className="h-4 w-4" aria-label="Breakfast" />
                      </div>
                    </div>

                    <div className="mt-4 flex items-center justify-between gap-3 pt-2 border-t border-[#F1EFF8]">
                      <div>
                        <span className="font-mono text-lg font-bold text-[#1B1446] tabular-nums">
                          {formatINR(estNightly)}
                        </span>
                        <span className="text-xs text-[#6B6684]"> / night est.</span>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          handleBookHotel({ id, name, area, pricePerNight: estNightly })
                        }
                        className="inline-flex items-center gap-1.5 rounded-xl bg-[#6C3FF5] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#5A2DE0]"
                      >
                        {isBooked && <CheckCircle2 className="h-4 w-4" />}
                        {isBooked ? 'Booked' : 'Book'}
                      </button>
                    </div>
                  </div>
                </article>
              );
            })
          : HOTEL_CATALOG.map((hotel) => {
              const isSaved = savedItems.some((i) => i.id === hotel.id);
              const isBooked = bookedItems.some(
                (b) => b.type === 'hotel' && b.title === hotel.name,
              );
              return (
                <article
                  key={hotel.id}
                  className="flex flex-col gap-4 rounded-3xl border border-[#E7E5F2] bg-white p-4 sm:flex-row sm:p-5 transition-shadow hover:shadow-[0_12px_28px_-16px_rgba(27,20,70,0.2)]"
                >
                  <div className="relative h-44 w-full shrink-0 overflow-hidden rounded-2xl sm:h-40 sm:w-40">
                    <TravelArtwork
                      variant={hotel.artwork}
                      className="h-full w-full"
                      label={hotel.name}
                    />
                    <button
                      type="button"
                      onClick={() => {
                        dispatch(
                          toggleSaved({
                            id: hotel.id,
                            kind: 'hotel',
                            title: hotel.name,
                            subtitle: hotel.area,
                            meta: `${formatINR(hotel.pricePerNight)} / night`,
                            artwork: hotel.artwork,
                            routeTarget: '/explore/hotels',
                            city: hotel.city,
                          }),
                        );
                        dispatch(
                          showToast({
                            message: isSaved ? `Removed ${hotel.name}` : `Saved ${hotel.name}`,
                            tone: 'info',
                          }),
                        );
                      }}
                      aria-label={isSaved ? `Remove ${hotel.name}` : `Save ${hotel.name}`}
                      className="absolute top-2.5 right-2.5 flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-[#1B1446] backdrop-blur-sm"
                    >
                      <Bookmark
                        className={`h-4 w-4 ${isSaved ? 'fill-[#6C3FF5] text-[#6C3FF5]' : ''}`}
                      />
                    </button>
                  </div>

                  <div className="flex flex-1 flex-col justify-between min-w-0">
                    <div>
                      <h2 className="font-display text-lg font-bold text-[#1B1446]">
                        {hotel.name}
                      </h2>
                      <div className="mt-1 flex items-center gap-0.5 text-amber-400">
                        {Array.from({ length: hotel.rating }).map((_, idx) => (
                          <Star key={idx} className="h-3.5 w-3.5 fill-current" />
                        ))}
                      </div>
                      <p className="mt-1 text-xs text-[#5D5878]">{hotel.area}</p>
                      <div className="mt-2.5 flex items-center gap-3 text-[#6B6684]">
                        {hotel.amenities.includes('wifi') && (
                          <Wifi className="h-4 w-4" aria-label="Free Wi-Fi" />
                        )}
                        {hotel.amenities.includes('pool') && (
                          <Waves className="h-4 w-4" aria-label="Swimming pool" />
                        )}
                        {hotel.amenities.includes('breakfast') && (
                          <Coffee className="h-4 w-4" aria-label="Breakfast included" />
                        )}
                      </div>
                    </div>

                    <div className="mt-4 flex items-center justify-between gap-3 pt-2 border-t border-[#F1EFF8]">
                      <div>
                        <span className="font-mono text-lg font-bold text-[#1B1446] tabular-nums">
                          {formatINR(hotel.pricePerNight)}
                        </span>
                        <span className="text-xs text-[#6B6684]"> / night</span>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          handleBookHotel({
                            id: hotel.id,
                            name: hotel.name,
                            area: hotel.area,
                            pricePerNight: hotel.pricePerNight,
                          })
                        }
                        className="inline-flex items-center gap-1.5 rounded-xl bg-[#6C3FF5] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#5A2DE0]"
                      >
                        {isBooked && <CheckCircle2 className="h-4 w-4" />}
                        {isBooked ? 'Booked' : 'Book'}
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
      </div>

      {hasApiHotels && apiData!.hotels.length > visibleCount && (
        <div className="flex justify-center pt-1">
          <button
            type="button"
            onClick={() => setVisibleCount((prev) => prev + 12)}
            className="rounded-xl border border-[#DDD8EE] bg-white px-6 py-2.5 text-sm font-semibold text-[#6C3FF5] hover:bg-[#F7F5FD]"
          >
            Show More Hotels ({apiData!.hotels.length - visibleCount} remaining)
          </button>
        </div>
      )}
    </div>
  );
};
