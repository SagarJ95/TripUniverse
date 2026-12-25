import React, { useEffect } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import {
  getJwtExpiryMs,
  isJwtExpired,
  isJwtFormat,
  logout,
  normalizeToken,
} from '../store/slices/authSlice';
import { showToast } from '../store/slices/uiSlice';

interface ProtectedRouteProps {
  children: React.ReactNode;
}

const MAX_TIMEOUT_MS = 2_147_483_647;

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children }) => {
  const dispatch = useAppDispatch();
  const { isAuthenticated, token } = useAppSelector((state) => state.auth);
  const location = useLocation();
  const cleanToken = normalizeToken(token);
  const hasValidToken = isAuthenticated && isJwtFormat(cleanToken);
  const expired = hasValidToken && isJwtExpired(cleanToken);

  useEffect(() => {
    if (!hasValidToken) return;

    const expireSession = () => {
      dispatch(logout());
      dispatch(
        showToast({
          message: 'Session expired. Please log in again.',
          tone: 'warning',
        }),
      );
    };

    if (isJwtExpired(cleanToken)) {
      expireSession();
      return;
    }

    const expiryMs = getJwtExpiryMs(cleanToken);
    let timerId: number | undefined;

    const scheduleCheck = () => {
      if (timerId !== undefined) {
        window.clearTimeout(timerId);
        timerId = undefined;
      }
      if (expiryMs === null) return;
      const remaining = expiryMs - Date.now();
      if (remaining <= 0) {
        expireSession();
        return;
      }
      timerId = window.setTimeout(
        () => {
          if (isJwtExpired(cleanToken)) {
            expireSession();
          } else {
            scheduleCheck();
          }
        },
        Math.min(remaining, MAX_TIMEOUT_MS),
      );
    };

    scheduleCheck();

    const handleVisibilityOrFocus = () => {
      if (document.visibilityState === 'hidden') return;
      if (isJwtExpired(cleanToken)) {
        expireSession();
      } else {
        scheduleCheck();
      }
    };

    window.addEventListener('focus', handleVisibilityOrFocus);
    document.addEventListener('visibilitychange', handleVisibilityOrFocus);

    return () => {
      if (timerId !== undefined) window.clearTimeout(timerId);
      window.removeEventListener('focus', handleVisibilityOrFocus);
      document.removeEventListener('visibilitychange', handleVisibilityOrFocus);
    };
  }, [hasValidToken, cleanToken, dispatch]);

  if (!hasValidToken || expired) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return <>{children}</>;
};
