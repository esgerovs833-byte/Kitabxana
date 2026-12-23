import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CheckCircle2,
  CreditCard,
  Gift,
  Minus,
  Package,
  Plus,
  ShoppingBag,
  Sparkles,
  Tag,
  Trash2,
  X,
} from 'lucide-react';
import { getEffectivePrice, useStore } from '../context/StoreContext';
import { detectCartBundleDiscounts } from '../data/bundles';
import { evaluatePromoOrGiftCode, STORE_PROMO_CODES } from '../data/promotions';
import { BookCover } from '../components/BookCover';
import type { Order } from '../types';

type CheckoutPaymentChoice = 'card' | 'taksit' | 'cash';
const TAKSIT_OPTIONS = [2, 3, 6, 12] as const;

export function BasketPage() {
  const {
    books,
    cart,
    cartSubtotal,
    settings,
    updateCartQty,
    removeFromCart,
    appliedPromoCode,
    setAppliedPromoCode,
    user,
    userProfile,
    loginWithGoogle,
    placeOrder,
    showToast,
  } = useStore();

  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [city, setCity] = useState('Bakı');
  const [address, setAddress] = useState('');
  const [note, setNote] = useState('');
  const [paymentChoice, setPaymentChoice] = useState<CheckoutPaymentChoice>('card');
  const [taksitMonths, setTaksitMonths] = useState<number>(3);
  const [cardLast4, setCardLast4] = useState('');
  const [promoInput, setPromoInput] = useState(appliedPromoCode);
  const [promoFeedback, setPromoFeedback] = useState<{ text: string; ok: boolean } | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState<Order | null>(null);

  useEffect(() => {
    setPromoInput(appliedPromoCode);
  }, [appliedPromoCode]);

  useEffect(() => {
    if (userProfile) {
      if (!customerName && userProfile.displayName) setCustomerName(userProfile.displayName);
      if (!email && userProfile.email) setEmail(userProfile.email);
      if (!phone && userProfile.phone) setPhone(userProfile.phone);
      if (!city && userProfile.city) setCity(userProfile.city);
      if (!address && userProfile.address) setAddress(userProfile.address);
    } else if (user) {
      if (!customerName && user.displayName) setCustomerName(user.displayName);
      if (!email && user.email) setEmail(user.email);
    }
  }, [user, userProfile]);

  const cartDetails = cart
    .map((item) => {
      const book = books.find((b) => b.id === item.bookId);
      if (!book) return null;
      return { item, book, unitPrice: getEffectivePrice(book) };
    })
    .filter((x): x is NonNullable<typeof x> => Boolean(x));

  const bundleInfo = detectCartBundleDiscounts(cart, books);
  const subtotalAfterBundle = Math.max(
    0,
    Number((cartSubtotal - bundleInfo.totalBundleDiscount).toFixed(2))
  );
  const threshold = settings.freeShippingThreshold ?? 50;
  const baseShippingFee =
    cartSubtotal >= threshold || cartDetails.length === 0 ? 0 : settings.shippingFee ?? 4;

  const promoEval = appliedPromoCode
    ? evaluatePromoOrGiftCode(appliedPromoCode, subtotalAfterBundle, baseShippingFee)
    : null;
  const shippingFee = promoEval?.valid && promoEval.freeShipping ? 0 : baseShippingFee;
  const promoDiscount = promoEval?.valid ? promoEval.discountAmount : 0;
  const grandTotal = Math.max(
    0,
    Number((subtotalAfterBundle + shippingFee - promoDiscount).toFixed(2))
  );
  const earnedCashback = Number((grandTotal * 0.05).toFixed(2));
  const monthlyTaksit = Number((grandTotal / taksitMonths).toFixed(2));

  const applyPromoCodeInput = (raw: string) => {
    const clean = raw.trim().toUpperCase();
    if (!clean) {
      setAppliedPromoCode('');
      setPromoFeedback(null);
      return;
    }
    const result = evaluatePromoOrGiftCode(clean, subtotalAfterBundle, baseShippingFee);
    if (!result.valid) {
      setPromoFeedback({
        text: result.errorMessage || 'Kod etibarsızdır.',
        ok: false,
      });
      return;
    }
    setAppliedPromoCode(result.code);
    setPromoInput(result.code);
    setPromoFeedback({
      text: `${result.label} uğurla tətbiq edildi.`,
      ok: true,
    });
    showToast(`${result.code} kodu tətbiq edildi.`);
  };

  const clearPromoCode = () => {
    setAppliedPromoCode('');
    setPromoInput('');
    setPromoFeedback(null);
  };

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      showToast('Sifarişi tamamlamaq üçün əvvəlcə hesabınıza daxil olun.', 'info');
      return;
    }
    if ((paymentChoice === 'card' || paymentChoice === 'taksit') && cardLast4.trim().length < 4) {
      showToast('Zəhmət olmasa Bank / Oxucu kartının son 4 rəqəmini daxil edin.', 'error');
      return;
    }
    setSubmitting(true);
    try {
      const paymentMetaNote =
        paymentChoice === 'taksit'
          ? `[0% Taksit: ${taksitMonths} ay × ${monthlyTaksit.toFixed(2)} ₼] ${note}`.trim()
          : paymentChoice === 'card'
          ? `[Bank kartı · +${earnedCashback.toFixed(2)} ₼ keşbek] ${note}`.trim()
          : note;

      const order = await placeOrder({
        customerName,
        phone,
        email,
        city,
        address,
        note: paymentMetaNote,
        paymentMethod: paymentChoice === 'cash' ? 'cash' : 'card',
        promoCode: promoEval?.valid ? promoEval.code : undefined,
      });
      setConfirmedOrder(order);
    } catch (err: any) {
      showToast(err.message || 'Sifariş zamanı xəta baş verdi.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  if (confirmedOrder) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-14">
        <div className="bg-white dark:bg-[#171A22] rounded-3xl border border-[#E4E7EC] dark:border-[#262B38] p-8 sm:p-10 text-center space-y-5 shadow-sm">
          <span className="w-14 h-14 rounded-2xl bg-[#0E9F6E]/10 text-[#0E9F6E] inline-flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-8 h-8" />
          </span>
          <p className="text-xs tracking-[0.16em] uppercase text-[#059669] font-bold">
            Sifariş təsdiqləndi
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#161922] dark:text-[#F3F5F9]">
            Təşəkkür edirik, {confirmedOrder.customerName}!
          </h1>
          <p className="text-sm text-[#646B7A] dark:text-[#9BA3B4]">
            Sifariş nömrəniz: <strong className="text-[#161922] dark:text-[#F3F5F9] tabular-nums">{confirmedOrder.id}</strong> · Status: <strong className="text-[#0E9F6E]">{confirmedOrder.status}</strong>
          </p>

          <div className="text-left rounded-2xl bg-[#F4F5F7] dark:bg-[#0E1015] border border-[#E4E7EC] dark:border-[#262B38] p-5 space-y-2 text-sm">
            {confirmedOrder.items.map((item) => (
              <div key={item.bookId} className="flex justify-between">
                <span>
                  {item.title} × {item.quantity}
                </span>
                <span className="tabular-nums font-semibold">
                  {(item.price * item.quantity).toFixed(2)} ₼
                </span>
              </div>
            ))}
            <div className="pt-2 mt-2 border-t border-[#E4E7EC] dark:border-[#262B38] flex justify-between font-bold">
              <span>Ümumi məbləğ</span>
              <span className="tabular-nums text-[#059669]">
                {confirmedOrder.total.toFixed(2)} ₼
              </span>
            </div>
          </div>

          <div className="pt-3 flex flex-wrap justify-center gap-3">
            <Link
              to="/hesab"
              className="px-6 py-2.5 rounded-xl bg-[#059669] hover:bg-[#047857] text-white text-sm font-semibold"
            >
              Sifarişlərimə bax
            </Link>
            <Link
              to="/kitablar"
              className="px-6 py-2.5 rounded-xl border border-[#E4E7EC] dark:border-[#262B38] text-[#161922] dark:text-[#F3F5F9] text-sm font-semibold hover:border-[#059669]"
            >
              Alış-verişə davam et
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-[1400px] mx-auto px-4 sm:px-6 py-10">
      <div className="pb-6 mb-8 border-b border-[#E4E7EC] dark:border-[#262B38]">
        <p className="text-xs tracking-[0.16em] uppercase text-[#059669] font-bold mb-1">
          Sifariş, taksit və keşbek
        </p>
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#161922] dark:text-[#F3F5F9]">
          Səbətim
        </h1>
      </div>

      {cartDetails.length === 0 ? (
        <div className="bg-white dark:bg-[#171A22] rounded-3xl border border-[#E4E7EC] dark:border-[#262B38] p-12 text-center max-w-xl mx-auto">
          <div className="w-12 h-12 rounded-2xl bg-[#059669]/10 text-[#059669] flex items-center justify-center mx-auto mb-3">
            <ShoppingBag className="w-6 h-6" />
          </div>
          <h2 className="font-display text-2xl font-bold text-[#161922] dark:text-[#F3F5F9] mb-2">
            Səbətiniz hazırda boşdur
          </h2>
          <p className="text-sm text-[#646B7A] dark:text-[#9BA3B4] mb-6">
            Bəyəndiyiniz kitabları səbətə əlavə edərək sifarişinizi rəsmiləşdirə bilərsiniz.
          </p>
          <Link
            to="/kitablar"
            className="inline-block px-6 py-2.5 rounded-xl bg-[#059669] hover:bg-[#047857] text-white text-sm font-semibold"
          >
            Kataloqa keçid et
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Cart Items List */}
          <div className="lg:col-span-7 space-y-4">
            {cartDetails.map(({ item, book, unitPrice }) => (
              <article
                key={book.id}
                className="bg-white dark:bg-[#171A22] rounded-2xl border border-[#E4E7EC] dark:border-[#262B38] p-4 sm:p-5 flex gap-4 sm:gap-5 items-center"
              >
                <Link to={`/kitablar/${book.slug}`} className="w-20 shrink-0 rounded-xl overflow-hidden">
                  <BookCover book={book} size="sm" />
                </Link>

                <div className="flex-1 min-w-0">
                  <p className="text-xs text-[#646B7A] dark:text-[#9BA3B4] truncate">{book.authorName}</p>
                  <h2 className="font-display text-lg font-bold text-[#161922] dark:text-[#F3F5F9] truncate">
                    <Link to={`/kitablar/${book.slug}`} className="hover:text-[#059669]">
                      {book.title}
                    </Link>
                  </h2>
                  <p className="text-sm font-bold text-[#059669] tabular-nums mt-1">
                    {unitPrice.toFixed(2)} ₼
                  </p>

                  <div className="flex flex-wrap items-center justify-between gap-3 mt-3">
                    <div className="inline-flex items-center rounded-xl border border-[#E4E7EC] dark:border-[#262B38] bg-[#F4F5F7] dark:bg-[#0E1015]">
                      <button
                        type="button"
                        onClick={() => updateCartQty(book.id, item.quantity - 1)}
                        aria-label="Sayı azalt"
                        className="w-8 h-8 flex items-center justify-center hover:bg-[#E4E7EC] dark:hover:bg-[#222634] rounded-l-xl cursor-pointer"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="w-9 text-center text-sm font-bold tabular-nums">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateCartQty(book.id, item.quantity + 1)}
                        aria-label="Sayı artır"
                        className="w-8 h-8 flex items-center justify-center hover:bg-[#E4E7EC] dark:hover:bg-[#222634] rounded-r-xl cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div className="flex items-center gap-4">
                      <span className="text-sm font-bold text-[#161922] dark:text-[#F3F5F9] tabular-nums">
                        {(unitPrice * item.quantity).toFixed(2)} ₼
                      </span>
                      <button
                        type="button"
                        onClick={() => removeFromCart(book.id)}
                        aria-label="Sil"
                        className="text-[#8C93A3] hover:text-[#059669] p-1 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>

          {/* Checkout Form & Summary */}
          <div className="lg:col-span-5 bg-white dark:bg-[#171A22] rounded-3xl border border-[#E4E7EC] dark:border-[#262B38] p-6 space-y-6 shadow-xs">
            <h2 className="font-display text-2xl font-bold text-[#161922] dark:text-[#F3F5F9] pb-3 border-b border-[#E4E7EC] dark:border-[#262B38]">
              Sifarişin rəsmiləşdirilməsi
            </h2>

            {/* Promo Code & Gift Certificate Redemption */}
            <div className="rounded-2xl bg-[#F4F5F7] dark:bg-[#0E1015] border border-[#E4E7EC] dark:border-[#262B38] p-4 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor="basket-promo-input"
                  className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#161922] dark:text-[#F3F5F9]"
                >
                  <Tag className="w-3.5 h-3.5 text-[#059669]" />
                  <span>Promokod və ya Hədiyyə sertifikatı</span>
                </label>
                <Link
                  to="/hediyye-kartlari"
                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#059669] hover:underline whitespace-nowrap"
                >
                  <Gift className="w-3 h-3" />
                  <span>Sertifikat al</span>
                </Link>
              </div>

              <div className="flex gap-2">
                <input
                  id="basket-promo-input"
                  type="text"
                  value={promoInput}
                  onChange={(e) => setPromoInput(e.target.value.toUpperCase())}
                  placeholder="YASIL10 və ya HEDIYYE-25-2026"
                  className="flex-1 min-w-0 rounded-xl px-3 py-2 bg-white dark:bg-[#171A22] border border-[#E4E7EC] dark:border-[#262B38] text-xs font-semibold uppercase tracking-wide text-[#161922] dark:text-[#F3F5F9] focus:outline-none focus:border-[#059669]"
                />
                {appliedPromoCode && promoEval?.valid ? (
                  <button
                    type="button"
                    onClick={clearPromoCode}
                    className="px-3.5 py-2 rounded-xl border border-[#E4E7EC] dark:border-[#262B38] bg-white dark:bg-[#171A22] text-xs font-semibold text-[#646B7A] hover:text-[#161922] dark:hover:text-white inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
                  >
                    <X className="w-3.5 h-3.5" />
                    <span>Sil</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => applyPromoCodeInput(promoInput)}
                    className="px-4 py-2 rounded-xl bg-[#059669] hover:bg-[#047857] text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
                  >
                    Tətbiq et
                  </button>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                {STORE_PROMO_CODES.map((p) => {
                  const isActive = promoEval?.valid && promoEval.code === p.code;
                  return (
                    <button
                      key={p.code}
                      type="button"
                      onClick={() => applyPromoCodeInput(p.code)}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border transition-colors cursor-pointer whitespace-nowrap ${
                        isActive
                          ? 'bg-[#059669] text-white border-[#059669]'
                          : 'bg-white dark:bg-[#171A22] text-[#161922] dark:text-[#F3F5F9] border-[#E4E7EC] dark:border-[#262B38] hover:border-[#059669]'
                      }`}
                    >
                      {p.code}
                    </button>
                  );
                })}
              </div>

              {promoFeedback && (
                <p
                  className={`text-xs font-medium ${
                    promoFeedback.ok ? 'text-[#059669] dark:text-[#34D399]' : 'text-amber-600 dark:text-amber-400'
                  }`}
                >
                  {promoFeedback.text}
                </p>
              )}
              {!promoFeedback && promoEval && !promoEval.valid && promoEval.errorMessage && (
                <p className="text-xs font-medium text-amber-600 dark:text-amber-400">
                  {promoEval.errorMessage}
                </p>
              )}
            </div>

            {/* Totals */}
            <div className="space-y-2 text-sm">
              <div className="flex justify-between text-[#646B7A] dark:text-[#9BA3B4]">
                <span>Kitabların məbləği</span>
                <span className="tabular-nums font-semibold text-[#161922] dark:text-[#F3F5F9]">
                  {cartSubtotal.toFixed(2)} ₼
                </span>
              </div>

              {bundleInfo.totalBundleDiscount > 0 && (
                <div className="flex justify-between gap-2 text-[#059669] dark:text-[#34D399]">
                  <span className="inline-flex items-center gap-1.5 min-w-0">
                    <Package className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">
                      Dəst endirimi ({bundleInfo.appliedBundles.map((b) => b.title).join(', ')})
                    </span>
                  </span>
                  <span className="tabular-nums font-bold shrink-0">
                    -{bundleInfo.totalBundleDiscount.toFixed(2)} ₼
                  </span>
                </div>
              )}

              {promoEval?.valid && (
                <div className="flex justify-between gap-2 text-[#059669] dark:text-[#34D399]">
                  <span className="inline-flex items-center gap-1.5 min-w-0">
                    <Tag className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">{promoEval.label}</span>
                  </span>
                  <span className="tabular-nums font-bold shrink-0">
                    {promoEval.freeShipping && promoDiscount === 0
                      ? '0 ₼ çatdırılma'
                      : `-${promoDiscount.toFixed(2)} ₼`}
                  </span>
                </div>
              )}

              <div className="flex justify-between text-[#646B7A] dark:text-[#9BA3B4]">
                <span>Çatdırılma</span>
                <span className="tabular-nums font-semibold text-[#0E9F6E] dark:text-[#34D399]">
                  {shippingFee === 0 ? 'Ödənişsiz' : `${shippingFee.toFixed(2)} ₼`}
                </span>
              </div>
              <div className="flex justify-between text-[#646B7A] dark:text-[#9BA3B4]">
                <span className="inline-flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-[#059669]" />
                  <span>Oxucu kartı keşbek (5%)</span>
                </span>
                <span className="tabular-nums font-bold text-[#0E9F6E] dark:text-[#34D399]">
                  +{earnedCashback.toFixed(2)} ₼
                </span>
              </div>
              {shippingFee > 0 && (
                <p className="text-xs text-[#646B7A] dark:text-[#9BA3B4]">
                  {threshold} ₼ və üzəri sifarişlərdə çatdırılma ödənişsizdir.
                </p>
              )}
              <div className="flex justify-between text-base font-bold pt-2 border-t border-[#E4E7EC] dark:border-[#262B38]">
                <span>Yekun məbləğ</span>
                <span className="tabular-nums text-xl text-[#059669]">
                  {grandTotal.toFixed(2)} ₼
                </span>
              </div>
            </div>

            {!user ? (
              <div className="rounded-2xl bg-[#F4F5F7] dark:bg-[#0E1015] border border-[#E4E7EC] dark:border-[#262B38] p-5 space-y-3 text-center">
                <p className="text-sm text-[#161922] dark:text-[#F3F5F9]">
                  Sifarişinizi hesabınıza bağlamaq və keşbek qazanmaq üçün Google hesabınızla daxil olun.
                </p>
                <button
                  type="button"
                  onClick={loginWithGoogle}
                  className="w-full py-2.5 rounded-xl bg-[#059669] hover:bg-[#047857] text-white text-sm font-semibold transition-colors cursor-pointer"
                >
                  Hesaba daxil ol və davam et
                </button>
              </div>
            ) : (
              <form onSubmit={handleCheckout} className="space-y-3.5">
                <div>
                  <label className="block text-xs font-semibold text-[#646B7A] dark:text-[#9BA3B4] mb-1">
                    Ad və soyad
                  </label>
                  <input
                    type="text"
                    required
                    minLength={2}
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Məs: Leyla Əliyeva"
                    className="w-full rounded-xl px-3.5 py-2 bg-[#F4F5F7] dark:bg-[#0E1015] border border-[#E4E7EC] dark:border-[#262B38] text-sm text-[#161922] dark:text-[#F3F5F9] focus:outline-none focus:border-[#059669]"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-[#646B7A] dark:text-[#9BA3B4] mb-1">
                      Telefon
                    </label>
                    <input
                      type="tel"
                      required
                      minLength={5}
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+994 50 000 00 00"
                      className="w-full rounded-xl px-3.5 py-2 bg-[#F4F5F7] dark:bg-[#0E1015] border border-[#E4E7EC] dark:border-[#262B38] text-sm text-[#161922] dark:text-[#F3F5F9] tabular-nums focus:outline-none focus:border-[#059669]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#646B7A] dark:text-[#9BA3B4] mb-1">
                      E-poçt
                    </label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="numune@mail.az"
                      className="w-full rounded-xl px-3.5 py-2 bg-[#F4F5F7] dark:bg-[#0E1015] border border-[#E4E7EC] dark:border-[#262B38] text-sm text-[#161922] dark:text-[#F3F5F9] focus:outline-none focus:border-[#059669]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#646B7A] dark:text-[#9BA3B4] mb-1">
                    Şəhər
                  </label>
                  <input
                    type="text"
                    required
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="Bakı"
                    className="w-full rounded-xl px-3.5 py-2 bg-[#F4F5F7] dark:bg-[#0E1015] border border-[#E4E7EC] dark:border-[#262B38] text-sm text-[#161922] dark:text-[#F3F5F9] focus:outline-none focus:border-[#059669]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#646B7A] dark:text-[#9BA3B4] mb-1">
                    Ünvan
                  </label>
                  <input
                    type="text"
                    required
                    minLength={5}
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="Küçə, bina, mənzil"
                    className="w-full rounded-xl px-3.5 py-2 bg-[#F4F5F7] dark:bg-[#0E1015] border border-[#E4E7EC] dark:border-[#262B38] text-sm text-[#161922] dark:text-[#F3F5F9] focus:outline-none focus:border-[#059669]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#646B7A] dark:text-[#9BA3B4] mb-1">
                    Qeyd (istəyə bağlı)
                  </label>
                  <textarea
                    rows={2}
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder="Kuryer üçün əlavə qeyd..."
                    className="w-full rounded-xl px-3.5 py-2 bg-[#F4F5F7] dark:bg-[#0E1015] border border-[#E4E7EC] dark:border-[#262B38] text-sm text-[#161922] dark:text-[#F3F5F9] focus:outline-none focus:border-[#059669]"
                  />
                </div>

                {/* Wavy Green Card & Taksit Payment Method */}
                <div className="pt-2 space-y-2.5">
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#646B7A] dark:text-[#9BA3B4]">
                    Ödəniş üsulu
                  </label>
                  <div className="grid grid-cols-1 gap-2">
                    <label
                      className={`p-3 rounded-xl border text-xs font-semibold flex items-center justify-between gap-2 cursor-pointer transition-colors ${
                        paymentChoice === 'card'
                          ? 'bg-[#0E241E] text-white border-[#059669]'
                          : 'bg-[#F4F5F7] dark:bg-[#0E1015] text-[#161922] dark:text-[#F3F5F9] border-[#E4E7EC] dark:border-[#262B38]'
                      }`}
                    >
                      <span className="flex items-center gap-2">
                        <input
                          type="radio"
                          name="payment"
                          checked={paymentChoice === 'card'}
                          onChange={() => setPaymentChoice('card')}
                          className="accent-[#059669]"
                        />
                        <CreditCard className="w-4 h-4 text-[#059669]" />
                        <span>Bank / Oxucu kartı (birdəfəlik)</span>
                      </span>
                      <span className="text-[#34D399] tabular-nums">+5% keşbek</span>
                    </label>

                    <label
                      className={`p-3 rounded-xl border text-xs font-semibold flex items-center justify-between gap-2 cursor-pointer transition-colors ${
                        paymentChoice === 'taksit'
                          ? 'bg-[#0E241E] text-white border-[#059669]'
                          : 'bg-[#F4F5F7] dark:bg-[#0E1015] text-[#161922] dark:text-[#F3F5F9] border-[#E4E7EC] dark:border-[#262B38]'
                      }`}
                    >
                      <span className="flex items-center gap-2">
                        <input
                          type="radio"
                          name="payment"
                          checked={paymentChoice === 'taksit'}
                          onChange={() => setPaymentChoice('taksit')}
                          className="accent-[#059669]"
                        />
                        <Sparkles className="w-4 h-4 text-[#059669]" />
                        <span>0% Taksit (hissə-hissə)</span>
                      </span>
                      <span className="text-[#34D399] tabular-nums">0% komissiya</span>
                    </label>

                    <label
                      className={`p-3 rounded-xl border text-xs font-semibold flex items-center gap-2 cursor-pointer transition-colors ${
                        paymentChoice === 'cash'
                          ? 'bg-[#0E241E] text-white border-[#059669]'
                          : 'bg-[#F4F5F7] dark:bg-[#0E1015] text-[#161922] dark:text-[#F3F5F9] border-[#E4E7EC] dark:border-[#262B38]'
                      }`}
                    >
                      <input
                        type="radio"
                        name="payment"
                        checked={paymentChoice === 'cash'}
                        onChange={() => setPaymentChoice('cash')}
                        className="accent-[#059669]"
                      />
                      <span>Çatdırılma zamanı nağd</span>
                    </label>
                  </div>

                  {paymentChoice === 'taksit' && (
                    <div className="rounded-2xl bg-[#F4F5F7] dark:bg-[#0E1015] border border-[#E4E7EC] dark:border-[#262B38] p-3.5 space-y-2.5">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-semibold text-[#646B7A] dark:text-[#9BA3B4]">
                          Aylıq ödəniş:
                        </span>
                        <span className="font-bold text-[#059669] tabular-nums">
                          {monthlyTaksit.toFixed(2)} ₼ × {taksitMonths} ay
                        </span>
                      </div>
                      <div className="grid grid-cols-4 gap-2">
                        {TAKSIT_OPTIONS.map((m) => (
                          <button
                            key={m}
                            type="button"
                            onClick={() => setTaksitMonths(m)}
                            className={`py-1.5 rounded-xl text-xs font-bold border cursor-pointer tabular-nums ${
                              taksitMonths === m
                                ? 'bg-[#059669] text-white border-[#059669]'
                                : 'bg-white dark:bg-[#171A22] text-[#161922] dark:text-[#F3F5F9] border-[#E4E7EC] dark:border-[#262B38]'
                            }`}
                          >
                            {m} ay
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {(paymentChoice === 'card' || paymentChoice === 'taksit') && (
                    <div className="rounded-2xl bg-[#F4F5F7] dark:bg-[#0E1015] border border-[#E4E7EC] dark:border-[#262B38] p-3.5 space-y-2">
                      <p className="text-[11px] text-[#646B7A] dark:text-[#9BA3B4]">
                        Kart təsdiqi üçün Bank / Oxucu kartının son 4 rəqəmini qeyd edin (tam kart nömrəsi saxlanılmır).
                      </p>
                      <input
                        type="text"
                        maxLength={4}
                        value={cardLast4}
                        onChange={(e) => setCardLast4(e.target.value.replace(/\D/g, ''))}
                        placeholder="Son 4 rəqəm (məs: 4242)"
                        className="w-full rounded-xl px-3 py-2 bg-white dark:bg-[#171A22] border border-[#E4E7EC] dark:border-[#262B38] text-sm tabular-nums focus:outline-none focus:border-[#059669]"
                      />
                    </div>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-3 rounded-xl bg-[#059669] hover:bg-[#047857] text-white text-sm font-semibold transition-colors cursor-pointer disabled:opacity-60"
                >
                  {submitting
                    ? 'Sifariş göndərilir...'
                    : paymentChoice === 'taksit'
                    ? `Taksitlə təsdiqlə (${monthlyTaksit.toFixed(2)} ₼/ay)`
                    : 'Sifarişi təsdiqlə'}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
