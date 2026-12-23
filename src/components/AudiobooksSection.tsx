import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  Headphones,
  Pause,
  Play,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { getEffectivePrice, useStore } from '../context/StoreContext';
import { useAudioPlayer } from '../context/AudioPlayerContext';
import { useReader } from '../context/ReaderContext';
import { CURATED_AUDIOBOOKS, getAudiobookForBook } from '../data/audiobooks';
import { BookCover } from './BookCover';
import { WaveGreenDecor } from './WaveGreenDecor';

function formatTime(sec: number): string {
  const s = Math.max(0, Math.floor(sec));
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${m}:${String(rem).padStart(2, '0')}`;
}

export function AudiobooksSection() {
  const { books, addToCart } = useStore();
  const { openPreview } = useReader();
  const {
    activeBook,
    isPlaying,
    segmentIndex,
    overallProgressPct,
    elapsedSeconds,
    playbackRate,
    ambientEnabled,
    playBookAudio,
    togglePlay,
    selectSegment,
    nextSegment,
    prevSegment,
    seekOverall,
    cyclePlaybackRate,
    toggleAmbient,
  } = useAudioPlayer();

  const featuredAudioItems = useMemo(() => {
    return CURATED_AUDIOBOOKS.map((prod) => {
      const book = books.find((b) => b.id === prod.bookId);
      if (!book) return null;
      const totalSec = prod.segments.reduce((sum, s) => sum + s.durationSec, 0);
      return { book, prod, totalSec };
    }).filter((x): x is NonNullable<typeof x> => Boolean(x));
  }, [books]);

  if (featuredAudioItems.length === 0) return null;

  // Stage displays either currently active track (if one is among featured or fallback to first)
  const stageItem =
    featuredAudioItems.find((item) => item.book.id === activeBook?.id) ||
    featuredAudioItems[0];

  const isStagePlayingThisBook =
    Boolean(activeBook) && activeBook?.id === stageItem.book.id && isPlaying;
  const isStageLoaded = Boolean(activeBook) && activeBook?.id === stageItem.book.id;
  const activeStageProd = isStageLoaded
    ? getAudiobookForBook(stageItem.book)
    : stageItem.prod;
  const stageSegmentIdx = isStageLoaded ? segmentIndex : 0;
  const stageProgress = isStageLoaded ? overallProgressPct : 0;
  const stageElapsed = isStageLoaded ? elapsedSeconds : 0;

  return (
    <section
      id="sesli-kitablar"
      className="max-w-[1400px] mx-auto px-4 sm:px-6 py-8"
    >
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6 pb-4 border-b border-[#E4E7EC] dark:border-[#262B38]">
        <div>
          <div className="flex items-center gap-2 text-xs tracking-[0.16em] uppercase text-[#059669] dark:text-[#34D399] font-bold mb-1">
            <Headphones className="w-3.5 h-3.5" />
            <span>Səsli kitab studiyası</span>
          </div>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#161922] dark:text-[#F3F5F9] text-balance">
            Səsli kitab nümunələri (Audiokitab)
          </h2>
        </div>
        <p className="text-xs sm:text-sm text-[#646B7A] dark:text-[#9BA3B4] max-w-md">
          Seçilmiş klassik və çağdaş əsərlərdən səsli parçaları canlı mətn izləməsi ilə dinləyin.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Left: Wavy Emerald Audio Stage */}
        <div className="lg:col-span-7 relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#0F171E] via-[#0E241E] to-[#064E3B] text-white p-6 sm:p-8 border border-white/10 shadow-xl flex flex-col justify-between gap-6">
          <WaveGreenDecor variant="banner" />

          <div className="relative flex flex-col sm:flex-row gap-6 items-start">
            <div className="w-28 sm:w-32 shrink-0 rounded-2xl overflow-hidden border border-white/20 shadow-xl">
              <BookCover book={stageItem.book} size="sm" />
            </div>

            <div className="flex-1 min-w-0 space-y-2">
              <p className="text-xs tracking-[0.16em] uppercase text-[#34D399] font-bold">
                {stageItem.prod.studioTag} · Səsləndirən: {stageItem.prod.narrator}
              </p>
              <h3 className="font-display text-2xl sm:text-3xl font-bold text-white leading-tight">
                <Link
                  to={`/kitablar/${stageItem.book.slug}`}
                  className="hover:text-[#34D399] transition-colors"
                >
                  {stageItem.book.title}
                </Link>
              </h3>
              <p className="text-sm text-white/75">
                {stageItem.book.authorName} · {stageItem.book.pages} səh.
              </p>

              {/* Player Controls */}
              <div className="pt-3 flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    if (isStageLoaded) togglePlay();
                    else playBookAudio(stageItem.book, 0);
                  }}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl wave-green-btn text-white text-sm font-semibold transition-all cursor-pointer shadow-sm"
                >
                  {isStagePlayingThisBook ? (
                    <>
                      <Pause className="w-4 h-4" />
                      <span>Dayandır</span>
                    </>
                  ) : (
                    <>
                      <Play className="w-4 h-4" />
                      <span>{isStageLoaded ? 'Davam et' : 'Dinləməyə başla'}</span>
                    </>
                  )}
                </button>

                {isStageLoaded && (
                  <>
                    <button
                      type="button"
                      onClick={prevSegment}
                      aria-label="Əvvəlki parça"
                      className="w-9 h-9 rounded-xl border border-white/20 text-white hover:bg-white/10 flex items-center justify-center cursor-pointer"
                    >
                      <SkipBack className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={nextSegment}
                      disabled={stageSegmentIdx >= activeStageProd.segments.length - 1}
                      aria-label="Növbəti parça"
                      className="w-9 h-9 rounded-xl border border-white/20 text-white hover:bg-white/10 flex items-center justify-center cursor-pointer disabled:opacity-40"
                    >
                      <SkipForward className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={cyclePlaybackRate}
                      className="px-3 py-2 rounded-xl border border-white/20 text-xs font-bold tabular-nums text-[#34D399] hover:bg-white/10 cursor-pointer"
                    >
                      {playbackRate}x
                    </button>
                    <button
                      type="button"
                      onClick={toggleAmbient}
                      title="Sakit fon səsi"
                      className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-semibold transition-colors cursor-pointer ${
                        ambientEnabled
                          ? 'bg-[#059669]/35 border-[#34D399] text-[#34D399]'
                          : 'border-white/20 text-white/80 hover:bg-white/10'
                      }`}
                    >
                      {ambientEnabled ? (
                        <Volume2 className="w-3.5 h-3.5" />
                      ) : (
                        <VolumeX className="w-3.5 h-3.5" />
                      )}
                      <span>Fon səsi</span>
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* Progress bar */}
          <div className="relative space-y-1.5">
            <div className="flex items-center justify-between text-xs text-white/75 font-mono tabular-nums">
              <span>{formatTime(stageElapsed)}</span>
              <span>{formatTime(stageItem.totalSec)}</span>
            </div>
            <input
              type="range"
              min={0}
              max={100}
              value={stageProgress}
              onChange={(e) => {
                if (!isStageLoaded) playBookAudio(stageItem.book, 0);
                seekOverall(Number(e.target.value));
              }}
              aria-label="Audiokitab tərəqqi xətti"
              className="w-full h-1.5 accent-[#10B981] cursor-pointer"
            />
          </div>

          {/* Live Synchronized Segments */}
          <div className="relative space-y-2.5">
            <p className="text-xs uppercase tracking-wider text-[#34D399] font-bold">
              Fəsillər və canlı mətn
            </p>
            <div className="space-y-2">
              {activeStageProd.segments.map((seg, idx) => {
                const isActiveSeg = isStageLoaded && idx === stageSegmentIdx;
                return (
                  <button
                    key={seg.id}
                    type="button"
                    onClick={() => {
                      if (!isStageLoaded) playBookAudio(stageItem.book, idx);
                      else selectSegment(idx);
                    }}
                    className={`w-full text-left rounded-2xl p-3.5 border transition-colors cursor-pointer ${
                      isActiveSeg
                        ? 'bg-[#059669]/25 border-[#34D399]/70 text-white'
                        : 'bg-white/5 border-white/10 text-white/80 hover:bg-white/10'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 text-xs font-semibold mb-1">
                      <span className={isActiveSeg ? 'text-[#34D399]' : 'text-white/90'}>
                        {seg.chapterTitle}
                      </span>
                      <span className="font-mono tabular-nums text-white/60">
                        {formatTime(seg.durationSec)}
                      </span>
                    </div>
                    <p className="text-xs sm:text-sm leading-relaxed text-white/85">
                      “{seg.text}”
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Footer Quick Actions */}
          <div className="relative pt-3 border-t border-white/15 flex flex-wrap items-center justify-between gap-3">
            <span className="font-display text-xl font-bold text-white tabular-nums">
              {getEffectivePrice(stageItem.book).toFixed(2)} ₼
            </span>
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => openPreview(stageItem.book)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-white/25 text-white text-xs font-semibold hover:bg-white/10 cursor-pointer"
              >
                <BookOpen className="w-3.5 h-3.5 text-[#34D399]" />
                <span>Mətni oxu</span>
              </button>
              <button
                type="button"
                onClick={() => addToCart(stageItem.book.id, 1)}
                className="px-4 py-2 rounded-xl bg-white text-[#161922] hover:bg-[#F4F5F7] text-xs font-semibold cursor-pointer"
              >
                Kitabı səbətə at
              </button>
              <Link
                to={`/kitablar/${stageItem.book.slug}`}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#34D399] hover:underline"
              >
                <span>Ətraflı</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>

        {/* Right: Track Playlist */}
        <div className="lg:col-span-5 bg-white dark:bg-[#171A22] rounded-3xl border border-[#E4E7EC] dark:border-[#262B38] p-5 sm:p-6 flex flex-col justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-[0.14em] text-[#059669] dark:text-[#34D399] font-bold mb-1">
              Səsli kitabxana
            </p>
            <h3 className="font-display text-xl font-bold text-[#161922] dark:text-[#F3F5F9] mb-4">
              Dinləmək üçün əsər seçin
            </h3>

            <div className="space-y-2.5">
              {featuredAudioItems.map(({ book, prod, totalSec }) => {
                const selected = stageItem.book.id === book.id;
                const playingNow = activeBook?.id === book.id && isPlaying;
                return (
                  <div
                    key={book.id}
                    className={`rounded-2xl border p-3 flex items-center gap-3.5 transition-colors ${
                      selected
                        ? 'bg-[#059669]/8 dark:bg-[#059669]/15 border-[#059669]'
                        : 'bg-[#F4F5F7] dark:bg-[#0E1015] border-[#E4E7EC] dark:border-[#262B38] hover:border-[#059669]/50'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => {
                        if (activeBook?.id === book.id) togglePlay();
                        else playBookAudio(book, 0);
                      }}
                      aria-label={`${book.title} səsli nümunəni oxut`}
                      className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 transition-colors cursor-pointer ${
                        playingNow
                          ? 'wave-green-btn text-white'
                          : 'bg-white dark:bg-[#171A22] border border-[#E4E7EC] dark:border-[#262B38] text-[#059669] hover:bg-[#059669] hover:text-white'
                      }`}
                    >
                      {playingNow ? (
                        <Pause className="w-4 h-4" />
                      ) : (
                        <Play className="w-4 h-4 translate-x-0.5" />
                      )}
                    </button>

                    <div className="min-w-0 flex-1">
                      <button
                        type="button"
                        onClick={() => playBookAudio(book, 0)}
                        className="text-left block w-full cursor-pointer"
                      >
                        <p className="font-display text-sm font-bold text-[#161922] dark:text-[#F3F5F9] truncate">
                          {book.title}
                        </p>
                        <p className="text-xs text-[#646B7A] dark:text-[#9BA3B4] truncate">
                          {book.authorName} · {prod.narrator}
                        </p>
                      </button>
                    </div>

                    <span className="text-xs font-mono tabular-nums text-[#646B7A] dark:text-[#9BA3B4] shrink-0">
                      {formatTime(totalSec)}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="pt-3 border-t border-[#E4E7EC] dark:border-[#262B38] flex items-center justify-between gap-3 text-xs text-[#646B7A] dark:text-[#9BA3B4]">
            <span>İstənilən kitabın səhifəsində də “Dinlə” funksiyası aktivdir.</span>
            <Link
              to="/kitablar"
              className="font-semibold text-[#059669] dark:text-[#34D399] hover:underline whitespace-nowrap shrink-0"
            >
              Kataloqa bax →
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
