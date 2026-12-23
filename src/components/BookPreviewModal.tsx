import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Bookmark,
  BookOpen,
  Check,
  ListOrdered,
  ShoppingBag,
  Type,
  X,
} from 'lucide-react';
import { getEffectivePrice, useStore } from '../context/StoreContext';
import { useReader, type ReadingStatus } from '../context/ReaderContext';
import { generateBookExcerpt } from '../utils/bookPreviewContent';
import { BookCover } from './BookCover';

type PaperMode = 'ivory' | 'sepia' | 'night';
type FontScale = 'sm' | 'md' | 'lg';

const PAPER_STYLES: Record<PaperMode, string> = {
  ivory: 'bg-white text-[#161922] border-[#E4E7EC]',
  sepia: 'bg-[#F8F3E8] text-[#29271F] border-[#E2D6BE]',
  night: 'bg-[#12151C] text-[#F3F5F9] border-[#262B38]',
};

const FONT_SIZE_CLASS: Record<FontScale, string> = {
  sm: 'text-sm leading-relaxed',
  md: 'text-base leading-[1.8]',
  lg: 'text-lg leading-[1.85]',
};

export function BookPreviewModal() {
  const { previewBook, closePreview, getReadingEntry, setReadingStatus } = useReader();
  const { addToCart, showToast } = useStore();
  const [activeTab, setActiveTab] = useState<'excerpt' | 'chapters'>('excerpt');
  const [paperMode, setPaperMode] = useState<PaperMode>('ivory');
  const [fontScale, setFontScale] = useState<FontScale>('md');

  useEffect(() => {
    if (!previewBook) return;
    setActiveTab('excerpt');
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closePreview();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [previewBook, closePreview]);

  const excerpt = useMemo(
    () => (previewBook ? generateBookExcerpt(previewBook) : null),
    [previewBook]
  );

  if (!previewBook || !excerpt) return null;

  const finalPrice = getEffectivePrice(previewBook);
  const outOfStock = previewBook.stock <= 0;
  const readingEntry = getReadingEntry(previewBook.id);

  const handleShelfToggle = (status: ReadingStatus) => {
    const next = readingEntry?.status === status ? null : status;
    setReadingStatus(previewBook.id, next, previewBook.pages);
    if (next === 'reading') showToast('Kitab “Oxuyuram” rəfinə əlavə edildi.', 'info');
    else if (next === 'completed') showToast('Kitab “Oxudum” olaraq qeyd edildi.', 'success');
    else if (next === 'planned') showToast('Kitab “Planlayıram” siyahısına salındı.', 'info');
    else showToast('Kitab oxu rəfindən çıxarıldı.', 'info');
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${previewBook.title} — Ön baxış və parça oxu`}
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-[#0E1015]/75 backdrop-blur-[2px]"
      onClick={closePreview}
    >
      <div
        className="w-full max-w-4xl max-h-[90vh] flex flex-col rounded-3xl bg-[#F4F5F7] dark:bg-[#0E1015] border border-[#E4E7EC] dark:border-[#262B38] shadow-2xl overflow-hidden page-turn-enter"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Modal Header */}
        <div className="bg-[#171923] text-white px-5 sm:px-6 py-4 flex items-center justify-between gap-4 border-b border-white/10">
          <div className="min-w-0 flex items-center gap-3">
            <span className="w-9 h-9 rounded-xl bg-[#059669] text-white flex items-center justify-center shrink-0">
              <BookOpen className="w-4 h-4" />
            </span>
            <div className="min-w-0">
              <p className="text-[11px] uppercase tracking-[0.16em] text-[#34D399] font-semibold truncate">
                {excerpt.kicker}
              </p>
              <h2 className="font-display text-lg sm:text-xl font-bold truncate">
                {previewBook.title}
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={closePreview}
            aria-label="Ön baxışı bağla"
            className="w-9 h-9 rounded-xl flex items-center justify-center border border-white/15 text-white hover:bg-[#059669] hover:border-[#059669] transition-colors shrink-0 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-7 space-y-6">
          <div className="flex flex-col md:flex-row md:items-start justify-between gap-5 pb-5 border-b border-[#E4E7EC] dark:border-[#262B38]">
            <div className="flex items-start gap-4 min-w-0">
              <div className="w-20 shrink-0 rounded-xl overflow-hidden border border-[#E4E7EC] dark:border-[#262B38] bg-white p-1">
                <BookCover book={previewBook} size="sm" />
              </div>
              <div className="space-y-1 min-w-0">
                <p className="text-xs text-[#646B7A] dark:text-[#9BA3B4] truncate">
                  {previewBook.authorName} · {previewBook.publisherName}
                </p>
                <p className="text-xs text-[#161922] dark:text-[#F3F5F9] font-semibold tabular-nums">
                  {previewBook.genreName} · {previewBook.pages} səh. · {previewBook.publicationYear}
                </p>
                <div className="pt-1.5 flex flex-wrap items-center gap-1.5">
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
                        onClick={() => handleShelfToggle(item.id)}
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#059669] text-white border-[#059669]'
                            : 'bg-white dark:bg-[#171A22] text-[#161922] dark:text-[#F3F5F9] border-[#E4E7EC] dark:border-[#262B38] hover:border-[#059669]'
                        }`}
                      >
                        {active ? (
                          <Check className="w-3 h-3" />
                        ) : (
                          <Bookmark className="w-3 h-3 text-[#646B7A]" />
                        )}
                        <span>{item.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Reader Typography & Paper Controls */}
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <div className="inline-flex rounded-xl border border-[#E4E7EC] dark:border-[#262B38] bg-white dark:bg-[#171A22] p-0.5">
                <button
                  type="button"
                  onClick={() => setActiveTab('excerpt')}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                    activeTab === 'excerpt'
                      ? 'bg-[#059669] text-white'
                      : 'text-[#161922] dark:text-[#F3F5F9] hover:bg-[#F4F5F7] dark:hover:bg-[#222634]'
                  }`}
                >
                  <BookOpen className="w-3.5 h-3.5" />
                  <span>Parça oxu</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('chapters')}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                    activeTab === 'chapters'
                      ? 'bg-[#059669] text-white'
                      : 'text-[#161922] dark:text-[#F3F5F9] hover:bg-[#F4F5F7] dark:hover:bg-[#222634]'
                  }`}
                >
                  <ListOrdered className="w-3.5 h-3.5" />
                  <span>Mündəricat</span>
                </button>
              </div>

              {activeTab === 'excerpt' && (
                <>
                  <div
                    className="inline-flex items-center rounded-xl border border-[#E4E7EC] dark:border-[#262B38] bg-white dark:bg-[#171A22] p-0.5"
                    title="Şrift ölçüsü"
                  >
                    <span className="px-2 text-[#646B7A]">
                      <Type className="w-3.5 h-3.5" />
                    </span>
                    {(['sm', 'md', 'lg'] as const).map((sz, i) => (
                      <button
                        key={sz}
                        type="button"
                        onClick={() => setFontScale(sz)}
                        className={`px-2 py-1.5 rounded-lg text-[11px] font-semibold cursor-pointer ${
                          fontScale === sz
                            ? 'bg-[#171923] text-white'
                            : 'text-[#161922] dark:text-[#F3F5F9] hover:bg-[#F4F5F7] dark:hover:bg-[#222634]'
                        }`}
                      >
                        {i === 0 ? 'Kiçik' : i === 1 ? 'Orta' : 'Böyük'}
                      </button>
                    ))}
                  </div>

                  <div
                    className="inline-flex rounded-xl border border-[#E4E7EC] dark:border-[#262B38] bg-white dark:bg-[#171A22] p-0.5"
                    title="Kağız fonu"
                  >
                    {(
                      [
                        { id: 'ivory', label: 'Ağ' },
                        { id: 'sepia', label: 'Krem' },
                        { id: 'night', label: 'Gecə' },
                      ] as const
                    ).map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => setPaperMode(m.id)}
                        className={`px-2.5 py-1.5 rounded-lg text-[11px] font-semibold cursor-pointer ${
                          paperMode === m.id
                            ? 'bg-[#171923] text-white'
                            : 'text-[#161922] dark:text-[#F3F5F9] hover:bg-[#F4F5F7] dark:hover:bg-[#222634]'
                        }`}
                      >
                        {m.label}
                      </button>
                    ))}
                  </div>
                </>
              )}
            </div>
          </div>

          {activeTab === 'excerpt' ? (
            <article className={`rounded-2xl border p-6 sm:p-9 space-y-5 transition-colors ${PAPER_STYLES[paperMode]}`}>
              <div className="text-center pb-4 border-b border-[#E4E7EC]/60 space-y-1">
                <p className="text-[11px] uppercase tracking-[0.18em] text-[#059669] font-bold">
                  Fəsil I
                </p>
                <h3 className="font-display text-2xl sm:text-3xl font-bold">
                  {excerpt.chapterTitle}
                </h3>
              </div>

              <div className={`font-literary space-y-4 ${FONT_SIZE_CLASS[fontScale]}`}>
                {excerpt.paragraphs.map((p, idx) => (
                  <p
                    key={idx}
                    className={
                      idx === 0
                        ? 'first-letter:font-display first-letter:text-4xl first-letter:font-bold first-letter:float-left first-letter:mr-2.5 first-letter:leading-none first-letter:text-[#059669]'
                        : ''
                    }
                  >
                    {p}
                  </p>
                ))}
              </div>

              {excerpt.highlightText && (
                <div className="pt-4 mt-4 border-t border-[#E4E7EC]/60 text-xs sm:text-sm opacity-90">
                  {excerpt.highlightLabel && (
                    <p className="uppercase tracking-wider text-[11px] text-[#059669] font-bold mb-1">
                      {excerpt.highlightLabel}
                    </p>
                  )}
                  <p className="font-literary italic">{excerpt.highlightText}</p>
                </div>
              )}
            </article>
          ) : (
            <div className="bg-white dark:bg-[#171A22] rounded-2xl border border-[#E4E7EC] dark:border-[#262B38] p-6 sm:p-8 space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-[#E4E7EC] dark:border-[#262B38]">
                <h3 className="font-display text-xl font-bold text-[#161922] dark:text-[#F3F5F9]">
                  Kitabın mündəricatı
                </h3>
                <span className="text-xs text-[#646B7A] dark:text-[#9BA3B4] tabular-nums">
                  Cəmi {previewBook.pages} səhifə
                </span>
              </div>
              <ol className="divide-y divide-[#E4E7EC] dark:divide-[#262B38]">
                {excerpt.chapters.map((ch) => (
                  <li
                    key={ch.number}
                    className="py-3.5 flex items-center justify-between gap-4 text-sm"
                  >
                    <div className="flex items-baseline gap-3 min-w-0">
                      <span className="font-display text-base font-bold text-[#059669] tabular-nums shrink-0">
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
          )}
        </div>

        {/* Bottom Purchase & Navigation Bar */}
        <div className="bg-white dark:bg-[#171A22] border-t border-[#E4E7EC] dark:border-[#262B38] px-5 sm:px-6 py-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-baseline gap-3 tabular-nums">
            <div>
              <span className="text-xs text-[#646B7A] dark:text-[#9BA3B4] mr-1.5">Qiymət:</span>
              <span className="font-display text-2xl font-bold text-[#161922] dark:text-[#F3F5F9]">
                {finalPrice.toFixed(2)} ₼
              </span>
            </div>
            <span className="text-xs font-semibold text-[#059669]">
              3 ay × {(finalPrice / 3).toFixed(2)} ₼
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Link
              to={`/kitablar/${previewBook.slug}`}
              onClick={closePreview}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-[#E4E7EC] dark:border-[#262B38] text-[#161922] dark:text-[#F3F5F9] text-xs sm:text-sm font-semibold hover:bg-[#F4F5F7] dark:hover:bg-[#222634] transition-colors whitespace-nowrap"
            >
              <span>Tam kitab səhifəsi</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>

            <button
              type="button"
              disabled={outOfStock}
              onClick={() => addToCart(previewBook.id, 1)}
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#059669] hover:bg-[#047857] text-white text-xs sm:text-sm font-semibold transition-colors cursor-pointer disabled:opacity-50 whitespace-nowrap"
            >
              <ShoppingBag className="w-4 h-4" />
              <span>{outOfStock ? 'Stokda yoxdur' : 'Səbətə əlavə et'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
