import React from 'react';
import { Moon } from 'lucide-react';

interface AuthBackdropProps {
  children: React.ReactNode;
}

export const AuthBackdrop: React.FC<AuthBackdropProps> = ({ children }) => {
  return (
    <div className="relative min-h-screen w-full overflow-hidden bg-[#1D214A] flex flex-col items-center justify-center px-4 py-10">
      {/* Twilight sky and mountain lake backdrop */}
      <svg
        viewBox="0 0 1440 900"
        preserveAspectRatio="xMidYMid slice"
        className="pointer-events-none absolute inset-0 h-full w-full"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="auth-sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#1B1F49" />
            <stop offset="38%" stopColor="#434785" />
            <stop offset="62%" stopColor="#A98BB8" />
            <stop offset="76%" stopColor="#E6B9B4" />
            <stop offset="100%" stopColor="#2A2756" />
          </linearGradient>
          <linearGradient id="auth-lake" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#706EA6" />
            <stop offset="45%" stopColor="#3E3B72" />
            <stop offset="100%" stopColor="#1D1A3B" />
          </linearGradient>
        </defs>
        <rect width="1440" height="900" fill="url(#auth-sky)" />
        <ellipse cx="300" cy="180" rx="180" ry="22" fill="#D8B4FE" opacity="0.16" />
        <ellipse cx="1140" cy="240" rx="220" ry="26" fill="#FDE68A" opacity="0.12" />
        <path
          d="M0 540 L180 440 L340 495 L560 400 L780 510 L980 430 L1220 480 L1440 390 L1440 600 L0 600 Z"
          fill="#2B2E60"
          opacity="0.72"
        />
        <rect y="560" width="1440" height="340" fill="url(#auth-lake)" />
        <path
          d="M0 560 L120 490 L260 560 Z M1180 560 L1320 460 L1440 560 Z"
          fill="#1A1838"
        />
        <ellipse cx="720" cy="610" rx="340" ry="22" fill="#F5D0FE" opacity="0.14" />
        <circle cx="145" cy="760" r="10" fill="#8B5CF6" opacity="0.5" />
        <circle cx="1290" cy="740" r="12" fill="#818CF8" opacity="0.45" />
      </svg>

      <div className="relative z-10 w-full max-w-md">
        <div className="mb-6 flex flex-col items-center text-center">
          <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full border border-white/25 bg-white/10 backdrop-blur-md">
            <Moon className="h-7 w-7 text-[#E9D5FF]" strokeWidth={1.8} />
          </div>
          <h1 className="font-display text-4xl font-semibold tracking-tight text-white">
            Welcome Back
          </h1>
          <p className="mt-2 text-sm text-white/80">
            Sign in to continue or create an account
          </p>
        </div>

        <div className="rounded-[28px] border border-white/35 bg-white/82 p-6 sm:p-7 shadow-[0_24px_60px_-16px_rgba(16,12,48,0.55)] backdrop-blur-xl">
          {children}
        </div>
      </div>
    </div>
  );
};
