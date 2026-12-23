import React, { useEffect, useState } from 'react';
import { KitabOraLogo } from './KitabOraLogo';

export function BookSplashLoader() {
  const [visible, setVisible] = useState(true);
  const [fading, setFading] = useState(false);

  useEffect(() => {
    const t1 = window.setTimeout(() => setFading(true), 680);
    const t2 = window.setTimeout(() => setVisible(false), 980);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, []);

  if (!visible) return null;

  return (
    <div
      aria-live="polite"
      aria-label="Kitablar Aləmi hazırlanır"
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#171923] text-white transition-opacity duration-300 ${
        fading ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      <div
        className="absolute w-72 h-72 rounded-full pointer-events-none"
        style={{
          background: 'radial-gradient(circle, rgba(16,185,129,0.24) 0%, rgba(23,25,35,0) 70%)',
        }}
      />

      <div className="relative flex flex-col items-center">
        <div className="relative w-32 h-24 mb-5 flex items-center justify-center">
          <svg
            viewBox="0 0 120 84"
            className="w-32 h-24 overflow-visible"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <rect
              x="60"
              y="14"
              width="48"
              height="60"
              rx="6"
              fill="#059669"
              stroke="#34D399"
              strokeWidth="1.5"
            />
            <rect
              x="61"
              y="17"
              width="44"
              height="54"
              rx="4"
              fill="#FFFFFF"
              stroke="#E4E7EC"
              strokeWidth="0.8"
            />
            <line x1="68" y1="28" x2="98" y2="28" stroke="#9BA3B4" strokeOpacity="0.5" strokeWidth="1.2" />
            <line x1="68" y1="36" x2="95" y2="36" stroke="#9BA3B4" strokeOpacity="0.5" strokeWidth="1.2" />
            <line x1="68" y1="44" x2="98" y2="44" stroke="#9BA3B4" strokeOpacity="0.5" strokeWidth="1.2" />
            <line x1="68" y1="52" x2="90" y2="52" stroke="#9BA3B4" strokeOpacity="0.5" strokeWidth="1.2" />

            <g className="kitab-page-turn">
              <rect
                x="60"
                y="17"
                width="43"
                height="54"
                rx="4"
                fill="#F4F5F7"
                stroke="#E4E7EC"
                strokeWidth="0.9"
              />
            </g>

            <g className="kitab-cover-left">
              <rect
                x="60"
                y="14"
                width="48"
                height="60"
                rx="6"
                fill="#112A24"
                stroke="#059669"
                strokeWidth="1.5"
              />
            </g>

            <rect x="57" y="13" width="6" height="62" rx="3" fill="#171923" stroke="#10B981" strokeWidth="1.3" />
          </svg>
        </div>

        <div className="kitab-emblem-fade flex flex-col items-center gap-2">
          <KitabOraLogo variant="full" tone="light" />
          <p className="text-sm text-white/75 tracking-wide mt-1">
            Kitablar Aləmi hazırlanır...
          </p>
        </div>
      </div>
    </div>
  );
}

export function BookCardSkeleton() {
  return (
    <div className="bg-white dark:bg-[#171A22] rounded-2xl border border-[#E4E7EC] dark:border-[#262B38] p-4 animate-pulse">
      <div className="aspect-[3/4] rounded-xl bg-[#ECEEF2] dark:bg-[#222634] mb-4" />
      <div className="h-3 rounded bg-[#ECEEF2] dark:bg-[#222634] w-1/2 mb-2" />
      <div className="h-5 rounded bg-[#ECEEF2] dark:bg-[#222634] w-4/5 mb-3" />
      <div className="h-4 rounded bg-[#ECEEF2] dark:bg-[#222634] w-1/3" />
    </div>
  );
}

export function AuthorCardSkeleton() {
  return (
    <div className="bg-white dark:bg-[#171A22] rounded-2xl border border-[#E4E7EC] dark:border-[#262B38] p-5 animate-pulse">
      <div className="w-24 h-24 rounded-full bg-[#ECEEF2] dark:bg-[#222634] mx-auto mb-4" />
      <div className="h-5 rounded bg-[#ECEEF2] dark:bg-[#222634] w-2/3 mx-auto mb-2" />
      <div className="h-3 rounded bg-[#ECEEF2] dark:bg-[#222634] w-1/3 mx-auto mb-4" />
      <div className="h-3 rounded bg-[#ECEEF2] dark:bg-[#222634] w-full mb-1.5" />
      <div className="h-3 rounded bg-[#ECEEF2] dark:bg-[#222634] w-4/5 mx-auto" />
    </div>
  );
}
