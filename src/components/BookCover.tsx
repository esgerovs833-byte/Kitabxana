import React, { useEffect, useState } from 'react';
import { isBundledCoverUrl, normalizeLocalCoverUrl } from '../data/coverAssets';
import type { Book } from '../types';
import { BookSvgCover } from './BookSvgCover';

interface BookCoverProps {
  book: Pick<
    Book,
    | 'title'
    | 'authorName'
    | 'publisherName'
    | 'coverUrl'
    | 'bindingColor'
    | 'literatureType'
    | 'genreId'
    | 'genreName'
    | 'language'
  > & { id?: string };
  className?: string;
  size?: 'sm' | 'md' | 'lg';
}

export function BookCover({ book, className = '', size = 'md' }: BookCoverProps) {
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [book.coverUrl, book.title]);

  const normalizedUrl = normalizeLocalCoverUrl(book.coverUrl);
  const usesBundledAsset = isBundledCoverUrl(book.coverUrl);
  const hasRenderablePhoto = Boolean(normalizedUrl && !imgFailed);

  // Show clean editorial title plate over generated artwork (when not an external book cover photo)
  const showEditorialOverlay = usesBundledAsset;

  return (
    <div
      className={`relative w-full aspect-[3/4] overflow-hidden select-none bg-[#29271F] shadow-[0_6px_18px_-4px_rgba(41,39,31,0.28)] ${className}`}
    >
      {hasRenderablePhoto ? (
        <>
          <img
            src={normalizedUrl}
            alt={`${book.title} — ${book.authorName}`}
            referrerPolicy="no-referrer"
            loading="lazy"
            onError={() => {
              if (!imgFailed) setImgFailed(true);
            }}
            className="w-full h-full object-cover transition-transform duration-300"
          />

          {showEditorialOverlay && (
            <div className="absolute inset-0 flex flex-col justify-between p-3 sm:p-3.5 text-[#FAF6ED] bg-gradient-to-t from-[#191711]/92 via-[#191711]/35 to-[#191711]/78">
              <div className="border border-[#B69A65]/55 h-full w-full flex flex-col justify-between p-2.5 sm:p-3">
                <div className="text-center">
                  <p className="text-[9px] sm:text-[10px] tracking-[0.16em] uppercase text-[#E8DDC8]/90 truncate">
                    {book.authorName}
                  </p>
                  <div className="w-8 h-px bg-[#B69A65]/70 mx-auto mt-1" />
                </div>

                <div className="my-auto text-center px-0.5">
                  <h4
                    className={`font-display font-semibold leading-tight text-[#FAF6ED] drop-shadow-sm line-clamp-4 ${
                      size === 'lg'
                        ? 'text-lg sm:text-xl'
                        : size === 'sm'
                        ? 'text-xs sm:text-sm'
                        : 'text-sm sm:text-base'
                    }`}
                  >
                    {book.title}
                  </h4>
                </div>

                <div className="text-center">
                  <p className="text-[8px] sm:text-[9px] tracking-[0.14em] uppercase text-[#B69A65] truncate">
                    {book.publisherName}
                  </p>
                </div>
              </div>
            </div>
          )}
        </>
      ) : (
        <BookSvgCover book={book} size={size} />
      )}
    </div>
  );
}
