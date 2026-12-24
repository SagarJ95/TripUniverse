import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  User,
  UserPlus,
  Smartphone,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  HelpCircle,
  Loader2,
} from 'lucide-react';
import { AuthBackdrop } from '../components/AuthBackdrop';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { clearAuthError, loginUser } from '../store/slices/authSlice';
import { showToast } from '../store/slices/uiSlice';

export const LoginPage: React.FC = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const { isAuthenticated, token, loading, error: authError } = useAppSelector(
    (state) => state.auth,
  );

  const locationState = location.state as {
    from?: { pathname?: string };
    mobile?: string;
  } | null;
  const returnTo = locationState?.from?.pathname || '/home';

  const [countryCode, setCountryCode] = useState('+91');
  const [mobile, setMobile] = useState(locationState?.mobile ?? '');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [forgotOpen, setForgotOpen] = useState(false);
  const [validationError, setValidationError] = useState('');

  useEffect(() => {
    dispatch(clearAuthError());
  }, [dispatch]);

  useEffect(() => {
    if (isAuthenticated && token) {
      navigate(returnTo, { replace: true });
    }
  }, [isAuthenticated, token, navigate, returnTo]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanedMobile = mobile.trim();
    if (!cleanedMobile) {
      setValidationError('Please enter your mobile number.');
      return;
    }
    if (!password) {
      setValidationError('Please enter your password.');
      return;
    }
    setValidationError('');

    const resultAction = await dispatch(
      loginUser({
        mobile: cleanedMobile,
        password,
        countryCode,
      }),
    );

    if (loginUser.fulfilled.match(resultAction)) {
      dispatch(
        showToast({
          message: resultAction.payload.message || 'Signed in to TripUniverse',
          tone: 'success',
        }),
      );
      navigate(returnTo, { replace: true });
    }
  };

  const displayError = validationError || authError;

  return (
    <AuthBackdrop>
      {/* Segmented Login / Sign Up Switch */}
      <div className="mb-6 grid grid-cols-2 gap-2.5">
        <span className="btn-brand-gradient flex items-center justify-center gap-2 rounded-xl py-2.5 text-sm font-semibold text-white">
          <User className="h-4 w-4" />
          Login
        </span>
        <Link
          to="/signup"
          className="flex items-center justify-center gap-2 rounded-xl border border-[#DDD8EE] bg-white/70 py-2.5 text-sm font-medium text-[#1B1446] transition-colors hover:bg-white"
        >
          <UserPlus className="h-4 w-4" />
          Sign Up
        </Link>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label
            htmlFor="login-mobile"
            className="mb-1.5 flex items-center gap-2 text-sm font-semibold text-[#1B1446]"
          >
            <Smartphone className="h-4 w-4 text-[#6C3FF5]" />
            Mobile No.
          </label>
          <div className="flex items-center rounded-xl border border-[#E2DDF0] bg-white px-3 focus-within:border-[#6C3FF5] focus-within:ring-2 focus-within:ring-[#6C3FF5]/15">
            <Smartphone className="h-4 w-4 shrink-0 text-[#8B85A6]" />
            <input
              id="login-mobile"
              type="tel"
              value={mobile}
              onChange={(e) => {
                setMobile(e.target.value);
                if (validationError) setValidationError('');
                if (authError) dispatch(clearAuthError());
              }}
              placeholder="Enter your mobile number"
              autoComplete="tel"
              className="w-full bg-transparent px-2.5 py-3 text-sm text-[#1B1446] placeholder:text-[#9690AE] focus:outline-none tabular-nums"
              disabled={loading}
            />
            <select
              aria-label="Country code"
              value={countryCode}
              onChange={(e) => setCountryCode(e.target.value)}
              disabled={loading}
              className="shrink-0 bg-transparent text-sm font-medium text-[#1B1446] focus:outline-none"
            >
              <option value="+91">+91</option>
              <option value="+1">+1</option>
              <option value="+44">+44</option>
              <option value="+971">+971</option>
            </select>
          </div>
        </div>

        <div>
          <label
            htmlFor="login-password"
            className="mb-1.5 flex items-center gap-2 text-sm font-semibold text-[#1B1446]"
          >
            <Lock className="h-4 w-4 text-[#6C3FF5]" />
            Password
          </label>
          <div className="flex items-center rounded-xl border border-[#E2DDF0] bg-white px-3 focus-within:border-[#6C3FF5] focus-within:ring-2 focus-within:ring-[#6C3FF5]/15">
            <Lock className="h-4 w-4 shrink-0 text-[#8B85A6]" />
            <input
              id="login-password"
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                if (validationError) setValidationError('');
                if (authError) dispatch(clearAuthError());
              }}
              placeholder="Enter your password"
              autoComplete="current-password"
              className="w-full bg-transparent px-2.5 py-3 text-sm text-[#1B1446] placeholder:text-[#9690AE] focus:outline-none"
              disabled={loading}
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              className="p-1 text-[#6B6684] hover:text-[#1B1446]"
            >
              {showPassword ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
            </button>
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="button"
            onClick={() => setForgotOpen((prev) => !prev)}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#5D5878] hover:text-[#6C3FF5]"
          >
            <HelpCircle className="h-3.5 w-3.5" />
            Forgot Password?
          </button>
        </div>

        {forgotOpen && (
          <div className="rounded-xl border border-[#DDD6FE] bg-[#F5F3FF] p-3 text-xs text-[#3B2A7A]">
            Sign in with your registered mobile number and password, or register a new account on the Sign Up tab.
          </div>
        )}

        {displayError && (
          <div
            className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2.5 text-xs font-medium text-rose-700"
            role="alert"
          >
            {displayError}
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="btn-brand-gradient flex w-full items-center justify-center gap-2 rounded-xl py-3 text-sm font-semibold text-white disabled:opacity-65 disabled:cursor-not-allowed"
        >
          {loading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Signing in...
            </>
          ) : (
            <>
              Login
              <ArrowRight className="h-4 w-4" />
            </>
          )}
        </button>
      </form>

      <p className="mt-5 text-center text-xs text-[#5D5878]">
        Don&apos;t have an account?{' '}
        <Link to="/signup" className="font-semibold text-[#6C3FF5] hover:underline">
          Sign Up
        </Link>
      </p>
      <p className="mt-2 text-center text-[11px] text-[#7A7494]">
        <Link to="/" className="hover:text-[#1B1446] hover:underline">
          Watch Travel Trip Intro
        </Link>
      </p>
    </AuthBackdrop>
  );
};
