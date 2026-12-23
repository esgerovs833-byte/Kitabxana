import React from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, Heart, ShoppingBag } from 'lucide-react';
import { getEffectivePrice, useStore } from '../context/StoreContext';
import { useReader } from '../context/ReaderContext';
import type { Book } from '../types';
import { BookCover } from './BookCover';

interface BookCardProps {
  book: Book;
}

export function BookCard({ book }: BookCardProps) {
  const { authors, isFavorite, toggleFavorite, addToCart } = useStore();
  const { openPreview } = useReader();
  const fav = isFavorite(book.id);
  const finalPrice = getEffectivePrice(book);
  const hasDiscount = (book.discountPercent ?? 0) > 0;
  const outOfStock = book.stock <= 0;
  const monthlyInstallment = (finalPrice / 3).toFixed(2);
  const cashbackBonus = (finalPrice * 0.05).toFixed(2);
  const authorObj = authors.find((a) => a.id === book.authorId);
  const authorHref = authorObj ? `/muellifler/${authorObj.slug}` : '/muellifler';

  return (
    <article className="group bg-white dark:bg-[#171A22] rounded-2xl border border-[#E4E7EC] dark:border-[#262B38] hover:border-[#059669]/45 transition-all duration-200 flex flex-col justify-between p-4 hover:-translate-y-0.5 shadow-[0_2px_12px_-4px_rgba(16,24,40,0.06)]">
      <div>
        <div className="relative mb-3.5 rounded-xl overflow-hidden bg-[#F4F5F7] dark:bg-[#1E222D]">
          <Link to={`/kitablar/${book.slug}`} className="block overflow-hidden">
            <BookCover book={book} className="group-hover:scale-[1.02] transition-transform duration-300" />
          </Link>

          <div className="absolute top-2.5 right-2.5 flex flex-col gap-1.5">
            <button
              type="button"
              onClick={() => toggleFavorite(book.id)}
              aria-label={fav ? `${book.title} seçilmişlərdən çıxar` : `${book.title} seçilmişlərə əlavə et`}
              className={`w-9 h-9 rounded-xl flex items-center justify-center border transition-colors cursor-pointer shadow-sm ${
                fav
                  ? 'wave-green-btn border-[#059669] text-white'
                  : 'bg-white/95 dark:bg-[#171A22]/95 border-[#E4E7EC] dark:border-[#262B38] text-[#161922] dark:text-[#F3F5F9] hover:bg-[#059669] hover:text-white hover:border-[#059669]'
              }`}
            >
              <Heart className="w-4 h-4" fill={fav ? 'currentColor' : 'none'} />
            </button>

            <button
              type="button"
              onClick={() => openPreview(book)}
              title="Kitabdan parça oxu"
              aria-label={`${book.title} — ön baxış və parça oxu`}
              className="w-9 h-9 rounded-xl flex items-center justify-center border bg-white/95 dark:bg-[#171A22]/95 border-[#E4E7EC] dark:border-[#262B38] text-[#161922] dark:text-[#F3F5F9] hover:bg-[#171923] hover:text-white hover:border-[#171923] opacity-95 sm:opacity-0 sm:group-hover:opacity-100 focus-visible:opacity-100 transition-all cursor-pointer shadow-sm"
            >
              <BookOpen className="w-4 h-4" />
            </button>
          </div>

          {hasDiscount && (
            <span className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded-lg wave-green-gradient text-white text-[11px] font-bold tabular-nums tracking-wide shadow-sm">
              -{book.discountPercent}%
            </span>
          )}
        </div>

        <div className="space-y-1">
          <div className="flex items-center justify-between gap-2 text-xs text-[#646B7A] dark:text-[#9BA3B4]">
            <p className="truncate">
              <Link to={authorHref} className="hover:text-[#047857] dark:hover:text-[#34D399] transition-colors">
                {book.authorName}
              </Link>
            </p>
            {book.language !== 'Azərbaycan dili' && (
              <span className="text-[11px] font-semibold text-[#161922] dark:text-[#E2E6F0] whitespace-nowrap shrink-0">
                {book.language}
              </span>
            )}
          </div>
          <h3 className="font-display text-base sm:text-[17px] font-bold text-[#161922] dark:text-[#F3F5F9] leading-snug line-clamp-2 min-h-[2.7rem]">
            <Link to={`/kitablar/${book.slug}`} className="hover:text-[#047857] dark:hover:text-[#34D399] transition-colors">
              {book.title}
            </Link>
          </h3>
          <p className="text-[11px] text-[#646B7A] dark:text-[#9BA3B4] tabular-nums truncate">
            {book.publicationYear} · {book.pages} səh. · +{cashbackBonus} ₼ keşbek
          </p>
        </div>
      </div>

      <div className="pt-3 mt-3 border-t border-[#E4E7EC] dark:border-[#262B38] space-y-2.5">
        <div className="flex items-baseline justify-between gap-2 tabular-nums">
          <div className="flex items-baseline gap-2">
            <span className="text-lg font-bold text-[#161922] dark:text-[#F3F5F9]">
              {finalPrice.toFixed(2)} ₼
            </span>
            {hasDiscount && (
              <span className="text-xs text-[#8C93A3] line-through">
                {book.price.toFixed(2)} ₼
              </span>
            )}
          </div>
          <span className="text-[11px] font-semibold text-[#047857] dark:text-[#34D399] whitespace-nowrap">
            3 ay × {monthlyInstallment} ₼
          </span>
        </div>

        <button
          type="button"
          disabled={outOfStock}
          onClick={() => addToCart(book.id, 1)}
          className={`w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold transition-all whitespace-nowrap cursor-pointer ${
            outOfStock
              ? 'bg-[#ECEEF2] dark:bg-[#222634] text-[#8C93A3] cursor-not-allowed'
              : 'bg-[#171923] dark:bg-[#059669] text-white hover:bg-[#059669] dark:hover:bg-[#047857]'
          }`}
        >
          <ShoppingBag className="w-3.5 h-3.5" />
          <span>{outOfStock ? 'Bitib' : 'Səbətə at'}</span>
        </button>
      </div>
    </article>
  );
}
