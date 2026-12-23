import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  Calculator,
  ChevronLeft,
  ChevronRight,
  CreditCard,
  Crown,
  Gift,
  Globe,
  Layers,
  Mail,
  Package,
  Percent,
  ShoppingBag,
  Sparkles,
  Tag,
  Users,
} from 'lucide-react';
import { getEffectivePrice, useStore } from '../context/StoreContext';
import { useReader } from '../context/ReaderContext';
import { COVER_ASSETS } from '../data/coverAssets';
import { STORE_PROMO_CODES } from '../data/promotions';
import { BookCard } from '../components/BookCard';
import { BookCover } from '../components/BookCover';
import { AuthorPortrait } from '../components/AuthorPortrait';
import { BookmarkSeparator } from '../components/OrnamentalDecor';
import { CalculatorSection } from '../components/CalculatorSection';
import { InfoSection } from '../components/InfoSection';
import { ExtraBookSections } from '../components/ExtraBookSections';
import { BookBundlesSection } from '../components/BookBundlesSection';
import { AudiobooksSection } from '../components/AudiobooksSection';
import { BookFinderQuizSection } from '../components/BookFinderQuizSection';
import { ReadingGoalSection } from '../components/ReadingGoalSection';
import { WaveGreenDecor } from '../components/WaveGreenDecor';

interface HeroBackdrop {
  id: string;
  image: string;
  imageAlt: string;
  overlayGradient: string;
}

const HERO_BACKDROPS: HeroBackdrop[] = [
  {
    id: 'backdrop-library',
    image: COVER_ASSETS.classicalLibrary,
    imageAlt: 'Klassik kitabxana ab-havası',
    overlayGradient:
      'linear-gradient(110deg, rgba(15,23,28,0.96) 0%, rgba(13,46,38,0.90) 55%, rgba(6,78,59,0.82) 100%)',
  },
  {
    id: 'backdrop-azerbaijan',
    image: COVER_ASSETS.literaryHeritage,
    imageAlt: 'Azərbaycan ədəbi irsi',
    overlayGradient:
      'linear-gradient(110deg, rgba(16,24,28,0.96) 0%, rgba(10,54,44,0.88) 58%, rgba(17,28,34,0.84) 100%)',
  },
  {
    id: 'backdrop-world',
    image: COVER_ASSETS.openBooks,
    imageAlt: 'Açıq klassik kitablar və ədəbi atmosfer',
    overlayGradient:
      'linear-gradient(110deg, rgba(15,22,27,0.96) 0%, rgba(14,48,40,0.89) 55%, rgba(6,78,59,0.82) 100%)',
  },
  {
    id: 'backdrop-sanctuary',
    image: COVER_ASSETS.vintageReading,
    imageAlt: 'Sakit kitabxana oxu salonu',
    overlayGradient:
      'linear-gradient(110deg, rgba(15,23,28,0.96) 0%, rgba(12,52,42,0.89) 55%, rgba(16,24,30,0.84) 100%)',
  },
];

const HERO_BATCH_SIZE = 3;

export function HomePage() {
  const {
    books,
    authors,
    categories,
    collections,
    publishers,
    quotes,
    settings,
    myOrders,
    addToCart,
    setAppliedPromoCode,
    showToast,
    subscribeNewsletter,
  } = useStore();
  const { openPreview, readingShelf } = useReader();

  const [newReleasesLimit, setNewReleasesLimit] = useState(5);
  const [catalogLimit, setCatalogLimit] = useState(5);
  const [activeCollectionId, setActiveCollectionId] = useState<string>(
    collections[0]?.id || ''
  );
  const [collectionLimit, setCollectionLimit] = useState(5);
  const [heroBatch, setHeroBatch] = useState(0);
  const [selectedForeignLang, setSelectedForeignLang] = useState<string>('Hamısı');
  const [foreignLimit, setForeignLimit] = useState(5);
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [submittingNews, setSubmittingNews] = useState(false);

  const totalHeroBatches = Math.max(1, Math.ceil(books.length / HERO_BATCH_SIZE));
  const safeHeroBatch = heroBatch % totalHeroBatches;

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setHeroBatch((prev) => (prev + 1) % totalHeroBatches);
    }, 5000);
    return () => window.clearTimeout(timer);
  }, [safeHeroBatch, totalHeroBatches]);

  const newReleases = useMemo(() => {
    const flagged = books.filter((b) => b.isNewRelease);
    const rest = books.filter((b) => !b.isNewRelease);
    return [...flagged, ...rest];
  }, [books]);

  const visibleNewReleases = newReleases.slice(0, newReleasesLimit);
  const hasMoreNewReleases = newReleasesLimit < newReleases.length;

  const popularAuthors = useMemo(() => {
    const flagged = authors.filter((a) => a.isPopular);
    const rest = authors.filter((a) => !a.isPopular);
    return [...flagged, ...rest].slice(0, 5);
  }, [authors]);

  const visibleCatalog = books.slice(0, catalogLimit);
  const hasMoreCatalog = catalogLimit < books.length;

  const activeCollection = useMemo(() => {
    return (
      collections.find((c) => c.id === activeCollectionId) || collections[0]
    );
  }, [collections, activeCollectionId]);

  const collectionBooks = useMemo(() => {
    if (!activeCollection) return [];
    return activeCollection.bookIds
      .map((id) => books.find((b) => b.id === id))
      .filter((b): b is NonNullable<typeof b> => Boolean(b));
  }, [activeCollection, books]);

  const activeQuote = useMemo(() => {
    return (
      quotes.find((q) => q.id === settings.activeQuoteId) ||
      quotes.find((q) => q.isActive) ||
      quotes[0]
    );
  }, [quotes, settings.activeQuoteId]);

  const foreignBooksAll = useMemo(
    () => books.filter((b) => b.language && b.language !== 'Azərbaycan dili'),
    [books]
  );

  const foreignLanguages = useMemo(() => {
    const counts = new Map<string, number>();
    foreignBooksAll.forEach((b) => {
      counts.set(b.language, (counts.get(b.language) || 0) + 1);
    });
    return Array.from(counts.entries()).map(([name, count]) => ({
      name,
      count,
    }));
  }, [foreignBooksAll]);

  const filteredForeignBooks = useMemo(() => {
    if (selectedForeignLang === 'Hamısı') return foreignBooksAll;
    return foreignBooksAll.filter((b) => b.language === selectedForeignLang);
  }, [foreignBooksAll, selectedForeignLang]);

  const visibleForeignBooks = filteredForeignBooks.slice(0, foreignLimit);
  const hasMoreForeign = foreignLimit < filteredForeignBooks.length;

  const bookOfTheDay = useMemo(() => {
    return (
      books.find((b) => b.id === settings.bookOfTheDayId) || books[0]
    );
  }, [books, settings.bookOfTheDayId]);

  const activeBackdropIndex = safeHeroBatch % HERO_BACKDROPS.length;

  const heroItems = useMemo(() => {
    if (books.length === 0) return [];
    const startIdx = safeHeroBatch * HERO_BATCH_SIZE;
    const count = Math.min(HERO_BATCH_SIZE, books.length);
    return Array.from({ length: count }, (_, offset) => {
      const idx = (startIdx + offset) % books.length;
      return {
        book: books[idx],
        orderNumber: idx + 1,
      };
    });
  }, [books, safeHeroBatch]);

  const leadBook = heroItems[0]?.book;
  const rangeStart = heroItems[0]?.orderNumber ?? 0;
  const rangeEnd = heroItems[heroItems.length - 1]?.orderNumber ?? 0;

  const readerCashbackBalance = useMemo(() => {
    const fromOrders = myOrders.reduce((sum, o) => sum + o.total * 0.05, 0);
    return Number((fromOrders + 5).toFixed(2));
  }, [myOrders]);

  const heroBookSections = useMemo(() => {
    const azCount = books.filter(
      (b) => b.literatureType === 'Azərbaycan ədəbiyyatı'
    ).length;
    const worldCount = books.filter(
      (b) => b.literatureType === 'Dünya ədəbiyyatı'
    ).length;
    const discountCount = books.filter((b) => (b.discountPercent ?? 0) > 0).length;
    const rareCount = books.filter((b) => getEffectivePrice(b) >= 24).length;

    return [
      {
        id: 'sec-az',
        label: 'Azərbaycan klassikası',
        count: `${azCount} kitab`,
        type: 'route' as const,
        to: '/kitablar?nov=az',
      },
      {
        id: 'sec-world',
        label: 'Dünya ədəbiyyatı',
        count: `${worldCount} kitab`,
        type: 'route' as const,
        to: '/kitablar?nov=dunya',
      },
      {
        id: 'sec-foreign',
        label: 'Xarici dillərdə nəşrlər',
        count: `${foreignBooksAll.length} kitab`,
        type: 'anchor' as const,
        to: 'xarici-diller',
      },
      {
        id: 'sec-shelves',
        label: 'Özəl kitab bölmələri',
        count: '6 rəf',
        type: 'anchor' as const,
        to: 'ozel-bolmeler',
      },
      {
        id: 'sec-discount',
        label: 'Endirimli nəşrlər',
        count: `${discountCount} kitab`,
        type: 'route' as const,
        to: '/kitablar?endirim=1',
      },
      {
        id: 'sec-subjects',
        label: 'Nağıllar və Fənlər',
        count: '12 bölmə',
        type: 'route' as const,
        to: '/fennler-ve-nagillar',
      },
      {
        id: 'sec-expensive',
        label: 'Bahalı və nadir nəşrlər',
        count: `${rareCount} kitab`,
        type: 'route' as const,
        to: '/bahali-olanlar',
      },
      {
        id: 'sec-bundles',
        label: 'Hazır kitab dəstləri',
        count: '6 dəst (-20%)',
        type: 'anchor' as const,
        to: 'kitab-destleri',
      },
      {
        id: 'sec-audio',
        label: 'Səsli kitab nümunələri',
        count: '6 dinləmə',
        type: 'anchor' as const,
        to: 'sesli-kitablar',
      },
      {
        id: 'sec-gift',
        label: 'Hədiyyə sertifikatları',
        count: '10–250 ₼',
        type: 'route' as const,
        to: '/hediyye-kartlari',
      },
      {
        id: 'sec-quiz',
        label: 'Mənə kitab tövsiyə et',
        count: '4 sual',
        type: 'anchor' as const,
        to: 'kitab-tovsiyesi',
      },
    ];
  }, [books, foreignBooksAll.length]);

  const quickServices = useMemo(
    () => [
      {
        id: 'qs-catalog',
        title: 'Tam kataloq',
        subtitle: `${books.length} nəşr`,
        icon: BookOpen,
        type: 'route' as const,
        to: '/kitablar',
      },
      {
        id: 'qs-subjects',
        title: 'Nağıllar və Fənlər',
        subtitle: '1500+ kitab',
        icon: Layers,
        type: 'route' as const,
        to: '/fennler-ve-nagillar',
      },
      {
        id: 'qs-discounts',
        title: 'Endirimlər',
        subtitle: '5% keşbeklə',
        icon: Percent,
        type: 'route' as const,
        to: '/kitablar?endirim=1',
      },
      {
        id: 'qs-calc',
        title: 'Taksit hesabla',
        subtitle: '0% komissiya',
        icon: Calculator,
        type: 'anchor' as const,
        to: 'hesablayici',
      },
      {
        id: 'qs-rare',
        title: 'Bahalı nəşrlər',
        subtitle: 'Kolleksiyaçı',
        icon: Crown,
        type: 'route' as const,
        to: '/bahali-olanlar',
      },
      {
        id: 'qs-clubs',
        title: 'Oxu klubları',
        subtitle: '4 aktiv məclis',
        icon: Users,
        type: 'anchor' as const,
        to: 'oxu-klublari',
      },
    ],
    [books.length]
  );

  const handleHeroPrev = () => {
    setHeroBatch((prev) => (prev - 1 + totalHeroBatches) % totalHeroBatches);
  };

  const handleHeroNext = () => {
    setHeroBatch((prev) => (prev + 1) % totalHeroBatches);
  };

  const scrollToSection = (sectionId: string) => {
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleNewsletterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newsletterEmail.trim()) return;
    setSubmittingNews(true);
    try {
      await subscribeNewsletter(newsletterEmail);
      setNewsletterEmail('');
    } finally {
      setSubmittingNews(false);
    }
  };

  return (
    <div>
      {/* WAVY GREEN HERO SHOWCASE & VIRTUAL READER CARD */}
      <section className="max-w-[1400px] mx-auto px-4 sm:px-6 pt-5 pb-4">
        <div className="relative rounded-3xl bg-[#0F171E] text-white overflow-hidden shadow-xl border border-white/10">
          <div className="absolute inset-0">
            {HERO_BACKDROPS.map((backdrop, idx) => (
              <div
                key={backdrop.id}
                aria-hidden={idx !== activeBackdropIndex}
                className={`absolute inset-0 transition-opacity duration-1000 ease-out ${
                  idx === activeBackdropIndex ? 'opacity-100' : 'opacity-0'
                }`}
              >
                <img
                  src={backdrop.image}
                  alt={backdrop.imageAlt}
                  className="w-full h-full object-cover opacity-30"
                />
                <div
                  className="absolute inset-0"
                  style={{ background: backdrop.overlayGradient }}
                />
              </div>
            ))}
            <WaveGreenDecor variant="hero" />
          </div>

          <div className="relative p-6 sm:p-8 lg:p-12 min-h-[540px] flex flex-col justify-between">
            {leadBook && (
              <div className="grid grid-cols-1 xl:grid-cols-12 gap-8 xl:gap-10 items-center my-auto">
                {/* Main Hero Showcase */}
                <div
                  key={`hero-batch-${safeHeroBatch}`}
                  className="xl:col-span-8 grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-8 items-center page-turn-enter"
                >
                  <div className="lg:col-span-6 space-y-4 lg:space-y-5">
                    <p className="text-xs sm:text-sm font-semibold text-[#34D399] tracking-wide">
                      Hər səhifədə yeni bir dünya · Kitab {String(rangeStart).padStart(2, '0')}–{String(rangeEnd).padStart(2, '0')} / {books.length}
                    </p>
                    <h1 className="font-display font-bold text-3xl sm:text-4xl lg:text-[2.85rem] xl:text-[3.25rem] leading-[1.08] text-white text-balance">
                      {leadBook.title}
                    </h1>
                    <p className="text-sm text-white/80 font-medium">
                      {leadBook.authorName} · {leadBook.genreName} · {leadBook.publicationYear}
                    </p>
                    <p className="text-sm sm:text-base text-white/75 leading-relaxed max-w-xl line-clamp-3">
                      {leadBook.description}
                    </p>

                    <div className="pt-1 flex flex-wrap items-baseline gap-x-4 gap-y-1 tabular-nums">
                      <span className="font-display text-3xl sm:text-4xl font-bold text-white">
                        {getEffectivePrice(leadBook).toFixed(2)} ₼
                      </span>
                      <span className="text-xs sm:text-sm font-semibold text-[#34D399]">
                        3 ay × {(getEffectivePrice(leadBook) / 3).toFixed(2)} ₼ (0% taksit) · +5% keşbek
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5 pt-1">
                      <Link
                        to={`/kitablar/${leadBook.slug}`}
                        className="inline-flex items-center gap-2 px-5 py-3 rounded-xl wave-green-btn text-white text-sm font-semibold transition-all whitespace-nowrap shadow-sm"
                      >
                        <span>Kitaba bax</span>
                        <ArrowRight className="w-4 h-4" />
                      </Link>
                      <button
                        type="button"
                        disabled={leadBook.stock <= 0}
                        onClick={() => addToCart(leadBook.id, 1)}
                        className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white text-[#161922] hover:bg-[#F4F5F7] text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer disabled:opacity-50"
                      >
                        <ShoppingBag className="w-4 h-4 text-[#059669]" />
                        <span>{leadBook.stock <= 0 ? 'Bitib' : 'Səbətə at'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => openPreview(leadBook)}
                        className="inline-flex items-center gap-2 px-4 py-3 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-white text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer"
                      >
                        <BookOpen className="w-4 h-4 text-[#34D399]" />
                        <span>Parça oxu</span>
                      </button>
                    </div>
                  </div>

                  {/* Curated Sequential Book Trio */}
                  <div className="lg:col-span-6">
                    <div className="grid grid-cols-3 gap-3.5 sm:gap-4 items-end">
                      {heroItems.map(({ book, orderNumber }, idx) => (
                        <Link
                          key={`${book.id}-${orderNumber}`}
                          to={`/kitablar/${book.slug}`}
                          className={`block group transition-transform duration-300 hover:-translate-y-1.5 ${
                            idx === 0 ? '-translate-y-2.5 sm:-translate-y-4' : ''
                          }`}
                        >
                          <div
                            className={`rounded-2xl overflow-hidden border p-1 bg-white/10 backdrop-blur-sm shadow-2xl ${
                              idx === 0 ? 'border-[#34D399]' : 'border-white/20'
                            }`}
                          >
                            <BookCover book={book} size="lg" />
                          </div>
                          <p className="mt-2.5 text-xs text-white/85 text-center truncate font-medium tabular-nums">
                            <span className="text-[#34D399] mr-1">
                              {String(orderNumber).padStart(2, '0')}.
                            </span>
                            {book.title}
                          </p>
                        </Link>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Right Wavy Green Virtual Reader Card + Kitab Bölmələri */}
                <aside
                  aria-label="Oxucu kartı və kitab bölmələri"
                  className="xl:col-span-4 space-y-4"
                >
                  {/* Wavy Green Virtual Reader Card */}
                  <div className="relative overflow-hidden rounded-2xl bg-gradient-to-tr from-[#064E3B] via-[#059669] to-[#14B8A6] p-5 text-white shadow-lg border border-white/20">
                    <WaveGreenDecor variant="card" />
                    <div className="relative">
                      <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center gap-2">
                          <CreditCard className="w-4 h-4 text-white/90" />
                          <span className="text-xs font-bold uppercase tracking-wider">
                            Kitablar · Oxucu Kartı
                          </span>
                        </div>
                        <span className="text-xs font-semibold text-white/90">
                          0% Taksit
                        </span>
                      </div>

                      <div className="flex items-end justify-between gap-4">
                        <div>
                          <p className="text-[11px] text-white/85">Keşbek balansınız</p>
                          <p className="font-display text-2xl sm:text-3xl font-bold tabular-nums">
                            {readerCashbackBalance.toFixed(2)} ₼
                          </p>
                        </div>
                        <div className="text-right text-xs text-white/90 tabular-nums">
                          <p>Rəfimdə: {Object.keys(readingShelf).length} kitab</p>
                          <p className="font-semibold">5% daimi keşbek</p>
                        </div>
                      </div>

                      <div className="mt-4 pt-3 border-t border-white/20 flex items-center justify-between text-xs font-semibold">
                        <button
                          type="button"
                          onClick={() => scrollToSection('hesablayici')}
                          className="hover:underline cursor-pointer"
                        >
                          Taksit hesabla →
                        </button>
                        <Link to="/hesab" className="hover:underline">
                          Kabinetə keç →
                        </Link>
                      </div>
                    </div>
                  </div>

                  {/* Compact Kitab bölmələri Panel */}
                  <div className="rounded-2xl bg-white/10 backdrop-blur-md border border-white/15 p-4 sm:p-5">
                    <div className="flex items-center justify-between pb-2.5 mb-2 border-b border-white/15">
                      <div className="flex items-center gap-2">
                        <Layers className="w-4 h-4 text-[#34D399]" />
                        <h2 className="font-display text-base font-bold text-white">
                          Kitab bölmələri
                        </h2>
                      </div>
                      <span className="text-xs text-white/70 tabular-nums">
                        {heroBookSections.length} bölmə
                      </span>
                    </div>

                    <ul className="divide-y divide-white/10">
                      {heroBookSections.map((sec) => (
                        <li key={sec.id}>
                          {sec.type === 'anchor' ? (
                            <button
                              type="button"
                              onClick={() => scrollToSection(sec.to)}
                              className="w-full py-2 flex items-center justify-between gap-3 text-left text-xs sm:text-sm text-white/90 hover:text-[#34D399] transition-colors cursor-pointer group"
                            >
                              <span className="truncate font-medium">
                                {sec.label}
                              </span>
                              <span className="inline-flex items-center gap-1.5 text-xs text-white/65 group-hover:text-[#34D399] tabular-nums shrink-0">
                                <span>{sec.count}</span>
                                <ArrowRight className="w-3.5 h-3.5" />
                              </span>
                            </button>
                          ) : (
                            <Link
                              to={sec.to}
                              className="w-full py-2 flex items-center justify-between gap-3 text-xs sm:text-sm text-white/90 hover:text-[#34D399] transition-colors group"
                            >
                              <span className="truncate font-medium">
                                {sec.label}
                              </span>
                              <span className="inline-flex items-center gap-1.5 text-xs text-white/65 group-hover:text-[#34D399] tabular-nums shrink-0">
                                <span>{sec.count}</span>
                                <ArrowRight className="w-3.5 h-3.5" />
                              </span>
                            </Link>
                          )}
                        </li>
                      ))}
                    </ul>
                  </div>
                </aside>
              </div>
            )}

            {/* Hero Prev / Next Controls */}
            <div className="mt-6 flex items-center justify-between gap-4">
              <div className="flex items-center gap-2 text-xs text-white/70">
                <Sparkles className="w-3.5 h-3.5 text-[#34D399]" />
                <span>2–12 ay faizsiz taksit və bütün kitablara 5% keşbek</span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleHeroPrev}
                  aria-label="Əvvəlki kitablar"
                  className="w-10 h-10 rounded-xl flex items-center justify-center bg-white/10 border border-white/20 text-white hover:bg-[#059669] hover:border-[#059669] transition-colors cursor-pointer"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <button
                  type="button"
                  onClick={handleHeroNext}
                  aria-label="Növbəti kitablar"
                  className="w-10 h-10 rounded-xl flex items-center justify-center bg-white/10 border border-white/20 text-white hover:bg-[#059669] hover:border-[#059669] transition-colors cursor-pointer"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* QUICK SERVICE TILES */}
      <section className="max-w-[1400px] mx-auto px-4 sm:px-6 py-4">
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5">
          {quickServices.map((tile) => {
            const Icon = tile.icon;
            const inner = (
              <>
                <span className="w-10 h-10 rounded-xl bg-[#059669]/10 text-[#059669] dark:text-[#34D399] flex items-center justify-center shrink-0 group-hover:bg-[#059669] group-hover:text-white transition-colors">
                  <Icon className="w-5 h-5" />
                </span>
                <div className="min-w-0">
                  <p className="font-display text-sm font-bold text-[#161922] dark:text-[#F3F5F9] truncate">
                    {tile.title}
                  </p>
                  <p className="text-xs text-[#646B7A] dark:text-[#9BA3B4] truncate tabular-nums">
                    {tile.subtitle}
                  </p>
                </div>
              </>
            );

            if (tile.type === 'anchor') {
              return (
                <button
                  key={tile.id}
                  type="button"
                  onClick={() => scrollToSection(tile.to)}
                  className="group bg-white dark:bg-[#171A22] rounded-2xl border border-[#E4E7EC] dark:border-[#262B38] hover:border-[#059669]/50 p-3.5 flex items-center gap-3 text-left hover:-translate-y-0.5 transition-all cursor-pointer shadow-xs"
                >
                  {inner}
                </button>
              );
            }

            return (
              <Link
                key={tile.id}
                to={tile.to}
                className="group bg-white dark:bg-[#171A22] rounded-2xl border border-[#E4E7EC] dark:border-[#262B38] hover:border-[#059669]/50 p-3.5 flex items-center gap-3 hover:-translate-y-0.5 transition-all shadow-xs"
              >
                {inner}
              </Link>
            );
          })}
        </div>
      </section>

      {/* XARİCİ DİLLƏR SECTION */}
      {foreignBooksAll.length > 0 && (
        <section id="xarici-diller" className="max-w-[1400px] mx-auto px-4 sm:px-6 py-10">
          <div className="bg-white dark:bg-[#171A22] rounded-3xl border border-[#E4E7EC] dark:border-[#262B38] p-6 sm:p-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6 pb-4 border-b border-[#E4E7EC] dark:border-[#262B38]">
              <div>
                <div className="flex items-center gap-2 text-xs tracking-[0.16em] uppercase text-[#059669] font-bold mb-1">
                  <Globe className="w-3.5 h-3.5" />
                  <span>Orijinal nəşrlər</span>
                </div>
                <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#161922] dark:text-[#F3F5F9]">
                  Xarici dillər
                </h2>
              </div>
              <Link
                to={
                  selectedForeignLang === 'Hamısı'
                    ? '/kitablar?dil=xarici'
                    : `/kitablar?dil=${encodeURIComponent(selectedForeignLang)}`
                }
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#059669] hover:underline whitespace-nowrap"
              >
                <span>Bütün xarici kitablar ({filteredForeignBooks.length})</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="flex flex-wrap gap-2 mb-7">
              <button
                type="button"
                onClick={() => {
                  setSelectedForeignLang('Hamısı');
                  setForeignLimit(5);
                }}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold border transition-colors cursor-pointer whitespace-nowrap tabular-nums ${
                  selectedForeignLang === 'Hamısı'
                    ? 'bg-[#059669] text-white border-[#059669]'
                    : 'bg-[#F4F5F7] dark:bg-[#0E1015] text-[#161922] dark:text-[#F3F5F9] border-[#E4E7EC] dark:border-[#262B38] hover:border-[#059669]'
                }`}
              >
                Hamısı ({foreignBooksAll.length})
              </button>
              {foreignLanguages.map((lang) => {
                const active = selectedForeignLang === lang.name;
                return (
                  <button
                    key={lang.name}
                    type="button"
                    onClick={() => {
                      setSelectedForeignLang(lang.name);
                      setForeignLimit(5);
                    }}
                    className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold border transition-colors cursor-pointer whitespace-nowrap tabular-nums ${
                      active
                        ? 'bg-[#059669] text-white border-[#059669]'
                        : 'bg-[#F4F5F7] dark:bg-[#0E1015] text-[#161922] dark:text-[#F3F5F9] border-[#E4E7EC] dark:border-[#262B38] hover:border-[#059669]'
                    }`}
                  >
                    {lang.name} ({lang.count})
                  </button>
                );
              })}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
              {visibleForeignBooks.map((book) => (
                <BookCard key={book.id} book={book} />
              ))}
            </div>

            {hasMoreForeign && (
              <div className="mt-8 text-center">
                <button
                  type="button"
                  onClick={() => setForeignLimit((prev) => prev + 5)}
                  className="px-7 py-2.5 rounded-xl bg-[#F4F5F7] dark:bg-[#222634] border border-[#E4E7EC] dark:border-[#262B38] text-[#161922] dark:text-[#F3F5F9] text-sm font-semibold hover:bg-[#059669] hover:text-white hover:border-[#059669] transition-colors cursor-pointer"
                >
                  Daha çox göstər
                </button>
              </div>
            )}
          </div>
        </section>
      )}

      {/* B. NEW RELEASES */}
      <section id="yeni-nesrler" className="max-w-[1400px] mx-auto px-4 sm:px-6 py-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-7 pb-4 border-b border-[#E4E7EC] dark:border-[#262B38]">
          <div>
            <p className="text-xs tracking-[0.16em] uppercase text-[#059669] font-bold mb-1">
              Seçilmiş nəşrlər
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#161922] dark:text-[#F3F5F9]">
              Yeni nəşrlər
            </h2>
          </div>
          <Link
            to="/kitablar?siralama=yeniler"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#059669] hover:underline whitespace-nowrap"
          >
            <span>Bütün yeniliklər</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
          {visibleNewReleases.map((book) => (
            <BookCard key={book.id} book={book} />
          ))}
        </div>

        {hasMoreNewReleases && (
          <div className="mt-8 text-center">
            <button
              type="button"
              onClick={() => setNewReleasesLimit((prev) => prev + 5)}
              className="px-7 py-2.5 rounded-xl bg-white dark:bg-[#171A22] border border-[#E4E7EC] dark:border-[#262B38] text-[#161922] dark:text-[#F3F5F9] text-sm font-semibold hover:bg-[#059669] hover:text-white hover:border-[#059669] transition-colors cursor-pointer"
            >
              Daha çox göstər
            </button>
          </div>
        )}
      </section>

      {/* EXTRA CUSTOM BOOK SECTIONS */}
      <ExtraBookSections />

      <BookmarkSeparator label="Hazır Dəstlər" />

      {/* CURATED BOOK BUNDLES SECTION */}
      <BookBundlesSection />

      {/* GIFT CERTIFICATE & PROMO BANNER */}
      <section id="hediyye-sertifikati" className="max-w-[1400px] mx-auto px-4 sm:px-6 py-4">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#064E3B] via-[#059669] to-[#0D9488] text-white p-6 sm:p-9 shadow-lg border border-white/15">
          <WaveGreenDecor variant="banner" />
          <div className="relative grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-7 space-y-3">
              <div className="inline-flex items-center gap-2 text-xs tracking-[0.16em] uppercase text-[#A7F3D0] font-bold">
                <Gift className="w-4 h-4" />
                <span>Elektron hədiyyə və promokodlar</span>
              </div>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-white">
                Sevdiklərinizə Hədiyyə Sertifikatı və ya Promokodla Endirim Qazanın
              </h2>
              <p className="text-sm text-white/85 max-w-2xl leading-relaxed">
                Özəl təbrik mətni ilə 10–250 ₼ arası ani elektron sertifikat yaradın və ya aşağıdakı mağaza promokodlarından birini klikləyərək səbətinizə tətbiq edin.
              </p>

              <div className="pt-1 flex flex-wrap items-center gap-2.5">
                {STORE_PROMO_CODES.map((promo) => (
                  <button
                    key={promo.code}
                    type="button"
                    onClick={() => {
                      setAppliedPromoCode(promo.code);
                      navigator.clipboard?.writeText(promo.code).catch(() => {});
                      showToast(`${promo.code} promokodu səbətinizə tətbiq edildi!`);
                    }}
                    className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white/15 hover:bg-white text-white hover:text-[#064E3B] border border-white/25 text-xs font-bold transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <Tag className="w-3.5 h-3.5" />
                    <span>{promo.code}</span>
                    <span className="opacity-80 font-medium">
                      · {promo.type === 'percent' ? `-${promo.value}%` : promo.type === 'fixed' ? `-${promo.value} ₼` : '0 ₼ kuryer'}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <div className="lg:col-span-5 flex flex-wrap lg:justify-end gap-3">
              <Link
                to="/hediyye-kartlari"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-white text-[#064E3B] hover:bg-[#ECFDF5] text-sm font-bold transition-colors shadow-sm whitespace-nowrap"
              >
                <Gift className="w-4 h-4 text-[#059669]" />
                <span>Sertifikat hazırla</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/destler"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white/15 hover:bg-white/25 border border-white/25 text-white text-sm font-semibold transition-colors whitespace-nowrap"
              >
                <Package className="w-4 h-4" />
                <span>Dəstlərə bax</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      <BookmarkSeparator label="Səsli Kitablar" />

      {/* AUDIOBOOK EXCERPTS SECTION */}
      <AudiobooksSection />

      {/* BOOK FINDER QUIZ & ANNUAL READING GOAL */}
      <BookFinderQuizSection />
      <ReadingGoalSection compact />

      <BookmarkSeparator label="Müəlliflər" />

      {/* C. POPULAR AUTHORS */}
      <section className="max-w-[1400px] mx-auto px-4 sm:px-6 py-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-7 pb-4 border-b border-[#E4E7EC] dark:border-[#262B38]">
          <div>
            <p className="text-xs tracking-[0.16em] uppercase text-[#059669] font-bold mb-1">
              Ədəbiyyat ustadları
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#161922] dark:text-[#F3F5F9]">
              Sevilən müəlliflər
            </h2>
          </div>
          <Link
            to="/muellifler"
            className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#171923] dark:bg-[#059669] text-white text-sm font-semibold hover:bg-[#059669] dark:hover:bg-[#047857] transition-colors whitespace-nowrap"
          >
            <span>Bütün müəlliflər</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {popularAuthors.map((author) => (
            <article
              key={author.id}
              className="bg-white dark:bg-[#171A22] rounded-2xl border border-[#E4E7EC] dark:border-[#262B38] hover:border-[#059669]/45 p-5 flex flex-col justify-between transition-colors shadow-xs"
            >
              <div className="text-center">
                <Link to={`/muellifler/${author.slug}`} className="inline-block mb-4">
                  <AuthorPortrait author={author} className="mx-auto" />
                </Link>
                <p className="text-xs text-[#646B7A] dark:text-[#9BA3B4] mb-1">
                  {author.nationality}
                </p>
                <h3 className="font-display text-lg font-bold text-[#161922] dark:text-[#F3F5F9] mb-2">
                  <Link to={`/muellifler/${author.slug}`} className="hover:text-[#059669] transition-colors">
                    {author.fullName}
                  </Link>
                </h3>
                <p className="text-xs text-[#646B7A] dark:text-[#9BA3B4] leading-relaxed line-clamp-3">
                  {author.shortBio}
                </p>
              </div>
              <div className="pt-4 mt-4 border-t border-[#E4E7EC] dark:border-[#262B38] text-center">
                <Link
                  to={`/muellifler/${author.slug}`}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#059669] hover:underline"
                >
                  <span>Daha çox oxu</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </article>
          ))}
        </div>
      </section>

      <BookmarkSeparator label="Kateqoriyalar" />

      {/* D. CATEGORIES */}
      <section className="max-w-[1400px] mx-auto px-4 sm:px-6 py-6">
        <div className="text-center max-w-2xl mx-auto mb-8">
          <p className="text-xs tracking-[0.16em] uppercase text-[#059669] font-bold mb-1">
            Mövzular və bölmələr
          </p>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#161922] dark:text-[#F3F5F9]">
            Ədəbiyyat dünyasını kəşf et
          </h2>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3.5">
          {categories.map((cat, idx) => (
            <Link
              key={cat.id}
              to={`/kitablar?kateqoriya=${encodeURIComponent(cat.name)}`}
              className="group bg-white dark:bg-[#171A22] rounded-2xl border border-[#E4E7EC] dark:border-[#262B38] hover:border-[#059669] hover:bg-[#171923] hover:text-white p-4 transition-colors flex flex-col justify-between min-h-[104px]"
            >
              <div className="flex items-center justify-between text-[11px] font-semibold text-[#059669] tabular-nums">
                <span>{String(idx + 1).padStart(2, '0')}</span>
                <BookOpen className="w-4 h-4 opacity-75 group-hover:opacity-100" />
              </div>
              <div className="pt-3">
                <h3 className="font-display text-base font-bold leading-snug">
                  {cat.name}
                </h3>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <BookmarkSeparator label="Kolleksiya" />

      {/* E. MAIN BOOK CATALOG PREVIEW */}
      <section className="max-w-[1400px] mx-auto px-4 sm:px-6 py-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-7 pb-4 border-b border-[#E4E7EC] dark:border-[#262B38]">
          <div>
            <p className="text-xs tracking-[0.16em] uppercase text-[#059669] font-bold mb-1">
              Əsas kataloq
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#161922] dark:text-[#F3F5F9]">
              Kitab kolleksiyamız
            </h2>
          </div>
          <Link
            to="/kitablar"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#059669] hover:underline whitespace-nowrap"
          >
            <span>Tam kataloq ({books.length})</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
          {visibleCatalog.map((book) => (
            <BookCard key={book.id} book={book} />
          ))}
        </div>

        {hasMoreCatalog && (
          <div className="mt-8 text-center">
            <button
              type="button"
              onClick={() => setCatalogLimit((prev) => prev + 5)}
              className="px-7 py-2.5 rounded-xl bg-white dark:bg-[#171A22] border border-[#E4E7EC] dark:border-[#262B38] text-[#161922] dark:text-[#F3F5F9] text-sm font-semibold hover:bg-[#059669] hover:text-white hover:border-[#059669] transition-colors cursor-pointer"
            >
              Daha çox göstər
            </button>
          </div>
        )}
      </section>

      {/* F. FEATURED COLLECTIONS */}
      <section className="max-w-[1400px] mx-auto px-4 sm:px-6 py-10">
        <div className="bg-white dark:bg-[#171A22] rounded-3xl border border-[#E4E7EC] dark:border-[#262B38] p-6 sm:p-8">
          <div className="mb-6">
            <p className="text-xs tracking-[0.16em] uppercase text-[#059669] font-bold mb-1">
              Xüsusi seçmələr
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#161922] dark:text-[#F3F5F9]">
              Seçilmiş kolleksiyalar
            </h2>
          </div>

          <div className="flex flex-wrap gap-2 mb-6">
            {collections.map((col) => {
              const active = col.id === activeCollection?.id;
              return (
                <button
                  key={col.id}
                  type="button"
                  onClick={() => {
                    setActiveCollectionId(col.id);
                    setCollectionLimit(5);
                  }}
                  className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold border transition-colors cursor-pointer whitespace-nowrap ${
                    active
                      ? 'bg-[#059669] text-white border-[#059669]'
                      : 'bg-[#F4F5F7] dark:bg-[#0E1015] text-[#161922] dark:text-[#F3F5F9] border-[#E4E7EC] dark:border-[#262B38] hover:border-[#059669]'
                  }`}
                >
                  {col.title}
                </button>
              );
            })}
          </div>

          {activeCollection && (
            <div className="space-y-5">
              {activeCollection.subtitle && (
                <p className="text-sm text-[#646B7A] dark:text-[#9BA3B4]">
                  {activeCollection.subtitle}
                </p>
              )}
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
                {collectionBooks.slice(0, collectionLimit).map((book) => (
                  <BookCard key={book.id} book={book} />
                ))}
              </div>
              {collectionLimit < collectionBooks.length && (
                <div className="pt-3 text-center">
                  <button
                    type="button"
                    onClick={() => setCollectionLimit((prev) => prev + 5)}
                    className="px-7 py-2.5 rounded-xl bg-[#F4F5F7] dark:bg-[#222634] border border-[#E4E7EC] dark:border-[#262B38] text-[#161922] dark:text-[#F3F5F9] text-sm font-semibold hover:bg-[#059669] hover:text-white hover:border-[#059669] transition-colors cursor-pointer"
                  >
                    Daha çox göstər
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </section>

      <BookmarkSeparator label="Nəşriyyatlar" />

      {/* G. FEATURED PUBLISHERS */}
      <section className="max-w-[1400px] mx-auto px-4 sm:px-6 py-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-7 pb-4 border-b border-[#E4E7EC] dark:border-[#262B38]">
          <div>
            <p className="text-xs tracking-[0.16em] uppercase text-[#059669] font-bold mb-1">
              Tərəfdaş evlər
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#161922] dark:text-[#F3F5F9]">
              Seçilmiş nəşriyyatlar
            </h2>
          </div>
          <Link
            to="/nesriyyatlar"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#059669] hover:underline"
          >
            <span>Bütün nəşriyyatlar</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
          {publishers.slice(0, 5).map((pub) => (
            <Link
              key={pub.id}
              to={`/nesriyyatlar/${pub.slug}`}
              className="bg-white dark:bg-[#171A22] rounded-2xl border border-[#E4E7EC] dark:border-[#262B38] hover:border-[#059669] p-5 flex flex-col items-center text-center transition-colors shadow-xs"
            >
              <div className="w-12 h-12 mb-3 rounded-xl bg-[#059669]/10 text-[#059669] font-display font-bold text-lg flex items-center justify-center">
                {pub.monogram || pub.name.slice(0, 2).toUpperCase()}
              </div>
              <h3 className="font-display text-base font-bold text-[#161922] dark:text-[#F3F5F9]">
                {pub.name}
              </h3>
              <p className="text-xs text-[#646B7A] dark:text-[#9BA3B4] mt-1">{pub.country}</p>
            </Link>
          ))}
        </div>
      </section>

      {/* H. DAILY LITERARY QUOTE */}
      {activeQuote && (
        <section className="max-w-5xl mx-auto px-4 sm:px-6 py-10">
          <div className="bg-white dark:bg-[#171A22] rounded-3xl border border-[#E4E7EC] dark:border-[#262B38] p-8 sm:p-12 text-center shadow-xs">
            <p className="text-xs tracking-[0.18em] uppercase text-[#059669] font-bold mb-4">
              Günün ədəbi sitatı
            </p>
            <blockquote className="font-literary italic text-2xl sm:text-3xl text-[#161922] dark:text-[#F3F5F9] leading-snug max-w-3xl mx-auto">
              “{activeQuote.text}”
            </blockquote>
            <div className="w-14 h-0.5 rounded-full bg-[#059669] mx-auto my-5" />
            <p className="text-sm sm:text-base text-[#646B7A] dark:text-[#9BA3B4] font-semibold">
              {activeQuote.author}
              {activeQuote.work ? ` · ${activeQuote.work}` : ''}
            </p>
          </div>
        </section>
      )}

      {/* I. BOOK OF THE DAY */}
      {bookOfTheDay && (
        <section className="max-w-[1400px] mx-auto px-4 sm:px-6 py-6">
          <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#0F171E] via-[#0E241E] to-[#064E3B] text-white p-6 sm:p-10 lg:p-12 border border-white/10 shadow-xl">
            <WaveGreenDecor variant="banner" />
            <div className="relative grid grid-cols-1 md:grid-cols-12 gap-8 lg:gap-12 items-center">
              <div className="md:col-span-4 max-w-[240px] mx-auto md:mx-0 w-full">
                <div className="p-2 rounded-2xl border border-white/20 bg-white/10 shadow-2xl">
                  <BookCover book={bookOfTheDay} size="lg" />
                </div>
              </div>
              <div className="md:col-span-8 space-y-4">
                <p className="text-xs tracking-[0.18em] uppercase text-[#34D399] font-bold">
                  Günün kitabı · 5% keşbek
                </p>
                <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold text-white">
                  {bookOfTheDay.title}
                </h2>
                <p className="text-sm text-white/80">
                  {bookOfTheDay.authorName} · {bookOfTheDay.publisherName} · {bookOfTheDay.publicationYear}
                </p>
                <p className="text-sm sm:text-base text-white/75 leading-relaxed max-w-2xl">
                  {bookOfTheDay.description}
                </p>
                <div className="pt-2 flex flex-wrap items-center gap-3.5">
                  <span className="font-display text-3xl font-bold text-white tabular-nums mr-2">
                    {getEffectivePrice(bookOfTheDay).toFixed(2)} ₼
                  </span>
                  <Link
                    to={`/kitablar/${bookOfTheDay.slug}`}
                    className="px-6 py-2.5 rounded-xl wave-green-btn text-white text-sm font-semibold transition-all shadow-sm"
                  >
                    Ətraflı bax
                  </Link>
                  <button
                    type="button"
                    onClick={() => addToCart(bookOfTheDay.id, 1)}
                    className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-white text-[#161922] hover:bg-[#F4F5F7] text-sm font-semibold transition-colors cursor-pointer"
                  >
                    <ShoppingBag className="w-4 h-4 text-[#059669]" />
                    <span>Səbətə at</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => openPreview(bookOfTheDay)}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-white/25 text-white text-sm font-semibold hover:bg-white/10 transition-colors cursor-pointer"
                  >
                    <BookOpen className="w-4 h-4 text-[#34D399]" />
                    <span>Parça oxu</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      <BookmarkSeparator label="Hesablayıcı" />

      {/* INTERACTIVE CALCULATOR SECTION (0% Taksit, Keşbek & Reading Calculator) */}
      <CalculatorSection />

      {/* STOREFRONT INFORMATION & GUIDE SECTION */}
      <InfoSection />

      {/* J. NEWSLETTER */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 py-14 text-center">
        <div className="bg-white dark:bg-[#171A22] rounded-3xl border border-[#E4E7EC] dark:border-[#262B38] p-8 sm:p-12 shadow-xs">
          <span className="w-12 h-12 rounded-2xl bg-[#059669]/10 text-[#059669] inline-flex items-center justify-center mb-4">
            <Mail className="w-5 h-5" />
          </span>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#161922] dark:text-[#F3F5F9] mb-2">
            Kitab dünyasından xəbərdar ol
          </h2>
          <p className="text-sm sm:text-base text-[#646B7A] dark:text-[#9BA3B4] max-w-xl mx-auto mb-6">
            Yeni nəşrlər, xüsusi keşbek kampaniyaları və ədəbi tövsiyələr haqqında ilk məlumatı əldə etmək üçün abunə olun.
          </p>
          <form
            onSubmit={handleNewsletterSubmit}
            className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto"
          >
            <input
              type="email"
              required
              value={newsletterEmail}
              onChange={(e) => setNewsletterEmail(e.target.value)}
              placeholder="E-poçt ünvanınız"
              className="flex-1 px-4 py-2.5 rounded-xl bg-[#F4F5F7] dark:bg-[#0E1015] border border-[#E4E7EC] dark:border-[#262B38] text-sm text-[#161922] dark:text-[#F3F5F9] placeholder-[#8C93A3] focus:outline-none focus:border-[#059669]"
            />
            <button
              type="submit"
              disabled={submittingNews}
              className="px-6 py-2.5 rounded-xl bg-[#059669] hover:bg-[#047857] text-white text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer disabled:opacity-60"
            >
              {submittingNews ? 'Göndərilir...' : 'Abunə ol'}
            </button>
          </form>
        </div>
      </section>
    </div>
  );
}
