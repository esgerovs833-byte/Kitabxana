import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Compass, RotateCcw, Sparkles } from 'lucide-react';
import { getEffectivePrice, useStore } from '../context/StoreContext';
import { BookCard } from './BookCard';
import type { Book } from '../types';

type MoodChoice = 'classic' | 'inspiring' | 'adventure' | 'education';
type OriginChoice = 'az' | 'world' | 'foreign' | 'any';
type LengthChoice = 'short' | 'medium' | 'epic' | 'any';
type BudgetChoice = 'under15' | '15to25' | 'premium' | 'any';

interface QuizAnswers {
  mood: MoodChoice | null;
  origin: OriginChoice | null;
  length: LengthChoice | null;
  budget: BudgetChoice | null;
}

const STEPS = [
  {
    key: 'mood' as const,
    title: 'Bu gün hansı ab-havada oxumaq istəyirsiniz?',
    options: [
      { value: 'classic' as const, label: 'Dərin klassika və fəlsəfə', hint: 'Klassik romanlar və poeziya' },
      { value: 'inspiring' as const, label: 'İlham və şəxsi inkişaf', hint: 'Psixologiya, tarix və düşüncə' },
      { value: 'adventure' as const, label: 'Axıcı süjet və sirr', hint: 'Detektiv, fantastika, dram' },
      { value: 'education' as const, label: 'Tədris, fənlər və nağıllar', hint: 'Dərs vəsaitləri və uşaq kitabları' },
    ],
  },
  {
    key: 'origin' as const,
    title: 'Hansı ədəbi istiqamətə üstünlük verirsiniz?',
    options: [
      { value: 'az' as const, label: 'Azərbaycan ədəbiyyatı', hint: 'Milli müəlliflər və irs' },
      { value: 'world' as const, label: 'Dünya ədəbiyyatı', hint: 'Tərcümə olunmuş şedevrlər' },
      { value: 'foreign' as const, label: 'Orijinal xarici nəşrlər', hint: 'İngilis, türk, rus və s.' },
      { value: 'any' as const, label: 'Fərq etmir', hint: 'Bütün kataloq üzrə' },
    ],
  },
  {
    key: 'length' as const,
    title: 'Nə qədər vaxt və səhifə həcmi uyğundur?',
    options: [
      { value: 'short' as const, label: 'Yığcam və sürətli', hint: '220 səhifəyədək' },
      { value: 'medium' as const, label: 'Orta həcmli', hint: '220 – 420 səhifə' },
      { value: 'epic' as const, label: 'Böyük epik əsər', hint: '420+ səhifə' },
      { value: 'any' as const, label: 'Həcmi fərq etmir', hint: 'İstənilən ölçüdə' },
    ],
  },
  {
    key: 'budget' as const,
    title: 'Büdcə aralığınız necədir?',
    options: [
      { value: 'under15' as const, label: '15 ₼-dək sərfəli', hint: 'Büdcəyə uyğun nəşrlər' },
      { value: '15to25' as const, label: '15 – 25 ₼ arası', hint: 'Standart kolleksiya' },
      { value: 'premium' as const, label: '25 ₼+ özəl nəşrlər', hint: 'Hədiyyəlik və nadir kitablar' },
      { value: 'any' as const, label: 'İstənilən qiymət', hint: 'Ən yüksək uyğunluq' },
    ],
  },
];

function scoreBook(book: Book, answers: QuizAnswers): number {
  let score = 0;
  const price = getEffectivePrice(book);
  const genreStr = `${book.genreName} ${book.categoryName} ${book.description}`.toLowerCase();

  if (book.stock > 0) score += 2;
  score += (book.rating || 4.5) * 0.6;

  // Mood scoring
  if (answers.mood === 'classic') {
    if (/klassik|roman|poeziya|şedevr|fəlsəf/.test(genreStr) || book.literatureType === 'Azərbaycan ədəbiyyatı') {
      score += 5;
    }
  } else if (answers.mood === 'inspiring') {
    if (/inkişaf|psixologiya|tarix|düşüncə|fəlsəf|bioqraf/.test(genreStr)) {
      score += 5;
    }
  } else if (answers.mood === 'adventure') {
    if (/detektiv|fantastika|macəra|dram|roman|sirr/.test(genreStr)) {
      score += 5;
    }
  } else if (answers.mood === 'education') {
    if (
      /nağıl|riyaziyyat|fizika|kimya|biologiya|tarix|coğrafiya|informatika|dil|tədris/.test(genreStr) ||
      book.genreId.startsWith('genre-')
    ) {
      if (book.genreId === 'genre-nagillar' || book.genreId.includes('tedris') || /riyaziyyat|fizika|kimya|biologiya|informatika|coğrafiya/.test(book.genreId)) {
        score += 7;
      } else {
        score += 2;
      }
    }
  }

  // Origin scoring
  if (answers.origin === 'az') {
    score += book.literatureType === 'Azərbaycan ədəbiyyatı' ? 5 : -1;
  } else if (answers.origin === 'world') {
    score += book.literatureType === 'Dünya ədəbiyyatı' ? 5 : -1;
  } else if (answers.origin === 'foreign') {
    score += book.language !== 'Azərbaycan dili' ? 6 : -2;
  }

  // Length scoring
  if (answers.length === 'short') {
    score += book.pages <= 220 ? 4 : -1;
  } else if (answers.length === 'medium') {
    score += book.pages > 220 && book.pages <= 420 ? 4 : -1;
  } else if (answers.length === 'epic') {
    score += book.pages > 420 ? 4 : -1;
  }

  // Budget scoring
  if (answers.budget === 'under15') {
    score += price <= 15 ? 4 : -2;
  } else if (answers.budget === '15to25') {
    score += price > 15 && price <= 25 ? 4 : -1;
  } else if (answers.budget === 'premium') {
    score += price > 25 ? 4 : -1;
  }

  return score;
}

export function BookFinderQuizSection() {
  const { books } = useStore();
  const [stepIdx, setStepIdx] = useState(0);
  const [answers, setAnswers] = useState<QuizAnswers>({
    mood: null,
    origin: null,
    length: null,
    budget: null,
  });
  const [showResults, setShowResults] = useState(false);

  const currentStep = STEPS[stepIdx];
  const answeredCount = Object.values(answers).filter(Boolean).length;

  const recommendedBooks = useMemo(() => {
    if (!showResults && answeredCount === 0) return [];
    return [...books]
      .map((book) => ({ book, score: scoreBook(book, answers) }))
      .sort((a, b) => b.score - a.score)
      .slice(0, 5)
      .map((entry) => entry.book);
  }, [books, answers, showResults, answeredCount]);

  const handleSelectOption = (key: keyof QuizAnswers, val: string) => {
    const next = { ...answers, [key]: val } as QuizAnswers;
    setAnswers(next);
    if (stepIdx < STEPS.length - 1) {
      setStepIdx(stepIdx + 1);
    } else {
      setShowResults(true);
    }
  };

  const handleReset = () => {
    setAnswers({ mood: null, origin: null, length: null, budget: null });
    setStepIdx(0);
    setShowResults(false);
  };

  const catalogExploreUrl =
    answers.origin === 'az'
      ? '/kitablar?nov=az'
      : answers.origin === 'world'
      ? '/kitablar?nov=dunya'
      : answers.origin === 'foreign'
      ? '/kitablar?dil=xarici'
      : '/kitablar';

  return (
    <section id="kitab-tovsiyesi" className="max-w-[1400px] mx-auto px-4 sm:px-6 py-8">
      <div className="bg-white dark:bg-[#171A22] rounded-3xl border border-[#E4E7EC] dark:border-[#262B38] p-6 sm:p-8 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6 pb-4 border-b border-[#E4E7EC] dark:border-[#262B38]">
          <div>
            <div className="flex items-center gap-2 text-xs tracking-[0.16em] uppercase text-[#059669] font-bold mb-1">
              <Compass className="w-3.5 h-3.5" />
              <span>Fərdi seçim köməkçisi</span>
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#161922] dark:text-[#F3F5F9]">
              Mənə kitab tövsiyə et
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {STEPS.map((st, idx) => {
              const filled = Boolean(answers[st.key]);
              const active = !showResults && stepIdx === idx;
              return (
                <button
                  key={st.key}
                  type="button"
                  onClick={() => {
                    setShowResults(false);
                    setStepIdx(idx);
                  }}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-colors cursor-pointer whitespace-nowrap tabular-nums ${
                    active
                      ? 'bg-[#059669] text-white border-[#059669]'
                      : filled
                      ? 'bg-[#059669]/10 text-[#059669] dark:text-[#34D399] border-[#059669]/30'
                      : 'bg-[#F4F5F7] dark:bg-[#0E1015] text-[#646B7A] dark:text-[#9BA3B4] border-[#E4E7EC] dark:border-[#262B38]'
                  }`}
                >
                  {idx + 1}. Addım
                </button>
              );
            })}
            {(answeredCount > 0 || showResults) && (
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border border-[#E4E7EC] dark:border-[#262B38] text-xs font-semibold text-[#646B7A] hover:text-[#059669] cursor-pointer whitespace-nowrap"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Sıfırla</span>
              </button>
            )}
          </div>
        </div>

        {!showResults ? (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-display text-lg sm:text-xl font-bold text-[#161922] dark:text-[#F3F5F9]">
                {stepIdx + 1}/4 · {currentStep.title}
              </h3>
              {answeredCount > 0 && (
                <button
                  type="button"
                  onClick={() => setShowResults(true)}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#059669] hover:underline cursor-pointer whitespace-nowrap"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>İndiki seçimlərlə nəticəyə bax</span>
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
              {currentStep.options.map((opt) => {
                const selected = answers[currentStep.key] === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => handleSelectOption(currentStep.key, opt.value)}
                    className={`p-4 rounded-2xl border text-left transition-all cursor-pointer flex flex-col justify-between gap-2 ${
                      selected
                        ? 'bg-[#0E241E] text-white border-[#059669] shadow-md'
                        : 'bg-[#F4F5F7] dark:bg-[#0E1015] text-[#161922] dark:text-[#F3F5F9] border-[#E4E7EC] dark:border-[#262B38] hover:border-[#059669]'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span className="font-display text-base font-bold leading-snug">
                        {opt.label}
                      </span>
                      {selected && <CheckCircle2 className="w-4 h-4 text-[#34D399] shrink-0" />}
                    </div>
                    <span
                      className={`text-xs ${
                        selected ? 'text-white/75' : 'text-[#646B7A] dark:text-[#9BA3B4]'
                      }`}
                    >
                      {opt.hint}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="space-y-0.5">
                <p className="text-sm font-bold text-[#059669] dark:text-[#34D399]">
                  Zövqünüzə uyğun {recommendedBooks.length} tövsiyə hazırdır
                </p>
                <p className="text-xs text-[#646B7A] dark:text-[#9BA3B4]">
                  Seçimlərinizə əsasən kataloqdan ən yüksək uyğunluğa malik nəşrlər seçildi.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={handleReset}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-[#E4E7EC] dark:border-[#262B38] text-xs font-semibold text-[#161922] dark:text-[#F3F5F9] hover:border-[#059669] cursor-pointer whitespace-nowrap"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Yenidən sına</span>
                </button>
                <Link
                  to={catalogExploreUrl}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl wave-green-btn text-white text-xs font-semibold whitespace-nowrap"
                >
                  <span>Oxşar kitablar</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
              {recommendedBooks.map((book) => (
                <BookCard key={book.id} book={book} />
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
