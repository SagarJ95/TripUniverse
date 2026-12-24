import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { LogOut, Play, Briefcase, Bookmark, Check } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { updateProfile, logout } from '../store/slices/authSlice';
import { fetchMyTrips } from '../store/slices/tripSlice';
import { showToast } from '../store/slices/uiSlice';
import { getEffectiveTripStatus } from '../services/myTripsApi';

export const ProfilePage: React.FC = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const user = useAppSelector((state) => state.auth.user);
  const { remoteTrips, remoteTripsLoaded, remoteTripsLoading, tripStatusOverrides } =
    useAppSelector((state) => state.trips);
  const savedCount = useAppSelector((state) => state.saved.items.length);

  useEffect(() => {
    if (!remoteTripsLoaded && !remoteTripsLoading) {
      void dispatch(fetchMyTrips());
    }
  }, [dispatch, remoteTripsLoaded, remoteTripsLoading]);

  const totalTripsCount = remoteTrips.length;
  const confirmedTripsCount = remoteTrips.filter(
    (trip, idx) => getEffectiveTripStatus(trip, idx, tripStatusOverrides) === '2',
  ).length;

  const [firstName, setFirstName] = useState(user.firstName);
  const [lastName, setLastName] = useState(user.lastName);
  const [mobile, setMobile] = useState(user.mobile);
  const [email, setEmail] = useState(user.email);
  const [travelStyle, setTravelStyle] = useState(user.travelStyle);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    dispatch(updateProfile({ firstName, lastName, mobile, email, travelStyle }));
    dispatch(showToast({ message: 'Profile updated successfully', tone: 'success' }));
  };

  const handleSignOut = () => {
    dispatch(logout());
    dispatch(showToast({ message: 'Signed out of TripUniverse', tone: 'info' }));
    navigate('/login');
  };

  const initials = `${user.firstName.charAt(0)}${user.lastName.charAt(0)}`.toUpperCase() || 'LX';

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      <div className="space-y-4 lg:col-span-4">
        <div className="rounded-3xl border border-[#E7E5F2] bg-white p-6">
          <div className="flex items-center gap-4">
            <div className="btn-brand-gradient flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl font-display text-xl font-bold text-white">
              {initials}
            </div>
            <div className="min-w-0">
              <h1 className="truncate font-display text-xl font-bold text-[#1B1446]">
                {user.firstName} {user.lastName}
              </h1>
              <p className="truncate text-xs text-[#5D5878]">{user.email}</p>
              <p className="mt-1 text-xs text-[#7C7796]">Member since {user.memberSince}</p>
            </div>
          </div>

          <div className="mt-6 grid grid-cols-3 divide-x divide-[#ECEAF6] rounded-2xl bg-[#F8F7FC] py-3">
            <div className="text-center px-1">
              <p className="font-mono text-lg font-bold text-[#1B1446] tabular-nums">
                {totalTripsCount}
              </p>
              <p className="text-[11px] text-[#6B6684]">Total Trips</p>
            </div>
            <div className="text-center px-1">
              <p className="font-mono text-lg font-bold text-emerald-700 tabular-nums">
                {confirmedTripsCount}
              </p>
              <p className="text-[11px] text-[#6B6684]">Confirmed</p>
            </div>
            <div className="text-center px-1">
              <p className="font-mono text-lg font-bold text-[#1B1446] tabular-nums">
                {savedCount}
              </p>
              <p className="text-[11px] text-[#6B6684]">Saved</p>
            </div>
          </div>

          <div className="mt-5 space-y-2">
            <Link
              to="/trips"
              className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium text-[#1B1446] hover:bg-[#F7F5FD]"
            >
              <Briefcase className="h-4 w-4 text-[#6C3FF5]" />
              My Trips &amp; Bookings
            </Link>
            <Link
              to="/saved"
              className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium text-[#1B1446] hover:bg-[#F7F5FD]"
            >
              <Bookmark className="h-4 w-4 text-[#6C3FF5]" />
              Saved Places &amp; Hotels
            </Link>
            <Link
              to="/"
              className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium text-[#1B1446] hover:bg-[#F7F5FD]"
            >
              <Play className="h-4 w-4 text-[#6C3FF5]" />
              Replay Travel Trip Intro
            </Link>
            <button
              type="button"
              onClick={handleSignOut}
              className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium text-rose-600 hover:bg-rose-50"
            >
              <LogOut className="h-4 w-4" />
              Sign Out
            </button>
          </div>
        </div>
      </div>

      <div className="lg:col-span-8">
        <form
          onSubmit={handleSave}
          className="rounded-3xl border border-[#E7E5F2] bg-white p-6 sm:p-8"
        >
          <h2 className="font-display text-xl font-bold text-[#1B1446]">Account Details</h2>
          <p className="mt-1 text-sm text-[#5D5878]">
            Updates are stored directly in your Redux state and synced across the app.
          </p>

          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="pf-first" className="mb-1.5 block text-xs font-semibold text-[#1B1446]">
                First Name
              </label>
              <input
                id="pf-first"
                type="text"
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                className="w-full rounded-xl border border-[#E2DDF0] px-3.5 py-2.5 text-sm text-[#1B1446] focus:border-[#6C3FF5] focus:outline-none"
              />
            </div>
            <div>
              <label htmlFor="pf-last" className="mb-1.5 block text-xs font-semibold text-[#1B1446]">
                Last Name
              </label>
              <input
                id="pf-last"
                type="text"
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                className="w-full rounded-xl border border-[#E2DDF0] px-3.5 py-2.5 text-sm text-[#1B1446] focus:border-[#6C3FF5] focus:outline-none"
              />
            </div>
            <div>
              <label htmlFor="pf-mobile" className="mb-1.5 block text-xs font-semibold text-[#1B1446]">
                Mobile Number ({user.countryCode})
              </label>
              <input
                id="pf-mobile"
                type="tel"
                value={mobile}
                onChange={(e) => setMobile(e.target.value)}
                className="w-full rounded-xl border border-[#E2DDF0] px-3.5 py-2.5 text-sm text-[#1B1446] focus:border-[#6C3FF5] focus:outline-none tabular-nums"
              />
            </div>
            <div>
              <label htmlFor="pf-email" className="mb-1.5 block text-xs font-semibold text-[#1B1446]">
                Email Address
              </label>
              <input
                id="pf-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-xl border border-[#E2DDF0] px-3.5 py-2.5 text-sm text-[#1B1446] focus:border-[#6C3FF5] focus:outline-none"
              />
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="pf-style" className="mb-1.5 block text-xs font-semibold text-[#1B1446]">
                Preferred Travel Style
              </label>
              <select
                id="pf-style"
                value={travelStyle}
                onChange={(e) => setTravelStyle(e.target.value)}
                className="w-full rounded-xl border border-[#E2DDF0] bg-white px-3.5 py-2.5 text-sm text-[#1B1446] focus:border-[#6C3FF5] focus:outline-none"
              >
                <option value="Heritage & City Breaks">Heritage &amp; City Breaks</option>
                <option value="Coastal & Leisure">Coastal &amp; Leisure</option>
                <option value="Mountain Treks">Mountain Treks</option>
                <option value="Culinary & Markets">Culinary &amp; Markets</option>
                <option value="Family Escapes">Family Escapes</option>
              </select>
            </div>
          </div>

          <div className="mt-6 flex items-center justify-end gap-3">
            <button
              type="submit"
              className="btn-brand-gradient inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold text-white"
            >
              <Check className="h-4 w-4" />
              Save Changes
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
