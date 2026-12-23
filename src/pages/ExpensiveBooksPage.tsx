import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Crown, ShoppingBag } from 'lucide-react';
import { getEffectivePrice, useStore } from '../context/StoreContext';
import { BookCard } from '../components/BookCard';
import { BookCover } from '../components/BookCover';
import { OrnamentalCornerFrame } from '../components/OrnamentalDecor';

type PriceTier = 'all' | '20' | '25' | '30';
type OriginFilter = 'all' | 'az' | 'world';

export function ExpensiveBooksPage() {
  const { books, addToCart } = useStore();
  const [tier, setTier] = useState<PriceTier>('all');
  const [origin, setOrigin] = useState<OriginFilter>('all');
  const [limit, setLimit] = useState(5);

  const sortedByPriceDesc = useMemo(() => {
    return [...books].sort(
      (a, b) => getEffectivePrice(b) - getEffectivePrice(a)
    );
  }, [books]);

  const topPricedBook = sortedByPriceDesc[0];

  const filteredBooks = useMemo(() => {
    return sortedByPriceDesc.filter((book) => {
      const price = getEffectivePrice(book);
      if (tier === '20' && price < 20) return false;
      if (tier === '25' && price < 25) return false;
      if (tier === '30' && price < 30) return false;
      if (origin === 'az' && book.literatureType !== 'Azərbaycan ədəbiyyatı') {
        return false;
      }
      if (origin === 'world' && book.literatureType !== 'Dünya ədəbiyyatı') {
        return false;
      }
      return true;
    });
  }, [sortedByPriceDesc, tier, origin]);

  const visibleBooks = filteredBooks.slice(0, limit);
  const hasMore = limit < filteredBooks.length;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-10">
      {/* Page Header */}
      <div className="pb-6 border-b border-[#B69A65]/40">
        <p className="text-xs tracking-[0.18em] uppercase text-[#702D3D] font-medium mb-1">
          Kolleksiya və xüsusi nəşrlər
        </p>
        <h1 className="font-display text-4xl sm:text-5xl font-semibold text-[#29271F]">
          Bahalı olanlar
        </h1>
        <p className="font-editorial text-sm sm:text-base text-[#777264] mt-2 max-w-2xl">
          Ən yüksək qiymətli, həcmli, akademik və nadir kolleksiya nəşrlərimiz qiymətə görə ən bahalıdan başlayaraq ardıcıllıqla təqdim olunur.
        </p>
      </div>

      {/* Spotlight #1 Most Expensive Book */}
      {topPricedBook && (
        <section className="bg-[#303C2B] text-[#FAF6ED] border border-[#B69A65]/60">
          <OrnamentalCornerFrame className="p-6 sm:p-10">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
              <div className="md:col-span-3 max-w-[210px] mx-auto md:mx-0 w-full">
                <div className="border border-[#B69A65] p-1 bg-[#29271F]/60 shadow-xl">
                  <BookCover book={topPricedBook} size="md" />
                </div>
              </div>
              <div className="md:col-span-9 space-y-4">
                <div className="inline-flex items-center gap-2 text-xs tracking-[0.18em] uppercase text-[#B69A65] font-medium">
                  <Crown className="w-4 h-4" />
                  <span>Ən yüksək qiymətli nəşr</span>
                </div>
                <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#FAF6ED]">
                  {topPricedBook.title}
                </h2>
                <p className="text-sm text-[#E8DDC8]">
                  {topPricedBook.authorName} · {topPricedBook.publisherName} · {topPricedBook.pages} səhifə · {topPricedBook.publicationYear}
                </p>
                <p className="font-editorial text-sm sm:text-base text-[#E8DDC8]/90 leading-relaxed max-w-2xl">
                  {topPricedBook.description}
                </p>
                <div className="pt-2 flex flex-wrap items-center gap-4">
                  <span className="font-display text-3xl font-semibold text-[#B69A65] tabular-nums">
                    {getEffectivePrice(topPricedBook).toFixed(2)} ₼
                  </span>
                  <Link
                    to={`/kitablar/${topPricedBook.slug}`}
                    className="inline-flex items-center gap-2 px-6 py-2.5 bg-[#702D3D] text-[#FAF6ED] text-sm font-medium border border-[#B69A65]/60 hover:bg-[#51202D] transition-colors"
                  >
                    <span>Ətraflı bax</span>
                    <ArrowRight className="w-4 h-4 text-[#B69A65]" />
                  </Link>
                  <button
                    type="button"
                    disabled={topPricedBook.stock <= 0}
                    onClick={() => addToCart(topPricedBook.id, 1)}
                    className="inline-flex items-center gap-2 px-5 py-2.5 border border-[#B69A65]/70 text-[#FAF6ED] text-sm font-medium hover:bg-[#48583B] transition-colors cursor-pointer disabled:opacity-50"
                  >
                    <ShoppingBag className="w-4 h-4 text-[#B69A65]" />
                    <span>{topPricedBook.stock <= 0 ? 'Bitib' : 'Səbətə at'}</span>
                  </button>
                </div>
              </div>
            </div>
          </OrnamentalCornerFrame>
        </section>
      )}

      {/* Filter Controls */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-5 border-b border-[#E8DDC8]">
        <div className="flex flex-wrap gap-2">
          {(
            [
              { id: 'all', label: 'Bütün kitablar (bahadan ucuza)' },
              { id: '20', label: '20 ₼ və üzəri' },
              { id: '25', label: '25 ₼ və üzəri' },
              { id: '30', label: '30 ₼ və üzəri' },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setTier(item.id);
                setLimit(5);
              }}
              className={`px-4 py-2 text-xs sm:text-sm font-medium border transition-colors cursor-pointer whitespace-nowrap ${
                tier === item.id
                  ? 'bg-[#702D3D] text-[#FAF6ED] border-[#702D3D]'
                  : 'bg-[#FAF6ED] text-[#29271F] border-[#B69A65]/50 hover:border-[#702D3D]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {(
            [
              { id: 'all', label: 'Hamısı' },
              { id: 'az', label: 'Azərbaycan' },
              { id: 'world', label: 'Dünya' },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setOrigin(item.id);
                setLimit(5);
              }}
              className={`px-3.5 py-2 text-xs font-medium border transition-colors cursor-pointer whitespace-nowrap ${
                origin === item.id
                  ? 'bg-[#48583B] text-[#FAF6ED] border-[#48583B]'
                  : 'bg-[#FAF6ED] text-[#29271F] border-[#E8DDC8] hover:border-[#B69A65]'
              }`}
            >
              {item.label}
            </button>
          ))}
          <span className="text-xs text-[#777264] ml-2 tabular-nums">
            {filteredBooks.length} nəşr
          </span>
        </div>
      </div>

      {/* Books Grid */}
      {visibleBooks.length === 0 ? (
        <div className="bg-[#FAF6ED] border border-[#E8DDC8] p-12 text-center space-y-4">
          <p className="font-display text-2xl text-[#29271F]">
            Bu qiymət aralığında kitab tapılmadı
          </p>
          <button
            type="button"
            onClick={() => {
              setTier('all');
              setOrigin('all');
            }}
            className="px-6 py-2.5 bg-[#48583B] text-[#FAF6ED] text-sm font-medium hover:bg-[#303C2B] cursor-pointer"
          >
            Bütün bahalı nəşrləri göstər
          </button>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-5">
            {visibleBooks.map((book) => (
              <BookCard key={book.id} book={book} />
            ))}
          </div>

          {hasMore && (
            <div className="pt-4 text-center">
              <button
                type="button"
                onClick={() => setLimit((prev) => prev + 5)}
                className="px-8 py-3 bg-[#FAF6ED] border border-[#B69A65] text-[#29271F] text-sm font-medium hover:bg-[#48583B] hover:text-[#FAF6ED] hover:border-[#48583B] transition-colors cursor-pointer"
              >
                Daha çox göstər
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
