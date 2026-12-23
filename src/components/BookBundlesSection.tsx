import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Package, ShoppingBag, Sparkles } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { BOOK_BUNDLES, resolveBundle } from '../data/bundles';
import { BookCover } from './BookCover';

export function BookBundlesSection({
  initialLimit = 3,
  showSectionLink = true,
}: {
  initialLimit?: number;
  showSectionLink?: boolean;
}) {
  const { books, addBundleToCart } = useStore();
  const [limit, setLimit] = useState(initialLimit);

  const resolvedBundles = useMemo(() => {
    return BOOK_BUNDLES.map((bundle) => resolveBundle(bundle, books)).filter(
      (x): x is NonNullable<typeof x> => Boolean(x)
    );
  }, [books]);

  if (resolvedBundles.length === 0) return null;

  const visibleBundles = resolvedBundles.slice(0, limit);
  const hasMore = limit < resolvedBundles.length;

  return (
    <section
      id="kitab-destleri"
      className="max-w-[1400px] mx-auto px-4 sm:px-6 py-8"
    >
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6 pb-4 border-b border-[#E4E7EC] dark:border-[#262B38]">
        <div>
          <div className="flex items-center gap-2 text-xs tracking-[0.16em] uppercase text-[#059669] dark:text-[#34D399] font-bold mb-1">
            <Package className="w-3.5 h-3.5" />
            <span>Sərfəli toplu seçimlər</span>
          </div>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#161922] dark:text-[#F3F5F9] text-balance">
            Hazır kitab dəstləri
          </h2>
        </div>

        {showSectionLink && (
          <Link
            to="/destler"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#059669] dark:text-[#34D399] hover:underline whitespace-nowrap"
          >
            <span>Bütün kitab dəstləri ({resolvedBundles.length})</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {visibleBundles.map(({ bundle, books: bundleBooks, originalTotal, bundleTotal, savings }) => (
          <article
            key={bundle.id}
            className="bg-white dark:bg-[#171A22] rounded-3xl border border-[#E4E7EC] dark:border-[#262B38] p-5 sm:p-6 flex flex-col justify-between gap-5 shadow-xs hover:border-[#059669]/55 transition-colors"
          >
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="font-bold uppercase tracking-wider text-[#059669] dark:text-[#34D399]">
                  {bundle.kicker} · {bundle.audience}
                </span>
                <span className="font-bold text-[#047857] dark:text-[#34D399] tabular-nums">
                  -{bundle.discountPercent}% dəst endirimi
                </span>
              </div>

              <div>
                <h3 className="font-display text-xl font-bold text-[#161922] dark:text-[#F3F5F9]">
                  {bundle.title}
                </h3>
                <p className="text-xs sm:text-sm text-[#646B7A] dark:text-[#9BA3B4] leading-relaxed mt-1.5">
                  {bundle.description}
                </p>
              </div>

              {/* Mini covers strip */}
              <div className="grid grid-cols-4 gap-2 pt-1">
                {bundleBooks.slice(0, 4).map((b) => (
                  <Link
                    key={b.id}
                    to={`/kitablar/${b.slug}`}
                    title={b.title}
                    className="rounded-xl overflow-hidden border border-[#E4E7EC] dark:border-[#262B38] hover:-translate-y-0.5 transition-transform"
                  >
                    <BookCover book={b} size="sm" />
                  </Link>
                ))}
              </div>

              {/* Included Titles List */}
              <ul className="space-y-1.5 text-xs text-[#161922]/85 dark:text-[#F3F5F9]/85 pt-2 border-t border-[#E4E7EC] dark:border-[#262B38]">
                {bundleBooks.map((b, i) => (
                  <li key={b.id} className="flex items-center justify-between gap-2">
                    <Link
                      to={`/kitablar/${b.slug}`}
                      className="truncate hover:text-[#059669] dark:hover:text-[#34D399] transition-colors"
                    >
                      {i + 1}. {b.title}
                    </Link>
                    <span className="text-[#646B7A] dark:text-[#9BA3B4] shrink-0 tabular-nums">
                      {b.pages} səh.
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="pt-4 border-t border-[#E4E7EC] dark:border-[#262B38] space-y-3">
              <div className="flex items-end justify-between gap-3">
                <div>
                  <div className="flex items-baseline gap-2 tabular-nums">
                    <span className="font-display text-2xl font-bold text-[#161922] dark:text-[#F3F5F9]">
                      {bundleTotal.toFixed(2)} ₼
                    </span>
                    <span className="text-xs text-[#8C93A3] line-through">
                      {originalTotal.toFixed(2)} ₼
                    </span>
                  </div>
                  <p className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#059669] dark:text-[#34D399] tabular-nums mt-0.5">
                    <Sparkles className="w-3 h-3" />
                    <span>Qənaət: {savings.toFixed(2)} ₼ · Taksit: {(bundleTotal / 6).toFixed(2)} ₼/ay</span>
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    addBundleToCart(
                      bundleBooks.map((b) => b.id),
                      bundle.title
                    )
                  }
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl wave-green-btn text-white text-xs sm:text-sm font-semibold transition-all cursor-pointer whitespace-nowrap shrink-0 shadow-xs"
                >
                  <ShoppingBag className="w-4 h-4" />
                  <span>Dəsti səbətə at</span>
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>

      {hasMore && (
        <div className="mt-7 text-center">
          <button
            type="button"
            onClick={() => setLimit((prev) => prev + 3)}
            className="px-7 py-2.5 rounded-xl bg-white dark:bg-[#171A22] border border-[#E4E7EC] dark:border-[#262B38] text-[#161922] dark:text-[#F3F5F9] text-sm font-semibold hover:bg-[#059669] hover:text-white hover:border-[#059669] transition-colors cursor-pointer"
          >
            Daha çox dəst göstər
          </button>
        </div>
      )}
    </section>
  );
}
