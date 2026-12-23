import React, { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  BookOpen,
  Building2,
  Check,
  Clock,
  CreditCard,
  Feather,
  Headphones,
  Heart,
  ListOrdered,
  Minus,
  Pause,
  Plus,
  Share2,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Star,
  Truck,
} from 'lucide-react';
import { getEffectivePrice, useStore } from '../context/StoreContext';
import { useReader, type ReadingStatus } from '../context/ReaderContext';
import { useAudioPlayer } from '../context/AudioPlayerContext';
import { generateBookChapters } from '../utils/bookPreviewContent';
import { BookCover } from '../components/BookCover';
import { BookCard } from '../components/BookCard';
import { AuthorPortrait } from '../components/AuthorPortrait';

function getAgeRecommendation(genreName: string, categoryName?: string): string {
  const combined = `${genreName} ${categoryName || ''}`.toLowerCase();
  if (combined.includes('uşaq')) return '6+ yaş';
  if (combined.includes('fəlsəfə') || combined.includes('psixologiya') || combined.includes('tarix')) {
    return '16+ yaş';
  }
  if (combined.includes('detektiv') || combined.includes('dram')) return '14+ yaş';
  return '12+ yaş';
}

const TAKSIT_TERMS = [2, 3, 6, 12] as const;

export function BookDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const {
    books,
    authors,
    publishers,
    reviews,
    settings,
    isFavorite,
    toggleFavorite,
    addToCart,
    submitReview,
    user,
    loginWithGoogle,
    showToast,
  } = useStore();
  const {
    openPreview,
    getReadingEntry,
    setReadingStatus,
    updateReadingProgress,
    updateReadingNote,
  } = useReader();
  const { activeBook, isPlaying, playBookAudio, togglePlay } = useAudioPlayer();

  const [quantity, setQuantity] = useState(1);
  const [taksitMonths, setTaksitMonths] = useState<number>(3);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  const book = useMemo(
    () => books.find((b) => b.slug === slug || b.id === slug),
    [books, slug]
  );

  const author = useMemo(
    () => authors.find((a) => a.id === book?.authorId),
    [authors, book]
  );

  const publisher = useMemo(
    () => publishers.find((p) => p.id === book?.publisherId),
    [publishers, book]
  );

  const bookReviews = useMemo(
    () => (book ? reviews.filter((r) => r.bookId === book.id) : []),
    [reviews, book]
  );

  const authorOtherBooks = useMemo(() => {
    if (!book) return [];
    return books
      .filter((b) => b.id !== book.id && b.authorId === book.authorId)
      .slice(0, 5);
  }, [books, book]);

  const relatedBooks = useMemo(() => {
    if (!book) return [];
    return books
      .filter(
        (b) =>
          b.id !== book.id &&
          b.authorId !== book.authorId &&
          (b.genreId === book.genreId || b.categoryName === book.categoryName)
      )
      .slice(0, 5);
  }, [books, book]);

  if (!book) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center">
        <h1 className="font-display text-3xl font-bold text-[#161922] dark:text-[#F3F5F9] mb-3">
          Kitab tapılmadı
        </h1>
        <p className="text-sm text-[#646B7A] dark:text-[#9BA3B4] mb-6">
          Axtardığınız nəşr kataloqdan çıxarılmış və ya ünvan dəyişdirilmiş ola bilər.
        </p>
        <Link
          to="/kitablar"
          className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-[#059669] text-white text-sm font-semibold"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Kataloqa qayıt</span>
        </Link>
      </div>
    );
  }

  const fav = isFavorite(book.id);
  const finalPrice = getEffectivePrice(book);
  const lineTotal = finalPrice * quantity;
  const monthlyPayment = lineTotal / taksitMonths;
  const cashbackBonus = lineTotal * 0.05;
  const hasDiscount = (book.discountPercent ?? 0) > 0;
  const outOfStock = book.stock <= 0;
  const estimatedHours = Math.max(1, Math.round(book.pages / 35));
  const bindingLabel =
    book.pages >= 360
      ? 'Sərt cild · Kolleksiya nəşri'
      : 'Klassik yumşaq cild';
  const ageRecommendation = getAgeRecommendation(
    book.genreName,
    book.categoryName
  );
  const freeThreshold = settings.freeShippingThreshold ?? 50;
  const shippingFee = settings.shippingFee ?? 4;

  const readingEntry = getReadingEntry(book.id);
  const chapters = generateBookChapters(book);

  const handleCopyShareLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopiedLink(true);
      showToast('Kitab keçidi buferə kopyalandı.', 'info');
      window.setTimeout(() => setCopiedLink(false), 2200);
    } catch {
      showToast('Keçidi kopyalamaq mümkün olmadı.', 'error');
    }
  };

  const handleShelfChange = (status: ReadingStatus) => {
    const next = readingEntry?.status === status ? null : status;
    setReadingStatus(book.id, next, book.pages);
    if (next === 'reading') showToast('Kitab “Oxuyuram” rəfinə əlavə edildi.', 'info');
    else if (next === 'completed') showToast('Kitab “Oxudum” olaraq qeyd edildi.', 'success');
    else if (next === 'planned') showToast('Kitab “Planlayıram” siyahısına əlavə edildi.', 'info');
    else showToast('Kitab oxu rəfindən çıxarıldı.', 'info');
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!comment.trim()) return;
    setSubmittingReview(true);
    try {
      await submitReview(book.id, rating, comment);
      setComment('');
    } finally {
      setSubmittingReview(false);
    }
  };

  return (
    <div className="max-w-[1400px] mx-auto px-4 sm:px-6 py-8">
      <Link
        to="/kitablar"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-[#646B7A] dark:text-[#9BA3B4] hover:text-[#059669] mb-7 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Kataloqa qayıt</span>
      </Link>

      {/* Main Contiguous Purchase Module */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start pb-14 border-b border-[#E4E7EC] dark:border-[#262B38]">
        {/* Left Sticky Cover + Quick Facts */}
        <div className="lg:col-span-4 max-w-sm mx-auto lg:mx-0 w-full lg:sticky lg:top-24 space-y-4">
          <div className="bg-white dark:bg-[#171A22] rounded-3xl border border-[#E4E7EC] dark:border-[#262B38] p-4 shadow-sm">
            <div className="rounded-2xl overflow-hidden">
              <BookCover book={book} size="lg" />
            </div>
          </div>

          <div className="bg-white dark:bg-[#171A22] rounded-2xl border border-[#E4E7EC] dark:border-[#262B38] p-4 grid grid-cols-2 gap-3 text-xs">
            <div className="flex items-center gap-2.5">
              <span className="w-8 h-8 rounded-xl bg-[#059669]/10 text-[#059669] flex items-center justify-center shrink-0">
                <Clock className="w-4 h-4" />
              </span>
              <div>
                <p className="text-[#646B7A] dark:text-[#9BA3B4]">Oxu müddəti</p>
                <p className="font-bold text-[#161922] dark:text-[#F3F5F9] tabular-nums">
                  ~{estimatedHours} saat
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2.5">
              <span className="w-8 h-8 rounded-xl bg-[#059669]/10 text-[#059669] flex items-center justify-center shrink-0">
                <BookOpen className="w-4 h-4" />
              </span>
              <div>
                <p className="text-[#646B7A] dark:text-[#9BA3B4]">Həcm</p>
                <p className="font-bold text-[#161922] dark:text-[#F3F5F9] tabular-nums">
                  {book.pages} səhifə
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Right Details & Actions */}
        <div className="lg:col-span-8 space-y-6">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#646B7A] dark:text-[#9BA3B4] mb-2">
              <span>{book.literatureType}</span>
              <span aria-hidden="true">·</span>
              <Link to="/janrlar" className="hover:text-[#059669]">
                {book.genreName}
              </Link>
              {book.categoryName && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>{book.categoryName}</span>
                </>
              )}
              <span aria-hidden="true">·</span>
              <span className={outOfStock ? 'text-[#059669] font-semibold' : 'text-[#0E9F6E] dark:text-[#34D399] font-semibold'}>
                {outOfStock ? 'Stokda yoxdur' : `Stokda mövcuddur (${book.stock} ədəd)`}
              </span>
            </div>

            <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold text-[#161922] dark:text-[#F3F5F9] leading-tight">
              {book.title}
            </h1>

            <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm sm:text-base">
              <span className="text-[#646B7A] dark:text-[#9BA3B4]">
                Müəllif:{' '}
                {author ? (
                  <Link
                    to={`/muellifler/${author.slug}`}
                    className="font-semibold text-[#059669] hover:underline underline-offset-4"
                  >
                    {author.fullName}
                  </Link>
                ) : (
                  <span className="font-semibold text-[#161922] dark:text-[#F3F5F9]">{book.authorName}</span>
                )}
              </span>
              <span className="text-[#646B7A]">·</span>
              <span className="text-[#646B7A] dark:text-[#9BA3B4]">
                Nəşriyyat:{' '}
                {publisher ? (
                  <Link
                    to={`/nesriyyatlar/${publisher.slug}`}
                    className="font-semibold text-[#161922] dark:text-[#F3F5F9] hover:text-[#059669] hover:underline underline-offset-4"
                  >
                    {publisher.name}
                  </Link>
                ) : (
                  <span className="font-semibold text-[#161922] dark:text-[#F3F5F9]">{book.publisherName}</span>
                )}
              </span>
            </div>
          </div>

          {/* Pricing, 0% Taksit & Purchase Module */}
          <div className="bg-white dark:bg-[#171A22] rounded-3xl border border-[#E4E7EC] dark:border-[#262B38] p-6 space-y-5 shadow-xs">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex flex-wrap items-baseline gap-3 tabular-nums">
                <span className="font-display text-4xl font-bold text-[#161922] dark:text-[#F3F5F9]">
                  {finalPrice.toFixed(2)} ₼
                </span>
                {hasDiscount && (
                  <>
                    <span className="text-lg text-[#8C93A3] line-through">
                      {book.price.toFixed(2)} ₼
                    </span>
                    <span className="text-xs font-bold text-[#059669]">
                      -{book.discountPercent}% endirim
                    </span>
                  </>
                )}
              </div>

              <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0E9F6E] dark:text-[#34D399] tabular-nums">
                <Sparkles className="w-4 h-4" />
                <span>5% keşbek (+{cashbackBonus.toFixed(2)} ₼ bonus)</span>
              </div>
            </div>

            {/* Interactive 0% Taksit Selector */}
            <div className="rounded-2xl bg-[#F4F5F7] dark:bg-[#0E1015] border border-[#E4E7EC] dark:border-[#262B38] p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="inline-flex items-center gap-2 text-xs font-bold text-[#161922] dark:text-[#F3F5F9]">
                  <CreditCard className="w-4 h-4 text-[#059669]" />
                  <span>0% Taksit seçimi · Komissiyasız</span>
                </div>
                <span className="text-sm font-bold text-[#059669] tabular-nums">
                  {monthlyPayment.toFixed(2)} ₼ × {taksitMonths} ay
                </span>
              </div>
              <div className="grid grid-cols-4 gap-2">
                {TAKSIT_TERMS.map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setTaksitMonths(m)}
                    className={`py-2 px-3 rounded-xl text-xs font-bold border transition-colors cursor-pointer tabular-nums ${
                      taksitMonths === m
                        ? 'bg-[#059669] text-white border-[#059669]'
                        : 'bg-white dark:bg-[#171A22] text-[#161922] dark:text-[#F3F5F9] border-[#E4E7EC] dark:border-[#262B38] hover:border-[#059669]'
                    }`}
                  >
                    {m} ay
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div className="inline-flex items-center rounded-xl border border-[#E4E7EC] dark:border-[#262B38] bg-[#F4F5F7] dark:bg-[#0E1015]">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="Sayı azalt"
                  className="w-10 h-11 flex items-center justify-center text-[#161922] dark:text-[#F3F5F9] hover:bg-[#E4E7EC] dark:hover:bg-[#222634] rounded-l-xl cursor-pointer"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="w-11 text-center text-sm font-bold tabular-nums">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.min(99, q + 1))}
                  aria-label="Sayı artır"
                  className="w-10 h-11 flex items-center justify-center text-[#161922] dark:text-[#F3F5F9] hover:bg-[#E4E7EC] dark:hover:bg-[#222634] rounded-r-xl cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              <button
                type="button"
                disabled={outOfStock}
                onClick={() => addToCart(book.id, quantity)}
                className={`inline-flex items-center gap-2 px-7 py-3 rounded-xl text-sm font-semibold transition-colors cursor-pointer ${
                  outOfStock
                    ? 'bg-[#ECEEF2] text-[#8C93A3] cursor-not-allowed'
                    : 'bg-[#059669] hover:bg-[#047857] text-white'
                }`}
              >
                <ShoppingBag className="w-4 h-4" />
                <span>{outOfStock ? 'Stokda yoxdur' : 'Səbətə əlavə et'}</span>
              </button>

              <button
                type="button"
                onClick={() => toggleFavorite(book.id)}
                className={`inline-flex items-center gap-2 px-5 py-3 rounded-xl border text-sm font-semibold transition-colors cursor-pointer ${
                  fav
                    ? 'bg-[#171923] text-white border-[#171923]'
                    : 'bg-[#F4F5F7] dark:bg-[#0E1015] text-[#161922] dark:text-[#F3F5F9] border-[#E4E7EC] dark:border-[#262B38] hover:border-[#059669]'
                }`}
              >
                <Heart className="w-4 h-4" fill={fav ? 'currentColor' : 'none'} />
                <span>{fav ? 'Seçilmişlərdədir' : 'Seçilmişlərə at'}</span>
              </button>

              <button
                type="button"
                onClick={() => openPreview(book)}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl border border-[#E4E7EC] dark:border-[#262B38] bg-[#F4F5F7] dark:bg-[#0E1015] text-[#161922] dark:text-[#F3F5F9] text-sm font-semibold hover:bg-[#171923] hover:text-white transition-colors cursor-pointer"
              >
                <BookOpen className="w-4 h-4 text-[#059669]" />
                <span>Kitabdan parça oxu</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  if (activeBook?.id === book.id) togglePlay();
                  else playBookAudio(book, 0);
                }}
                className={`inline-flex items-center gap-2 px-5 py-3 rounded-xl border text-sm font-semibold transition-colors cursor-pointer ${
                  activeBook?.id === book.id && isPlaying
                    ? 'bg-[#059669] text-white border-[#059669]'
                    : 'border-[#E4E7EC] dark:border-[#262B38] bg-[#F4F5F7] dark:bg-[#0E1015] text-[#161922] dark:text-[#F3F5F9] hover:border-[#059669]'
                }`}
              >
                {activeBook?.id === book.id && isPlaying ? (
                  <>
                    <Pause className="w-4 h-4" />
                    <span>Səsi dayandır</span>
                  </>
                ) : (
                  <>
                    <Headphones className="w-4 h-4 text-[#059669]" />
                    <span>Səsli nümunə dinlə</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handleCopyShareLink}
                aria-label="Kitab keçidini kopyala"
                className="inline-flex items-center gap-2 px-4 py-3 rounded-xl border border-[#E4E7EC] dark:border-[#262B38] bg-white dark:bg-[#171A22] text-[#161922] dark:text-[#F3F5F9] text-sm font-semibold hover:border-[#059669] transition-colors cursor-pointer"
              >
                {copiedLink ? (
                  <>
                    <Check className="w-4 h-4 text-[#0E9F6E]" />
                    <span>Kopyalandı</span>
                  </>
                ) : (
                  <>
                    <Share2 className="w-4 h-4 text-[#646B7A]" />
                    <span>Paylaş</span>
                  </>
                )}
              </button>
            </div>

            {/* Personal Reading Shelf */}
            <div className="pt-4 border-t border-[#E4E7EC] dark:border-[#262B38] space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#161922] dark:text-[#F3F5F9]">
                  <Bookmark className="w-3.5 h-3.5 text-[#059669]" />
                  <span>Şəxsi oxu rəfim</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {(
                    [
                      { id: 'planned', label: 'Planlayıram' },
                      { id: 'reading', label: 'Oxuyuram' },
                      { id: 'completed', label: 'Oxudum' },
                    ] as const
                  ).map((item) => {
                    const active = readingEntry?.status === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => handleShelfChange(item.id)}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#059669] text-white border-[#059669]'
                            : 'bg-[#F4F5F7] dark:bg-[#0E1015] text-[#161922] dark:text-[#F3F5F9] border-[#E4E7EC] dark:border-[#262B38] hover:border-[#059669]'
                        }`}
                      >
                        {active && <Check className="w-3 h-3" />}
                        <span>{item.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {readingEntry && (
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 pt-2">
                  <div className="sm:col-span-5 flex items-center gap-2.5">
                    <label
                      htmlFor="reading-page-input"
                      className="text-xs text-[#646B7A] dark:text-[#9BA3B4] whitespace-nowrap"
                    >
                      Oxunan səhifə:
                    </label>
                    <input
                      id="reading-page-input"
                      type="number"
                      min={0}
                      max={book.pages}
                      value={readingEntry.currentPage}
                      onChange={(e) =>
                        updateReadingProgress(
                          book.id,
                          Number(e.target.value) || 0,
                          book.pages
                        )
                      }
                      className="w-20 rounded-xl px-2.5 py-1 bg-[#F4F5F7] dark:bg-[#0E1015] border border-[#E4E7EC] dark:border-[#262B38] text-xs text-[#161922] dark:text-[#F3F5F9] tabular-nums focus:outline-none focus:border-[#059669]"
                    />
                    <span className="text-xs text-[#646B7A] dark:text-[#9BA3B4] tabular-nums">
                      / {book.pages} ({Math.round((readingEntry.currentPage / Math.max(1, book.pages)) * 100)}%)
                    </span>
                  </div>
                  <div className="sm:col-span-7">
                    <input
                      type="text"
                      maxLength={280}
                      value={readingEntry.note}
                      onChange={(e) => updateReadingNote(book.id, e.target.value)}
                      placeholder="Bu kitab haqqında şəxsi qeydiniz..."
                      className="w-full rounded-xl px-3 py-1.5 bg-[#F4F5F7] dark:bg-[#0E1015] border border-[#E4E7EC] dark:border-[#262B38] text-xs text-[#161922] dark:text-[#F3F5F9] placeholder-[#8C93A3] focus:outline-none focus:border-[#059669]"
                    />
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Description */}
          <div className="space-y-3">
            <h2 className="font-display text-2xl font-bold text-[#161922] dark:text-[#F3F5F9]">
              Kitab haqqında
            </h2>
            <p className="text-base text-[#161922]/85 dark:text-[#F3F5F9]/85 leading-relaxed">
              {book.description}
            </p>
          </div>

          {/* Table of Contents Preview */}
          <div className="bg-white dark:bg-[#171A22] rounded-2xl border border-[#E4E7EC] dark:border-[#262B38] p-5 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#E4E7EC] dark:border-[#262B38]">
              <div className="flex items-center gap-2">
                <ListOrdered className="w-4 h-4 text-[#059669]" />
                <h3 className="font-display text-xl font-bold text-[#161922] dark:text-[#F3F5F9]">
                  Mündəricat (Fəsil icmalı)
                </h3>
              </div>
              <button
                type="button"
                onClick={() => openPreview(book)}
                className="text-xs font-semibold text-[#059669] hover:underline cursor-pointer"
              >
                İlk səhifəni oxu →
              </button>
            </div>
            <ol className="divide-y divide-[#E4E7EC] dark:divide-[#262B38]">
              {chapters.map((ch) => (
                <li
                  key={ch.number}
                  className="py-2.5 flex items-center justify-between gap-4 text-sm"
                >
                  <div className="flex items-baseline gap-2.5 min-w-0">
                    <span className="font-display font-bold text-[#059669] tabular-nums shrink-0">
                      0{ch.number}.
                    </span>
                    <span className="text-[#161922] dark:text-[#F3F5F9] truncate">
                      {ch.title}
                    </span>
                  </div>
                  <span className="text-xs text-[#646B7A] dark:text-[#9BA3B4] tabular-nums shrink-0">
                    səh. {ch.pageStart}–{ch.pageEnd}
                  </span>
                </li>
              ))}
            </ol>
          </div>

          {/* Bibliographic & Additional Edition Information */}
          <div className="bg-white dark:bg-[#171A22] rounded-2xl border border-[#E4E7EC] dark:border-[#262B38] p-5 sm:p-6">
            <h3 className="font-display text-xl font-bold text-[#161922] dark:text-[#F3F5F9] mb-4">
              Biblioqrafik və əlavə məlumatlar
            </h3>
            <dl className="grid grid-cols-2 sm:grid-cols-3 gap-4 text-sm">
              <div>
                <dt className="text-xs text-[#646B7A] dark:text-[#9BA3B4]">Müəllif</dt>
                <dd className="font-semibold mt-0.5">{book.authorName}</dd>
              </div>
              <div>
                <dt className="text-xs text-[#646B7A] dark:text-[#9BA3B4]">ISBN</dt>
                <dd className="font-semibold tabular-nums mt-0.5">{book.isbn}</dd>
              </div>
              <div>
                <dt className="text-xs text-[#646B7A] dark:text-[#9BA3B4]">Nəşr ili</dt>
                <dd className="font-semibold tabular-nums mt-0.5">{book.publicationYear}</dd>
              </div>
              <div>
                <dt className="text-xs text-[#646B7A] dark:text-[#9BA3B4]">Səhifə sayı</dt>
                <dd className="font-semibold tabular-nums mt-0.5">{book.pages} səh.</dd>
              </div>
              <div>
                <dt className="text-xs text-[#646B7A] dark:text-[#9BA3B4]">Dil</dt>
                <dd className="font-semibold mt-0.5">{book.language}</dd>
              </div>
              <div>
                <dt className="text-xs text-[#646B7A] dark:text-[#9BA3B4]">Janr</dt>
                <dd className="font-semibold mt-0.5">{book.genreName}</dd>
              </div>
              <div>
                <dt className="text-xs text-[#646B7A] dark:text-[#9BA3B4]">Kateqoriya</dt>
                <dd className="font-semibold mt-0.5">
                  {book.categoryName || book.literatureType}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-[#646B7A] dark:text-[#9BA3B4]">Nəşriyyat</dt>
                <dd className="font-semibold mt-0.5">{book.publisherName}</dd>
              </div>
              <div>
                <dt className="text-xs text-[#646B7A] dark:text-[#9BA3B4]">Cildləmə və format</dt>
                <dd className="font-semibold mt-0.5">{bindingLabel}</dd>
              </div>
              <div>
                <dt className="text-xs text-[#646B7A] dark:text-[#9BA3B4]">Ölçü</dt>
                <dd className="font-semibold tabular-nums mt-0.5">14 × 21 sm</dd>
              </div>
              <div>
                <dt className="text-xs text-[#646B7A] dark:text-[#9BA3B4]">Təxmini oxu müddəti</dt>
                <dd className="font-semibold tabular-nums mt-0.5">~{estimatedHours} saat</dd>
              </div>
              <div>
                <dt className="text-xs text-[#646B7A] dark:text-[#9BA3B4]">Yaş tövsiyəsi</dt>
                <dd className="font-semibold tabular-nums mt-0.5">{ageRecommendation}</dd>
              </div>
            </dl>
          </div>
        </div>
      </div>

      {/* Author Spotlight Section */}
      <section className="py-12 border-b border-[#E4E7EC] dark:border-[#262B38]">
        <div className="mb-6">
          <div className="flex items-center gap-2 text-xs tracking-[0.16em] uppercase text-[#059669] font-bold mb-1">
            <Feather className="w-3.5 h-3.5" />
            <span>Müəllif haqqında</span>
          </div>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#161922] dark:text-[#F3F5F9]">
            Bu kitabı kim yazıb?
          </h2>
        </div>

        <div className="bg-white dark:bg-[#171A22] rounded-3xl border border-[#E4E7EC] dark:border-[#262B38] p-6 sm:p-8 lg:p-10">
          {author ? (
            <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
              <div className="md:col-span-3 flex flex-col items-center md:items-start">
                <AuthorPortrait author={author} size="lg" />
                <div className="mt-4 text-center md:text-left space-y-1 text-xs text-[#646B7A] dark:text-[#9BA3B4]">
                  <p className="font-semibold text-[#161922] dark:text-[#F3F5F9]">{author.nationality}</p>
                  {(author.birthYear || author.deathYear) && (
                    <p className="tabular-nums">
                      {author.birthYear || '?'} – {author.deathYear || 'hazırda'}
                    </p>
                  )}
                  <p>
                    {author.era === 'classic'
                      ? 'Klassik dövr ədəbiyyatı'
                      : 'Müasir dövr ədəbiyyatı'}
                  </p>
                </div>
              </div>

              <div className="md:col-span-9 space-y-5">
                <div>
                  <h3 className="font-display text-2xl sm:text-3xl font-bold text-[#161922] dark:text-[#F3F5F9]">
                    {author.fullName}
                  </h3>
                  <p className="text-sm sm:text-base text-[#059669] font-medium mt-1">
                    {author.shortBio}
                  </p>
                </div>

                <p className="text-sm sm:text-base text-[#161922]/85 dark:text-[#F3F5F9]/85 leading-relaxed">
                  {author.detailedBio}
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 pt-3 border-t border-[#E4E7EC] dark:border-[#262B38]">
                  {author.literaryCareer && (
                    <div>
                      <h4 className="text-xs uppercase tracking-wider text-[#059669] font-bold mb-1">
                        Yaradıcılıq yolu
                      </h4>
                      <p className="text-xs sm:text-sm text-[#646B7A] dark:text-[#9BA3B4] leading-relaxed">
                        {author.literaryCareer}
                      </p>
                    </div>
                  )}
                  {author.literaryStyle && (
                    <div>
                      <h4 className="text-xs uppercase tracking-wider text-[#059669] font-bold mb-1">
                        Ədəbi üslubu
                      </h4>
                      <p className="text-xs sm:text-sm text-[#646B7A] dark:text-[#9BA3B4] leading-relaxed">
                        {author.literaryStyle}
                      </p>
                    </div>
                  )}
                  {author.achievements && (
                    <div className="sm:col-span-2">
                      <h4 className="text-xs uppercase tracking-wider text-[#059669] font-bold mb-1">
                        Əsas xidmətləri və töhfələri
                      </h4>
                      <p className="text-xs sm:text-sm text-[#646B7A] dark:text-[#9BA3B4] leading-relaxed">
                        {author.achievements}
                      </p>
                    </div>
                  )}
                </div>

                {author.famousWorks && author.famousWorks.length > 0 && (
                  <div>
                    <h4 className="text-xs uppercase tracking-wider text-[#646B7A] dark:text-[#9BA3B4] font-bold mb-2">
                      Məşhur əsərləri
                    </h4>
                    <div className="flex flex-wrap gap-2">
                      {author.famousWorks.map((work) => (
                        <span
                          key={work}
                          className="px-3 py-1 rounded-xl bg-[#F4F5F7] dark:bg-[#0E1015] text-xs font-medium text-[#161922] dark:text-[#F3F5F9] border border-[#E4E7EC] dark:border-[#262B38]"
                        >
                          {work}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                <div className="pt-2">
                  <Link
                    to={`/muellifler/${author.slug}`}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#171923] dark:bg-[#059669] text-white text-sm font-semibold hover:bg-[#059669] transition-colors"
                  >
                    <span>Müəllifin tam profilinə bax</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-2">
              <h3 className="font-display text-2xl font-bold text-[#161922] dark:text-[#F3F5F9]">
                {book.authorName}
              </h3>
              <p className="text-sm text-[#646B7A] dark:text-[#9BA3B4]">
                Bu əsərin müəllifi haqqında əlavə bioqrafik məlumatlar müəlliflər arxivimizdə yenilənir.
              </p>
              <Link
                to="/muellifler"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#059669] hover:underline pt-1"
              >
                <span>Bütün müəlliflərə bax</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          )}
        </div>
      </section>

      {/* Publisher & Delivery Additional Info */}
      <section className="py-12 border-b border-[#E4E7EC] dark:border-[#262B38]">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white dark:bg-[#171A22] rounded-2xl border border-[#E4E7EC] dark:border-[#262B38] p-6 sm:p-7 space-y-3">
            <div className="flex items-center gap-2 text-xs uppercase tracking-[0.14em] text-[#059669] font-bold">
              <Building2 className="w-4 h-4" />
              <span>Nəşriyyat haqqında əlavə məlumat</span>
            </div>
            <h3 className="font-display text-2xl font-bold text-[#161922] dark:text-[#F3F5F9]">
              {publisher?.name || book.publisherName}
            </h3>
            {publisher && (
              <>
                <p className="text-xs text-[#646B7A] dark:text-[#9BA3B4] tabular-nums">
                  {publisher.country}
                  {publisher.foundedYear ? ` · Təsis ili: ${publisher.foundedYear}` : ''}
                </p>
                <p className="text-sm text-[#161922]/85 dark:text-[#F3F5F9]/85 leading-relaxed">
                  {publisher.description}
                </p>
                <Link
                  to={`/nesriyyatlar/${publisher.slug}`}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-[#059669] hover:underline pt-1"
                >
                  <span>Bu nəşriyyatın bütün kitabları</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </>
            )}
          </div>

          <div className="bg-white dark:bg-[#171A22] rounded-2xl border border-[#E4E7EC] dark:border-[#262B38] p-6 sm:p-7 space-y-4">
            <div className="flex items-center gap-2 text-xs uppercase tracking-[0.14em] text-[#059669] font-bold">
              <Truck className="w-4 h-4" />
              <span>Çatdırılma və zəmanət şərtləri</span>
            </div>
            <ul className="space-y-2.5 text-sm text-[#161922]/85 dark:text-[#F3F5F9]/85 leading-relaxed">
              <li className="flex items-start gap-2.5">
                <Truck className="w-4 h-4 text-[#059669] shrink-0 mt-1" />
                <span>
                  Bakı daxilində 1–2 iş günü, bölgələrə 3–5 iş günü ərzində çatdırılma.{' '}
                  <strong className="tabular-nums">{freeThreshold.toFixed(0)} ₼</strong> və üzəri sifarişlər ödənişsiz, aşağı məbləğlərdə{' '}
                  <strong className="tabular-nums">{shippingFee.toFixed(2)} ₼</strong> təşkil edir.
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <ShieldCheck className="w-4 h-4 text-[#059669] shrink-0 mt-1" />
                <span>
                  Orijinal nəşr zəmanəti, xüsusi qoruyucu qablaşdırma və 14 gün ərzində ödənişsiz dəyişdirmə imkanı.
                </span>
              </li>
            </ul>
            <Link
              to="/melumat/catdirilma"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[#059669] hover:underline"
            >
              <span>Ətraflı çatdırılma şərtləri</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </section>

      {/* Author's Other Books */}
      {authorOtherBooks.length > 0 && (
        <section className="py-12 border-b border-[#E4E7EC] dark:border-[#262B38]">
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#161922] dark:text-[#F3F5F9] mb-6">
            {book.authorName} — digər kitabları
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
            {authorOtherBooks.map((b) => (
              <BookCard key={b.id} book={b} />
            ))}
          </div>
        </section>
      )}

      {/* Reviews Section */}
      <section className="py-12 border-b border-[#E4E7EC] dark:border-[#262B38]">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-5">
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#161922] dark:text-[#F3F5F9] mb-2">
              Oxucu rəyləri ({bookReviews.length})
            </h2>
            <p className="text-sm text-[#646B7A] dark:text-[#9BA3B4] mb-6">
              Bu kitab haqqında fikirlərinizi digər oxucularla bölüşün.
            </p>

            {user ? (
              <form
                onSubmit={handleReviewSubmit}
                className="bg-white dark:bg-[#171A22] rounded-2xl border border-[#E4E7EC] dark:border-[#262B38] p-5 space-y-4"
              >
                <div>
                  <label className="block text-xs font-semibold text-[#646B7A] dark:text-[#9BA3B4] mb-1.5">
                    Qiymətləndirmə
                  </label>
                  <div className="flex items-center gap-1.5">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setRating(star)}
                        aria-label={`${star} ulduz`}
                        className="p-1 cursor-pointer"
                      >
                        <Star
                          className="w-5 h-5 text-[#059669]"
                          fill={star <= rating ? '#059669' : 'none'}
                        />
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#646B7A] dark:text-[#9BA3B4] mb-1.5">
                    Rəyiniz
                  </label>
                  <textarea
                    required
                    minLength={2}
                    maxLength={1500}
                    rows={4}
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    placeholder="Kitab haqqında təəssüratlarınızı yazın..."
                    className="w-full rounded-xl px-3.5 py-2.5 bg-[#F4F5F7] dark:bg-[#0E1015] border border-[#E4E7EC] dark:border-[#262B38] text-sm text-[#161922] dark:text-[#F3F5F9] focus:outline-none focus:border-[#059669]"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submittingReview}
                  className="px-6 py-2.5 rounded-xl bg-[#059669] hover:bg-[#047857] text-white text-sm font-semibold transition-colors cursor-pointer disabled:opacity-60"
                >
                  {submittingReview ? 'Göndərilir...' : 'Rəyi dərc et'}
                </button>
              </form>
            ) : (
              <div className="bg-white dark:bg-[#171A22] rounded-2xl border border-[#E4E7EC] dark:border-[#262B38] p-6 space-y-3">
                <p className="text-sm text-[#646B7A] dark:text-[#9BA3B4]">
                  Rəy yazmaq üçün hesabınıza daxil olmağınız xahiş olunur.
                </p>
                <button
                  type="button"
                  onClick={loginWithGoogle}
                  className="px-5 py-2.5 rounded-xl bg-[#059669] hover:bg-[#047857] text-white text-sm font-semibold transition-colors cursor-pointer"
                >
                  Hesaba daxil ol
                </button>
              </div>
            )}
          </div>

          <div className="lg:col-span-7 space-y-4">
            {bookReviews.length === 0 ? (
              <div className="bg-white dark:bg-[#171A22] rounded-2xl border border-[#E4E7EC] dark:border-[#262B38] p-8 text-center">
                <p className="text-sm text-[#646B7A] dark:text-[#9BA3B4]">
                  Hələ ki bu kitab haqqında rəy yazılmayıb. İlk rəyi siz yazın.
                </p>
              </div>
            ) : (
              bookReviews.map((rev) => (
                <article
                  key={rev.id}
                  className="bg-white dark:bg-[#171A22] rounded-2xl border border-[#E4E7EC] dark:border-[#262B38] p-5 space-y-2"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-sm text-[#161922] dark:text-[#F3F5F9]">
                      {rev.userName}
                    </span>
                    <div className="flex items-center gap-0.5">
                      {[1, 2, 3, 4, 5].map((s) => (
                        <Star
                          key={s}
                          className="w-3.5 h-3.5 text-[#059669]"
                          fill={s <= rev.rating ? '#059669' : 'none'}
                        />
                      ))}
                    </div>
                  </div>
                  <p className="text-sm text-[#161922]/85 dark:text-[#F3F5F9]/85 leading-relaxed">
                    {rev.comment}
                  </p>
                </article>
              ))
            )}
          </div>
        </div>
      </section>

      {/* Related Books */}
      {relatedBooks.length > 0 && (
        <section className="pt-12">
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#161922] dark:text-[#F3F5F9] mb-6">
            Oxşar kitablar
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
            {relatedBooks.map((b) => (
              <BookCard key={b.id} book={b} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
