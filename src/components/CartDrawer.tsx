import React, { useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Gift, Minus, Package, Plus, ShoppingBag, Sparkles, Tag, Trash2, Truck, X } from 'lucide-react';
import { getEffectivePrice, useStore } from '../context/StoreContext';
import { useReader } from '../context/ReaderContext';
import { detectCartBundleDiscounts } from '../data/bundles';
import { evaluatePromoOrGiftCode } from '../data/promotions';
import { BookCover } from './BookCover';

export function CartDrawer() {
  const { isCartDrawerOpen, closeCartDrawer } = useReader();
  const {
    cart,
    books,
    settings,
    cartSubtotal,
    cartCount,
    appliedPromoCode,
    updateCartQty,
    removeFromCart,
  } = useStore();

  useEffect(() => {
    if (!isCartDrawerOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeCartDrawer();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isCartDrawerOpen, closeCartDrawer]);

  const detailedItems = useMemo(() => {
    return cart
      .map((item) => {
        const book = books.find((b) => b.id === item.bookId);
        if (!book) return null;
        const unitPrice = getEffectivePrice(book);
        return {
          ...item,
          book,
          unitPrice,
          lineTotal: unitPrice * item.quantity,
        };
      })
      .filter((x): x is NonNullable<typeof x> => Boolean(x));
  }, [cart, books]);

  if (!isCartDrawerOpen) return null;

  const bundleInfo = detectCartBundleDiscounts(cart, books);
  const subtotalAfterBundle = Math.max(
    0,
    Number((cartSubtotal - bundleInfo.totalBundleDiscount).toFixed(2))
  );
  const freeThreshold = settings.freeShippingThreshold ?? 50;
  const baseShippingFee = cartSubtotal >= freeThreshold || detailedItems.length === 0 ? 0 : settings.shippingFee ?? 4;
  const promoEval = appliedPromoCode
    ? evaluatePromoOrGiftCode(appliedPromoCode, subtotalAfterBundle, baseShippingFee)
    : null;
  const promoDiscount = promoEval?.valid ? promoEval.discountAmount : 0;
  const effectiveSubtotal = Math.max(0, Number((subtotalAfterBundle - promoDiscount).toFixed(2)));
  const remainingForFree = Math.max(0, freeThreshold - cartSubtotal);
  const progressPct = Math.min(100, Math.round((cartSubtotal / Math.max(1, freeThreshold)) * 100));
  const earnedCashback = (effectiveSubtotal * 0.05).toFixed(2);
  const monthly6 = (effectiveSubtotal / 6).toFixed(2);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Alış-veriş səbəti"
      className="fixed inset-0 z-50 flex justify-end bg-[#0E1015]/65 backdrop-blur-[2px]"
      onClick={closeCartDrawer}
    >
      <aside
        className="w-full max-w-md h-full bg-[#F4F5F7] dark:bg-[#0E1015] border-l border-[#E4E7EC] dark:border-[#262B38] flex flex-col shadow-2xl page-turn-enter"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-white dark:bg-[#171A22] text-[#161922] dark:text-[#F3F5F9] px-5 py-4 flex items-center justify-between border-b border-[#E4E7EC] dark:border-[#262B38]">
          <div className="flex items-center gap-2.5">
            <span className="w-9 h-9 rounded-xl bg-[#059669]/10 text-[#059669] flex items-center justify-center">
              <ShoppingBag className="w-5 h-5" />
            </span>
            <h2 className="font-display text-xl font-bold">
              Səbətim ({cartCount})
            </h2>
          </div>
          <button
            type="button"
            onClick={closeCartDrawer}
            aria-label="Səbəti bağla"
            className="w-9 h-9 rounded-xl flex items-center justify-center border border-[#E4E7EC] dark:border-[#262B38] text-[#646B7A] hover:bg-[#059669] hover:text-white hover:border-[#059669] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Free Shipping Meter */}
        <div className="bg-white dark:bg-[#171A22] border-b border-[#E4E7EC] dark:border-[#262B38] px-5 py-3.5 space-y-2">
          <div className="flex items-center gap-2 text-xs text-[#161922] dark:text-[#F3F5F9]">
            <Truck className="w-4 h-4 text-[#059669] shrink-0" />
            {remainingForFree === 0 && cartCount > 0 ? (
              <span className="font-semibold text-[#0E9F6E] dark:text-[#34D399]">
                Təbriklər! Sifarişiniz ödənişsiz çatdırılma qazandı.
              </span>
            ) : (
              <span>
                Ödənişsiz çatdırılma üçün{' '}
                <strong className="tabular-nums text-[#059669]">
                  {remainingForFree.toFixed(2)} ₼
                </strong>{' '}
                əlavə edin
              </span>
            )}
          </div>
          <div className="h-1.5 w-full rounded-full bg-[#ECEEF2] dark:bg-[#222634] overflow-hidden">
            <div
              className="h-full rounded-full bg-[#059669] transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>

        {/* Cart Items */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-3">
          {detailedItems.length === 0 ? (
            <div className="bg-white dark:bg-[#171A22] rounded-2xl border border-[#E4E7EC] dark:border-[#262B38] p-8 text-center space-y-4 my-6">
              <div className="w-12 h-12 rounded-2xl bg-[#059669]/10 text-[#059669] flex items-center justify-center mx-auto">
                <ShoppingBag className="w-6 h-6" />
              </div>
              <div className="space-y-1">
                <p className="font-display text-xl font-bold text-[#161922] dark:text-[#F3F5F9]">
                  Səbətiniz boşdur
                </p>
                <p className="text-xs text-[#646B7A] dark:text-[#9BA3B4]">
                  Kataloqumuzdan sevdiyiniz kitabları seçib səbətə əlavə edə bilərsiniz.
                </p>
              </div>
              <Link
                to="/kitablar"
                onClick={closeCartDrawer}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#059669] hover:bg-[#047857] text-white text-xs font-semibold transition-colors"
              >
                <span>Kitablara bax</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          ) : (
            detailedItems.map(({ book, quantity, unitPrice, lineTotal }) => (
              <article
                key={book.id}
                className="bg-white dark:bg-[#171A22] rounded-2xl border border-[#E4E7EC] dark:border-[#262B38] p-3.5 flex gap-3.5"
              >
                <Link
                  to={`/kitablar/${book.slug}`}
                  onClick={closeCartDrawer}
                  className="w-16 shrink-0 rounded-lg overflow-hidden"
                >
                  <BookCover book={book} size="sm" />
                </Link>

                <div className="flex-1 min-w-0 flex flex-col justify-between">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <Link
                        to={`/kitablar/${book.slug}`}
                        onClick={closeCartDrawer}
                        className="font-display text-sm font-bold text-[#161922] dark:text-[#F3F5F9] hover:text-[#059669] leading-snug line-clamp-2"
                      >
                        {book.title}
                      </Link>
                      <p className="text-xs text-[#646B7A] dark:text-[#9BA3B4] truncate mt-0.5">
                        {book.authorName}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeFromCart(book.id)}
                      aria-label={`${book.title} səbətdən sil`}
                      className="text-[#8C93A3] hover:text-[#059669] p-1 cursor-pointer shrink-0"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-2">
                    <div className="inline-flex items-center rounded-xl border border-[#E4E7EC] dark:border-[#262B38] bg-[#F4F5F7] dark:bg-[#0E1015]">
                      <button
                        type="button"
                        onClick={() => updateCartQty(book.id, quantity - 1)}
                        aria-label="Sayı azalt"
                        className="w-7 h-7 flex items-center justify-center text-[#161922] dark:text-[#F3F5F9] hover:bg-[#E4E7EC] dark:hover:bg-[#222634] rounded-l-xl cursor-pointer"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="w-7 text-center text-xs font-semibold tabular-nums">
                        {quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateCartQty(book.id, quantity + 1)}
                        aria-label="Sayı artır"
                        className="w-7 h-7 flex items-center justify-center text-[#161922] dark:text-[#F3F5F9] hover:bg-[#E4E7EC] dark:hover:bg-[#222634] rounded-r-xl cursor-pointer"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>

                    <div className="text-right tabular-nums">
                      <p className="text-sm font-bold text-[#161922] dark:text-[#F3F5F9]">
                        {lineTotal.toFixed(2)} ₼
                      </p>
                      {quantity > 1 && (
                        <p className="text-[11px] text-[#646B7A] dark:text-[#9BA3B4]">
                          {unitPrice.toFixed(2)} ₼ / ədəd
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              </article>
            ))
          )}
        </div>

        {/* Drawer Footer */}
        {detailedItems.length > 0 && (
          <div className="bg-white dark:bg-[#171A22] border-t border-[#E4E7EC] dark:border-[#262B38] p-5 space-y-3">
            {bundleInfo.totalBundleDiscount > 0 && (
              <div className="rounded-xl bg-[#059669]/10 px-3.5 py-2 flex items-center justify-between text-xs text-[#059669] dark:text-[#34D399] font-semibold">
                <span className="inline-flex items-center gap-1.5 truncate">
                  <Package className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">Avtomatik dəst endirimi</span>
                </span>
                <span className="tabular-nums shrink-0">-{bundleInfo.totalBundleDiscount.toFixed(2)} ₼</span>
              </div>
            )}

            {promoEval?.valid && (
              <div className="rounded-xl bg-[#059669]/10 px-3.5 py-2 flex items-center justify-between text-xs text-[#059669] dark:text-[#34D399] font-semibold">
                <span className="inline-flex items-center gap-1.5 truncate">
                  <Tag className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">{promoEval.label}</span>
                </span>
                <span className="tabular-nums shrink-0">
                  {promoEval.freeShipping && promoDiscount === 0 ? 'Pulsuz kuryer' : `-${promoDiscount.toFixed(2)} ₼`}
                </span>
              </div>
            )}

            <div className="rounded-xl bg-[#F4F5F7] dark:bg-[#1E222D] px-3.5 py-2.5 flex items-center justify-between text-xs">
              <span className="inline-flex items-center gap-1.5 font-medium text-[#161922] dark:text-[#F3F5F9]">
                <Sparkles className="w-3.5 h-3.5 text-[#059669] dark:text-[#34D399]" />
                <span>Oxucu kartı keşbek bonusu (5%)</span>
              </span>
              <span className="font-bold text-[#0E9F6E] dark:text-[#34D399] tabular-nums">
                +{earnedCashback} ₼
              </span>
            </div>

            <div className="flex items-baseline justify-between text-sm">
              <div>
                <span className="text-[#646B7A] dark:text-[#9BA3B4] block">Kitabların cəmi</span>
                <span className="text-[11px] text-[#059669] font-semibold tabular-nums">
                  Taksitlə 6 ay × {monthly6} ₼ (0%)
                </span>
              </div>
              <div className="text-right tabular-nums">
                {effectiveSubtotal < cartSubtotal && (
                  <span className="block text-xs text-[#646B7A] line-through">
                    {cartSubtotal.toFixed(2)} ₼
                  </span>
                )}
                <span className="font-display text-2xl font-bold text-[#161922] dark:text-[#F3F5F9]">
                  {effectiveSubtotal.toFixed(2)} ₼
                </span>
              </div>
            </div>

            <div className="flex items-center justify-between text-[11px] font-semibold text-[#646B7A] dark:text-[#9BA3B4]">
              <Link
                to="/destler"
                onClick={closeCartDrawer}
                className="inline-flex items-center gap-1 hover:text-[#059669]"
              >
                <Package className="w-3 h-3" />
                <span>Kitab dəstləri (-20%)</span>
              </Link>
              <Link
                to="/hediyye-kartlari"
                onClick={closeCartDrawer}
                className="inline-flex items-center gap-1 hover:text-[#059669]"
              >
                <Gift className="w-3 h-3" />
                <span>Hədiyyə kartı / Promokod</span>
              </Link>
            </div>

            <Link
              to="/sebet"
              onClick={closeCartDrawer}
              className="w-full py-3 rounded-xl bg-[#059669] hover:bg-[#047857] text-white text-sm font-semibold transition-colors flex items-center justify-center gap-2"
            >
              <span>Sifarişi rəsmiləşdir</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        )}
      </aside>
    </div>
  );
}
