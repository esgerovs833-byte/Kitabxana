import React from 'react';

interface BookmarkSeparatorProps {
  tone?: 'olive' | 'burgundy';
  label?: string;
}

export function BookmarkSeparator({ label }: BookmarkSeparatorProps) {
  return (
    <div className="py-4 md:py-6 flex items-center justify-center" aria-hidden="true">
      <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 flex items-center gap-4">
        <div className="h-px flex-1 bg-[#E4E7EC] dark:bg-[#262B38]" />
        {label && (
          <span className="text-xs font-semibold uppercase tracking-[0.16em] text-[#646B7A] dark:text-[#9BA3B4] shrink-0">
            {label}
          </span>
        )}
        <div className="h-px flex-1 bg-[#E4E7EC] dark:bg-[#262B38]" />
      </div>
    </div>
  );
}

export function OrnamentalCornerFrame({
  children,
  className = '',
  size = 'default',
}: {
  children: React.ReactNode;
  className?: string;
  size?: 'default' | 'lg';
}) {
  const radius = size === 'lg' ? 'rounded-3xl' : 'rounded-2xl';
  return (
    <div
      className={`relative border border-[#E4E7EC] dark:border-[#262B38] ${radius} ${className}`}
    >
      {children}
    </div>
  );
}
