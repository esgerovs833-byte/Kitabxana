import React from 'react';

interface KitabOraLogoProps {
  variant?: 'full' | 'compact' | 'emblem';
  tone?: 'light' | 'dark';
  className?: string;
}

export function KitabOraLogo({
  variant = 'full',
  tone = 'light',
  className = '',
}: KitabOraLogoProps) {
  const textColor =
    tone === 'light'
      ? 'text-white'
      : 'text-[#161922] dark:text-[#F3F5F9]';

  const emblemSvg = (
    <span
      className="relative inline-flex items-center justify-center rounded-xl text-white shadow-sm shrink-0 w-9 h-9 overflow-hidden"
      style={{
        background:
          'linear-gradient(135deg, #065F46 0%, #059669 48%, #10B981 78%, #0D9488 100%)',
      }}
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 32 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-9 h-9"
      >
        <path
          d="M0 24.5C6.5 21.2 11.5 27.2 18.5 23.8C24 21.1 28 24.5 32 22.8V32H0V24.5Z"
          fill="#6EE7B7"
          fillOpacity="0.28"
        />
        <path
          d="M16 9.5C12.7 7.1 7.8 6.8 4.5 8V22.5C7.8 21.3 12.7 21.6 16 24C19.3 21.6 24.2 21.3 27.5 22.5V8C24.2 6.8 19.3 7.1 16 9.5Z"
          stroke="currentColor"
          strokeWidth="2.05"
          strokeLinejoin="round"
        />
        <line
          x1="16"
          y1="9.5"
          x2="16"
          y2="24"
          stroke="currentColor"
          strokeWidth="1.85"
          strokeLinecap="round"
        />
        <path
          d="M3 26.2C7.8 23.8 12.2 28.4 17.5 25.8C22.2 23.5 26 26.8 29 25.2"
          stroke="#A7F3D0"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      </svg>
    </span>
  );

  if (variant === 'emblem') {
    return <span className={`inline-flex items-center ${className}`}>{emblemSvg}</span>;
  }

  return (
    <span
      className={`inline-flex items-center gap-2.5 select-none whitespace-nowrap shrink-0 ${className}`}
    >
      {emblemSvg}
      <span
        className={`font-display font-bold tracking-tight leading-none ${
          variant === 'compact' ? 'text-lg sm:text-[19px]' : 'text-xl sm:text-2xl'
        } ${textColor}`}
      >
        Kitablar{' '}
        <span className="bg-gradient-to-r from-[#047857] via-[#10B981] to-[#0D9488] dark:from-[#34D399] dark:via-[#10B981] dark:to-[#2DD4BF] bg-clip-text text-transparent">
          Aləmi
        </span>
      </span>
    </span>
  );
}
