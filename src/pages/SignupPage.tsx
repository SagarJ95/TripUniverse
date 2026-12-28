import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { User, UserPlus, Smartphone, Lock, Mail, Eye, EyeOff, Loader2 } from 'lucide-react';
import { AuthBackdrop } from '../components/AuthBackdrop';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { clearAuthError, signupUser } from '../store/slices/authSlice';
import { showToast } from '../store/slices/uiSlice';

export const SignupPage: React.FC = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { loading, error: authError } = useAppSelector((state) => state.auth);

  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [countryCode, setCountryCode] = useState('+91');
  const [mobile, setMobile] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [validationError, setValidationError] = useState('');

  useEffect(() => {
    dispatch(clearAuthError());
  }, [dispatch]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!firstName.trim() || !lastName.trim() || !mobile.trim() || !email.trim()) {
      setValidationError('Please complete your first name, last name, mobile number, and email.');
      return;
    }
    if (password.length < 6) {
      setValidationError('Password must be at least 6 characters.');
      return;
    }
    if (password !== confirmPassword) {
      setValidationError('Passwords do not match.');
      return;
    }
    setValidationError('');

    const resultAction = await dispatch(
      signupUser({
        first_name: firstName.trim(),
        last_name: lastName.trim(),
        email: email.trim(),
        mobile: mobile.trim(),
        password,
        confirm_password: confirmPassword,
        countryCode,
      }),
    );

    if (signupUser.fulfilled.match(resultAction)) {
      if (resultAction.payload.hasSession) {
        dispatch(
          showToast({
            message: resultAction.payload.message || `Welcome, ${firstName.trim()}!`,
            tone: 'success',
          }),
        );
        navigate('/home', { replace: true });
      } else {
        dispatch(
          showToast({
            message: 'Account created! Please log in to continue.',
            tone: 'success',
          }),
        );
        navigate('/login', {
          replace: true,
          state: { email: email.trim(), from: { pathname: '/home' } },
        });
      }
    }
  };

  const displayError = validationError || authError;

  return (
    <AuthBackdrop>
      <div className="mb-5 grid grid-cols-2 gap-2.5">
        <Link
          to="/login"
          className="flex items-center justify-center gap-2 rounded-xl border border-[#DDD8EE] bg-white/70 py-2.5 text-sm font-medium text-[#1B1446] transition-colors hover:bg-white"
        >
          <User className="h-4 w-4" />
          Login
        </Link>
        <span className="btn-brand-gradient flex items-center justify-center gap-2 rounded-xl py-2.5 text-sm font-semibold text-white">
          <UserPlus className="h-4 w-4" />
          Sign Up
        </span>
      </div>

      <form onSubmit={handleSubmit} className="space-y-3">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label htmlFor="su-first" className="mb-1 block text-xs font-semibold text-[#1B1446]">
              First Name
            </label>
            <div className="flex items-center rounded-xl border border-[#E2DDF0] bg-white px-3 focus-within:border-[#6C3FF5]">
              <User className="h-4 w-4 shrink-0 text-[#8B85A6]" />
              <input
                id="su-first"
                type="text"
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                placeholder="First name"
                disabled={loading}
                className="w-full bg-transparent px-2 py-2.5 text-sm text-[#1B1446] placeholder:text-[#9690AE] focus:outline-none"
              />
            </div>
          </div>
          <div>
            <label htmlFor="su-last" className="mb-1 block text-xs font-semibold text-[#1B1446]">
              Last Name
            </label>
            <div className="flex items-center rounded-xl border border-[#E2DDF0] bg-white px-3 focus-within:border-[#6C3FF5]">
              <User className="h-4 w-4 shrink-0 text-[#8B85A6]" />
              <input
                id="su-last"
                type="text"
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                placeholder="Last name"
                disabled={loading}
                className="w-full bg-transparent px-2 py-2.5 text-sm text-[#1B1446] placeholder:text-[#9690AE] focus:outline-none"
              />
            </div>
          </div>
        </div>

        <div>
          <label htmlFor="su-mobile" className="mb-1 block text-xs font-semibold text-[#1B1446]">
            Mobile No.
          </label>
          <div className="flex items-center rounded-xl border border-[#E2DDF0] bg-white px-3 focus-within:border-[#6C3FF5]">
            <Smartphone className="h-4 w-4 shrink-0 text-[#8B85A6]" />
            <input
              id="su-mobile"
              type="tel"
              value={mobile}
              onChange={(e) => setMobile(e.target.value)}
              placeholder="Enter your mobile number"
              disabled={loading}
              className="w-full bg-transparent px-2 py-2.5 text-sm text-[#1B1446] placeholder:text-[#9690AE] focus:outline-none tabular-nums"
            />
            <select
              aria-label="Country code"
              value={countryCode}
              onChange={(e) => setCountryCode(e.target.value)}
              disabled={loading}
              className="bg-transparent text-sm font-medium text-[#1B1446] focus:outline-none"
            >
              <option value="+91">+91</option>
              <option value="+1">+1</option>
              <option value="+44">+44</option>
              <option value="+971">+971</option>
            </select>
          </div>
        </div>

        <div>
          <label htmlFor="su-email" className="mb-1 block text-xs font-semibold text-[#1B1446]">
            Email
          </label>
          <div className="flex items-center rounded-xl border border-[#E2DDF0] bg-white px-3 focus-within:border-[#6C3FF5]">
            <Mail className="h-4 w-4 shrink-0 text-[#8B85A6]" />
            <input
              id="su-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email address"
              disabled={loading}
              className="w-full bg-transparent px-2 py-2.5 text-sm text-[#1B1446] placeholder:text-[#9690AE] focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label htmlFor="su-password" className="mb-1 block text-xs font-semibold text-[#1B1446]">
            Password
          </label>
          <div className="flex items-center rounded-xl border border-[#E2DDF0] bg-white px-3 focus-within:border-[#6C3FF5]">
            <Lock className="h-4 w-4 shrink-0 text-[#8B85A6]" />
            <input
              id="su-password"
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              disabled={loading}
              autoComplete="new-password"
              className="w-full bg-transparent px-2 py-2.5 text-sm text-[#1B1446] placeholder:text-[#9690AE] focus:outline-none"
            />
            <button
              type="button"
              onClick={() => setShowPassword((p) => !p)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              className="p-1 text-[#6B6684]"
            >
              {showPassword ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
            </button>
          </div>
        </div>

        <div>
          <label htmlFor="su-confirm" className="mb-1 block text-xs font-semibold text-[#1B1446]">
            Confirm Password
          </label>
          <div className="flex items-center rounded-xl border border-[#E2DDF0] bg-white px-3 focus-within:border-[#6C3FF5]">
            <Lock className="h-4 w-4 shrink-0 text-[#8B85A6]" />
            <input
              id="su-confirm"
              type={showPassword ? 'text' : 'password'}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Re-enter your password"
              disabled={loading}
              autoComplete="new-password"
              className="w-full bg-transparent px-2 py-2.5 text-sm text-[#1B1446] placeholder:text-[#9690AE] focus:outline-none"
            />
          </div>
        </div>

        {displayError && (
          <div
            className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700"
            role="alert"
          >
            {displayError}
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="btn-brand-gradient mt-2 flex w-full items-center justify-center gap-2 rounded-xl py-3 text-sm font-semibold text-white disabled:opacity-65 disabled:cursor-not-allowed"
        >
          {loading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Creating account...
            </>
          ) : (
            'Sign Up'
          )}
        </button>
      </form>

      <p className="mt-4 text-center text-xs text-[#5D5878]">
        Already have an account?{' '}
        <Link to="/login" className="font-semibold text-[#6C3FF5] hover:underline">
          Login
        </Link>
      </p>
    </AuthBackdrop>
  );
};
