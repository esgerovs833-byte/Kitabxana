import React, { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  ArrowRight,
  Atom,
  BookOpen,
  Calculator,
  Compass,
  Cpu,
  Dna,
  FlaskConical,
  Globe,
  GraduationCap,
  Landmark,
  Languages,
  Search,
  Sparkles,
} from 'lucide-react';
import { getEffectivePrice, useStore } from '../context/StoreContext';
import { BookCard } from '../components/BookCard';
import { WaveGreenDecor } from '../components/WaveGreenDecor';
import type { Book } from '../types';

type SubjectTabId =
  | 'hamisi'
  | 'nagillar'
  | 'azerbaycan-dili'
  | 'riyaziyyat'
  | 'edebiyyat'
  | 'ingilis-dili'
  | 'tarix'
  | 'cografiya'
  | 'fizika'
  | 'kimya'
  | 'biologiya'
  | 'informatika'
  | 'rus-dili';

type SortOption = 'default' | 'price-asc' | 'price-desc' | 'pages-desc' | 'year-desc';

const TALE_KEYWORDS = ['nağıl', 'nagil', 'märchen', 'alisa', 'alice', 'pinok', 'şahzadə', 'prince', 'peppi'];

function matchesFairyTales(b: Book): boolean {
  if (b.genreId === 'genre-nagillar' || b.categoryId === 'cat-nagillar') return true;
  if (b.genreId === 'genre-usaq' || b.categoryId === 'cat-usaq') return true;
  const hay = `${b.title} ${b.description}`.toLowerCase();
  return TALE_KEYWORDS.some((kw) => hay.includes(kw));
}

function matchesAzerbaijaniLang(b: Book): boolean {
  if (b.genreId === 'genre-azerbaycan-dili' || b.categoryId === 'cat-azerbaycan-dili') return true;
  const hay = `${b.title} ${b.genreName} ${b.categoryName || ''}`.toLowerCase();
  return (
    hay.includes('azərbaycan dili') ||
    hay.includes('orfoqrafiya') ||
    hay.includes('nitq mədəniyyəti')
  );
}

function matchesMath(b: Book): boolean {
  if (b.genreId === 'genre-riyaziyyat' || b.categoryId === 'cat-riyaziyyat') return true;
  const hay = `${b.title} ${b.genreName} ${b.categoryName || ''}`.toLowerCase();
  return (
    hay.includes('riyaziyyat') ||
    hay.includes('cəbr') ||
    hay.includes('həndəsə') ||
    hay.includes('riyazi məntiq')
  );
}

function matchesLiterature(b: Book): boolean {
  if (b.genreId === 'genre-edebiyyat-tedris' || b.categoryId === 'cat-edebiyyat-tedris') return true;
  if (
    b.genreId === 'genre-azerbaycan-nesri' ||
    b.genreId === 'genre-klassik-roman' ||
    b.genreId === 'genre-poeziya' ||
    b.categoryId === 'cat-azerbaycan' ||
    b.categoryId === 'cat-dunya' ||
    b.categoryId === 'cat-klassik' ||
    b.categoryId === 'cat-muasir'
  ) {
    return true;
  }
  const hay = `${b.genreName} ${b.categoryName || ''}`.toLowerCase();
  return hay.includes('ədəbiyyat') || hay.includes('poeziya') || hay.includes('nəsr');
}

function matchesEnglish(b: Book): boolean {
  if (b.genreId === 'genre-ingilis-dili' || b.categoryId === 'cat-ingilis-dili') return true;
  return b.language === 'İngilis dili';
}

function matchesHistory(b: Book): boolean {
  if (
    b.genreId === 'genre-tarix-tedris' ||
    b.categoryId === 'cat-tarix-tedris' ||
    b.genreId === 'genre-tarix' ||
    b.categoryId === 'cat-tarix'
  ) {
    return true;
  }
  const hay = `${b.genreName} ${b.categoryName || ''}`.toLowerCase();
  return hay.includes('tarix');
}

function matchesGeography(b: Book): boolean {
  if (b.genreId === 'genre-cografiya' || b.categoryId === 'cat-cografiya') return true;
  const hay = `${b.genreName} ${b.categoryName || ''}`.toLowerCase();
  return hay.includes('coğrafiya');
}

function matchesPhysics(b: Book): boolean {
  if (b.genreId === 'genre-fizika' || b.categoryId === 'cat-fizika') return true;
  const hay = `${b.genreName} ${b.categoryName || ''}`.toLowerCase();
  return hay.includes('fizika');
}

function matchesChemistry(b: Book): boolean {
  if (b.genreId === 'genre-kimya' || b.categoryId === 'cat-kimya') return true;
  const hay = `${b.genreName} ${b.categoryName || ''}`.toLowerCase();
  return hay.includes('kimya');
}

function matchesBiology(b: Book): boolean {
  if (b.genreId === 'genre-biologiya' || b.categoryId === 'cat-biologiya') return true;
  const hay = `${b.genreName} ${b.categoryName || ''}`.toLowerCase();
  return hay.includes('biologiya');
}

function matchesInformatics(b: Book): boolean {
  if (b.genreId === 'genre-informatika' || b.categoryId === 'cat-informatika') return true;
  const hay = `${b.genreName} ${b.categoryName || ''}`.toLowerCase();
  return hay.includes('informatika');
}

function matchesRussian(b: Book): boolean {
  if (b.genreId === 'genre-rus-dili' || b.categoryId === 'cat-rus-dili') return true;
  return b.language === 'Rus dili';
}

const SUBJECT_KEYS: Exclude<SubjectTabId, 'hamisi'>[] = [
  'nagillar',
  'azerbaycan-dili',
  'riyaziyyat',
  'edebiyyat',
  'ingilis-dili',
  'tarix',
  'cografiya',
  'fizika',
  'kimya',
  'biologiya',
  'informatika',
  'rus-dili',
];

const TAB_INFO: Record<
  SubjectTabId,
  { label: string; subtitle: string; icon: React.ComponentType<{ className?: string }> }
> = {
  hamisi: {
    label: 'Hamısı',
    subtitle:
      'Nağıllar və 11 əsas tədris fənni üzrə bütün dərsliklər, test topluları, lüğətlər və oxu nəşrləri',
    icon: GraduationCap,
  },
  nagillar: {
    label: 'Nağıllar',
    subtitle: 'Azərbaycan xalq nağılları, Şərq dastanları və dünya nağıl klassikası',
    icon: Sparkles,
  },
  'azerbaycan-dili': {
    label: 'Azərbaycan dili',
    subtitle: 'Qrammatika, orfoqrafiya, lüğətlər, nitq mədəniyyəti və test topluları',
    icon: Languages,
  },
  riyaziyyat: {
    label: 'Riyaziyyat',
    subtitle: 'Cəbr, həndəsə, riyazi məntiq, olimpiada və abituriyent kitabları',
    icon: Calculator,
  },
  edebiyyat: {
    label: 'Ədəbiyyat',
    subtitle: 'Ədəbiyyat tarixi, nəzəriyyə, əsər təhlilləri və bütün bədii nəşrlər',
    icon: BookOpen,
  },
  'ingilis-dili': {
    label: 'İngilis dili',
    subtitle: 'İngilis dili qrammatikası, IELTS, lüğətlər və orijinal oxu kitabları',
    icon: Globe,
  },
  tarix: {
    label: 'Tarix',
    subtitle: 'Azərbaycan və ümumi tarix dərslikləri, Qarabağ salnaməsi, atlaslar və testlər',
    icon: Landmark,
  },
  cografiya: {
    label: 'Coğrafiya',
    subtitle: 'Fiziki və iqtisadi coğrafiya, atlaslar, kontur xəritələr və məsələ toplusu',
    icon: Compass,
  },
  fizika: {
    label: 'Fizika',
    subtitle: 'Mexanika, termodinamika, elektrodinamika, optika və kvant fizikası',
    icon: Atom,
  },
  kimya: {
    label: 'Kimya',
    subtitle: 'Ümumi, qeyri-üzvi və üzvi kimya, reaksiyalar və laboratoriya təcrübələri',
    icon: FlaskConical,
  },
  biologiya: {
    label: 'Biologiya',
    subtitle: 'Botanika, zoologiya, insan anatomiyası, genetika və tibbə hazırlıq',
    icon: Dna,
  },
  informatika: {
    label: 'İnformatika',
    subtitle: 'Alqoritmlər, Python proqramlaşdırma, məntiq, Excel və şəbəkə texnologiyaları',
    icon: Cpu,
  },
  'rus-dili': {
    label: 'Rus dili',
    subtitle: 'Rus dili qrammatikası, hallar, hərəkət feilləri, danışıq və ikidilli lüğətlər',
    icon: Languages,
  },
};

export function SubjectsAndTalesPage() {
  const { books } = useStore();
  const [searchParams, setSearchParams] = useSearchParams();

  const paramTab = searchParams.get('bolme') as SubjectTabId | null;
  const activeTab: SubjectTabId =
    paramTab && paramTab in TAB_INFO ? paramTab : 'hamisi';

  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('default');
  const [limit, setLimit] = useState(5);

  const buckets = useMemo(() => {
    const nagillar = books.filter(matchesFairyTales);
    const azerbaycanDili = books.filter(matchesAzerbaijaniLang);
    const riyaziyyat = books.filter(matchesMath);
    const edebiyyat = books.filter(matchesLiterature);
    const ingilisDili = books.filter(matchesEnglish);
    const tarix = books.filter(matchesHistory);
    const cografiya = books.filter(matchesGeography);
    const fizika = books.filter(matchesPhysics);
    const kimya = books.filter(matchesChemistry);
    const biologiya = books.filter(matchesBiology);
    const informatika = books.filter(matchesInformatics);
    const rusDili = books.filter(matchesRussian);

    const allMap = new Map<string, Book>();
    [
      ...nagillar,
      ...azerbaycanDili,
      ...riyaziyyat,
      ...edebiyyat,
      ...ingilisDili,
      ...tarix,
      ...cografiya,
      ...fizika,
      ...kimya,
      ...biologiya,
      ...informatika,
      ...rusDili,
    ].forEach((b) => allMap.set(b.id, b));

    return {
      hamisi: Array.from(allMap.values()),
      nagillar,
      'azerbaycan-dili': azerbaycanDili,
      riyaziyyat,
      edebiyyat,
      'ingilis-dili': ingilisDili,
      tarix,
      cografiya,
      fizika,
      kimya,
      biologiya,
      informatika,
      'rus-dili': rusDili,
    } satisfies Record<SubjectTabId, Book[]>;
  }, [books]);

  const activeList = useMemo(() => {
    const base = buckets[activeTab];
    const q = searchQuery.trim().toLowerCase();

    const filtered = q
      ? base.filter((b) =>
          `${b.title} ${b.authorName} ${b.genreName} ${b.publisherName}`
            .toLowerCase()
            .includes(q)
        )
      : base;

    const sorted = [...filtered];
    if (sortBy === 'price-asc') {
      sorted.sort((a, b) => getEffectivePrice(a) - getEffectivePrice(b));
    } else if (sortBy === 'price-desc') {
      sorted.sort((a, b) => getEffectivePrice(b) - getEffectivePrice(a));
    } else if (sortBy === 'pages-desc') {
      sorted.sort((a, b) => b.pages - a.pages);
    } else if (sortBy === 'year-desc') {
      sorted.sort((a, b) => b.publicationYear - a.publicationYear);
    }
    return sorted;
  }, [buckets, activeTab, searchQuery, sortBy]);

  const handleSelectTab = (tab: SubjectTabId) => {
    setLimit(5);
    if (tab === 'hamisi') {
      setSearchParams({});
    } else {
      setSearchParams({ bolme: tab });
    }
  };

  const visibleBooks = activeList.slice(0, limit);
  const hasMore = limit < activeList.length;

  return (
    <div className="pb-16">
      {/* Wavy Green Header Banner */}
      <section className="max-w-[1400px] mx-auto px-4 sm:px-6 pt-6 sm:pt-8">
        <div className="relative rounded-3xl overflow-hidden bg-gradient-to-br from-[#0F171E] via-[#0E241E] to-[#064E3B] text-white p-6 sm:p-9 lg:p-10 shadow-[0_18px_40px_-16px_rgba(6,78,59,0.45)]">
          <WaveGreenDecor variant="banner" />
          <div className="absolute -right-24 -top-24 w-72 h-72 rounded-full bg-[#10B981]/20 blur-3xl pointer-events-none" />
          <div className="absolute -left-16 -bottom-24 w-64 h-64 rounded-full bg-[#14B8A6]/15 blur-3xl pointer-events-none" />

          <div className="relative flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="space-y-2.5 max-w-3xl">
              <p className="text-xs tracking-[0.18em] uppercase text-[#34D399] font-bold">
                12 bölmə · {buckets.hamisi.length}+ tədris və nağıl nəşri
              </p>
              <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold text-white leading-tight text-balance">
                Nağıllar və Fənlər
              </h1>
              <p className="text-sm sm:text-base text-white/80 leading-relaxed">
                {TAB_INFO[activeTab].subtitle}
              </p>
            </div>

            <div className="flex flex-wrap gap-3 shrink-0">
              <Link
                to="/kitablar"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl wave-green-btn text-white text-sm font-semibold transition-all whitespace-nowrap shadow-sm"
              >
                <span>Tam kataloqa bax</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          {/* 12-Subject Quick Grid */}
          <div className="relative grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2.5 mt-7 pt-6 border-t border-white/15">
            {SUBJECT_KEYS.map((tabKey) => {
              const Icon = TAB_INFO[tabKey].icon;
              const isSelected = activeTab === tabKey;
              return (
                <button
                  key={tabKey}
                  type="button"
                  onClick={() => handleSelectTab(tabKey)}
                  className={`p-3.5 rounded-2xl text-left border transition-all cursor-pointer ${
                    isSelected
                      ? 'wave-green-gradient border-[#34D399]/60 text-white shadow-lg shadow-[#059669]/30'
                      : 'bg-white/6 border-white/12 text-white hover:bg-white/12 hover:border-[#34D399]/40'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <Icon
                      className={`w-4 h-4 ${
                        isSelected ? 'text-white' : 'text-[#34D399]'
                      }`}
                    />
                    <span
                      className={`text-[11px] font-bold tabular-nums ${
                        isSelected ? 'text-white/95' : 'text-white/75'
                      }`}
                    >
                      {buckets[tabKey].length}
                    </span>
                  </div>
                  <p className="font-display text-sm sm:text-[15px] font-bold truncate">
                    {TAB_INFO[tabKey].label}
                  </p>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Filter Bar + Book Grid */}
      <section className="max-w-[1400px] mx-auto px-4 sm:px-6 pt-8">
        {/* Category Tabs */}
        <div className="flex flex-wrap gap-2 mb-6">
          {(Object.keys(TAB_INFO) as SubjectTabId[]).map((tabKey) => {
            const active = activeTab === tabKey;
            return (
              <button
                key={tabKey}
                type="button"
                onClick={() => handleSelectTab(tabKey)}
                className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold border transition-colors cursor-pointer whitespace-nowrap shrink-0 tabular-nums ${
                  active
                    ? 'wave-green-btn text-white border-[#059669] shadow-sm'
                    : 'bg-white dark:bg-[#171A22] text-[#161922] dark:text-[#F3F5F9] border-[#E4E7EC] dark:border-[#262B38] hover:border-[#059669]'
                }`}
              >
                {TAB_INFO[tabKey].label} ({buckets[tabKey].length})
              </button>
            );
          })}
        </div>

        {/* Search & Sort Controls */}
        <div className="bg-white dark:bg-[#171A22] rounded-2xl border border-[#E4E7EC] dark:border-[#262B38] p-4 sm:p-5 mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-[0_2px_12px_-4px_rgba(16,24,40,0.05)]">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#8C93A3] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setLimit(5);
              }}
              placeholder="Bu bölmədə kitab adı, fənn və ya müəllif axtar..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#F4F5F7] dark:bg-[#0E1015] border border-[#E4E7EC] dark:border-[#262B38] text-sm text-[#161922] dark:text-[#F3F5F9] placeholder-[#8C93A3] focus:outline-none focus:border-[#059669]"
            />
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <label
              htmlFor="subjects-sort"
              className="text-xs font-semibold text-[#646B7A] dark:text-[#9BA3B4] whitespace-nowrap"
            >
              Sıralama:
            </label>
            <select
              id="subjects-sort"
              value={sortBy}
              onChange={(e) => {
                setSortBy(e.target.value as SortOption);
                setLimit(5);
              }}
              className="px-3.5 py-2.5 rounded-xl bg-[#F4F5F7] dark:bg-[#0E1015] border border-[#E4E7EC] dark:border-[#262B38] text-sm text-[#161922] dark:text-[#F3F5F9] focus:outline-none focus:border-[#059669]"
            >
              <option value="default">Bölmə ardıcıllığı</option>
              <option value="price-asc">Qiymət: ucuzdan bahaya</option>
              <option value="price-desc">Qiymət: bahadan ucuza</option>
              <option value="pages-desc">Səhifə sayı: çoxdan aza</option>
              <option value="year-desc">Nəşr ili: yenidən köhnəyə</option>
            </select>

            <span className="text-xs font-semibold text-[#646B7A] dark:text-[#9BA3B4] tabular-nums whitespace-nowrap">
              {activeList.length} nəşr tapıldı
            </span>
          </div>
        </div>

        {/* Books Grid */}
        {visibleBooks.length === 0 ? (
          <div className="bg-white dark:bg-[#171A22] rounded-3xl border border-[#E4E7EC] dark:border-[#262B38] p-12 text-center space-y-4">
            <BookOpen className="w-8 h-8 text-[#059669] mx-auto" />
            <p className="font-display text-2xl font-bold text-[#161922] dark:text-[#F3F5F9]">
              Axtarışınıza uyğun kitab tapılmadı
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                handleSelectTab('hamisi');
              }}
              className="px-6 py-2.5 rounded-xl wave-green-btn text-white text-sm font-semibold transition-all cursor-pointer"
            >
              Bütün kitabları göstər
            </button>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
              {visibleBooks.map((book) => (
                <BookCard key={book.id} book={book} />
              ))}
            </div>

            {hasMore && (
              <div className="mt-10 text-center">
                <button
                  type="button"
                  onClick={() => setLimit((prev) => prev + 5)}
                  className="px-8 py-3 rounded-xl bg-white dark:bg-[#171A22] border border-[#E4E7EC] dark:border-[#262B38] text-[#161922] dark:text-[#F3F5F9] text-sm font-semibold hover:bg-[#059669] hover:text-white hover:border-[#059669] transition-colors cursor-pointer"
                >
                  Daha çox göstər
                </button>
              </div>
            )}
          </>
        )}
      </section>
    </div>
  );
}
