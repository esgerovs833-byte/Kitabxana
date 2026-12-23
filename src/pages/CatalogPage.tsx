import React, { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { RotateCcw, Search, SlidersHorizontal, X } from 'lucide-react';
import { getEffectivePrice, useStore } from '../context/StoreContext';
import { BookCard } from '../components/BookCard';

type SortOption =
  | 'tovsiye'
  | 'yeniler'
  | 'cox-satilan'
  | 'qiymet-artan'
  | 'qiymet-azalan'
  | 'cox-beyenilen'
  | 'a-z';

export function CatalogPage() {
  const { books, authors, publishers, genres } = useStore();
  const [searchParams, setSearchParams] = useSearchParams();

  const [search, setSearch] = useState(() => searchParams.get('axtar') || '');
  const [selectedAuthor, setSelectedAuthor] = useState('');
  const [selectedPublisher, setSelectedPublisher] = useState('');
  const [selectedGenre, setSelectedGenre] = useState('');
  const [selectedLitType, setSelectedLitType] = useState(() => {
    const nov = searchParams.get('nov');
    if (nov === 'az') return 'Azərbaycan ədəbiyyatı';
    if (nov === 'dunya') return 'Dünya ədəbiyyatı';
    return '';
  });
  const [selectedCategory, setSelectedCategory] = useState(
    () => searchParams.get('kateqoriya') || ''
  );
  const [selectedLanguage, setSelectedLanguage] = useState(
    () => searchParams.get('dil') || ''
  );
  const [selectedYear, setSelectedYear] = useState('');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState(() => searchParams.get('maxQiymet') || '');
  const [onlyDiscounted, setOnlyDiscounted] = useState(
    () => searchParams.get('endirim') === '1'
  );
  const [onlyInStock, setOnlyInStock] = useState(false);
  const [sortBy, setSortBy] = useState<SortOption>(
    () => (searchParams.get('siralama') as SortOption) || 'tovsiye'
  );
  const [visibleCount, setVisibleCount] = useState(5);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  // Sync URL query param updates from Header clicks
  useEffect(() => {
    const q = searchParams.get('axtar');
    setSearch(q ?? '');

    const nov = searchParams.get('nov');
    if (nov === 'az') setSelectedLitType('Azərbaycan ədəbiyyatı');
    else if (nov === 'dunya') setSelectedLitType('Dünya ədəbiyyatı');
    else setSelectedLitType('');

    const kat = searchParams.get('kateqoriya');
    setSelectedCategory(kat ?? '');

    const dil = searchParams.get('dil');
    setSelectedLanguage(dil ?? '');

    const maxQ = searchParams.get('maxQiymet');
    setMaxPrice(maxQ ?? '');

    setOnlyDiscounted(searchParams.get('endirim') === '1');

    const s = searchParams.get('siralama') as SortOption | null;
    setSortBy(s || 'tovsiye');

    setVisibleCount(5);
  }, [searchParams]);

  const languages = useMemo(
    () => Array.from(new Set(books.map((b) => b.language))).sort(),
    [books]
  );

  const years = useMemo(
    () =>
      Array.from(new Set(books.map((b) => b.publicationYear))).sort(
        (a, b) => b - a
      ),
    [books]
  );

  const filteredBooks = useMemo(() => {
    const q = search.trim().toLowerCase();

    const list = books.filter((b) => {
      if (q) {
        const hay = `${b.title} ${b.authorName} ${b.publisherName} ${b.isbn}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      if (selectedAuthor && b.authorId !== selectedAuthor) return false;
      if (selectedPublisher && b.publisherId !== selectedPublisher) return false;
      if (selectedGenre && b.genreId !== selectedGenre) return false;
      if (selectedLitType && b.literatureType !== selectedLitType) return false;
      if (selectedCategory) {
        const matchCat =
          b.categoryName?.toLowerCase() === selectedCategory.toLowerCase() ||
          b.genreName.toLowerCase() === selectedCategory.toLowerCase() ||
          b.literatureType.toLowerCase() === selectedCategory.toLowerCase();
        if (!matchCat) return false;
      }
      if (selectedLanguage === 'xarici') {
        if (b.language === 'Azərbaycan dili') return false;
      } else if (selectedLanguage && b.language !== selectedLanguage) {
        return false;
      }
      if (selectedYear && String(b.publicationYear) !== selectedYear) return false;

      const effPrice = getEffectivePrice(b);
      if (minPrice !== '' && effPrice < Number(minPrice)) return false;
      if (maxPrice !== '' && effPrice > Number(maxPrice)) return false;
      if (onlyDiscounted && !(b.discountPercent && b.discountPercent > 0)) return false;
      if (onlyInStock && b.stock <= 0) return false;

      return true;
    });

    const sorted = [...list];
    switch (sortBy) {
      case 'yeniler':
        sorted.sort((a, b) => {
          if (Boolean(b.isNewRelease) !== Boolean(a.isNewRelease)) {
            return b.isNewRelease ? 1 : -1;
          }
          return b.publicationYear - a.publicationYear;
        });
        break;
      case 'cox-satilan':
        sorted.sort((a, b) => {
          if (Boolean(b.isBestseller) !== Boolean(a.isBestseller)) {
            return b.isBestseller ? 1 : -1;
          }
          return (b.likesCount ?? 0) - (a.likesCount ?? 0);
        });
        break;
      case 'qiymet-artan':
        sorted.sort((a, b) => getEffectivePrice(a) - getEffectivePrice(b));
        break;
      case 'qiymet-azalan':
        sorted.sort((a, b) => getEffectivePrice(b) - getEffectivePrice(a));
        break;
      case 'cox-beyenilen':
        sorted.sort((a, b) => (b.likesCount ?? 0) - (a.likesCount ?? 0));
        break;
      case 'a-z':
        sorted.sort((a, b) => a.title.localeCompare(b.title, 'az'));
        break;
      default:
        break;
    }
    return sorted;
  }, [
    books,
    search,
    selectedAuthor,
    selectedPublisher,
    selectedGenre,
    selectedLitType,
    selectedCategory,
    selectedLanguage,
    selectedYear,
    minPrice,
    maxPrice,
    onlyDiscounted,
    onlyInStock,
    sortBy,
  ]);

  const visibleBooks = filteredBooks.slice(0, visibleCount);
  const hasMore = visibleCount < filteredBooks.length;

  const resetFilters = () => {
    setSearch('');
    setSelectedAuthor('');
    setSelectedPublisher('');
    setSelectedGenre('');
    setSelectedLitType('');
    setSelectedCategory('');
    setSelectedLanguage('');
    setSelectedYear('');
    setMinPrice('');
    setMaxPrice('');
    setOnlyDiscounted(false);
    setOnlyInStock(false);
    setSortBy('tovsiye');
    setVisibleCount(5);
    setSearchParams({});
  };

  const filterPanel = (
    <div className="space-y-5 bg-[#FAF6ED] border border-[#E8DDC8] p-5">
      <div className="flex items-center justify-between pb-3 border-b border-[#E8DDC8]">
        <h2 className="font-display text-xl font-semibold text-[#29271F]">
          Filtrlər
        </h2>
        <button
          type="button"
          onClick={resetFilters}
          className="inline-flex items-center gap-1 text-xs font-medium text-[#702D3D] hover:text-[#48583B] cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Sıfırla</span>
        </button>
      </div>

      {/* Ədəbiyyat növü */}
      <div className="space-y-1.5">
        <label className="block text-xs font-medium text-[#777264]">
          Ədəbiyyat növü
        </label>
        <select
          value={selectedLitType}
          onChange={(e) => {
            setSelectedLitType(e.target.value);
            setVisibleCount(5);
          }}
          className="w-full px-3 py-2 bg-[#F3EBDD] border border-[#B69A65]/50 text-sm text-[#29271F] focus:outline-none focus:border-[#48583B]"
        >
          <option value="">Hamısı</option>
          <option value="Azərbaycan ədəbiyyatı">Azərbaycan ədəbiyyatı</option>
          <option value="Dünya ədəbiyyatı">Dünya ədəbiyyatı</option>
        </select>
      </div>

      {/* Janr */}
      <div className="space-y-1.5">
        <label className="block text-xs font-medium text-[#777264]">Janr</label>
        <select
          value={selectedGenre}
          onChange={(e) => {
            setSelectedGenre(e.target.value);
            setVisibleCount(5);
          }}
          className="w-full px-3 py-2 bg-[#F3EBDD] border border-[#B69A65]/50 text-sm text-[#29271F] focus:outline-none focus:border-[#48583B]"
        >
          <option value="">Bütün janrlar</option>
          {genres.map((g) => (
            <option key={g.id} value={g.id}>
              {g.name}
            </option>
          ))}
        </select>
      </div>

      {/* Müəllif */}
      <div className="space-y-1.5">
        <label className="block text-xs font-medium text-[#777264]">Müəllif</label>
        <select
          value={selectedAuthor}
          onChange={(e) => {
            setSelectedAuthor(e.target.value);
            setVisibleCount(5);
          }}
          className="w-full px-3 py-2 bg-[#F3EBDD] border border-[#B69A65]/50 text-sm text-[#29271F] focus:outline-none focus:border-[#48583B]"
        >
          <option value="">Bütün müəlliflər</option>
          {authors
            .filter((a) => books.some((b) => b.authorId === a.id))
            .sort((a, b) => a.fullName.localeCompare(b.fullName, 'az'))
            .map((a) => (
              <option key={a.id} value={a.id}>
                {a.fullName}
              </option>
            ))}
        </select>
      </div>

      {/* Nəşriyyat */}
      <div className="space-y-1.5">
        <label className="block text-xs font-medium text-[#777264]">Nəşriyyat</label>
        <select
          value={selectedPublisher}
          onChange={(e) => {
            setSelectedPublisher(e.target.value);
            setVisibleCount(5);
          }}
          className="w-full px-3 py-2 bg-[#F3EBDD] border border-[#B69A65]/50 text-sm text-[#29271F] focus:outline-none focus:border-[#48583B]"
        >
          <option value="">Bütün nəşriyyatlar</option>
          {publishers.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </select>
      </div>

      {/* Qiymət aralığı */}
      <div className="space-y-1.5">
        <label className="block text-xs font-medium text-[#777264]">
          Qiymət aralığı (₼)
        </label>
        <div className="grid grid-cols-2 gap-2">
          <input
            type="number"
            min="0"
            placeholder="Min"
            value={minPrice}
            onChange={(e) => {
              setMinPrice(e.target.value);
              setVisibleCount(5);
            }}
            className="w-full px-3 py-2 bg-[#F3EBDD] border border-[#B69A65]/50 text-sm text-[#29271F] tabular-nums focus:outline-none"
          />
          <input
            type="number"
            min="0"
            placeholder="Maks"
            value={maxPrice}
            onChange={(e) => {
              setMaxPrice(e.target.value);
              setVisibleCount(5);
            }}
            className="w-full px-3 py-2 bg-[#F3EBDD] border border-[#B69A65]/50 text-sm text-[#29271F] tabular-nums focus:outline-none"
          />
        </div>
      </div>

      {/* Dil */}
      <div className="space-y-1.5">
        <label className="block text-xs font-medium text-[#777264]">Dil</label>
        <select
          value={selectedLanguage}
          onChange={(e) => {
            setSelectedLanguage(e.target.value);
            setVisibleCount(5);
          }}
          className="w-full px-3 py-2 bg-[#F3EBDD] border border-[#B69A65]/50 text-sm text-[#29271F] focus:outline-none"
        >
          <option value="">Bütün dillər</option>
          <option value="xarici">Xarici dillər (Hamısı)</option>
          {languages.map((lang) => (
            <option key={lang} value={lang}>
              {lang}
            </option>
          ))}
        </select>
      </div>

      {/* Nəşr ili */}
      <div className="space-y-1.5">
        <label className="block text-xs font-medium text-[#777264]">Nəşr ili</label>
        <select
          value={selectedYear}
          onChange={(e) => {
            setSelectedYear(e.target.value);
            setVisibleCount(5);
          }}
          className="w-full px-3 py-2 bg-[#F3EBDD] border border-[#B69A65]/50 text-sm text-[#29271F] tabular-nums focus:outline-none"
        >
          <option value="">Bütün illər</option>
          {years.map((y) => (
            <option key={y} value={String(y)}>
              {y}
            </option>
          ))}
        </select>
      </div>

      {/* Endirim & Stok */}
      <div className="space-y-2.5 pt-2 border-t border-[#E8DDC8]">
        <label className="flex items-center gap-2.5 text-sm text-[#29271F] cursor-pointer">
          <input
            type="checkbox"
            checked={onlyDiscounted}
            onChange={(e) => {
              setOnlyDiscounted(e.target.checked);
              setVisibleCount(5);
            }}
            className="accent-[#702D3D] w-4 h-4"
          />
          <span>Yalnız endirimli kitablar</span>
        </label>
        <label className="flex items-center gap-2.5 text-sm text-[#29271F] cursor-pointer">
          <input
            type="checkbox"
            checked={onlyInStock}
            onChange={(e) => {
              setOnlyInStock(e.target.checked);
              setVisibleCount(5);
            }}
            className="accent-[#48583B] w-4 h-4"
          />
          <span>Yalnız stokda olanlar</span>
        </label>
      </div>
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
      {/* Page Header */}
      <div className="pb-6 mb-8 border-b border-[#B69A65]/40">
        <p className="text-xs tracking-[0.18em] uppercase text-[#702D3D] mb-1">
          Kitablar Aləmi Kataloqu
        </p>
        <h1 className="font-display text-4xl sm:text-5xl font-semibold text-[#29271F]">
          {onlyDiscounted && !selectedCategory && !selectedLitType
            ? 'Endirimli kitablar'
            : selectedCategory
            ? selectedCategory
            : selectedLanguage === 'xarici'
            ? 'Xarici dillərdə kitablar'
            : selectedLanguage
            ? selectedLanguage
            : selectedLitType
            ? selectedLitType
            : 'Bütün kitablar'}
        </h1>
        <p className="font-editorial text-sm text-[#777264] mt-2">
          Azərbaycan və dünya ədəbiyyatından {filteredBooks.length} nəşr tapıldı.
        </p>
      </div>

      {/* Search & Sort Toolbar */}
      <div className="flex flex-col md:flex-row gap-3 mb-7">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-[#777264] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setVisibleCount(5);
            }}
            placeholder="Kitab adı, müəllif, nəşriyyat və ya ISBN üzrə axtarış..."
            className="w-full pl-10 pr-4 py-2.5 bg-[#FAF6ED] border border-[#B69A65]/60 text-sm text-[#29271F] placeholder-[#777264] focus:outline-none focus:border-[#48583B]"
          />
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => setMobileFiltersOpen((prev) => !prev)}
            className="lg:hidden inline-flex items-center gap-2 px-4 py-2.5 bg-[#FAF6ED] border border-[#B69A65]/60 text-sm font-medium text-[#29271F] cursor-pointer"
          >
            <SlidersHorizontal className="w-4 h-4 text-[#702D3D]" />
            <span>Filtrlər</span>
          </button>

          <select
            aria-label="Sıralama"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortOption)}
            className="px-4 py-2.5 bg-[#FAF6ED] border border-[#B69A65]/60 text-sm text-[#29271F] focus:outline-none focus:border-[#48583B]"
          >
            <option value="tovsiye">Tövsiyə olunan</option>
            <option value="yeniler">Ən yenilər</option>
            <option value="cox-satilan">Ən çox satılanlar</option>
            <option value="qiymet-artan">Qiymət: aşağıdan yuxarıya</option>
            <option value="qiymet-azalan">Qiymət: yuxarıdan aşağıya</option>
            <option value="cox-beyenilen">Ən çox bəyənilənlər</option>
            <option value="a-z">A-dan Z-yə</option>
          </select>
        </div>
      </div>

      {/* Main Content Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:block lg:col-span-3 sticky top-24">
          {filterPanel}
        </aside>

        {/* Mobile Filter Drawer */}
        {mobileFiltersOpen && (
          <div className="lg:hidden col-span-1 mb-4 relative">
            <button
              type="button"
              onClick={() => setMobileFiltersOpen(false)}
              aria-label="Filtrləri bağla"
              className="absolute top-4 right-4 p-1 text-[#777264] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
            {filterPanel}
          </div>
        )}

        {/* Product Grid */}
        <div className="lg:col-span-9">
          {visibleBooks.length === 0 ? (
            <div className="bg-[#FAF6ED] border border-[#E8DDC8] p-12 text-center">
              <h3 className="font-display text-2xl text-[#29271F] mb-2">
                Axtarışınıza uyğun kitab tapılmadı
              </h3>
              <p className="font-editorial text-sm text-[#777264] mb-5">
                Zəhmət olmasa filtr meyarlarını dəyişin və ya sıfırlayın.
              </p>
              <button
                type="button"
                onClick={resetFilters}
                className="px-6 py-2 bg-[#48583B] text-[#FAF6ED] text-sm font-medium hover:bg-[#303C2B] cursor-pointer"
              >
                Bütün kitabları göstər
              </button>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
                {visibleBooks.map((book) => (
                  <BookCard key={book.id} book={book} />
                ))}
              </div>

              {hasMore && (
                <div className="mt-10 text-center">
                  <button
                    type="button"
                    onClick={() => setVisibleCount((prev) => prev + 5)}
                    className="px-8 py-3 bg-[#FAF6ED] border border-[#B69A65] text-[#29271F] text-sm font-medium hover:bg-[#48583B] hover:text-[#FAF6ED] hover:border-[#48583B] transition-colors cursor-pointer"
                  >
                    Daha çox göstər
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
