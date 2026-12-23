import React, { useState } from 'react';
import type { Author } from '../types';

interface AuthorPortraitProps {
  author: Pick<Author, 'fullName' | 'portraitUrl' | 'origin'>;
  className?: string;
  size?: 'sm' | 'md' | 'lg';
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0] || ''}${parts[parts.length - 1][0] || ''}`.toUpperCase();
}

export function AuthorPortrait({
  author,
  className = '',
  size = 'md',
}: AuthorPortraitProps) {
  const [failed, setFailed] = useState(false);

  const dims =
    size === 'lg'
      ? 'w-44 h-52 sm:w-52 sm:h-64'
      : size === 'sm'
      ? 'w-16 h-16'
      : 'w-24 h-24 sm:w-28 sm:h-28';

  const bgTone = author.origin === 'azerbaijani' ? 'bg-[#303C2B]' : 'bg-[#51202D]';

  return (
    <div
      className={`relative overflow-hidden border border-[#B69A65]/60 bg-[#E8DDC8] shrink-0 ${dims} ${className}`}
    >
      {author.portraitUrl && !failed ? (
        <img
          src={author.portraitUrl}
          alt={author.fullName}
          referrerPolicy="no-referrer"
          loading="lazy"
          onError={() => setFailed(true)}
          className="w-full h-full object-cover object-top sepia-[0.12] contrast-[1.03]"
        />
      ) : (
        <div
          className={`w-full h-full ${bgTone} flex flex-col items-center justify-center text-[#FAF6ED] relative`}
        >
          <div className="absolute inset-1.5 border border-[#B69A65]/45 pointer-events-none" />
          <span
            className={`font-display font-semibold tracking-wider text-[#B69A65] ${
              size === 'lg' ? 'text-4xl' : size === 'sm' ? 'text-lg' : 'text-2xl'
            }`}
          >
            {getInitials(author.fullName)}
          </span>
        </div>
      )}
    </div>
  );
}
