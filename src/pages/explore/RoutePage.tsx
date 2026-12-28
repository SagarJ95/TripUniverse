import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Clock,
  Navigation2,
  LocateFixed,
  Pause,
  Play,
  RotateCcw,
  ZoomIn,
  ZoomOut,
  Maximize2,
  Crosshair,
  ShieldCheck,
  MapPinOff,
} from 'lucide-react';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { setRoutePoints } from '../../store/slices/locationSlice';
import { extractPlanData, formatDurationSeconds } from '../../utils/planData';

interface GeoCoord {
  lng: number;
  lat: number;
}

interface MapPoint {
  x: number;
  y: number;
  lng: number;
  lat: number;
}

const SVG_W = 820;
const SVG_H = 460;

function haversineKm(a: GeoCoord, b: GeoCoord): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const sinLat = Math.sin(dLat / 2);
  const sinLng = Math.sin(dLng / 2);
  const h =
    sinLat * sinLat + Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * sinLng * sinLng;
  return 2 * R * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
}

function sampleCoords(coords: [number, number][], maxPoints = 240): GeoCoord[] {
  if (coords.length < 2) return [];
  const step = Math.max(1, Math.floor(coords.length / maxPoints));
  return coords
    .filter((_, idx) => idx % step === 0 || idx === coords.length - 1)
    .map(([lng, lat]) => ({ lng, lat }));
}

export const RoutePage: React.FC = () => {
  const dispatch = useAppDispatch();
  const { origin, destination, distanceKm, durationMin, waypointCount } = useAppSelector(
    (state) => state.location,
  );
  const { planResponse } = useAppSelector((state) => state.trips);

  const apiData = useMemo(() => extractPlanData(planResponse), [planResponse]);
  const apiRoute = apiData?.routes?.[0];
  const rawCoords = useMemo(
    () =>
      Array.isArray(apiRoute?.geometry?.coordinates)
        ? apiRoute.geometry.coordinates.filter(
            (c): c is [number, number] =>
              Array.isArray(c) &&
              c.length >= 2 &&
              typeof c[0] === 'number' &&
              typeof c[1] === 'number',
          )
        : [],
    [apiRoute],
  );

  const hasApiRoute = rawCoords.length >= 2;
  const sampled = useMemo(
    () => (hasApiRoute ? sampleCoords(rawCoords) : []),
    [hasApiRoute, rawCoords],
  );

  const projection = useMemo(() => {
    let minLng = Infinity;
    let maxLng = -Infinity;
    let minLat = Infinity;
    let maxLat = -Infinity;
    for (const c of sampled) {
      if (c.lng < minLng) minLng = c.lng;
      if (c.lng > maxLng) maxLng = c.lng;
      if (c.lat < minLat) minLat = c.lat;
      if (c.lat > maxLat) maxLat = c.lat;
    }
    const padX = 95;
    const padY = 65;
    const spanLng = Math.max(0.001, maxLng - minLng);
    const spanLat = Math.max(0.001, maxLat - minLat);
    const scale = Math.min((SVG_W - padX * 2) / spanLng, (SVG_H - padY * 2) / spanLat);
    const offsetX = (SVG_W - spanLng * scale) / 2;
    const offsetY = (SVG_H - spanLat * scale) / 2;
    const project = (c: GeoCoord) => ({
      x: Number((offsetX + (c.lng - minLng) * scale).toFixed(1)),
      y: Number((SVG_H - (offsetY + (c.lat - minLat) * scale)).toFixed(1)),
    });
    return { project };
  }, [sampled]);

  const points: MapPoint[] = useMemo(
    () => sampled.map((c) => ({ ...c, ...projection.project(c) })),
    [sampled, projection],
  );

  const apiFrom = apiData?.location?.[0]?.from?.value;
  const apiTo = apiData?.location?.[0]?.to?.value;
  const displayOriginName = hasApiRoute
    ? apiFrom?.city || apiData?.planInfo?.from || origin.name
    : origin.name;
  const displayDestName = hasApiRoute
    ? apiTo?.city || apiData?.planInfo?.to || destination.name
    : destination.name;
  const displayOriginAddress = hasApiRoute
    ? [apiFrom?.city, apiFrom?.country].filter(Boolean).join(', ') || displayOriginName
    : origin.address;
  const displayDestAddress = hasApiRoute
    ? [apiTo?.city, apiTo?.country].filter(Boolean).join(', ') || displayDestName
    : destination.address;

  const totalDistanceKm =
    hasApiRoute && typeof apiRoute?.distance === 'number'
      ? Math.round((apiRoute.distance / 1000) * 10) / 10
      : distanceKm;
  const totalDurationSec =
    hasApiRoute && typeof apiRoute?.duration === 'number'
      ? apiRoute.duration
      : durationMin * 60;
  const totalWaypoints = hasApiRoute ? rawCoords.length : waypointCount;

  // Real-time GPS tracking & permission state
  const [tracking, setTracking] = useState(false);
  const [permissionState, setPermissionState] = useState<
    'unknown' | 'prompt' | 'granted' | 'denied' | 'unsupported'
  >(() =>
    typeof navigator !== 'undefined' && 'geolocation' in navigator ? 'unknown' : 'unsupported',
  );
  const [requestingPermission, setRequestingPermission] = useState(false);
  const [gpsStatus, setGpsStatus] = useState<string>(
    typeof navigator !== 'undefined' && 'geolocation' in navigator
      ? 'Requesting GPS location permission…'
      : 'GPS is not supported on this device/browser.',
  );
  const [liveCoord, setLiveCoord] = useState<GeoCoord | null>(null);
  const [accuracyMeters, setAccuracyMeters] = useState<number | null>(null);
  const [speedKmh, setSpeedKmh] = useState<number | null>(null);
  const [offRouteKm, setOffRouteKm] = useState<number | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [zoom, setZoom] = useState(1);
  const watchIdRef = useRef<number | null>(null);
  const autoRequestedRef = useRef(false);

  useEffect(() => {
    if (
      hasApiRoute &&
      apiFrom &&
      apiTo &&
      typeof apiFrom.latitude === 'number' &&
      typeof apiFrom.longitude === 'number' &&
      typeof apiTo.latitude === 'number' &&
      typeof apiTo.longitude === 'number'
    ) {
      dispatch(
        setRoutePoints({
          origin: {
            name: displayOriginName,
            address: displayOriginAddress,
            lat: apiFrom.latitude,
            lng: apiFrom.longitude,
          },
          destination: {
            name: displayDestName,
            address: displayDestAddress,
            lat: apiTo.latitude,
            lng: apiTo.longitude,
          },
        }),
      );
    }
  }, [
    hasApiRoute,
    apiFrom,
    apiTo,
    displayOriginName,
    displayOriginAddress,
    displayDestName,
    displayDestAddress,
    dispatch,
  ]);

  const stopTracking = useCallback(() => {
    if (watchIdRef.current !== null && 'geolocation' in navigator) {
      navigator.geolocation.clearWatch(watchIdRef.current);
      watchIdRef.current = null;
    }
    setTracking(false);
  }, []);

  const applyGpsPosition = useCallback(
    (pos: GeolocationPosition, isWatching: boolean) => {
      const coord: GeoCoord = {
        lat: pos.coords.latitude,
        lng: pos.coords.longitude,
      };
      setPermissionState('granted');
      setRequestingPermission(false);
      setLiveCoord(coord);
      setAccuracyMeters(Math.round(pos.coords.accuracy));
      setSpeedKmh(
        typeof pos.coords.speed === 'number' && pos.coords.speed >= 0
          ? Math.round(pos.coords.speed * 3.6)
          : null,
      );

      // Snap to nearest real waypoint along the route (no random movement)
      let bestIdx = 0;
      let bestDist = Infinity;
      for (let i = 0; i < sampled.length; i++) {
        const d = haversineKm(coord, sampled[i]);
        if (d < bestDist) {
          bestDist = d;
          bestIdx = i;
        }
      }
      setActiveIndex(bestIdx);
      setOffRouteKm(Math.round(bestDist * 10) / 10);
      const prefix = isWatching ? 'Live GPS active' : 'GPS ready';
      setGpsStatus(
        bestDist <= 5
          ? `${prefix} · On route`
          : `${prefix} · ${bestDist.toFixed(1)} km from nearest route point`,
      );
    },
    [sampled],
  );

  const handleGpsError = useCallback(
    (err: GeolocationPositionError, shouldStopWatch: boolean) => {
      if (shouldStopWatch) {
        stopTracking();
      }
      setRequestingPermission(false);
      if (err.code === err.PERMISSION_DENIED) {
        setPermissionState('denied');
        setGpsStatus(
          'Location permission denied. Enable GPS in your browser or device settings, or tap Allow GPS.',
        );
      } else if (err.code === err.TIMEOUT) {
        setGpsStatus('GPS signal timed out. Tap Allow GPS or Start Navigation to retry.');
      } else {
        setGpsStatus('Unable to get GPS position right now. Tap Retry GPS to try again.');
      }
    },
    [stopTracking],
  );

  const startLiveWatch = useCallback(() => {
    if (!('geolocation' in navigator)) {
      setPermissionState('unsupported');
      setGpsStatus('Geolocation is not supported in this browser or device.');
      return;
    }

    if (watchIdRef.current !== null) {
      navigator.geolocation.clearWatch(watchIdRef.current);
      watchIdRef.current = null;
    }

    setTracking(true);
    setRequestingPermission(true);
    setGpsStatus('Acquiring real-time GPS signal…');

    watchIdRef.current = navigator.geolocation.watchPosition(
      (pos) => applyGpsPosition(pos, true),
      (err) => handleGpsError(err, true),
      {
        enableHighAccuracy: true,
        maximumAge: 3000,
        timeout: 15000,
      },
    );
  }, [applyGpsPosition, handleGpsError]);

  const requestGpsPermission = useCallback(
    (startWatchOnGrant = false) => {
      if (!('geolocation' in navigator)) {
        setPermissionState('unsupported');
        setGpsStatus('Geolocation is not supported in this browser or device.');
        return;
      }

      setRequestingPermission(true);
      setGpsStatus('Please allow location access when prompted by your browser or device…');

      navigator.geolocation.getCurrentPosition(
        (pos) => {
          applyGpsPosition(pos, false);
          if (startWatchOnGrant) {
            startLiveWatch();
          }
        },
        (err) => handleGpsError(err, false),
        {
          enableHighAccuracy: true,
          maximumAge: 10000,
          timeout: 15000,
        },
      );
    },
    [applyGpsPosition, handleGpsError, startLiveWatch],
  );

  useEffect(() => {
    if (!('geolocation' in navigator)) {
      setPermissionState('unsupported');
      setGpsStatus('Geolocation is not supported in this browser or device.');
      return;
    }

    let statusObj: PermissionStatus | null = null;
    let active = true;

    const syncPermission = async () => {
      try {
        if ('permissions' in navigator && typeof navigator.permissions.query === 'function') {
          statusObj = await navigator.permissions.query({
            name: 'geolocation' as PermissionName,
          });
          if (!active) return;
          setPermissionState(statusObj.state);
          if (statusObj.state === 'denied') {
            setGpsStatus(
              'Location permission is blocked. Enable location in your browser or app settings.',
            );
          }
          statusObj.onchange = () => {
            if (!active || !statusObj) return;
            setPermissionState(statusObj.state);
            if (statusObj.state === 'granted') {
              requestGpsPermission(false);
            } else if (statusObj.state === 'denied') {
              stopTracking();
              setGpsStatus(
                'Location permission is blocked. Enable location in your browser or app settings.',
              );
            }
          };
        }
      } catch {
        // Permissions API unavailable in some mobile WebViews; getCurrentPosition below still prompts.
      }

      if (active && !autoRequestedRef.current) {
        autoRequestedRef.current = true;
        if (!statusObj || statusObj.state !== 'denied') {
          requestGpsPermission(false);
        }
      }
    };

    void syncPermission();

    return () => {
      active = false;
      if (statusObj) {
        statusObj.onchange = null;
      }
      if (watchIdRef.current !== null && 'geolocation' in navigator) {
        navigator.geolocation.clearWatch(watchIdRef.current);
        watchIdRef.current = null;
      }
    };
  }, [requestGpsPermission, stopTracking]);

  const handleToggleTracking = () => {
    if (tracking) {
      stopTracking();
      setGpsStatus('Live GPS tracking paused');
      return;
    }
    startLiveWatch();
  };

  const handleReset = () => {
    stopTracking();
    setLiveCoord(null);
    setAccuracyMeters(null);
    setSpeedKmh(null);
    setOffRouteKm(null);
    setActiveIndex(0);
    setZoom(1);
    setGpsStatus(
      permissionState === 'denied'
        ? 'Location permission is blocked. Enable location in your browser or app settings.'
        : 'Ready to track real-time location',
    );
  };

  if (!hasApiRoute || points.length < 2) {
    return (
      <div className="space-y-5">
        <div className="rounded-3xl border border-[#E7E5F2] bg-white p-6">
          <h1 className="font-display text-2xl font-bold text-[#1B1446]">Route Map</h1>
          <p className="mt-1 text-sm text-[#5D5878]">Live route geometry and GPS navigation for your planned trip</p>
        </div>
        <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-[#DDD6FE] bg-white px-6 py-12 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#F2EDFF] text-[#6C3FF5]">
            <Navigation2 className="h-6 w-6" />
          </div>
          <h2 className="mt-4 font-display text-lg font-bold text-[#1B1446]">
            No route available yet
          </h2>
          <p className="mt-1 max-w-sm text-sm text-[#5D5878]">
            Plan a new trip or open one from My Trips to load the route map and GPS waypoints.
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
      </div>
    );
  }

  const clampedIdx = Math.min(points.length - 1, Math.max(0, activeIndex));
  const progress = points.length > 1 ? clampedIdx / (points.length - 1) : 0;
  const activePt = points[clampedIdx];
  const startPt = points[0];
  const endPt = points[points.length - 1];

  const fullPathD = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');
  const completedPathD = points
    .slice(0, clampedIdx + 1)
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`)
    .join(' ');

  const traveledKm = Math.round(totalDistanceKm * progress * 10) / 10;
  const remainingKm = Math.max(0, Math.round(totalDistanceKm * (1 - progress) * 10) / 10);
  const remainingSec = Math.max(0, Math.round(totalDurationSec * (1 - progress)));

  // Center zoom viewBox cleanly on the active marker (or route midpoint at zoom 1)
  const viewW = SVG_W / zoom;
  const viewH = SVG_H / zoom;
  const focusX = zoom > 1 ? activePt.x : SVG_W / 2;
  const focusY = zoom > 1 ? activePt.y : SVG_H / 2;
  const vbX = Math.max(0, Math.min(SVG_W - viewW, focusX - viewW / 2));
  const vbY = Math.max(0, Math.min(SVG_H - viewH, focusY - viewH / 2));

  const startAnchor = startPt.x > 620 ? 'end' : 'start';
  const startLabelX = startPt.x > 620 ? -18 : 18;
  const endAnchor = endPt.x > 580 ? 'end' : 'start';
  const endLabelX = endPt.x > 580 ? -18 : 18;

  return (
    <div className="space-y-5">
      {/* Interactive Route Map */}
      <div className="relative overflow-hidden rounded-3xl border border-[#E7E5F2] bg-[#EAF2EC] shadow-[0_12px_32px_-20px_rgba(27,20,70,0.22)]">
        {/* Map Floating Zoom Controls */}
        <div className="absolute top-4 right-4 z-10 flex flex-col gap-1.5 rounded-2xl border border-[#E7E5F2] bg-white/95 p-1.5 shadow-sm backdrop-blur-sm">
          <button
            type="button"
            onClick={() => setZoom((z) => Math.min(3.2, Number((z + 0.5).toFixed(1))))}
            aria-label="Zoom in"
            className="flex h-8 w-8 items-center justify-center rounded-xl text-[#1B1446] transition-colors hover:bg-[#F2EDFF] hover:text-[#6C3FF5]"
          >
            <ZoomIn className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => setZoom((z) => Math.max(1, Number((z - 0.5).toFixed(1))))}
            aria-label="Zoom out"
            className="flex h-8 w-8 items-center justify-center rounded-xl text-[#1B1446] transition-colors hover:bg-[#F2EDFF] hover:text-[#6C3FF5]"
          >
            <ZoomOut className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => setZoom(1)}
            aria-label="Fit entire route"
            className="flex h-8 w-8 items-center justify-center rounded-xl text-[#1B1446] transition-colors hover:bg-[#F2EDFF] hover:text-[#6C3FF5]"
          >
            <Maximize2 className="h-4 w-4" />
          </button>
        </div>

        <svg
          viewBox={`${vbX} ${vbY} ${viewW} ${viewH}`}
          className="block h-[350px] w-full transition-all duration-300 sm:h-[430px]"
        >
          <rect width={SVG_W} height={SVG_H} fill="#EFF3F0" />
          <path d="M0 110 Q140 70 220 180 T120 340 L0 360 Z" fill="#D8EDDD" />
          <path d="M560 0 Q640 120 710 90 T820 190 L820 0 Z" fill="#D8EDDD" />
          <path d="M740 0 Q690 160 760 280 T730 460 L820 460 L820 0 Z" fill="#B5DEFA" opacity="0.72" />
          <path d="M0 400 Q180 350 310 420 L310 460 L0 460 Z" fill="#B5DEFA" opacity="0.52" />

          <g stroke="#FFFFFF" strokeWidth="5" fill="none" strokeLinecap="round" opacity="0.75">
            <path d="M0 180 L820 110" />
            <path d="M0 300 L820 265" />
            <path d="M210 0 L285 460" />
            <path d="M445 0 L410 460" />
            <path d="M615 0 L675 460" />
          </g>

          {/* Remaining route path */}
          <path
            d={fullPathD}
            fill="none"
            stroke="#9CA3AF"
            strokeWidth="5"
            strokeDasharray="8 8"
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity="0.7"
          />

          {/* Completed/Active route path */}
          {clampedIdx > 0 && (
            <path
              d={completedPathD}
              fill="none"
              stroke="#6C3FF5"
              strokeWidth="6.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          )}

          {/* Origin Marker */}
          <g transform={`translate(${startPt.x}, ${startPt.y})`}>
            <circle r="11" fill="#16A34A" opacity="0.22" />
            <path
              d="M0 -28 C-11 -28 -18 -20 -18 -10 C-18 2 0 18 0 18 C0 18 18 2 18 -10 C18 -20 11 -28 0 -28 Z"
              fill="#16A34A"
              transform="scale(0.85)"
            />
            <circle cy="-9" r="4" fill="#FFFFFF" />
            <text
              x={startLabelX}
              y="-4"
              textAnchor={startAnchor}
              fill="#166534"
              fontSize="14"
              fontWeight="700"
            >
              {displayOriginName}
            </text>
          </g>

          {/* Destination Marker */}
          <g transform={`translate(${endPt.x}, ${endPt.y})`}>
            <circle r="11" fill="#DC2626" opacity="0.22" />
            <path
              d="M0 -28 C-11 -28 -18 -20 -18 -10 C-18 2 0 18 0 18 C0 18 18 2 18 -10 C18 -20 11 -28 0 -28 Z"
              fill="#DC2626"
              transform="scale(0.85)"
            />
            <circle cy="-9" r="4" fill="#FFFFFF" />
            <text
              x={endLabelX}
              y="-4"
              textAnchor={endAnchor}
              fill="#991B1B"
              fontSize="14"
              fontWeight="700"
            >
              {displayDestName}
            </text>
          </g>

          {/* Current / Snapped Route Position Marker */}
          <g transform={`translate(${activePt.x}, ${activePt.y})`}>
            <circle r={tracking ? 24 : 18} fill="#2563EB" opacity="0.2">
              {tracking && (
                <animate
                  attributeName="r"
                  values="16;28;16"
                  dur="1.8s"
                  repeatCount="indefinite"
                />
              )}
            </circle>
            <circle r="10.5" fill="#FFFFFF" />
            <circle r="7" fill="#2563EB" />
          </g>
        </svg>

        {/* Bottom-left live status badge */}
        <div className="absolute bottom-4 left-4 right-4 sm:right-auto z-10 inline-flex items-center gap-2 rounded-xl border border-[#E7E5F2] bg-white/95 px-3 py-1.5 text-xs font-medium text-[#1B1446] shadow-sm backdrop-blur-sm">
          <span
            className={`h-2 w-2 shrink-0 rounded-full ${
              tracking
                ? 'bg-emerald-500 animate-pulse'
                : permissionState === 'denied'
                  ? 'bg-rose-500'
                  : liveCoord
                    ? 'bg-[#2563EB]'
                    : requestingPermission
                      ? 'bg-amber-500 animate-pulse'
                      : 'bg-[#9CA3AF]'
            }`}
          />
          <span className="truncate">{gpsStatus}</span>
        </div>
      </div>

      {/* Browser / Mobile GPS Permission Prompt Banner */}
      {permissionState !== 'granted' && (
        <div
          className={`flex flex-wrap items-center justify-between gap-3 rounded-2xl border px-4 py-3 ${
            permissionState === 'denied'
              ? 'border-rose-200 bg-rose-50 text-rose-900'
              : permissionState === 'unsupported'
                ? 'border-amber-200 bg-amber-50 text-amber-900'
                : 'border-[#DDD6FE] bg-[#F5F3FF] text-[#1B1446]'
          }`}
        >
          <div className="flex items-start gap-3">
            {permissionState === 'denied' ? (
              <MapPinOff className="mt-0.5 h-5 w-5 shrink-0 text-rose-600" />
            ) : (
              <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[#6C3FF5]" />
            )}
            <div className="text-xs sm:text-sm">
              <p className="font-semibold">
                {permissionState === 'denied'
                  ? 'Location permission is blocked'
                  : permissionState === 'unsupported'
                    ? 'GPS not supported on this device'
                    : 'Allow GPS location access'}
              </p>
              <p className="mt-0.5 opacity-85">
                {permissionState === 'denied'
                  ? 'Enable Location in your browser site settings or mobile app settings, then tap Retry GPS.'
                  : permissionState === 'unsupported'
                    ? 'You can still inspect the full route using the waypoint slider below.'
                    : 'Tap Allow GPS so your browser or mobile app can track your real position along this route.'}
              </p>
            </div>
          </div>

          {permissionState !== 'unsupported' && (
            <button
              type="button"
              onClick={() => requestGpsPermission(true)}
              disabled={requestingPermission}
              className={`shrink-0 rounded-xl px-4 py-2 text-xs font-semibold text-white transition-all disabled:opacity-65 ${
                permissionState === 'denied'
                  ? 'bg-rose-600 hover:bg-rose-700'
                  : 'btn-brand-gradient'
              }`}
            >
              {requestingPermission
                ? 'Requesting…'
                : permissionState === 'denied'
                  ? 'Retry GPS'
                  : 'Allow GPS'}
            </button>
          )}
        </div>
      )}

      {/* Route Stats & Real-Time Controls Card */}
      <div className="rounded-3xl border border-[#E7E5F2] bg-white p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-6">
            <div className="inline-flex items-center gap-2 font-display text-2xl font-bold text-[#1B1446] tabular-nums">
              <Navigation2 className="h-5 w-5 text-[#6C3FF5]" />
              {remainingKm.toLocaleString('en-IN')} km left
            </div>
            <div className="inline-flex items-center gap-2 font-display text-2xl font-bold text-[#1B1446] tabular-nums">
              <Clock className="h-5 w-5 text-[#5D5878]" />
              {formatDurationSeconds(remainingSec)}
            </div>
          </div>

          <Link to="/explore/location" className="text-xs font-semibold text-[#6C3FF5] hover:underline">
            View Location Coordinates
          </Link>
        </div>

        {/* Live Telemetry Row */}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-2xl border border-[#ECEAF6] bg-[#FAF9FD] p-3">
            <p className="text-[11px] font-medium text-[#6B6684]">Traveled</p>
            <p className="mt-0.5 font-mono text-sm font-bold text-[#1B1446] tabular-nums">
              {traveledKm.toLocaleString('en-IN')} km
            </p>
          </div>
          <div className="rounded-2xl border border-[#ECEAF6] bg-[#FAF9FD] p-3">
            <p className="text-[11px] font-medium text-[#6B6684]">Progress</p>
            <p className="mt-0.5 font-mono text-sm font-bold text-[#1B1446] tabular-nums">
              {Math.round(progress * 100)}% ({totalWaypoints.toLocaleString('en-IN')} pts)
            </p>
          </div>
          <div className="rounded-2xl border border-[#ECEAF6] bg-[#FAF9FD] p-3">
            <p className="text-[11px] font-medium text-[#6B6684]">
              {liveCoord ? 'Live Speed' : 'Current Point'}
            </p>
            <p className="mt-0.5 font-mono text-xs font-bold text-[#1B1446] tabular-nums">
              {liveCoord && speedKmh !== null
                ? `${speedKmh} km/h`
                : `${activePt.lat.toFixed(3)}°N, ${activePt.lng.toFixed(3)}°E`}
            </p>
          </div>
          <div className="rounded-2xl border border-[#ECEAF6] bg-[#FAF9FD] p-3">
            <p className="text-[11px] font-medium text-[#6B6684]">GPS Accuracy</p>
            {accuracyMeters !== null ? (
              <p className="mt-0.5 font-mono text-xs font-bold text-[#1B1446] tabular-nums">
                ±{accuracyMeters} m
                {offRouteKm !== null ? (offRouteKm <= 5 ? ' · On route' : ` · ${offRouteKm} km off`) : ''}
              </p>
            ) : permissionState === 'denied' ? (
              <button
                type="button"
                onClick={() => requestGpsPermission(true)}
                className="mt-0.5 text-xs font-semibold text-rose-600 hover:underline"
              >
                Blocked · Retry GPS
              </button>
            ) : permissionState === 'unsupported' ? (
              <p className="mt-0.5 text-xs font-semibold text-[#6B6684]">GPS unavailable</p>
            ) : (
              <button
                type="button"
                onClick={() => requestGpsPermission(true)}
                className="mt-0.5 text-xs font-semibold text-[#6C3FF5] hover:underline"
              >
                {requestingPermission ? 'Requesting GPS…' : 'Allow GPS access'}
              </button>
            )}
          </div>
        </div>

        {/* Deterministic Route Waypoint Scrubber */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs text-[#6B6684]">
            <span className="inline-flex items-center gap-1.5 font-medium text-[#1B1446]">
              <Crosshair className="h-3.5 w-3.5 text-[#6C3FF5]" />
              Inspect Route Waypoint
            </span>
            <span className="font-mono tabular-nums">
              {displayOriginName} → {displayDestName}
            </span>
          </div>
          <input
            type="range"
            min={0}
            max={Math.max(0, points.length - 1)}
            value={clampedIdx}
            onChange={(e) => {
              if (tracking) stopTracking();
              setActiveIndex(Number(e.target.value));
              setGpsStatus('Inspecting selected route waypoint');
            }}
            aria-label="Inspect position along route"
            className="w-full accent-[#6C3FF5] cursor-pointer"
          />
          <div className="flex justify-between text-xs text-[#6B6684]">
            <span>From: <strong className="text-[#1B1446]">{displayOriginAddress}</strong></span>
            <span>To: <strong className="text-[#1B1446]">{displayDestAddress}</strong></span>
          </div>
        </div>

        {/* Start/Pause Real-Time GPS Navigation Controls */}
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={handleToggleTracking}
            className={`flex flex-1 items-center justify-center gap-2 rounded-2xl px-6 py-4 text-base font-semibold text-white transition-all ${
              tracking ? 'bg-rose-600 hover:bg-rose-700' : 'btn-brand-gradient'
            }`}
          >
            {tracking ? (
              <>
                <Pause className="h-5 w-5" />
                Pause Live Navigation
              </>
            ) : (
              <>
                <LocateFixed className="h-5 w-5" />
                <Play className="h-4 w-4 hidden sm:inline" />
                Start Real-Time Navigation
              </>
            )}
          </button>
          <button
            type="button"
            onClick={handleReset}
            aria-label="Reset route view and tracking"
            className="flex h-14 w-14 items-center justify-center rounded-2xl border border-[#E2DDF0] bg-white text-[#5D5878] transition-colors hover:border-[#C4B5FD] hover:text-[#1B1446]"
          >
            <RotateCcw className="h-5 w-5" />
          </button>
        </div>
      </div>
    </div>
  );
};
