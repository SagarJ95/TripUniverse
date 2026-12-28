import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  LogOut,
  Play,
  Briefcase,
  Bookmark,
  Check,
  Loader2,
  AlertCircle,
  Lock,
} from 'lucide-react';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import {
  fetchUserDetails,
  logoutUser,
  updateUserDetails,
} from '../store/slices/authSlice';
import { fetchMyTrips } from '../store/slices/tripSlice';
import { showToast } from '../store/slices/uiSlice';
import { getEffectiveTripStatus } from '../services/myTripsApi';

export const ProfilePage: React.FC = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { user, profileLoading, profileSaving, profileError } = useAppSelector(
    (state) => state.auth,
  );
  const { remoteTrips, remoteTripsLoaded, remoteTripsLoading, tripStatusOverrides } =
    useAppSelector((state) => state.trips);
  const savedCount = useAppSelector((state) => state.saved.items.length);

  const [firstName, setFirstName] = useState(user.firstName);
  const [lastName, setLastName] = useState(user.lastName);
  const [mobile, setMobile] = useState(user.mobile);
  const [email, setEmail] = useState(user.email);

  useEffect(() => {
    void dispatch(fetchUserDetails());
  }, [dispatch]);

  useEffect(() => {
    setFirstName(user.firstName);
    setLastName(user.lastName);
    setMobile(user.mobile);
    setEmail(user.email);
  }, [user.firstName, user.lastName, user.mobile, user.email]);

  useEffect(() => {
    if (!remoteTripsLoaded && !remoteTripsLoading) {
      void dispatch(fetchMyTrips());
    }
  }, [dispatch, remoteTripsLoaded, remoteTripsLoading]);

  const totalTripsCount = remoteTrips.length;
  const confirmedTripsCount = remoteTrips.filter(
    (trip, idx) => getEffectiveTripStatus(trip, idx, tripStatusOverrides) === '2',
  ).length;

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!firstName.trim()) {
      dispatch(showToast({ message: 'Please enter your first name.', tone: 'warning' }));
      return;
    }
    if (!mobile.trim()) {
      dispatch(showToast({ message: 'Please enter your mobile number.', tone: 'warning' }));
      return;
    }

    const result = await dispatch(
      updateUserDetails({
        first_name: firstName.trim(),
        last_name: lastName.trim(),
        email: email.trim(),
        mobile: mobile.trim(),
      }),
    );

    if (updateUserDetails.fulfilled.match(result)) {
      dispatch(
        showToast({
          message: result.payload.message || 'Profile updated successfully',
          tone: 'success',
        }),
      );
    } else if (updateUserDetails.rejected.match(result)) {
      dispatch(
        showToast({
          message: result.payload || 'Failed to update profile.',
          tone: 'warning',
        }),
      );
    }
  };

  const handleSignOut = async () => {
    await dispatch(logoutUser());
    dispatch(showToast({ message: 'Signed out of TripUniverse', tone: 'info' }));
    navigate('/login');
  };

  const initials = `${user.firstName.charAt(0)}${user.lastName.charAt(0)}`.toUpperCase() || 'TU';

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
            <div className="px-1 text-center">
              <p className="font-mono text-lg font-bold text-[#1B1446] tabular-nums">
                {totalTripsCount}
              </p>
              <p className="text-[11px] text-[#6B6684]">Total Trips</p>
            </div>
            <div className="px-1 text-center">
              <p className="font-mono text-lg font-bold text-emerald-700 tabular-nums">
                {confirmedTripsCount}
              </p>
              <p className="text-[11px] text-[#6B6684]">Confirmed</p>
            </div>
            <div className="px-1 text-center">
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
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-xl font-bold text-[#1B1446]">Account Details</h2>
              <p className="mt-1 text-sm text-[#5D5878]">
                View and update your account details synced with your profile.
              </p>
            </div>
            {profileLoading && (
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#6C3FF5]">
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                Loading details…
              </span>
            )}
          </div>

          {profileError && (
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-rose-900">
              <div className="flex items-start gap-2 text-xs">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
                <span>{profileError}</span>
              </div>
              <button
                type="button"
                onClick={() => void dispatch(fetchUserDetails())}
                className="rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-rose-700"
              >
                Retry
              </button>
            </div>
          )}

          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="pf-first" className="mb-1.5 block text-xs font-semibold text-[#1B1446]">
                First Name
              </label>
              <input
                id="pf-first"
                type="text"
                value={firstName}
                disabled={profileSaving}
                onChange={(e) => setFirstName(e.target.value)}
                className="w-full rounded-xl border border-[#E2DDF0] px-3.5 py-2.5 text-sm text-[#1B1446] focus:border-[#6C3FF5] focus:outline-none disabled:opacity-65"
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
                disabled={profileSaving}
                onChange={(e) => setLastName(e.target.value)}
                className="w-full rounded-xl border border-[#E2DDF0] px-3.5 py-2.5 text-sm text-[#1B1446] focus:border-[#6C3FF5] focus:outline-none disabled:opacity-65"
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
                disabled={profileSaving}
                onChange={(e) => setMobile(e.target.value)}
                className="w-full rounded-xl border border-[#E2DDF0] px-3.5 py-2.5 text-sm text-[#1B1446] focus:border-[#6C3FF5] focus:outline-none tabular-nums disabled:opacity-65"
              />
            </div>
            <div>
              <label
                htmlFor="pf-email"
                className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-[#1B1446]"
              >
                Email Address
                <Lock className="h-3 w-3 text-[#7C7796]" />
              </label>
              <input
                id="pf-email"
                type="email"
                value={email}
                disabled
                readOnly
                aria-disabled="true"
                className="w-full cursor-not-allowed rounded-xl border border-[#E2DDF0] bg-[#F4F2FA] px-3.5 py-2.5 text-sm text-[#6B6684] focus:outline-none"
              />
              <p className="mt-1 text-[11px] text-[#7C7796]">Email address cannot be changed.</p>
            </div>
          </div>

          <div className="mt-6 flex items-center justify-end gap-3">
            <button
              type="submit"
              disabled={profileSaving || profileLoading}
              className="btn-brand-gradient inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-65"
            >
              {profileSaving ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Saving…
                </>
              ) : (
                <>
                  <Check className="h-4 w-4" />
                  Save Changes
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
