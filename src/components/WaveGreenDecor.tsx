import React from 'react';

interface WaveGreenDecorProps {
  variant?: 'hero' | 'card' | 'banner';
  className?: string;
}

export function WaveGreenDecor({
  variant = 'hero',
  className = '',
}: WaveGreenDecorProps) {
  if (variant === 'card') {
    return (
      <svg
        aria-hidden="true"
        viewBox="0 0 420 220"
        preserveAspectRatio="none"
        className={`absolute inset-0 w-full h-full pointer-events-none select-none ${className}`}
      >
        <defs>
          <linearGradient id="waveCardGrad1" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#34D399" stopOpacity="0.24" />
            <stop offset="50%" stopColor="#10B981" stopOpacity="0.14" />
            <stop offset="100%" stopColor="#2DD4BF" stopOpacity="0.22" />
          </linearGradient>
          <linearGradient id="waveCardGrad2" x1="100%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#6EE7B7" stopOpacity="0.18" />
            <stop offset="100%" stopColor="#0D9488" stopOpacity="0.06" />
          </linearGradient>
        </defs>
        <path
          d="M0 148 C 72 112, 138 178, 224 134 C 304 94, 362 146, 420 108 L 420 220 L 0 220 Z"
          fill="url(#waveCardGrad1)"
        />
        <path
          d="M0 176 C 95 142, 165 204, 262 162 C 335 130, 384 168, 420 146 L 420 220 L 0 220 Z"
          fill="url(#waveCardGrad2)"
        />
        <path
          d="M-10 92 C 74 56, 152 126, 246 84 C 324 48, 378 96, 430 68"
          fill="none"
          stroke="#A7F3D0"
          strokeOpacity="0.28"
          strokeWidth="1.6"
        />
        <path
          d="M-10 124 C 82 90, 158 152, 250 112 C 332 76, 386 122, 430 96"
          fill="none"
          stroke="#5EEAD4"
          strokeOpacity="0.22"
          strokeWidth="1.2"
        />
      </svg>
    );
  }

  if (variant === 'banner') {
    return (
      <svg
        aria-hidden="true"
        viewBox="0 0 1200 360"
        preserveAspectRatio="none"
        className={`absolute inset-0 w-full h-full pointer-events-none select-none ${className}`}
      >
        <defs>
          <linearGradient id="waveBannerGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#10B981" stopOpacity="0.18" />
            <stop offset="55%" stopColor="#059669" stopOpacity="0.08" />
            <stop offset="100%" stopColor="#14B8A6" stopOpacity="0.2" />
          </linearGradient>
        </defs>
        <path
          d="M0 245 C 210 175, 410 295, 650 220 C 870 150, 1040 245, 1200 185 L 1200 360 L 0 360 Z"
          fill="url(#waveBannerGrad)"
        />
        <path
          d="M0 288 C 240 232, 455 330, 710 264 C 920 210, 1080 292, 1200 242 L 1200 360 L 0 360 Z"
          fill="#059669"
          fillOpacity="0.12"
        />
        <path
          d="M0 198 C 235 128, 435 245, 680 170 C 895 104, 1055 190, 1200 138"
          fill="none"
          stroke="#34D399"
          strokeOpacity="0.22"
          strokeWidth="1.8"
        />
        <path
          d="M0 228 C 230 162, 445 276, 692 204 C 905 142, 1068 220, 1200 172"
          fill="none"
          stroke="#2DD4BF"
          strokeOpacity="0.15"
          strokeWidth="1.2"
        />
      </svg>
    );
  }

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 1440 620"
      preserveAspectRatio="none"
      className={`absolute inset-0 w-full h-full pointer-events-none select-none ${className}`}
    >
      <defs>
        <linearGradient id="waveHeroFill1" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#10B981" stopOpacity="0.18" />
          <stop offset="50%" stopColor="#059669" stopOpacity="0.09" />
          <stop offset="100%" stopColor="#14B8A6" stopOpacity="0.22" />
        </linearGradient>
        <linearGradient id="waveHeroFill2" x1="100%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#34D399" stopOpacity="0.14" />
          <stop offset="100%" stopColor="#047857" stopOpacity="0.05" />
        </linearGradient>
      </defs>
      <path
        d="M0 430 C 260 320, 510 495, 810 385 C 1075 288, 1265 420, 1440 340 L 1440 620 L 0 620 Z"
        fill="url(#waveHeroFill1)"
      />
      <path
        d="M0 495 C 290 405, 560 560, 860 462 C 1110 380, 1295 495, 1440 428 L 1440 620 L 0 620 Z"
        fill="url(#waveHeroFill2)"
      />
      <path
        d="M-20 355 C 250 250, 520 420, 820 310 C 1090 210, 1280 345, 1460 265"
        fill="none"
        stroke="#34D399"
        strokeOpacity="0.22"
        strokeWidth="2"
      />
      <path
        d="M-20 398 C 265 295, 535 462, 835 352 C 1105 254, 1295 385, 1460 308"
        fill="none"
        stroke="#2DD4BF"
        strokeOpacity="0.16"
        strokeWidth="1.4"
      />
    </svg>
  );
}
