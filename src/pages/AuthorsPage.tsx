import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Search } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { AuthorPortrait } from '../components/AuthorPortrait';

const AZ_ALPHABET = [
  'A', 'B', 'C', 'Ç', 'D', 'E', 'Ə', 'F', 'G', 'H', 'X', 'İ',
  'J', 'K', 'Q', 'L', 'M', 'N', 'O', 'Ö', 'P', 'R', 'S', 'Ş',
  'T', 'U', 'Ü', 'V', 'Y', 'Z',
];

type AuthorOriginFilter = 'all' | 'azerbaijani' | 'foreign';
type AuthorEraFilter = 'all' | 'classic' | 'modern';

export function AuthorsPage() {
  const { authors, books } = useStore();
  const [search, setSearch] = useState('');
  const [selectedLetter, setSelectedLetter] = useState<string>('');
  const [originFilter, setOriginFilter] = useState<AuthorOriginFilter>('all');
  const [eraFilter, setEraFilter] = useState<AuthorEraFilter>('all');
  const [visibleCount, setVisibleCount] = useState(12);

  const bookCountByAuthor = useMemo(() => {
    const map = new Map<string, number>();
    for (const b of books) {
      map.set(b.authorId, (map.get(b.authorId) ?? 0) + 1);
    }
    return map;
  }, [books]);

  const filteredAuthors = useMemo(() => {
    const q = search.trim().toLowerCase();

    return authors
      .filter((a) => {
        if (q && !a.fullName.toLowerCase().includes(q)) return false;
        if (originFilter !== 'all' && a.origin !== originFilter) return false;
        if (eraFilter !== 'all' && a.era !== eraFilter) return false;
        if (selectedLetter) {
          const firstChar = a.fullName.trim().charAt(0).toLocaleUpperCase('az');
          if (firstChar !== selectedLetter) return false;
        }
        return true;
      })
      .sort((a, b) => a.fullName.localeCompare(b.fullName, 'az'));
  }, [authors, search, originFilter, eraFilter, selectedLetter]);

  const visibleAuthors = filteredAuthors.slice(0, visibleCount);
  const hasMore = visibleCount < filteredAuthors.length;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
      <div className="pb-6 mb-8 border-b border-[#B69A65]/40">
        <p className="text-xs tracking-[0.18em] uppercase text-[#48583B] mb-1">
          Ədəbiyyat ensiklopediyası
        </p>
        <h1 className="font-display text-4xl sm:text-5xl font-semibold text-[#29271F]">
          Müəlliflər ({authors.length})
        </h1>
        <p className="font-editorial text-sm text-[#777264] mt-2">
          Azərbaycan və dünya ədəbiyyatının görkəmli klassik və müasir simaları.
        </p>
      </div>

      {/* Search & Category Filters */}
      <div className="space-y-4 mb-8">
        <div className="flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#777264] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setVisibleCount(12);
              }}
              placeholder="Ad, soyad və ya tam ad üzrə axtarın..."
              className="w-full pl-10 pr-4 py-2.5 bg-[#FAF6ED] border border-[#B69A65]/60 text-sm text-[#29271F] placeholder-[#777264] focus:outline-none focus:border-[#48583B]"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => {
                setOriginFilter('all');
                setEraFilter('all');
                setVisibleCount(12);
              }}
              className={`px-3.5 py-2 text-xs font-medium border cursor-pointer transition-colors ${
                originFilter === 'all' && eraFilter === 'all'
                  ? 'bg-[#303C2B] text-[#FAF6ED] border-[#303C2B]'
                  : 'bg-[#FAF6ED] text-[#29271F] border-[#B69A65]/50'
              }`}
            >
              Hamısı
            </button>
            <button
              type="button"
              onClick={() => {
                setOriginFilter((p) => (p === 'azerbaijani' ? 'all' : 'azerbaijani'));
                setVisibleCount(12);
              }}
              className={`px-3.5 py-2 text-xs font-medium border cursor-pointer transition-colors ${
                originFilter === 'azerbaijani'
                  ? 'bg-[#48583B] text-[#FAF6ED] border-[#48583B]'
                  : 'bg-[#FAF6ED] text-[#29271F] border-[#B69A65]/50'
              }`}
            >
              Azərbaycan müəllifləri
            </button>
            <button
              type="button"
              onClick={() => {
                setOriginFilter((p) => (p === 'foreign' ? 'all' : 'foreign'));
                setVisibleCount(12);
              }}
              className={`px-3.5 py-2 text-xs font-medium border cursor-pointer transition-colors ${
                originFilter === 'foreign'
                  ? 'bg-[#48583B] text-[#FAF6ED] border-[#48583B]'
                  : 'bg-[#FAF6ED] text-[#29271F] border-[#B69A65]/50'
              }`}
            >
              Xarici müəlliflər
            </button>
            <button
              type="button"
              onClick={() => {
                setEraFilter((p) => (p === 'classic' ? 'all' : 'classic'));
                setVisibleCount(12);
              }}
              className={`px-3.5 py-2 text-xs font-medium border cursor-pointer transition-colors ${
                eraFilter === 'classic'
                  ? 'bg-[#702D3D] text-[#FAF6ED] border-[#702D3D]'
                  : 'bg-[#FAF6ED] text-[#29271F] border-[#B69A65]/50'
              }`}
            >
              Klassik müəlliflər
            </button>
            <button
              type="button"
              onClick={() => {
                setEraFilter((p) => (p === 'modern' ? 'all' : 'modern'));
                setVisibleCount(12);
              }}
              className={`px-3.5 py-2 text-xs font-medium border cursor-pointer transition-colors ${
                eraFilter === 'modern'
                  ? 'bg-[#702D3D] text-[#FAF6ED] border-[#702D3D]'
                  : 'bg-[#FAF6ED] text-[#29271F] border-[#B69A65]/50'
              }`}
            >
              Müasir müəlliflər
            </button>
          </div>
        </div>

        {/* Alphabetical Navigation */}
        <div className="bg-[#FAF6ED] border border-[#E8DDC8] p-3 flex flex-wrap items-center gap-1">
          <button
            type="button"
            onClick={() => {
              setSelectedLetter('');
              setVisibleCount(12);
            }}
            className={`px-2.5 py-1 text-xs font-medium cursor-pointer transition-colors ${
              selectedLetter === ''
                ? 'bg-[#702D3D] text-[#FAF6ED]'
                : 'text-[#29271F] hover:bg-[#E8DDC8]'
            }`}
          >
            Hamısı
          </button>
          {AZ_ALPHABET.map((letter) => (
            <button
              key={letter}
              type="button"
              onClick={() => {
                setSelectedLetter((prev) => (prev === letter ? '' : letter));
                setVisibleCount(12);
              }}
              className={`w-7 h-7 text-xs font-medium cursor-pointer transition-colors ${
                selectedLetter === letter
                  ? 'bg-[#48583B] text-[#FAF6ED]'
                  : 'text-[#29271F] hover:bg-[#E8DDC8]'
              }`}
            >
              {letter}
            </button>
          ))}
        </div>
      </div>

      {/* Authors Grid */}
      {visibleAuthors.length === 0 ? (
        <div className="bg-[#FAF6ED] border border-[#E8DDC8] p-12 text-center">
          <h3 className="font-display text-2xl text-[#29271F] mb-2">
            Müəllif tapılmadı
          </h3>
          <p className="font-editorial text-sm text-[#777264]">
            Axtarış və ya əlifba filtrini dəyişərək yenidən yoxlayın.
          </p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {visibleAuthors.map((author) => {
              const count = bookCountByAuthor.get(author.id) ?? 0;
              return (
                <article
                  key={author.id}
                  className="bg-[#FAF6ED] border border-[#E8DDC8] hover:border-[#B69A65] p-5 flex flex-col justify-between transition-colors"
                >
                  <div>
                    <div className="flex items-start gap-4 mb-4">
                      <Link to={`/muellifler/${author.slug}`}>
                        <AuthorPortrait author={author} size="sm" />
                      </Link>
                      <div className="min-w-0">
                        <h2 className="font-display text-xl font-semibold text-[#29271F] leading-snug">
                          <Link
                            to={`/muellifler/${author.slug}`}
                            className="hover:text-[#702D3D] transition-colors"
                          >
                            {author.fullName}
                          </Link>
                        </h2>
                        <p className="text-xs text-[#777264] mt-0.5">
                          {author.nationality}
                          {author.birthYear ? ` · ${author.birthYear}` : ''}
                          {author.deathYear ? `–${author.deathYear}` : ''}
                        </p>
                      </div>
                    </div>
                    <p className="font-editorial text-xs text-[#777264] leading-relaxed line-clamp-3">
                      {author.shortBio}
                    </p>
                  </div>

                  <div className="pt-4 mt-4 border-t border-[#E8DDC8] flex items-center justify-between text-xs">
                    <span className="text-[#48583B] font-medium tabular-nums">
                      Mağazada: {count} kitab
                    </span>
                    <Link
                      to={`/muellifler/${author.slug}`}
                      className="inline-flex items-center gap-1 font-semibold text-[#702D3D] hover:text-[#48583B]"
                    >
                      <span>Daha çox oxu</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>

          {hasMore && (
            <div className="mt-10 text-center">
              <button
                type="button"
                onClick={() => setVisibleCount((prev) => prev + 12)}
                className="px-8 py-3 bg-[#FAF6ED] border border-[#B69A65] text-[#29271F] text-sm font-medium hover:bg-[#48583B] hover:text-[#FAF6ED] hover:border-[#48583B] transition-colors cursor-pointer"
              >
                Daha çox göstər ({filteredAuthors.length - visibleAuthors.length} nəfər qalıb)
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
