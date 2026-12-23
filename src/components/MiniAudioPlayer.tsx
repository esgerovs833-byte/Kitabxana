import React from 'react';
import { Link } from 'react-router-dom';
import {
  Headphones,
  Pause,
  Play,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { useAudioPlayer } from '../context/AudioPlayerContext';
import { BookCover } from './BookCover';

function formatTime(sec: number): string {
  const s = Math.max(0, Math.floor(sec));
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${m}:${String(rem).padStart(2, '0')}`;
}

export function MiniAudioPlayer() {
  const {
    activeBook,
    production,
    isPlaying,
    segmentIndex,
    overallProgressPct,
    elapsedSeconds,
    totalSeconds,
    playbackRate,
    ambientEnabled,
    togglePlay,
    nextSegment,
    prevSegment,
    seekOverall,
    cyclePlaybackRate,
    toggleAmbient,
    closePlayer,
  } = useAudioPlayer();

  if (!activeBook || !production) return null;

  const currentSeg = production.segments[segmentIndex];

  return (
    <aside
      aria-label="Səsli kitab mini pleyeri"
      className="fixed bottom-4 left-4 right-4 z-40 max-w-4xl mx-auto rounded-2xl bg-[#0F171E]/95 text-white border border-[#10B981]/35 shadow-2xl backdrop-blur-md px-3.5 py-2.5 sm:px-5 sm:py-3 page-turn-enter"
    >
      <div className="flex items-center justify-between gap-3 sm:gap-4">
        {/* Book Cover & Track Info */}
        <Link
          to={`/kitablar/${activeBook.slug}`}
          className="flex items-center gap-3 min-w-0 flex-1 group"
        >
          <div className="w-10 h-12 shrink-0 rounded-lg overflow-hidden border border-white/15">
            <BookCover book={activeBook} size="sm" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 text-[11px] font-bold text-[#34D399] uppercase tracking-wider">
              <Headphones className="w-3 h-3 shrink-0" />
              <span className="truncate">
                {currentSeg?.chapterTitle || 'Səsli nümunə'}
              </span>
            </div>
            <p className="font-display text-sm font-bold text-white group-hover:text-[#34D399] transition-colors truncate">
              {activeBook.title}
            </p>
            <p className="text-[11px] text-white/65 truncate">
              {activeBook.authorName} · Səsləndirən: {production.narrator}
            </p>
          </div>
        </Link>

        {/* Playback Controls */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <button
            type="button"
            onClick={prevSegment}
            aria-label="Əvvəlki fəsil"
            className="w-8 h-8 rounded-xl flex items-center justify-center text-white/80 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
          >
            <SkipBack className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={togglePlay}
            aria-label={isPlaying ? 'Dayandır' : 'Oxut'}
            className="w-10 h-10 rounded-xl wave-green-btn text-white flex items-center justify-center transition-all cursor-pointer shadow-sm"
          >
            {isPlaying ? (
              <Pause className="w-4 h-4" />
            ) : (
              <Play className="w-4 h-4 translate-x-0.5" />
            )}
          </button>

          <button
            type="button"
            onClick={nextSegment}
            disabled={segmentIndex >= production.segments.length - 1}
            aria-label="Növbəti fəsil"
            className="w-8 h-8 rounded-xl flex items-center justify-center text-white/80 hover:text-white hover:bg-white/10 transition-colors cursor-pointer disabled:opacity-40"
          >
            <SkipForward className="w-4 h-4" />
          </button>
        </div>

        {/* Time & Extras */}
        <div className="hidden md:flex items-center gap-2 shrink-0">
          <span className="text-xs font-mono tabular-nums text-white/75 min-w-[78px] text-right">
            {formatTime(elapsedSeconds)} / {formatTime(totalSeconds)}
          </span>

          <button
            type="button"
            onClick={cyclePlaybackRate}
            title="Oxutma sürəti"
            className="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/15 text-xs font-bold tabular-nums text-[#34D399] cursor-pointer"
          >
            {playbackRate}x
          </button>

          <button
            type="button"
            onClick={toggleAmbient}
            title={ambientEnabled ? 'Fon səsini bağla' : 'Sakit oxu fonu aç'}
            aria-label="Sakit fon səsi"
            className={`w-8 h-8 rounded-lg flex items-center justify-center transition-colors cursor-pointer ${
              ambientEnabled
                ? 'bg-[#059669]/30 text-[#34D399]'
                : 'text-white/65 hover:text-white hover:bg-white/10'
            }`}
          >
            {ambientEnabled ? (
              <Volume2 className="w-4 h-4" />
            ) : (
              <VolumeX className="w-4 h-4" />
            )}
          </button>
        </div>

        <button
          type="button"
          onClick={closePlayer}
          aria-label="Pleyeri bağla"
          className="w-8 h-8 rounded-xl flex items-center justify-center text-white/65 hover:text-white hover:bg-white/10 transition-colors cursor-pointer shrink-0"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Interactive Progress Scrub Bar */}
      <div className="mt-2 flex items-center gap-2">
        <input
          type="range"
          min={0}
          max={100}
          value={overallProgressPct}
          onChange={(e) => seekOverall(Number(e.target.value))}
          aria-label="Səsli kitab vaxt xətti"
          className="w-full h-1.5 accent-[#10B981] cursor-pointer"
        />
      </div>
    </aside>
  );
}
