import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  Building2,
  Compass,
  Feather,
  Layers,
  MapPin,
  Moon,
  Percent,
  Phone,
  Sparkles,
  Sun,
} from 'lucide-react';
import { getEffectivePrice, useStore } from '../context/StoreContext';
import { useTheme } from '../context/ThemeContext';
import { BookmarkSeparator, OrnamentalCornerFrame } from '../components/OrnamentalDecor';
import { BookCover } from '../components/BookCover';
import { COVER_ASSETS } from '../data/coverAssets';

type OverviewTab = 'books' | 'genres' | 'publishers';

export function GeneralPage() {
  const { books, authors, publishers, genres, categories, settings } = useStore();
  const { isDark, toggleTheme } = useTheme();
  const [activeTab, setActiveTab] = useState<OverviewTab>('books');

  const stats = useMemo(() => {
    const azBooks = books.filter(
      (b) => b.literatureType === 'Azərbaycan ədəbiyyatı'
    ).length;
    const worldBooks = books.filter(
      (b) => b.literatureType === 'Dünya ədəbiyyatı'
    ).length;
    const discounted = books.filter((b) => (b.discountPercent ?? 0) > 0).length;
    const inStock = books.filter((b) => b.stock > 0).length;
    const azAuthors = authors.filter((a) => a.origin === 'azerbaijani').length;
    const foreignAuthors = authors.length - azAuthors;

    return {
      azBooks,
      worldBooks,
      discounted,
      inStock,
      azAuthors,
      foreignAuthors,
    };
  }, [books, authors]);

  const topGenres = useMemo(() => {
    return genres.map((genre) => ({
      ...genre,
      count: books.filter(
        (b) => b.genreId === genre.id || b.genreName === genre.name
      ).length,
    }));
  }, [genres, books]);

  const publisherSummary = useMemo(() => {
    return publishers.map((pub) => ({
      ...pub,
      count: books.filter(
        (b) => b.publisherId === pub.id || b.publisherName === pub.name
      ).length,
    }));
  }, [publishers, books]);

  const featuredBooks = useMemo(() => books.slice(0, 8), [books]);

  return (
    <div className="pb-14">
      {/* Hero Banner */}
      <section className="relative bg-[#303C2B] text-[#FAF6ED] border-b-2 border-[#B69A65]/50 overflow-hidden">
        <div className="absolute inset-0">
          <img
            src={COVER_ASSETS.vintageReading}
            alt="Kitablar Aləmi oxu zalı"
            className="w-full h-full object-cover opacity-25"
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(110deg, rgba(48,60,43,0.95) 0%, rgba(48,60,43,0.88) 60%, rgba(81,32,45,0.82) 100%)',
            }}
          />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 py-12 md:py-16">
          <OrnamentalCornerFrame className="p-6 sm:p-10 bg-[#303C2B]/45">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-8 space-y-4">
                <p className="text-xs tracking-[0.2em] uppercase text-[#B69A65] font-medium">
                  Ümumi icmal və kitabxana haqqında
                </p>
                <h1 className="font-display text-4xl sm:text-5xl font-semibold text-[#FAF6ED] leading-tight">
                  Kitablar Aləmi: Ədəbiyyatın vahid ünvanı
                </h1>
                <p className="font-editorial text-base sm:text-lg text-[#E8DDC8] leading-relaxed max-w-2xl">
                  “Hər səhifədə yeni bir dünya.” — Klassik Azərbaycan irsindən dünya ədəbiyyatının seçmə incilərinə qədər bütün kataloqumuz, müəlliflərimiz, nəşriyyatlarımız və xidmətlərimiz haqqında ümumi məlumatı bu səhifədə tapa bilərsiniz.
                </p>
              </div>

              <div className="lg:col-span-4 flex flex-col sm:flex-row lg:flex-col gap-3 justify-end">
                <Link
                  to="/kitablar"
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-[#702D3D] text-[#FAF6ED] text-sm font-medium border border-[#B69A65]/60 hover:bg-[#51202D] transition-colors whitespace-nowrap"
                >
                  <span>Tam kataloqa keç</span>
                  <ArrowRight className="w-4 h-4 text-[#B69A65]" />
                </Link>
                <button
                  type="button"
                  onClick={toggleTheme}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-transparent text-[#FAF6ED] text-sm font-medium border border-[#B69A65]/60 hover:bg-[#48583B] transition-colors whitespace-nowrap cursor-pointer"
                >
                  {isDark ? (
                    <>
                      <Sun className="w-4 h-4 text-[#B69A65]" />
                      <span>Gündüz rejiminə keç</span>
                    </>
                  ) : (
                    <>
                      <Moon className="w-4 h-4 text-[#B69A65]" />
                      <span>Gecə rejiminə keç</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </OrnamentalCornerFrame>
        </div>
      </section>

      {/* Live Store Ledger Stats */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-10 pb-6">
        <div className="mb-6">
          <p className="text-xs tracking-[0.18em] uppercase text-[#702D3D] font-medium mb-1">
            Ümumi göstəricilər
          </p>
          <h2 className="font-display text-3xl font-semibold text-[#29271F]">
            Kitabxana arxivinin rəqəmləri
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <Link
            to="/kitablar"
            className="bg-[#FAF6ED] border border-[#E8DDC8] hover:border-[#B69A65] p-6 transition-colors flex items-start justify-between gap-4"
          >
            <div>
              <p className="text-xs uppercase tracking-wider text-[#777264]">Ümumi kitab fondu</p>
              <p className="font-display text-4xl font-semibold text-[#29271F] tabular-nums mt-1">
                {books.length}
              </p>
              <p className="text-xs text-[#777264] mt-2 tabular-nums">
                {stats.azBooks} Azərbaycan · {stats.worldBooks} Dünya · {stats.inStock} stokda
              </p>
            </div>
            <BookOpen className="w-6 h-6 text-[#B69A65] shrink-0" />
          </Link>

          <Link
            to="/muellifler"
            className="bg-[#FAF6ED] border border-[#E8DDC8] hover:border-[#B69A65] p-6 transition-colors flex items-start justify-between gap-4"
          >
            <div>
              <p className="text-xs uppercase tracking-wider text-[#777264]">Qeydiyyatlı müəlliflər</p>
              <p className="font-display text-4xl font-semibold text-[#29271F] tabular-nums mt-1">
                {authors.length}
              </p>
              <p className="text-xs text-[#777264] mt-2 tabular-nums">
                {stats.azAuthors} yerli · {stats.foreignAuthors} xarici klassik və müasir
              </p>
            </div>
            <Feather className="w-6 h-6 text-[#B69A65] shrink-0" />
          </Link>

          <Link
            to="/nesriyyatlar"
            className="bg-[#FAF6ED] border border-[#E8DDC8] hover:border-[#B69A65] p-6 transition-colors flex items-start justify-between gap-4"
          >
            <div>
              <p className="text-xs uppercase tracking-wider text-[#777264]">Nəşriyyatlar</p>
              <p className="font-display text-4xl font-semibold text-[#29271F] tabular-nums mt-1">
                {publishers.length}
              </p>
              <p className="text-xs text-[#777264] mt-2">
                Seçilmiş yerli və beynəlxalq nəşr evləri
              </p>
            </div>
            <Building2 className="w-6 h-6 text-[#B69A65] shrink-0" />
          </Link>

          <Link
            to="/janrlar"
            className="bg-[#FAF6ED] border border-[#E8DDC8] hover:border-[#B69A65] p-6 transition-colors flex items-start justify-between gap-4"
          >
            <div>
              <p className="text-xs uppercase tracking-wider text-[#777264]">Janrlar və bölmələr</p>
              <p className="font-display text-4xl font-semibold text-[#29271F] tabular-nums mt-1">
                {genres.length} / {categories.length}
              </p>
              <p className="text-xs text-[#777264] mt-2 tabular-nums">
                {genres.length} ədəbi janr · {categories.length} mövzu kateqoriyası
              </p>
            </div>
            <Layers className="w-6 h-6 text-[#B69A65] shrink-0" />
          </Link>

          <Link
            to="/kitablar?endirim=1"
            className="bg-[#FAF6ED] border border-[#E8DDC8] hover:border-[#B69A65] p-6 transition-colors flex items-start justify-between gap-4"
          >
            <div>
              <p className="text-xs uppercase tracking-wider text-[#777264]">Endirimli nəşrlər</p>
              <p className="font-display text-4xl font-semibold text-[#702D3D] tabular-nums mt-1">
                {stats.discounted}
              </p>
              <p className="text-xs text-[#777264] mt-2">
                Hazırda xüsusi qiymətlə təqdim olunan kitablar
              </p>
            </div>
            <Percent className="w-6 h-6 text-[#B69A65] shrink-0" />
          </Link>

          <Link
            to="/melumat/catdirilma"
            className="bg-[#FAF6ED] border border-[#E8DDC8] hover:border-[#B69A65] p-6 transition-colors flex items-start justify-between gap-4"
          >
            <div>
              <p className="text-xs uppercase tracking-wider text-[#777264]">Pulsuz çatdırılma həddi</p>
              <p className="font-display text-4xl font-semibold text-[#48583B] tabular-nums mt-1">
                {(settings.freeShippingThreshold ?? 50).toFixed(0)} ₼
              </p>
              <p className="text-xs text-[#777264] mt-2 tabular-nums">
                Standart Bakı çatdırılması: {(settings.shippingFee ?? 4).toFixed(2)} ₼
              </p>
            </div>
            <Sparkles className="w-6 h-6 text-[#B69A65] shrink-0" />
          </Link>
        </div>
      </section>

      <BookmarkSeparator tone="burgundy" label="Ümumi icmal" />

      {/* Interactive Overview Tabs */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6 pb-4 border-b border-[#B69A65]/35">
          <div>
            <p className="text-xs tracking-[0.18em] uppercase text-[#48583B] font-medium mb-1">
              Sürətli bələdçi
            </p>
            <h2 className="font-display text-3xl font-semibold text-[#29271F]">
              Kataloq üzrə ümumi siyahı
            </h2>
          </div>

          <div className="flex flex-wrap gap-2">
            {(
              [
                { id: 'books', label: 'Seçilmiş kitablar' },
                { id: 'genres', label: 'Janrlar üzrə bölgü' },
                { id: 'publishers', label: 'Nəşriyyatlar' },
              ] as const
            ).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`px-4 py-2 text-xs sm:text-sm font-medium border transition-colors cursor-pointer whitespace-nowrap ${
                  activeTab === item.id
                    ? 'bg-[#702D3D] text-[#FAF6ED] border-[#702D3D]'
                    : 'bg-[#FAF6ED] text-[#29271F] border-[#B69A65]/50 hover:border-[#702D3D]'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        {activeTab === 'books' && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {featuredBooks.map((book, idx) => (
              <Link
                key={book.id}
                to={`/kitablar/${book.slug}`}
                className="bg-[#FAF6ED] border border-[#E8DDC8] hover:border-[#B69A65] p-4 flex items-center gap-4 transition-colors"
              >
                <div className="w-16 shrink-0">
                  <BookCover book={book} size="sm" />
                </div>
                <div className="min-w-0 flex-1 space-y-1">
                  <p className="text-[11px] text-[#B69A65] tabular-nums">
                    #{String(idx + 1).padStart(2, '0')} · {book.publicationYear}
                  </p>
                  <h3 className="font-display text-lg font-semibold text-[#29271F] truncate">
                    {book.title}
                  </h3>
                  <p className="text-xs text-[#777264] truncate">{book.authorName}</p>
                  <p className="text-sm font-semibold text-[#48583B] tabular-nums">
                    {getEffectivePrice(book).toFixed(2)} ₼
                  </p>
                </div>
              </Link>
            ))}
          </div>
        )}

        {activeTab === 'genres' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {topGenres.map((genre) => (
              <Link
                key={genre.id}
                to={`/kitablar?janr=${encodeURIComponent(genre.name)}`}
                className="bg-[#FAF6ED] border border-[#E8DDC8] hover:border-[#B69A65] p-5 flex items-center justify-between gap-4 transition-colors"
              >
                <div>
                  <h3 className="font-display text-xl font-semibold text-[#29271F]">
                    {genre.name}
                  </h3>
                  <p className="text-xs text-[#777264] mt-1 line-clamp-2">
                    {genre.description}
                  </p>
                </div>
                <span className="px-3 py-1 bg-[#E8DDC8] text-[#29271F] text-xs font-semibold tabular-nums shrink-0">
                  {genre.count} kitab
                </span>
              </Link>
            ))}
          </div>
        )}

        {activeTab === 'publishers' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {publisherSummary.map((pub) => (
              <Link
                key={pub.id}
                to={`/nesriyyatlar/${pub.slug}`}
                className="bg-[#FAF6ED] border border-[#E8DDC8] hover:border-[#B69A65] p-5 flex items-center justify-between gap-4 transition-colors"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-11 h-11 bg-[#303C2B] text-[#B69A65] border border-[#B69A65] font-display font-semibold flex items-center justify-center shrink-0">
                    {pub.monogram || pub.name.slice(0, 2).toUpperCase()}
                  </div>
                  <div className="min-w-0">
                    <h3 className="font-display text-lg font-semibold text-[#29271F] truncate">
                      {pub.name}
                    </h3>
                    <p className="text-xs text-[#777264]">{pub.country}</p>
                  </div>
                </div>
                <span className="px-3 py-1 bg-[#E8DDC8] text-[#29271F] text-xs font-semibold tabular-nums shrink-0">
                  {pub.count} nəşr
                </span>
              </Link>
            ))}
          </div>
        )}
      </section>

      <BookmarkSeparator tone="olive" label="Məlumat" />

      {/* About & Customer Services Summary */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 bg-[#FAF6ED] border border-[#E8DDC8] p-7 sm:p-9 space-y-4">
            <div className="flex items-center gap-2 text-xs uppercase tracking-[0.18em] text-[#702D3D] font-medium">
              <Compass className="w-4 h-4 text-[#B69A65]" />
              <span>Fəlsəfəmiz və missiyamız</span>
            </div>
            <h2 className="font-display text-3xl font-semibold text-[#29271F]">
              Klassik kitabxana mədəniyyətini rəqəmsal dövrdə yaşadırıq
            </h2>
            <p className="font-editorial text-sm sm:text-base text-[#29271F]/90 leading-relaxed">
              Kitablar Aləmi oxuculara yalnız kitab satışı deyil, sakit və zövqlü bir ədəbi məkan təqdim etmək məqsədilə yaradılmışdır. Burada həm Azərbaycan klassiklərinin və müasir yazıçılarının dəyərli əsərlərini, həm də dünya ədəbiyyatının seçmə tərcümələrini rahatlıqla tapa bilərsiniz.
            </p>
            <div className="pt-2 flex flex-wrap gap-3">
              <Link
                to="/melumat/catdirilma"
                className="px-4 py-2 border border-[#B69A65]/60 text-xs font-medium text-[#29271F] hover:bg-[#E8DDC8] transition-colors"
              >
                Çatdırılma şərtləri
              </Link>
              <Link
                to="/melumat/qaytarma"
                className="px-4 py-2 border border-[#B69A65]/60 text-xs font-medium text-[#29271F] hover:bg-[#E8DDC8] transition-colors"
              >
                Geri qaytarma siyasəti
              </Link>
              <Link
                to="/melumat/mexfilik"
                className="px-4 py-2 border border-[#B69A65]/60 text-xs font-medium text-[#29271F] hover:bg-[#E8DDC8] transition-colors"
              >
                Məxfilik siyasəti
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5 bg-[#303C2B] text-[#FAF6ED] border border-[#B69A65]/50 p-7 sm:p-9 flex flex-col justify-between gap-6">
            <div className="space-y-4">
              <p className="text-xs uppercase tracking-[0.18em] text-[#B69A65] font-medium">
                Oxu salonu və əlaqə
              </p>
              <h3 className="font-display text-2xl sm:text-3xl font-semibold text-[#FAF6ED]">
                Mərkəzi kitabxanamızı ziyarət edin
              </h3>
              <div className="space-y-2.5 text-sm text-[#E8DDC8]">
                <p className="flex items-start gap-2.5">
                  <MapPin className="w-4 h-4 text-[#B69A65] shrink-0 mt-0.5" />
                  <span>Bakı şəhəri, Səbail rayonu, Nizami küçəsi 42</span>
                </p>
                <p className="flex items-center gap-2.5 tabular-nums">
                  <Phone className="w-4 h-4 text-[#B69A65] shrink-0" />
                  <span>+994 12 492 00 00 · info@kitablaralemi.az</span>
                </p>
              </div>
              <p className="text-xs text-[#E8DDC8]/80 leading-relaxed">
                Bazar ertəsi – Şənbə: 10:00 – 21:00 · Bazar: 11:00 – 19:00
              </p>
            </div>

            <Link
              to="/melumat/elaqe"
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-[#702D3D] text-[#FAF6ED] text-sm font-medium border border-[#B69A65]/60 hover:bg-[#51202D] transition-colors"
            >
              <span>Ətraflı əlaqə məlumatı</span>
              <ArrowRight className="w-4 h-4 text-[#B69A65]" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
