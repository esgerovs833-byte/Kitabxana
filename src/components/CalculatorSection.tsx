import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  Calculator,
  Clock,
  CreditCard,
  Package,
  RotateCcw,
  ShoppingBag,
  Sparkles,
  Truck,
} from 'lucide-react';
import { getEffectivePrice, useStore } from '../context/StoreContext';
import { WaveGreenDecor } from './WaveGreenDecor';

type CalculatorMode = 'taksit' | 'reading' | 'order';
type ReadingPace = 'slow' | 'normal' | 'fast';
type DeliveryZone = 'baku' | 'absheron' | 'regions';

const TAKSIT_MONTHS = [2, 3, 6, 12, 18] as const;

const PACE_MINUTES_PER_PAGE: Record<ReadingPace, { label: string; minutes: number }> = {
  slow: { label: 'Dərin və yavaş (2.4 dəq/səh)', minutes: 2.4 },
  normal: { label: 'Orta temp (1.6 dəq/səh)', minutes: 1.6 },
  fast: { label: 'Sürətli oxu (1.1 dəq/səh)', minutes: 1.1 },
};

const ZONE_DELIVERY: Record<
  DeliveryZone,
  { label: string; eta: string; surcharge: number }
> = {
  baku: { label: 'Bakı daxili', eta: '24 saat ərzində', surcharge: 0 },
  absheron: { label: 'Sumqayıt və Abşeron', eta: '1–2 iş günü', surcharge: 1.5 },
  regions: { label: 'Azərbaycanın regionları', eta: '2–4 iş günü', surcharge: 3.0 },
};

export function CalculatorSection() {
  const { books, settings, addToCart } = useStore();

  const [mode, setMode] = useState<CalculatorMode>('taksit');

  // Mode 0: 0% Taksit & Cashback Calculator
  const [taksitAmount, setTaksitAmount] = useState<number>(60);
  const [taksitMonths, setTaksitMonths] = useState<number>(6);
  const [cashbackTier, setCashbackTier] = useState<5 | 10>(5);

  // Mode 1: Reading plan & chosen book calculator
  const [selectedBookId, setSelectedBookId] = useState<string>(() => books[0]?.id || '');
  const [customPages, setCustomPages] = useState<number>(() => books[0]?.pages || 320);
  const [useCustomPages, setUseCustomPages] = useState(false);
  const [pagesPerDay, setPagesPerDay] = useState<number>(30);
  const [pace, setPace] = useState<ReadingPace>('normal');
  const [bookCopies, setBookCopies] = useState<number>(1);
  const [zone, setZone] = useState<DeliveryZone>('baku');

  // Mode 2: Order, budget & bulk calculator
  const [orderBookCount, setOrderBookCount] = useState<number>(3);
  const [avgBookPrice, setAvgBookPrice] = useState<number>(18);
  const [giftWrap, setGiftWrap] = useState<boolean>(false);
  const [expressBaku, setExpressBaku] = useState<boolean>(false);
  const [orderZone, setOrderZone] = useState<DeliveryZone>('baku');

  const selectedBook = useMemo(
    () => books.find((b) => b.id === selectedBookId) || books[0],
    [books, selectedBookId]
  );

  const freeThreshold = settings.freeShippingThreshold ?? 50;
  const baseShippingFee = settings.shippingFee ?? 4;

  const taksitStats = useMemo(() => {
    const amount = Math.max(5, Math.min(1000, taksitAmount));
    const monthlyPayment = Number((amount / taksitMonths).toFixed(2));
    const cashbackAmount = Number(((amount * cashbackTier) / 100).toFixed(2));
    const netCost = Number((amount - cashbackAmount).toFixed(2));
    return {
      amount,
      monthlyPayment,
      cashbackAmount,
      netCost,
    };
  }, [taksitAmount, taksitMonths, cashbackTier]);

  // Reading calculations
  const readingStats = useMemo(() => {
    const activePages = useCustomPages
      ? Math.max(10, Math.min(5000, customPages))
      : selectedBook?.pages ?? 320;
    const totalPages = activePages * bookCopies;
    const daily = Math.max(5, Math.min(300, pagesPerDay));
    const daysNeeded = Math.max(1, Math.ceil(totalPages / daily));
    const totalMinutes = Math.round(totalPages * PACE_MINUTES_PER_PAGE[pace].minutes);
    const hours = Math.floor(totalMinutes / 60);
    const mins = totalMinutes % 60;

    const unitPrice = selectedBook ? getEffectivePrice(selectedBook) : 15;
    const booksSubtotal = Number((unitPrice * bookCopies).toFixed(2));
    const qualifiesFreeShipping = booksSubtotal >= freeThreshold;
    const shippingCost = qualifiesFreeShipping
      ? 0
      : Number((baseShippingFee + ZONE_DELIVERY[zone].surcharge).toFixed(2));
    const grandTotal = Number((booksSubtotal + shippingCost).toFixed(2));
    const remainingForFree = Math.max(0, Number((freeThreshold - booksSubtotal).toFixed(2)));

    const finishDate = new Date();
    finishDate.setDate(finishDate.getDate() + daysNeeded);
    const finishDateStr = finishDate.toLocaleDateString('az-AZ', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });

    return {
      activePages,
      totalPages,
      daysNeeded,
      hours,
      mins,
      unitPrice,
      booksSubtotal,
      qualifiesFreeShipping,
      shippingCost,
      grandTotal,
      remainingForFree,
      finishDateStr,
    };
  }, [
    useCustomPages,
    customPages,
    selectedBook,
    bookCopies,
    pagesPerDay,
    pace,
    freeThreshold,
    baseShippingFee,
    zone,
  ]);

  // Order / Budget calculations
  const orderStats = useMemo(() => {
    const count = Math.max(1, Math.min(50, orderBookCount));
    const unit = Math.max(5, Math.min(100, avgBookPrice));
    const rawBooksTotal = Number((count * unit).toFixed(2));

    const bundleDiscountRate = count >= 10 ? 0.1 : count >= 5 ? 0.05 : 0;
    const bundleDiscount = Number((rawBooksTotal * bundleDiscountRate).toFixed(2));
    const discountedSubtotal = Number((rawBooksTotal - bundleDiscount).toFixed(2));

    const wrapFee = giftWrap ? 3.5 : 0;
    const qualifiesFree = discountedSubtotal >= freeThreshold && !expressBaku;
    const shippingFee = qualifiesFree
      ? 0
      : Number(
          (
            baseShippingFee +
            ZONE_DELIVERY[orderZone].surcharge +
            (expressBaku && orderZone === 'baku' ? 4 : 0)
          ).toFixed(2)
        );
    const finalTotal = Number((discountedSubtotal + wrapFee + shippingFee).toFixed(2));
    const remainingForFree = Math.max(
      0,
      Number((freeThreshold - discountedSubtotal).toFixed(2))
    );

    return {
      count,
      rawBooksTotal,
      bundleDiscountRate,
      bundleDiscount,
      discountedSubtotal,
      wrapFee,
      qualifiesFree,
      shippingFee,
      finalTotal,
      remainingForFree,
    };
  }, [
    orderBookCount,
    avgBookPrice,
    giftWrap,
    expressBaku,
    orderZone,
    freeThreshold,
    baseShippingFee,
  ]);

  const matchingBudgetBooks = useMemo(() => {
    return books
      .filter((b) => getEffectivePrice(b) <= avgBookPrice + 2 && b.stock > 0)
      .slice(0, 3);
  }, [books, avgBookPrice]);

  const handleBookChange = (id: string) => {
    setSelectedBookId(id);
    const found = books.find((b) => b.id === id);
    if (found) {
      setCustomPages(found.pages);
      setUseCustomPages(false);
    }
  };

  const resetTaksit = () => {
    setTaksitAmount(60);
    setTaksitMonths(6);
    setCashbackTier(5);
  };

  const resetReading = () => {
    const first = books[0];
    if (first) {
      setSelectedBookId(first.id);
      setCustomPages(first.pages);
    }
    setUseCustomPages(false);
    setPagesPerDay(30);
    setPace('normal');
    setBookCopies(1);
    setZone('baku');
  };

  const resetOrder = () => {
    setOrderBookCount(3);
    setAvgBookPrice(18);
    setGiftWrap(false);
    setExpressBaku(false);
    setOrderZone('baku');
  };

  return (
    <section
      id="hesablayici"
      className="max-w-[1400px] mx-auto px-4 sm:px-6 py-10"
    >
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-7 pb-4 border-b border-[#E4E7EC] dark:border-[#262B38]">
        <div>
          <p className="text-xs tracking-[0.16em] uppercase text-[#047857] dark:text-[#34D399] font-bold mb-1">
            Oxucu kartı hesablayıcısı
          </p>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#161922] dark:text-[#F3F5F9] text-balance">
            Taksit, keşbek və oxu hesablayıcısı
          </h2>
        </div>

        {/* Mode Switcher */}
        <div
          role="tablist"
          aria-label="Hesablayıcı rejimi"
          className="inline-flex flex-wrap rounded-2xl border border-[#E4E7EC] dark:border-[#262B38] bg-white dark:bg-[#171A22] p-1 self-start lg:self-auto"
        >
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'taksit'}
            onClick={() => setMode('taksit')}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              mode === 'taksit'
                ? 'bg-[#059669] text-white'
                : 'text-[#161922] dark:text-[#F3F5F9] hover:text-[#059669]'
            }`}
          >
            <CreditCard className="w-4 h-4" />
            <span>Taksit və Keşbek</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'reading'}
            onClick={() => setMode('reading')}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              mode === 'reading'
                ? 'bg-[#059669] text-white'
                : 'text-[#161922] dark:text-[#F3F5F9] hover:text-[#059669]'
            }`}
          >
            <Clock className="w-4 h-4" />
            <span>Oxu müddəti</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'order'}
            onClick={() => setMode('order')}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              mode === 'order'
                ? 'bg-[#059669] text-white'
                : 'text-[#161922] dark:text-[#F3F5F9] hover:text-[#059669]'
            }`}
          >
            <Calculator className="w-4 h-4" />
            <span>Sifariş və büdcə</span>
          </button>
        </div>
      </div>

      <div className="bg-white dark:bg-[#171A22] rounded-3xl border border-[#E4E7EC] dark:border-[#262B38] p-6 sm:p-8 lg:p-10 shadow-xs">
        {mode === 'taksit' ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
            <div className="lg:col-span-7 space-y-6">
              <div className="flex items-center justify-between gap-4">
                <h3 className="font-display text-xl sm:text-2xl font-bold text-[#161922] dark:text-[#F3F5F9]">
                  0% Taksit və keşbek kalkulyatoru
                </h3>
                <button
                  type="button"
                  onClick={resetTaksit}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#646B7A] hover:text-[#059669] transition-colors cursor-pointer whitespace-nowrap"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Sıfırla</span>
                </button>
              </div>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <label
                    htmlFor="calc-taksit-amount"
                    className="text-xs font-bold uppercase tracking-wider text-[#646B7A] dark:text-[#9BA3B4]"
                  >
                    Səbət və ya kitab məbləği
                  </label>
                  <span className="text-base font-bold text-[#059669] tabular-nums">
                    {taksitStats.amount.toFixed(2)} ₼
                  </span>
                </div>
                <input
                  id="calc-taksit-amount"
                  type="range"
                  min={10}
                  max={400}
                  step={5}
                  value={taksitAmount}
                  onChange={(e) => setTaksitAmount(Number(e.target.value))}
                  className="w-full accent-[#059669] cursor-pointer"
                />
                <div className="flex justify-between text-[11px] text-[#646B7A] dark:text-[#9BA3B4] tabular-nums mt-1">
                  <span>10 ₼</span>
                  <span>100 ₼</span>
                  <span>250 ₼</span>
                  <span>400 ₼</span>
                </div>
              </div>

              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[#646B7A] dark:text-[#9BA3B4] mb-2.5">
                  Taksit müddəti (0% komissiya)
                </p>
                <div className="grid grid-cols-5 gap-2">
                  {TAKSIT_MONTHS.map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => setTaksitMonths(m)}
                      className={`py-2.5 rounded-xl text-xs sm:text-sm font-bold border transition-colors cursor-pointer tabular-nums ${
                        taksitMonths === m
                          ? 'bg-[#059669] text-white border-[#059669]'
                          : 'bg-[#F4F5F7] dark:bg-[#0E1015] text-[#161922] dark:text-[#F3F5F9] border-[#E4E7EC] dark:border-[#262B38] hover:border-[#059669]'
                      }`}
                    >
                      {m} ay
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[#646B7A] dark:text-[#9BA3B4] mb-2.5">
                  Keşbek tarifi
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setCashbackTier(5)}
                    className={`p-4 rounded-2xl border text-left transition-colors cursor-pointer ${
                      cashbackTier === 5
                        ? 'bg-[#171923] text-white border-[#171923] dark:border-[#059669]'
                        : 'bg-[#F4F5F7] dark:bg-[#0E1015] text-[#161922] dark:text-[#F3F5F9] border-[#E4E7EC] dark:border-[#262B38]'
                    }`}
                  >
                    <p className="text-sm font-bold">Standart Oxucu Kartı · 5%</p>
                    <p className="text-xs opacity-75 mt-0.5">
                      Bütün kitab alışlarında daimi keşbek
                    </p>
                  </button>
                  <button
                    type="button"
                    onClick={() => setCashbackTier(10)}
                    className={`p-4 rounded-2xl border text-left transition-colors cursor-pointer ${
                      cashbackTier === 10
                        ? 'bg-[#171923] text-white border-[#171923] dark:border-[#059669]'
                        : 'bg-[#F4F5F7] dark:bg-[#0E1015] text-[#161922] dark:text-[#F3F5F9] border-[#E4E7EC] dark:border-[#262B38]'
                    }`}
                  >
                    <p className="text-sm font-bold">Kampaniya / Təhsil · 10%</p>
                    <p className="text-xs opacity-75 mt-0.5">
                      Seçilmiş fənlər və aksiyalı nəşrlərdə
                    </p>
                  </button>
                </div>
              </div>
            </div>

            {/* Taksit Result Panel */}
            <div className="relative overflow-hidden lg:col-span-5 rounded-2xl bg-gradient-to-br from-[#0F171E] via-[#0E241E] to-[#064E3B] text-white p-6 sm:p-7 flex flex-col justify-between space-y-6">
              <WaveGreenDecor variant="card" />
              <div className="relative">
                <div className="flex items-center gap-2 text-xs tracking-[0.16em] uppercase text-[#34D399] font-bold mb-2">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Ödəniş cədvəli</span>
                </div>

                <div className="pb-5 border-b border-white/15">
                  <p className="text-xs text-white/75">Aylıq taksit ödənişi</p>
                  <p className="font-display text-4xl font-bold text-white tabular-nums mt-1">
                    {taksitStats.monthlyPayment.toFixed(2)} ₼{' '}
                    <span className="text-base font-medium text-white/70">/ ay</span>
                  </p>
                </div>

                <dl className="space-y-3 pt-5 text-sm">
                  <div className="flex justify-between gap-3">
                    <dt className="text-white/75">Taksit müddəti</dt>
                    <dd className="font-semibold tabular-nums">
                      {taksitMonths} ay · 0% faiz
                    </dd>
                  </div>
                  <div className="flex justify-between gap-3">
                    <dt className="text-white/75">Ümumi məbləğ</dt>
                    <dd className="font-semibold tabular-nums">
                      {taksitStats.amount.toFixed(2)} ₼
                    </dd>
                  </div>
                  <div className="flex justify-between gap-3">
                    <dt className="text-white/75">Qazanılan keşbek ({cashbackTier}%)</dt>
                    <dd className="font-bold text-[#34D399] tabular-nums">
                      +{taksitStats.cashbackAmount.toFixed(2)} ₼
                    </dd>
                  </div>
                  <div className="flex justify-between gap-3 pt-3 border-t border-white/15 text-base">
                    <dt className="font-semibold">Keşbekdən sonra faktiki xərc</dt>
                    <dd className="font-display text-2xl font-bold text-[#34D399] tabular-nums">
                      {taksitStats.netCost.toFixed(2)} ₼
                    </dd>
                  </div>
                </dl>
              </div>

              <Link
                to={`/kitablar?maxQiymet=${Math.max(15, Math.round(taksitAmount))}`}
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#059669] hover:bg-[#047857] text-white text-sm font-semibold transition-colors whitespace-nowrap"
              >
                <span>Bu büdcəyə uyğun kitabları gör</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        ) : mode === 'reading' ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
            <div className="lg:col-span-7 space-y-5">
              <div className="flex items-center justify-between gap-4">
                <h3 className="font-display text-xl sm:text-2xl font-bold text-[#161922] dark:text-[#F3F5F9]">
                  Oxu parametrlərini seçin
                </h3>
                <button
                  type="button"
                  onClick={resetReading}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#646B7A] hover:text-[#059669] transition-colors cursor-pointer whitespace-nowrap"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Sıfırla</span>
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label
                    htmlFor="calc-book-select"
                    className="block text-xs font-bold uppercase tracking-wider text-[#646B7A] dark:text-[#9BA3B4] mb-1.5"
                  >
                    Kataloqdan kitab seçin
                  </label>
                  <select
                    id="calc-book-select"
                    value={selectedBook?.id || ''}
                    onChange={(e) => handleBookChange(e.target.value)}
                    className="w-full rounded-xl px-3.5 py-2.5 bg-[#F4F5F7] dark:bg-[#0E1015] border border-[#E4E7EC] dark:border-[#262B38] text-sm text-[#161922] dark:text-[#F3F5F9] focus:outline-none focus:border-[#059669]"
                  >
                    {books.map((b) => (
                      <option key={b.id} value={b.id}>
                        {b.title} — {b.authorName} ({b.pages} səh ·{' '}
                        {getEffectivePrice(b).toFixed(2)} ₼)
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label
                      htmlFor="calc-pages-input"
                      className="text-xs font-bold uppercase tracking-wider text-[#646B7A] dark:text-[#9BA3B4]"
                    >
                      Səhifə sayı
                    </label>
                    <label className="inline-flex items-center gap-1.5 text-[11px] text-[#646B7A] cursor-pointer">
                      <input
                        type="checkbox"
                        checked={useCustomPages}
                        onChange={(e) => setUseCustomPages(e.target.checked)}
                        className="accent-[#059669]"
                      />
                      <span>Əl ilə daxil et</span>
                    </label>
                  </div>
                  <input
                    id="calc-pages-input"
                    type="number"
                    min={10}
                    max={5000}
                    disabled={!useCustomPages}
                    value={useCustomPages ? customPages : selectedBook?.pages ?? 320}
                    onChange={(e) =>
                      setCustomPages(Math.max(10, Number(e.target.value) || 10))
                    }
                    className="w-full rounded-xl px-3.5 py-2.5 bg-[#F4F5F7] dark:bg-[#0E1015] border border-[#E4E7EC] dark:border-[#262B38] text-sm text-[#161922] dark:text-[#F3F5F9] tabular-nums focus:outline-none focus:border-[#059669] disabled:opacity-70"
                  />
                </div>

                <div>
                  <label
                    htmlFor="calc-copies-input"
                    className="block text-xs font-bold uppercase tracking-wider text-[#646B7A] dark:text-[#9BA3B4] mb-1.5"
                  >
                    Kitab sayı (nüsxə)
                  </label>
                  <div className="flex items-center rounded-xl border border-[#E4E7EC] dark:border-[#262B38] bg-[#F4F5F7] dark:bg-[#0E1015]">
                    <button
                      type="button"
                      onClick={() => setBookCopies((c) => Math.max(1, c - 1))}
                      aria-label="Sayı azalt"
                      className="px-3.5 py-2.5 text-sm font-bold text-[#161922] dark:text-[#F3F5F9] hover:bg-[#E4E7EC] dark:hover:bg-[#222634] rounded-l-xl transition-colors cursor-pointer"
                    >
                      −
                    </button>
                    <input
                      id="calc-copies-input"
                      type="number"
                      min={1}
                      max={30}
                      value={bookCopies}
                      onChange={(e) =>
                        setBookCopies(
                          Math.max(1, Math.min(30, Number(e.target.value) || 1))
                        )
                      }
                      className="w-full text-center py-2.5 bg-transparent text-sm font-bold text-[#161922] dark:text-[#F3F5F9] tabular-nums focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setBookCopies((c) => Math.min(30, c + 1))}
                      aria-label="Sayı artır"
                      className="px-3.5 py-2.5 text-sm font-bold text-[#161922] dark:text-[#F3F5F9] hover:bg-[#E4E7EC] dark:hover:bg-[#222634] rounded-r-xl transition-colors cursor-pointer"
                    >
                      +
                    </button>
                  </div>
                </div>

                <div className="sm:col-span-2">
                  <div className="flex items-center justify-between mb-1.5">
                    <label
                      htmlFor="calc-daily-pages"
                      className="text-xs font-bold uppercase tracking-wider text-[#646B7A] dark:text-[#9BA3B4]"
                    >
                      Gündəlik oxu hədəfi
                    </label>
                    <span className="text-sm font-bold text-[#059669] tabular-nums">
                      {pagesPerDay} səhifə / gün
                    </span>
                  </div>
                  <input
                    id="calc-daily-pages"
                    type="range"
                    min={5}
                    max={150}
                    step={5}
                    value={pagesPerDay}
                    onChange={(e) => setPagesPerDay(Number(e.target.value))}
                    className="w-full accent-[#059669] cursor-pointer"
                  />
                  <div className="flex justify-between text-[11px] text-[#646B7A] dark:text-[#9BA3B4] tabular-nums mt-1">
                    <span>5 səh/gün</span>
                    <span>50 səh/gün</span>
                    <span>100 səh/gün</span>
                    <span>150 səh/gün</span>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="calc-pace"
                    className="block text-xs font-bold uppercase tracking-wider text-[#646B7A] dark:text-[#9BA3B4] mb-1.5"
                  >
                    Oxu sürəti
                  </label>
                  <select
                    id="calc-pace"
                    value={pace}
                    onChange={(e) => setPace(e.target.value as ReadingPace)}
                    className="w-full rounded-xl px-3.5 py-2.5 bg-[#F4F5F7] dark:bg-[#0E1015] border border-[#E4E7EC] dark:border-[#262B38] text-sm text-[#161922] dark:text-[#F3F5F9] focus:outline-none focus:border-[#059669]"
                  >
                    {(Object.keys(PACE_MINUTES_PER_PAGE) as ReadingPace[]).map(
                      (key) => (
                        <option key={key} value={key}>
                          {PACE_MINUTES_PER_PAGE[key].label}
                        </option>
                      )
                    )}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="calc-zone"
                    className="block text-xs font-bold uppercase tracking-wider text-[#646B7A] dark:text-[#9BA3B4] mb-1.5"
                  >
                    Çatdırılma bölgəsi
                  </label>
                  <select
                    id="calc-zone"
                    value={zone}
                    onChange={(e) => setZone(e.target.value as DeliveryZone)}
                    className="w-full rounded-xl px-3.5 py-2.5 bg-[#F4F5F7] dark:bg-[#0E1015] border border-[#E4E7EC] dark:border-[#262B38] text-sm text-[#161922] dark:text-[#F3F5F9] focus:outline-none focus:border-[#059669]"
                  >
                    {(Object.keys(ZONE_DELIVERY) as DeliveryZone[]).map((z) => (
                      <option key={z} value={z}>
                        {ZONE_DELIVERY[z].label} ({ZONE_DELIVERY[z].eta})
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            <div className="relative overflow-hidden lg:col-span-5 rounded-2xl bg-gradient-to-br from-[#0F171E] via-[#0E241E] to-[#064E3B] text-white p-6 sm:p-7 flex flex-col justify-between space-y-6">
              <WaveGreenDecor variant="card" />
              <div className="relative">
                <p className="text-xs tracking-[0.16em] uppercase text-[#34D399] font-bold mb-2">
                  Hesablama nəticəsi
                </p>
                <div className="grid grid-cols-2 gap-4 pb-5 border-b border-white/15">
                  <div>
                    <p className="text-xs text-white/75">Bitirmə müddəti</p>
                    <p className="font-display text-3xl font-bold text-white tabular-nums mt-0.5">
                      {readingStats.daysNeeded} gün
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-white/75">Ümumi oxu vaxtı</p>
                    <p className="font-display text-3xl font-bold text-[#34D399] tabular-nums mt-0.5">
                      {readingStats.hours}s {readingStats.mins}d
                    </p>
                  </div>
                </div>

                <dl className="space-y-2.5 pt-5 text-sm">
                  <div className="flex justify-between gap-3">
                    <dt className="text-white/75">Ümumi həcm</dt>
                    <dd className="font-medium tabular-nums">
                      {readingStats.totalPages} səhifə
                    </dd>
                  </div>
                  <div className="flex justify-between gap-3">
                    <dt className="text-white/75">Təxmini bitmə tarixi</dt>
                    <dd className="font-medium text-right">
                      {readingStats.finishDateStr}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-3">
                    <dt className="text-white/75">Kitab məbləği</dt>
                    <dd className="font-medium tabular-nums">
                      {readingStats.booksSubtotal.toFixed(2)} ₼
                    </dd>
                  </div>
                  <div className="flex justify-between gap-3">
                    <dt className="text-white/75">
                      Çatdırılma ({ZONE_DELIVERY[zone].label})
                    </dt>
                    <dd className="font-medium tabular-nums">
                      {readingStats.qualifiesFreeShipping ? (
                        <span className="text-[#34D399]">Pulsuz</span>
                      ) : (
                        `${readingStats.shippingCost.toFixed(2)} ₼`
                      )}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-3 pt-3 border-t border-white/15 text-base">
                    <dt className="font-semibold">Yekun ödəniş</dt>
                    <dd className="font-display text-2xl font-bold text-[#34D399] tabular-nums">
                      {readingStats.grandTotal.toFixed(2)} ₼
                    </dd>
                  </div>
                </dl>

                {!readingStats.qualifiesFreeShipping && (
                  <p className="mt-4 text-xs text-white/85 rounded-xl bg-white/10 px-3.5 py-2.5">
                    Pulsuz çatdırılma üçün səbətə daha{' '}
                    <span className="font-bold text-[#34D399] tabular-nums">
                      {readingStats.remainingForFree.toFixed(2)} ₼
                    </span>{' '}
                    dəyərində kitab əlavə edə bilərsiniz.
                  </p>
                )}
              </div>

              {selectedBook && (
                <div className="flex flex-wrap gap-3 pt-2">
                  <button
                    type="button"
                    disabled={selectedBook.stock <= 0}
                    onClick={() => addToCart(selectedBook.id, bookCopies)}
                    className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#059669] hover:bg-[#047857] text-white text-sm font-semibold transition-colors cursor-pointer disabled:opacity-50 whitespace-nowrap"
                  >
                    <ShoppingBag className="w-4 h-4" />
                    <span>
                      {selectedBook.stock <= 0
                        ? 'Stokda yoxdur'
                        : `Səbətə at (${bookCopies})`}
                    </span>
                  </button>
                  <Link
                    to={`/kitablar/${selectedBook.slug}`}
                    className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl border border-white/25 text-white text-sm font-semibold hover:bg-white/10 transition-colors whitespace-nowrap"
                  >
                    <span>Kitaba bax</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
            <div className="lg:col-span-7 space-y-5">
              <div className="flex items-center justify-between gap-4">
                <h3 className="font-display text-xl sm:text-2xl font-bold text-[#161922] dark:text-[#F3F5F9]">
                  Sifariş və büdcə parametrləri
                </h3>
                <button
                  type="button"
                  onClick={resetOrder}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#646B7A] hover:text-[#059669] transition-colors cursor-pointer whitespace-nowrap"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Sıfırla</span>
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label
                      htmlFor="calc-order-count"
                      className="text-xs font-bold uppercase tracking-wider text-[#646B7A] dark:text-[#9BA3B4]"
                    >
                      Kitab sayı
                    </label>
                    <span className="text-sm font-bold text-[#059669] tabular-nums">
                      {orderBookCount} kitab
                    </span>
                  </div>
                  <input
                    id="calc-order-count"
                    type="range"
                    min={1}
                    max={25}
                    value={orderBookCount}
                    onChange={(e) => setOrderBookCount(Number(e.target.value))}
                    className="w-full accent-[#059669] cursor-pointer"
                  />
                  <div className="flex justify-between text-[11px] text-[#646B7A] dark:text-[#9BA3B4] tabular-nums mt-1">
                    <span>1 kitab</span>
                    <span>5+ (%5)</span>
                    <span>10+ (%10)</span>
                    <span>25</span>
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label
                      htmlFor="calc-avg-price"
                      className="text-xs font-bold uppercase tracking-wider text-[#646B7A] dark:text-[#9BA3B4]"
                    >
                      Orta kitab qiyməti
                    </label>
                    <span className="text-sm font-bold text-[#059669] tabular-nums">
                      {avgBookPrice.toFixed(0)} ₼
                    </span>
                  </div>
                  <input
                    id="calc-avg-price"
                    type="range"
                    min={8}
                    max={45}
                    step={1}
                    value={avgBookPrice}
                    onChange={(e) => setAvgBookPrice(Number(e.target.value))}
                    className="w-full accent-[#059669] cursor-pointer"
                  />
                  <div className="flex justify-between text-[11px] text-[#646B7A] dark:text-[#9BA3B4] tabular-nums mt-1">
                    <span>8 ₼</span>
                    <span>20 ₼</span>
                    <span>32 ₼</span>
                    <span>45 ₼</span>
                  </div>
                </div>

                <div className="sm:col-span-2">
                  <label
                    htmlFor="calc-order-zone"
                    className="block text-xs font-bold uppercase tracking-wider text-[#646B7A] dark:text-[#9BA3B4] mb-1.5"
                  >
                    Çatdırılma ünvanı
                  </label>
                  <select
                    id="calc-order-zone"
                    value={orderZone}
                    onChange={(e) => setOrderZone(e.target.value as DeliveryZone)}
                    className="w-full rounded-xl px-3.5 py-2.5 bg-[#F4F5F7] dark:bg-[#0E1015] border border-[#E4E7EC] dark:border-[#262B38] text-sm text-[#161922] dark:text-[#F3F5F9] focus:outline-none focus:border-[#059669]"
                  >
                    {(Object.keys(ZONE_DELIVERY) as DeliveryZone[]).map((z) => (
                      <option key={z} value={z}>
                        {ZONE_DELIVERY[z].label} · {ZONE_DELIVERY[z].eta}
                      </option>
                    ))}
                  </select>
                </div>

                <label className="flex items-start gap-3 p-3.5 rounded-2xl bg-[#F4F5F7] dark:bg-[#0E1015] border border-[#E4E7EC] dark:border-[#262B38] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={giftWrap}
                    onChange={(e) => setGiftWrap(e.target.checked)}
                    className="mt-0.5 accent-[#059669] w-4 h-4"
                  />
                  <span className="text-sm text-[#161922] dark:text-[#F3F5F9]">
                    <span className="font-semibold block">Hədiyyə qablaşdırması</span>
                    <span className="text-xs text-[#646B7A] dark:text-[#9BA3B4] tabular-nums">
                      Xüsusi qutu və lent (+3.50 ₼)
                    </span>
                  </span>
                </label>

                <label
                  className={`flex items-start gap-3 p-3.5 rounded-2xl bg-[#F4F5F7] dark:bg-[#0E1015] border border-[#E4E7EC] dark:border-[#262B38] ${
                    orderZone === 'baku' ? 'cursor-pointer' : 'opacity-50 cursor-not-allowed'
                  }`}
                >
                  <input
                    type="checkbox"
                    disabled={orderZone !== 'baku'}
                    checked={expressBaku && orderZone === 'baku'}
                    onChange={(e) => setExpressBaku(e.target.checked)}
                    className="mt-0.5 accent-[#059669] w-4 h-4"
                  />
                  <span className="text-sm text-[#161922] dark:text-[#F3F5F9]">
                    <span className="font-semibold block">Ekspres kuryer (2 saat)</span>
                    <span className="text-xs text-[#646B7A] dark:text-[#9BA3B4] tabular-nums">
                      Yalnız Bakı daxili (+4.00 ₼)
                    </span>
                  </span>
                </label>
              </div>

              {matchingBudgetBooks.length > 0 && (
                <div className="pt-3 border-t border-[#E4E7EC] dark:border-[#262B38]">
                  <p className="text-xs font-bold uppercase tracking-wider text-[#646B7A] dark:text-[#9BA3B4] mb-2.5">
                    Bu büdcəyə ({avgBookPrice} ₼) uyğun nümunə nəşrlər
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    {matchingBudgetBooks.map((b) => (
                      <Link
                        key={b.id}
                        to={`/kitablar/${b.slug}`}
                        className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-[#F4F5F7] dark:bg-[#0E1015] border border-[#E4E7EC] dark:border-[#262B38] hover:border-[#059669] text-xs transition-colors"
                      >
                        <span className="truncate font-medium text-[#161922] dark:text-[#F3F5F9]">
                          {b.title}
                        </span>
                        <span className="font-bold text-[#059669] tabular-nums shrink-0">
                          {getEffectivePrice(b).toFixed(2)} ₼
                        </span>
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="relative overflow-hidden lg:col-span-5 rounded-2xl bg-gradient-to-br from-[#0F171E] via-[#0E241E] to-[#064E3B] text-white p-6 sm:p-7 flex flex-col justify-between space-y-6">
              <WaveGreenDecor variant="card" />
              <div className="relative">
                <p className="text-xs tracking-[0.16em] uppercase text-[#34D399] font-bold mb-2">
                  Sifariş xülasəsi
                </p>
                <div className="flex items-baseline justify-between pb-5 border-b border-white/15">
                  <span className="text-sm text-white/80">Yekun təxmini məbləğ</span>
                  <span className="font-display text-4xl font-bold text-white tabular-nums">
                    {orderStats.finalTotal.toFixed(2)} ₼
                  </span>
                </div>

                <dl className="space-y-2.5 pt-5 text-sm">
                  <div className="flex justify-between gap-3">
                    <dt className="text-white/75">
                      Kitabların dəyəri ({orderStats.count} ədəd)
                    </dt>
                    <dd className="font-medium tabular-nums">
                      {orderStats.rawBooksTotal.toFixed(2)} ₼
                    </dd>
                  </div>
                  <div className="flex justify-between gap-3">
                    <dt className="text-white/75">Toplu sifariş güzəşti</dt>
                    <dd className="font-medium tabular-nums text-[#34D399]">
                      {orderStats.bundleDiscount > 0
                        ? `−${orderStats.bundleDiscount.toFixed(2)} ₼ (${Math.round(
                            orderStats.bundleDiscountRate * 100
                          )}%)`
                        : '0.00 ₼'}
                    </dd>
                  </div>
                  {giftWrap && (
                    <div className="flex justify-between gap-3">
                      <dt className="text-white/75">Hədiyyə qablaşdırması</dt>
                      <dd className="font-medium tabular-nums">
                        {orderStats.wrapFee.toFixed(2)} ₼
                      </dd>
                    </div>
                  )}
                  <div className="flex justify-between gap-3">
                    <dt className="text-white/75 inline-flex items-center gap-1.5">
                      <Truck className="w-3.5 h-3.5 text-[#34D399]" />
                      <span>Çatdırılma haqqı</span>
                    </dt>
                    <dd className="font-medium tabular-nums">
                      {orderStats.qualifiesFree ? (
                        <span className="text-[#34D399]">Pulsuz</span>
                      ) : (
                        `${orderStats.shippingFee.toFixed(2)} ₼`
                      )}
                    </dd>
                  </div>
                </dl>

                <div className="mt-5 p-3.5 rounded-xl bg-white/10 text-xs text-white/85">
                  {orderStats.qualifiesFree ? (
                    <span className="inline-flex items-center gap-2">
                      <Package className="w-4 h-4 text-[#34D399] shrink-0" />
                      <span>
                        Sifarişiniz {freeThreshold} ₼ həddini keçdiyi üçün standart çatdırılma tam pulsuzdur.
                      </span>
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-2">
                      <BookOpen className="w-4 h-4 text-[#34D399] shrink-0" />
                      <span>
                        Standart pulsuz çatdırılma üçün{' '}
                        <strong className="text-[#34D399] tabular-nums">
                          {orderStats.remainingForFree.toFixed(2)} ₼
                        </strong>{' '}
                        məbləğ çatışmır.
                      </span>
                    </span>
                  )}
                </div>
              </div>

              <Link
                to={`/kitablar?maxQiymet=${avgBookPrice}`}
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#059669] hover:bg-[#047857] text-white text-sm font-semibold transition-colors whitespace-nowrap"
              >
                <span>Kataloqdan kitab seç</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
