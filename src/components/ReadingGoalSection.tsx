import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BookCheck, BookOpen, Clock, Flame, Minus, Plus, Target } from 'lucide-react';
import { useReader } from '../context/ReaderContext';
import { useStore } from '../context/StoreContext';
import { WaveGreenDecor } from './WaveGreenDecor';

const GOAL_PRESETS = [12, 24, 36, 52] as const;

interface ReadingGoalSectionProps {
  compact?: boolean;
}

export function ReadingGoalSection({ compact = false }: ReadingGoalSectionProps) {
  const { readingShelf, annualGoal, setAnnualGoal, setReadingStatus } = useReader();
  const { books, showToast } = useStore();

  const stats = useMemo(() => {
    const entries = Object.values(readingShelf);
    let completed = 0;
    let reading = 0;
    let planned = 0;
    let totalPagesRead = 0;

    for (const entry of entries) {
      if (entry.status === 'completed') completed++;
      else if (entry.status === 'reading') reading++;
      else planned++;

      totalPagesRead += entry.currentPage || 0;
    }

    const estimatedHours = Math.max(0, Math.round((totalPagesRead / 35) * 10) / 10);
    const pct = Math.min(100, Math.round((completed / Math.max(1, annualGoal)) * 100));
    const remaining = Math.max(0, annualGoal - completed);

    return {
      totalTracked: entries.length,
      completed,
      reading,
      planned,
      totalPagesRead,
      estimatedHours,
      pct,
      remaining,
    };
  }, [readingShelf, annualGoal]);

  const currentYear = new Date().getFullYear();
  const quickStarterBook = books.find((b) => !readingShelf[b.id]) || books[0];

  const handleQuickStartBook = () => {
    if (!quickStarterBook) return;
    setReadingStatus(quickStarterBook.id, 'reading', quickStarterBook.pages);
    showToast(`“${quickStarterBook.title}” oxu rəfinizə əlavə edildi!`);
  };

  const milestoneText =
    stats.pct >= 100
      ? 'Təbriklər! İllik oxu hədəfinizə tam çatdınız.'
      : stats.pct >= 50
      ? `Əla gedirsiniz — hədəfə cəmi ${stats.remaining} kitab qalıb.`
      : stats.completed > 0
      ? `Yaxşı başlanğıc! İllik hədəf üçün ${stats.remaining} kitab qalır.`
      : 'Rəfinizdə kitabları “Oxudum” kimi işarələyərək illik hədəfinizi izləyin.';

  const radius = 38;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (stats.pct / 100) * circumference;

  const content = (
    <div className="bg-white dark:bg-[#171A22] rounded-3xl border border-[#E4E7EC] dark:border-[#262B38] p-6 sm:p-8 shadow-xs">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        {/* Left Ring + Goal Info */}
        <div className="lg:col-span-5 flex flex-col sm:flex-row items-center gap-5">
          <div className="relative w-24 h-24 shrink-0">
            <svg className="w-24 h-24 -rotate-90" viewBox="0 0 96 96">
              <circle
                cx="48"
                cy="48"
                r={radius}
                stroke="currentColor"
                strokeWidth="8"
                fill="none"
                className="text-[#ECEEF2] dark:text-[#262B38]"
              />
              <circle
                cx="48"
                cy="48"
                r={radius}
                stroke="url(#goalWaveGrad)"
                strokeWidth="8"
                strokeLinecap="round"
                fill="none"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                className="transition-all duration-500"
              />
              <defs>
                <linearGradient id="goalWaveGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#047857" />
                  <stop offset="50%" stopColor="#10B981" />
                  <stop offset="100%" stopColor="#14B8A6" />
                </linearGradient>
              </defs>
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center tabular-nums">
              <span className="font-display text-xl font-bold text-[#161922] dark:text-[#F3F5F9]">
                {stats.pct}%
              </span>
              <span className="text-[10px] font-semibold text-[#059669] dark:text-[#34D399]">
                {stats.completed}/{annualGoal}
              </span>
            </div>
          </div>

          <div className="text-center sm:text-left space-y-1.5 min-w-0">
            <div className="inline-flex items-center gap-1.5 text-xs tracking-[0.16em] uppercase text-[#059669] font-bold">
              <Target className="w-3.5 h-3.5" />
              <span>{currentYear} İllik Oxu Hədəfi</span>
            </div>
            <h2 className="font-display text-xl sm:text-2xl font-bold text-[#161922] dark:text-[#F3F5F9]">
              {stats.completed} / {annualGoal} kitab bitirilib
            </h2>
            <p className="text-xs sm:text-sm text-[#646B7A] dark:text-[#9BA3B4] leading-relaxed">
              {milestoneText}
            </p>
          </div>
        </div>

        {/* Middle Stats */}
        <div className="lg:col-span-4 grid grid-cols-3 gap-2.5">
          <div className="rounded-2xl bg-[#F4F5F7] dark:bg-[#0E1015] border border-[#E4E7EC] dark:border-[#262B38] p-3 text-center">
            <BookOpen className="w-4 h-4 text-[#059669] mx-auto mb-1" />
            <p className="font-display text-lg font-bold text-[#161922] dark:text-[#F3F5F9] tabular-nums">
              {stats.reading}
            </p>
            <p className="text-[11px] text-[#646B7A] dark:text-[#9BA3B4]">Oxuyuram</p>
          </div>
          <div className="rounded-2xl bg-[#F4F5F7] dark:bg-[#0E1015] border border-[#E4E7EC] dark:border-[#262B38] p-3 text-center">
            <BookCheck className="w-4 h-4 text-[#059669] mx-auto mb-1" />
            <p className="font-display text-lg font-bold text-[#161922] dark:text-[#F3F5F9] tabular-nums">
              {stats.totalPagesRead}
            </p>
            <p className="text-[11px] text-[#646B7A] dark:text-[#9BA3B4]">Səhifə</p>
          </div>
          <div className="rounded-2xl bg-[#F4F5F7] dark:bg-[#0E1015] border border-[#E4E7EC] dark:border-[#262B38] p-3 text-center">
            <Clock className="w-4 h-4 text-[#059669] mx-auto mb-1" />
            <p className="font-display text-lg font-bold text-[#161922] dark:text-[#F3F5F9] tabular-nums">
              {stats.estimatedHours} s
            </p>
            <p className="text-[11px] text-[#646B7A] dark:text-[#9BA3B4]">Oxu vaxtı</p>
          </div>
        </div>

        {/* Right Controls */}
        <div className="lg:col-span-3 flex flex-col gap-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-[#646B7A] dark:text-[#9BA3B4]">
              Hədəfi dəyiş:
            </span>
            <div className="inline-flex items-center rounded-xl border border-[#E4E7EC] dark:border-[#262B38] bg-[#F4F5F7] dark:bg-[#0E1015]">
              <button
                type="button"
                onClick={() => setAnnualGoal(annualGoal - 1)}
                aria-label="Hədəfi azalt"
                className="w-8 h-8 flex items-center justify-center hover:bg-[#E4E7EC] dark:hover:bg-[#222634] rounded-l-xl cursor-pointer"
              >
                <Minus className="w-3.5 h-3.5" />
              </button>
              <span className="w-10 text-center text-xs font-bold tabular-nums">
                {annualGoal}
              </span>
              <button
                type="button"
                onClick={() => setAnnualGoal(annualGoal + 1)}
                aria-label="Hədəfi artır"
                className="w-8 h-8 flex items-center justify-center hover:bg-[#E4E7EC] dark:hover:bg-[#222634] rounded-r-xl cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {GOAL_PRESETS.map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => setAnnualGoal(preset)}
                className={`flex-1 py-1.5 px-2 rounded-xl text-[11px] font-bold border transition-colors cursor-pointer tabular-nums whitespace-nowrap ${
                  annualGoal === preset
                    ? 'bg-[#059669] text-white border-[#059669]'
                    : 'bg-[#F4F5F7] dark:bg-[#0E1015] text-[#161922] dark:text-[#F3F5F9] border-[#E4E7EC] dark:border-[#262B38] hover:border-[#059669]'
                }`}
              >
                {preset} kitab
              </button>
            ))}
          </div>

          {compact ? (
            <div className="flex items-center justify-between gap-2 pt-0.5">
              {stats.totalTracked === 0 && quickStarterBook ? (
                <button
                  type="button"
                  onClick={handleQuickStartBook}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#059669] hover:underline cursor-pointer"
                >
                  <Flame className="w-3.5 h-3.5" />
                  <span>İlk kitabı rəfə at</span>
                </button>
              ) : (
                <span className="text-[11px] text-[#646B7A] dark:text-[#9BA3B4] tabular-nums">
                  Planlanan: {stats.planned} kitab
                </span>
              )}
              <Link
                to="/hesab"
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#059669] hover:underline whitespace-nowrap"
              >
                <span>Oxu rəfim</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          ) : null}
        </div>
      </div>

      {/* Linear Progress Strip */}
      <div className="mt-5 pt-4 border-t border-[#E4E7EC] dark:border-[#262B38] flex items-center gap-3">
        <div className="relative h-2 flex-1 rounded-full bg-[#ECEEF2] dark:bg-[#222634] overflow-hidden">
          <div
            className="h-full rounded-full bg-gradient-to-r from-[#047857] via-[#10B981] to-[#14B8A6] transition-all duration-500"
            style={{ width: `${stats.pct}%` }}
          />
        </div>
        <span className="text-xs font-bold text-[#059669] dark:text-[#34D399] tabular-nums whitespace-nowrap">
          {stats.completed} / {annualGoal}
        </span>
      </div>
    </div>
  );

  if (!compact) {
    return <div className="mb-8">{content}</div>;
  }

  return (
    <section id="oxu-hedefi" className="max-w-[1400px] mx-auto px-4 sm:px-6 py-4">
      <div className="relative">
        <WaveGreenDecor variant="card" />
        {content}
      </div>
    </section>
  );
}
