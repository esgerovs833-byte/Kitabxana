import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  Calendar,
  Check,
  Compass,
  Layers,
  Shuffle,
  ShoppingBag,
  Sparkles,
  Users,
} from 'lucide-react';
import { getEffectivePrice, useStore } from '../context/StoreContext';
import { useReader } from '../context/ReaderContext';
import { BookCard } from './BookCard';
import { BookCover } from './BookCover';
import { BookmarkSeparator } from './OrnamentalDecor';
import { WaveGreenDecor } from './WaveGreenDecor';

type ShelfId =
  | 'gece-mutaliesi'
  | 'qisa-eserler'
  | 'epik-romanlar'
  | 'serq-hikmeti'
  | 'endirimli'
  | 'kolleksiya';

interface ShelfDefinition {
  id: ShelfId;
  title: string;
  kicker: string;
  description: string;
  linkTo: string;
  linkLabel: string;
}

const SHELVES: ShelfDefinition[] = [
  {
    id: 'gece-mutaliesi',
    title: 'Gecə mütaliəsi',
    kicker: 'Dərin düşüncə və sakit axşamlar',
    description:
      'Günün yorğunluğunu unutduran psixoloji romanlar, fəlsəfi düşüncələr və klassik ədəbi nümunələr.',
    linkTo: '/kitablar?kateqoriya=Psixologiya',
    linkLabel: 'Bu bölmənin bütün kitabları',
  },
  {
    id: 'qisa-eserler',
    title: 'Bir nəfəsə oxunanlar',
    kicker: '220 səhifəyədək seçmələr',
    description:
      'Həftəsonu və ya qısa səfərlər üçün yığcam, lakin dərin məzmunlu hekayə, povest və esselər.',
    linkTo: '/kitablar',
    linkLabel: 'Kataloqu araşdır',
  },
  {
    id: 'epik-romanlar',
    title: 'Böyük epik romanlar',
    kicker: '380+ səhifəlik nəhəng əsərlər',
    description:
      'Nəsilləri, tarixi dövrləri və insan talelərini əhatə edən monumental klassik romanlar.',
    linkTo: '/kitablar?janr=Klassik%20roman',
    linkLabel: 'Klassik romanlara keç',
  },
  {
    id: 'serq-hikmeti',
    title: 'Şərq və Azərbaycan hikməti',
    kicker: 'Milli irs və poeziya',
    description:
      'Nizami, Füzuli, Nəsimi və digər söz ustadlarımızın əsrləri aşan hikmət xəzinəsi.',
    linkTo: '/kitablar?nov=az',
    linkLabel: 'Azərbaycan ədəbiyyatı',
  },
  {
    id: 'endirimli',
    title: 'Endirimli nəşrlər',
    kicker: 'Xüsusi qiymət təklifləri',
    description:
      'Hazırda xüsusi endirimlə təqdim olunan seçilmiş yerli və dünya ədəbiyyatı nəşrləri.',
    linkTo: '/kitablar?endirim=1',
    linkLabel: 'Bütün endirimlər',
  },
  {
    id: 'kolleksiya',
    title: 'Nadir və bahalı nəşrlər',
    kicker: 'Kolleksiyaçı rəfi',
    description:
      'Xüsusi cildləmə, hədiyyəlik buraxılış və zəngin poliqrafiyalı seçmə kitablar.',
    linkTo: '/bahali-olanlar',
    linkLabel: 'Bahalı olanlar səhifəsi',
  },
];

type MoodFilter = 'all' | 'classic' | 'philosophy' | 'poetry' | 'world' | 'foreign';
type LengthFilter = 'all' | 'short' | 'medium' | 'long';
type PriceFilter = 'all' | '15' | '25' | '40';

interface ReadingClub {
  id: string;
  title: string;
  schedule: string;
  format: string;
  description: string;
  membersCount: number;
  matchKeyword: string;
}

const READING_CLUBS: ReadingClub[] = [
  {
    id: 'club-az-classic',
    title: 'Klassik Azərbaycan İrsi Dərnəyi',
    schedule: 'Hər çərşənbə · 19:00',
    format: 'Bakı oxu salonu və onlayn',
    description:
      'Azərbaycan klassiklərinin tarixi, ədəbi və fəlsəfi qatlarını birlikdə təhlil edən oxucu məclisi.',
    membersCount: 48,
    matchKeyword: 'Nizami',
  },
  {
    id: 'club-world-prose',
    title: 'Dünya Nəsri və Fəlsəfə Klubu',
    schedule: 'Hər cümə · 19:30',
    format: 'Bakı oxu salonu',
    description:
      'Dostoyevski, Tolstoy, Hüqo və Kafka kimi dünya klassiklərinin böyük romanlarının həftəlik müzakirəsi.',
    membersCount: 64,
    matchKeyword: 'Dostoyevski',
  },
  {
    id: 'club-foreign-orig',
    title: 'Orijinal Dildə Mütaliə Qrupu',
    schedule: 'Hər şənbə · 16:00',
    format: 'Onlayn görüş',
    description:
      'İngilis, türk, rus, fransız və alman dillərində əsərləri orijinal üslubunda oxuyanlar üçün söhbət klubu.',
    membersCount: 39,
    matchKeyword: 'İngilis',
  },
  {
    id: 'club-poetry',
    title: 'Poeziya və Hikmət Axşamları',
    schedule: 'Hər bazar · 17:00',
    format: 'Bakı oxu salonu',
    description:
      'Qəzəl, rübai və müasir şeir axşamları, seçilmiş əsərlərin qiraəti və ədəbi təəssüratların paylaşılması.',
    membersCount: 31,
    matchKeyword: 'Füzuli',
  },
];

const CLUBS_STORAGE_KEY = 'kitablar-alemi-joined-clubs';

export function ExtraBookSections() {
  const { books, addToCart } = useStore();
  const { openPreview } = useReader();
  const [activeShelf, setActiveShelf] = useState<ShelfId>('gece-mutaliesi');
  const [shelfLimit, setShelfLimit] = useState(5);

  const [mood, setMood] = useState<MoodFilter>('all');
  const [lengthFilter, setLengthFilter] = useState<LengthFilter>('all');
  const [priceFilter, setPriceFilter] = useState<PriceFilter>('all');
  const [shuffleOffset, setShuffleOffset] = useState<number>(0);

  const [joinedClubs, setJoinedClubs] = useState<string[]>(() => {
    try {
      const saved = window.localStorage.getItem(CLUBS_STORAGE_KEY);
      return saved ? (JSON.parse(saved) as string[]) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(CLUBS_STORAGE_KEY, JSON.stringify(joinedClubs));
    } catch {
      // Ignore storage failures
    }
  }, [joinedClubs]);

  const toggleClub = (clubId: string) => {
    setJoinedClubs((prev) =>
      prev.includes(clubId) ? prev.filter((id) => id !== clubId) : [...prev, clubId]
    );
  };

  const shelfBooksMap = useMemo(() => {
    const map: Record<ShelfId, typeof books> = {
      'gece-mutaliesi': books.filter((b) => {
        const cat = (b.categoryName || '').toLowerCase();
        const genre = b.genreName.toLowerCase();
        return (
          cat.includes('psixologiya') ||
          cat.includes('fəlsəfə') ||
          genre.includes('fəlsəfi') ||
          genre.includes('psixoloji')
        );
      }),
      'qisa-eserler': books.filter((b) => b.pages > 0 && b.pages <= 220),
      'epik-romanlar': books.filter((b) => b.pages >= 380),
      'serq-hikmeti': books.filter(
        (b) => b.literatureType === 'Azərbaycan ədəbiyyatı'
      ),
      endirimli: books.filter((b) => (b.discountPercent ?? 0) > 0),
      kolleksiya: [...books].sort((a, b) => getEffectivePrice(b) - getEffectivePrice(a)),
    };

    (Object.keys(map) as ShelfId[]).forEach((key) => {
      if (map[key].length === 0) {
        map[key] = books.slice(0, 5);
      }
    });

    return map;
  }, [books]);

  const currentShelfDef =
    SHELVES.find((s) => s.id === activeShelf) || SHELVES[0];
  const currentShelfBooks = shelfBooksMap[activeShelf] || [];

  const shelfStats = useMemo(() => {
    if (currentShelfBooks.length === 0) {
      return { avgPages: 0, minPrice: 0, maxPrice: 0 };
    }
    const avgPages = Math.round(
      currentShelfBooks.reduce((sum, b) => sum + b.pages, 0) /
        currentShelfBooks.length
    );
    const prices = currentShelfBooks.map((b) => getEffectivePrice(b));
    return {
      avgPages,
      minPrice: Math.min(...prices),
      maxPrice: Math.max(...prices),
    };
  }, [currentShelfBooks]);

  const matchedBooks = useMemo(() => {
    return books.filter((b) => {
      const cat = (b.categoryName || '').toLowerCase();
      const genre = b.genreName.toLowerCase();

      if (mood === 'classic') {
        const isClassic =
          genre.includes('klassik') ||
          genre.includes('tarix') ||
          cat.includes('tarix');
        if (!isClassic) return false;
      } else if (mood === 'philosophy') {
        const isPhil =
          genre.includes('fəlsəf') ||
          cat.includes('fəlsəf') ||
          cat.includes('psixolog');
        if (!isPhil) return false;
      } else if (mood === 'poetry') {
        const isPoetry =
          genre.includes('poez') ||
          genre.includes('şeir') ||
          cat.includes('poez');
        if (!isPoetry) return false;
      } else if (mood === 'world') {
        if (b.literatureType !== 'Dünya ədəbiyyatı') return false;
      } else if (mood === 'foreign') {
        if (!b.language || b.language === 'Azərbaycan dili') return false;
      }

      if (lengthFilter === 'short' && b.pages >= 220) return false;
      if (lengthFilter === 'medium' && (b.pages < 220 || b.pages > 380)) return false;
      if (lengthFilter === 'long' && b.pages <= 380) return false;

      const effPrice = getEffectivePrice(b);
      if (priceFilter === '15' && effPrice > 15) return false;
      if (priceFilter === '25' && effPrice > 25) return false;
      if (priceFilter === '40' && effPrice > 40) return false;

      return true;
    });
  }, [books, mood, lengthFilter, priceFilter]);

  const displayedMatches = useMemo(() => {
    if (matchedBooks.length === 0) return [];
    const start = shuffleOffset % matchedBooks.length;
    const count = Math.min(4, matchedBooks.length);
    return Array.from({ length: count }, (_, idx) => {
      return matchedBooks[(start + idx) % matchedBooks.length];
    });
  }, [matchedBooks, shuffleOffset]);

  const clubWithBooks = useMemo(() => {
    return READING_CLUBS.map((club, index) => {
      const matched =
        books.find(
          (b) =>
            b.authorName.toLowerCase().includes(club.matchKeyword.toLowerCase()) ||
            b.language.toLowerCase().includes(club.matchKeyword.toLowerCase()) ||
            b.title.toLowerCase().includes(club.matchKeyword.toLowerCase())
        ) || books[index % Math.max(1, books.length)];
      return { club, featuredBook: matched };
    });
  }, [books]);

  return (
    <>
      <BookmarkSeparator label="Özəl bölmələr" />

      {/* 1. CURATED THEMATIC BOOK SHELVES */}
      <section id="ozel-bolmeler" className="max-w-[1400px] mx-auto px-4 sm:px-6 py-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6 pb-4 border-b border-[#E4E7EC] dark:border-[#262B38]">
          <div>
            <div className="flex items-center gap-2 text-xs tracking-[0.16em] uppercase text-[#059669] font-bold mb-1">
              <Layers className="w-3.5 h-3.5" />
              <span>Mövzu və zövq rəfləri</span>
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#161922] dark:text-[#F3F5F9] text-balance">
              Özəl kitab bölmələri
            </h2>
          </div>

          <Link
            to={currentShelfDef.linkTo}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#059669] hover:underline whitespace-nowrap"
          >
            <span>{currentShelfDef.linkLabel}</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="flex flex-wrap gap-2 mb-6">
          {SHELVES.map((shelf) => {
            const active = shelf.id === activeShelf;
            const count = shelfBooksMap[shelf.id]?.length ?? 0;
            return (
              <button
                key={shelf.id}
                type="button"
                onClick={() => {
                  setActiveShelf(shelf.id);
                  setShelfLimit(5);
                }}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold border transition-colors cursor-pointer whitespace-nowrap shrink-0 tabular-nums ${
                  active
                    ? 'bg-[#059669] text-white border-[#059669]'
                    : 'bg-white dark:bg-[#171A22] text-[#161922] dark:text-[#F3F5F9] border-[#E4E7EC] dark:border-[#262B38] hover:border-[#059669]'
                }`}
              >
                {shelf.title} ({count})
              </button>
            );
          })}
        </div>

        <div className="bg-white dark:bg-[#171A22] rounded-2xl border border-[#E4E7EC] dark:border-[#262B38] p-5 sm:p-6 mb-7 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1 max-w-2xl">
            <p className="text-xs tracking-[0.14em] uppercase text-[#059669] font-bold">
              {currentShelfDef.kicker}
            </p>
            <p className="text-sm sm:text-base text-[#161922]/85 dark:text-[#F3F5F9]/85">
              {currentShelfDef.description}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-6 text-xs sm:text-sm text-[#161922] dark:text-[#F3F5F9] tabular-nums shrink-0">
            <div>
              <span className="text-[#646B7A] dark:text-[#9BA3B4] block text-[11px] uppercase tracking-wider">
                Nəşr sayı
              </span>
              <span className="font-display text-xl font-bold">
                {currentShelfBooks.length} kitab
              </span>
            </div>
            <div className="w-px h-8 bg-[#E4E7EC] dark:bg-[#262B38]" />
            <div>
              <span className="text-[#646B7A] dark:text-[#9BA3B4] block text-[11px] uppercase tracking-wider">
                Orta həcm
              </span>
              <span className="font-display text-xl font-bold">
                {shelfStats.avgPages} səh
              </span>
            </div>
            <div className="w-px h-8 bg-[#E4E7EC] dark:bg-[#262B38]" />
            <div>
              <span className="text-[#646B7A] dark:text-[#9BA3B4] block text-[11px] uppercase tracking-wider">
                Qiymət aralığı
              </span>
              <span className="font-display text-xl font-bold text-[#059669]">
                {shelfStats.minPrice.toFixed(0)}–{shelfStats.maxPrice.toFixed(0)} ₼
              </span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
          {currentShelfBooks.slice(0, shelfLimit).map((book) => (
            <BookCard key={`${activeShelf}-${book.id}`} book={book} />
          ))}
        </div>

        {shelfLimit < currentShelfBooks.length && (
          <div className="mt-8 text-center">
            <button
              type="button"
              onClick={() => setShelfLimit((prev) => prev + 5)}
              className="px-7 py-2.5 rounded-xl bg-white dark:bg-[#171A22] border border-[#E4E7EC] dark:border-[#262B38] text-[#161922] dark:text-[#F3F5F9] text-sm font-semibold hover:bg-[#059669] hover:text-white hover:border-[#059669] transition-colors cursor-pointer"
            >
              Daha çox göstər
            </button>
          </div>
        )}
      </section>

      {/* 2. INTERACTIVE BOOK MATCHMAKER */}
      <section
        id="kitab-secici"
        className="max-w-[1400px] mx-auto px-4 sm:px-6 py-8"
      >
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#0F171E] via-[#0E241E] to-[#064E3B] text-white p-6 sm:p-8 lg:p-10 border border-white/10 shadow-xl">
          <WaveGreenDecor variant="banner" />
          <div className="relative flex flex-col md:flex-row md:items-end justify-between gap-4 mb-7 pb-4 border-b border-white/15">
            <div>
              <div className="flex items-center gap-2 text-xs tracking-[0.16em] uppercase text-[#34D399] font-bold mb-1">
                <Compass className="w-3.5 h-3.5" />
                <span>Zövqə görə seçim</span>
              </div>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-white text-balance">
                Bu gün nə oxuyum?
              </h2>
            </div>

            <button
              type="button"
              onClick={() => setShuffleOffset((prev) => prev + 3)}
              disabled={matchedBooks.length <= 1}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl wave-green-btn text-white text-sm font-semibold transition-all cursor-pointer disabled:opacity-50 whitespace-nowrap shrink-0 self-start md:self-auto shadow-sm"
            >
              <Shuffle className="w-4 h-4" />
              <span>Yeni tövsiyələr göstər</span>
            </button>
          </div>

          <div className="relative grid grid-cols-1 lg:grid-cols-12 gap-5 mb-8 p-5 rounded-2xl bg-white/5 border border-white/10">
            <div className="lg:col-span-6 space-y-2">
              <p className="text-xs tracking-wider uppercase text-[#34D399] font-bold">
                Ədəbi istiqamət
              </p>
              <div className="flex flex-wrap gap-2">
                {(
                  [
                    { id: 'all', label: 'Hamısı' },
                    { id: 'classic', label: 'Klassik və tarixi' },
                    { id: 'philosophy', label: 'Fəlsəfə və psixologiya' },
                    { id: 'poetry', label: 'Poeziya' },
                    { id: 'world', label: 'Dünya ədəbiyyatı' },
                    { id: 'foreign', label: 'Xarici dillər' },
                  ] as const
                ).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setMood(item.id);
                      setShuffleOffset(0);
                    }}
                    className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold border transition-colors cursor-pointer whitespace-nowrap ${
                      mood === item.id
                        ? 'bg-[#059669] text-white border-[#059669]'
                        : 'bg-transparent text-white border-white/20 hover:border-white/50'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="lg:col-span-3 space-y-2">
              <p className="text-xs tracking-wider uppercase text-[#34D399] font-bold">
                Səhifə həcmi
              </p>
              <div className="flex flex-wrap gap-2">
                {(
                  [
                    { id: 'all', label: 'Fərqi yoxdur' },
                    { id: 'short', label: '< 220 səh' },
                    { id: 'medium', label: '220–380 səh' },
                    { id: 'long', label: '380+ səh' },
                  ] as const
                ).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setLengthFilter(item.id);
                      setShuffleOffset(0);
                    }}
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors cursor-pointer whitespace-nowrap tabular-nums ${
                      lengthFilter === item.id
                        ? 'bg-[#059669] text-white border-[#059669]'
                        : 'bg-transparent text-white border-white/20 hover:border-white/50'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="lg:col-span-3 space-y-2">
              <p className="text-xs tracking-wider uppercase text-[#34D399] font-bold">
                Qiymət limiti
              </p>
              <div className="flex flex-wrap gap-2">
                {(
                  [
                    { id: 'all', label: 'Hamısı' },
                    { id: '15', label: '15 ₼-dək' },
                    { id: '25', label: '25 ₼-dək' },
                    { id: '40', label: '40 ₼-dək' },
                  ] as const
                ).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setPriceFilter(item.id);
                      setShuffleOffset(0);
                    }}
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors cursor-pointer whitespace-nowrap tabular-nums ${
                      priceFilter === item.id
                        ? 'bg-[#059669] text-white border-[#059669]'
                        : 'bg-transparent text-white border-white/20 hover:border-white/50'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {displayedMatches.length === 0 ? (
            <div className="rounded-2xl border border-white/15 bg-white/5 p-10 text-center space-y-4">
              <BookOpen className="w-8 h-8 text-[#34D399] mx-auto" />
              <p className="font-display text-2xl font-bold text-white">
                Bu meyarlara uyğun kitab tapılmadı
              </p>
              <button
                type="button"
                onClick={() => {
                  setMood('all');
                  setLengthFilter('all');
                  setPriceFilter('all');
                }}
                className="px-5 py-2 rounded-xl bg-[#059669] text-white text-sm font-semibold hover:bg-[#047857] transition-colors cursor-pointer"
              >
                Filtrləri sıfırla
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
              {displayedMatches.map((book) => (
                <article
                  key={book.id}
                  className="bg-white dark:bg-[#171A22] text-[#161922] dark:text-[#F3F5F9] rounded-2xl border border-[#E4E7EC] dark:border-[#262B38] p-4 flex flex-col justify-between gap-4"
                >
                  <div className="flex gap-4">
                    <Link to={`/kitablar/${book.slug}`} className="w-24 shrink-0 rounded-xl overflow-hidden">
                      <BookCover book={book} size="sm" />
                    </Link>
                    <div className="min-w-0 flex-1 space-y-1.5">
                      <p className="text-[11px] text-[#059669] font-semibold truncate">
                        {book.genreName} · {book.language}
                      </p>
                      <h3 className="font-display text-base font-bold leading-snug line-clamp-2">
                        <Link
                          to={`/kitablar/${book.slug}`}
                          className="hover:text-[#059669] transition-colors"
                        >
                          {book.title}
                        </Link>
                      </h3>
                      <p className="text-xs text-[#646B7A] dark:text-[#9BA3B4] truncate">
                        {book.authorName}
                      </p>
                      <p className="text-xs text-[#646B7A] dark:text-[#9BA3B4] tabular-nums">
                        {book.pages} səh. · {book.publicationYear}
                      </p>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-[#E4E7EC] dark:border-[#262B38] flex items-center justify-between gap-2">
                    <span className="font-display text-lg font-bold text-[#161922] dark:text-[#F3F5F9] tabular-nums">
                      {getEffectivePrice(book).toFixed(2)} ₼
                    </span>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => openPreview(book)}
                        title="Kitabdan parça oxu"
                        aria-label={`${book.title} — parça oxu`}
                        className="p-2 rounded-xl border border-[#E4E7EC] dark:border-[#262B38] text-[#161922] dark:text-[#F3F5F9] hover:border-[#059669] transition-colors cursor-pointer"
                      >
                        <BookOpen className="w-3.5 h-3.5" />
                      </button>
                      <Link
                        to={`/kitablar/${book.slug}`}
                        className="px-2.5 py-1.5 rounded-xl border border-[#E4E7EC] dark:border-[#262B38] text-xs font-semibold hover:border-[#059669] transition-colors whitespace-nowrap"
                      >
                        Ətraflı
                      </Link>
                      <button
                        type="button"
                        disabled={book.stock <= 0}
                        onClick={() => addToCart(book.id, 1)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-[#059669] hover:bg-[#047857] text-white text-xs font-semibold transition-colors cursor-pointer disabled:opacity-50 whitespace-nowrap"
                      >
                        <ShoppingBag className="w-3.5 h-3.5" />
                        <span>Səbətə</span>
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}

          <p className="mt-5 text-xs text-white/75 tabular-nums">
            Seçilən parametrlərə uyğun kataloqda cəmi {matchedBooks.length} kitab mövcuddur.
          </p>
        </div>
      </section>

      <BookmarkSeparator label="Oxu klubları" />

      {/* 3. LITERARY CLUBS */}
      <section id="oxu-klublari" className="max-w-[1400px] mx-auto px-4 sm:px-6 py-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-7 pb-4 border-b border-[#E4E7EC] dark:border-[#262B38]">
          <div>
            <div className="flex items-center gap-2 text-xs tracking-[0.16em] uppercase text-[#059669] font-bold mb-1">
              <Users className="w-3.5 h-3.5" />
              <span>Birlikdə mütaliə</span>
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#161922] dark:text-[#F3F5F9]">
              Oxu klubları və ədəbi məclislər
            </h2>
          </div>
          <Link
            to="/umumi"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#059669] hover:underline whitespace-nowrap"
          >
            <span>Kitabxana icmalına bax</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {clubWithBooks.map(({ club, featuredBook }) => {
            const joined = joinedClubs.includes(club.id);
            const memberTotal = club.membersCount + (joined ? 1 : 0);

            return (
              <article
                key={club.id}
                className="bg-white dark:bg-[#171A22] rounded-2xl border border-[#E4E7EC] dark:border-[#262B38] p-5 sm:p-6 flex flex-col justify-between gap-5 shadow-xs"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-3 text-xs text-[#646B7A] dark:text-[#9BA3B4]">
                    <span className="inline-flex items-center gap-1.5 font-semibold text-[#059669]">
                      <Calendar className="w-3.5 h-3.5" />
                      <span>{club.schedule}</span>
                    </span>
                    <span className="tabular-nums font-medium">{memberTotal} oxucu</span>
                  </div>

                  <h3 className="font-display text-xl font-bold text-[#161922] dark:text-[#F3F5F9]">
                    {club.title}
                  </h3>

                  <p className="text-sm text-[#646B7A] dark:text-[#9BA3B4] leading-relaxed">
                    {club.description}
                  </p>

                  <p className="text-xs text-[#161922] dark:text-[#F3F5F9] font-semibold">
                    Məkan: {club.format}
                  </p>
                </div>

                {featuredBook && (
                  <div className="pt-4 border-t border-[#E4E7EC] dark:border-[#262B38] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <Link
                      to={`/kitablar/${featuredBook.slug}`}
                      className="flex items-center gap-3 min-w-0 group"
                    >
                      <div className="w-12 shrink-0 rounded-lg overflow-hidden">
                        <BookCover book={featuredBook} size="sm" />
                      </div>
                      <div className="min-w-0">
                        <span className="block text-[11px] uppercase tracking-wider text-[#646B7A] dark:text-[#9BA3B4]">
                          Ayın seçilmiş əsəri
                        </span>
                        <span className="block font-display text-sm font-bold text-[#161922] dark:text-[#F3F5F9] group-hover:text-[#059669] transition-colors truncate">
                          {featuredBook.title}
                        </span>
                        <span className="block text-xs text-[#646B7A] dark:text-[#9BA3B4] truncate">
                          {featuredBook.authorName}
                        </span>
                      </div>
                    </Link>

                    <button
                      type="button"
                      onClick={() => toggleClub(club.id)}
                      className={`inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                        joined
                          ? 'bg-[#171923] text-white border-[#171923]'
                          : 'bg-[#F4F5F7] dark:bg-[#0E1015] text-[#161922] dark:text-[#F3F5F9] border-[#E4E7EC] dark:border-[#262B38] hover:bg-[#059669] hover:text-white hover:border-[#059669]'
                      }`}
                    >
                      {joined ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-[#34D399]" />
                          <span>Qoşuldunuz</span>
                        </>
                      ) : (
                        <>
                          <Sparkles className="w-3.5 h-3.5 text-[#059669]" />
                          <span>Kluba qoşul</span>
                        </>
                      )}
                    </button>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      </section>
    </>
  );
}
