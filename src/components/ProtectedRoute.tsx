import React, { useEffect } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { checkSession, logoutUser } from '../store/slices/authSlice';
import { showToast } from '../store/slices/uiSlice';

interface ProtectedRouteProps {
  children: React.ReactNode;
}

const MAX_TIMEOUT_MS = 2_147_483_647;

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children }) => {
  const dispatch = useAppDispatch();
  const { isAuthenticated, sessionChecked, expiresAt } = useAppSelector((state) => state.auth);
  const location = useLocation();

  useEffect(() => {
    if (!sessionChecked) {
      void dispatch(checkSession());
    }
  }, [sessionChecked, dispatch]);

  useEffect(() => {
    if (!isAuthenticated) return;

    const expireSession = () => {
      void dispatch(logoutUser());
      dispatch(
        showToast({
          message: 'Session expired. Please log in again.',
          tone: 'warning',
        }),
      );
    };

    const isExpiredNow = () => expiresAt !== null && Date.now() >= expiresAt;

    if (isExpiredNow()) {
      expireSession();
      return;
    }

    let timerId: number | undefined;
    const scheduleCheck = () => {
      if (timerId !== undefined) {
        window.clearTimeout(timerId);
        timerId = undefined;
      }
      if (expiresAt === null) return;
      const remaining = expiresAt - Date.now();
      if (remaining <= 0) {
        expireSession();
        return;
      }
      timerId = window.setTimeout(
        () => {
          if (isExpiredNow()) {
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
      if (isExpiredNow()) {
        expireSession();
      } else {
        void dispatch(checkSession());
      }
    };

    window.addEventListener('focus', handleVisibilityOrFocus);
    document.addEventListener('visibilitychange', handleVisibilityOrFocus);

    return () => {
      if (timerId !== undefined) window.clearTimeout(timerId);
      window.removeEventListener('focus', handleVisibilityOrFocus);
      document.removeEventListener('visibilitychange', handleVisibilityOrFocus);
    };
  }, [isAuthenticated, expiresAt, dispatch]);

  if (!sessionChecked) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F7F7FB]">
        <Loader2 className="h-7 w-7 animate-spin text-[#6C3FF5]" />
      </div>
    );
  }

  if (!isAuthenticated || (expiresAt !== null && Date.now() >= expiresAt)) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return <>{children}</>;
};
