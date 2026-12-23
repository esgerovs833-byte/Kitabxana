import React, { useMemo, useState } from 'react';
import { useStore } from '../context/StoreContext';
import { BookCard } from '../components/BookCard';
import { COVER_ASSETS, normalizeLocalCoverUrl } from '../data/coverAssets';

export function GenresPage() {
  const { genres, books } = useStore();
  const [selectedGenreId, setSelectedGenreId] = useState<string>(
    genres[0]?.id || ''
  );
  const [limit, setLimit] = useState(5);

  const activeGenre = useMemo(
    () => genres.find((g) => g.id === selectedGenreId) || genres[0],
    [genres, selectedGenreId]
  );

  const relatedBooks = useMemo(() => {
    if (!activeGenre) return [];
    return books.filter(
      (b) =>
        b.genreId === activeGenre.id ||
        b.genreName.toLowerCase() === activeGenre.name.toLowerCase()
    );
  }, [books, activeGenre]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
      <div className="pb-6 mb-8 border-b border-[#B69A65]/40">
        <p className="text-xs tracking-[0.18em] uppercase text-[#702D3D] mb-1">
          Ədəbi istiqamətlər
        </p>
        <h1 className="font-display text-4xl sm:text-5xl font-semibold text-[#29271F]">
          Janrlar
        </h1>
        <p className="font-editorial text-sm text-[#777264] mt-2">
          Oxu zövqünüzə uyğun ədəbi janrı seçin və əlaqəli kitabları kəşf edin.
        </p>
      </div>

      {/* Genre Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-12">
        {genres.map((genre) => {
          const isActive = genre.id === activeGenre?.id;
          const count = books.filter(
            (b) =>
              b.genreId === genre.id ||
              b.genreName.toLowerCase() === genre.name.toLowerCase()
          ).length;

          return (
            <button
              key={genre.id}
              type="button"
              onClick={() => {
                setSelectedGenreId(genre.id);
                setLimit(5);
              }}
              className={`text-left border transition-all cursor-pointer overflow-hidden flex flex-col ${
                isActive
                  ? 'border-[#702D3D] bg-[#303C2B] text-[#FAF6ED]'
                  : 'border-[#E8DDC8] bg-[#FAF6ED] text-[#29271F] hover:border-[#B69A65]'
              }`}
            >
              <div className="aspect-[16/9] w-full overflow-hidden bg-[#E8DDC8]">
                <img
                  src={
                    normalizeLocalCoverUrl(genre.imageUrl) ||
                    COVER_ASSETS.openBooks
                  }
                  alt={genre.name}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="p-4 flex-1 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <h2 className="font-display text-xl font-semibold">
                      {genre.name}
                    </h2>
                    <span
                      className={`text-xs tabular-nums ${
                        isActive ? 'text-[#B69A65]' : 'text-[#777264]'
                      }`}
                    >
                      {count} kitab
                    </span>
                  </div>
                  <p
                    className={`font-editorial text-xs leading-relaxed ${
                      isActive ? 'text-[#E8DDC8]' : 'text-[#777264]'
                    }`}
                  >
                    {genre.description}
                  </p>
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Selected Genre Books */}
      {activeGenre && (
        <section className="pt-8 border-t border-[#B69A65]/40">
          <div className="mb-6">
            <p className="text-xs tracking-[0.16em] uppercase text-[#48583B] mb-1">
              Seçilmiş janr
            </p>
            <h2 className="font-display text-3xl font-semibold text-[#29271F]">
              {activeGenre.name} ({relatedBooks.length})
            </h2>
          </div>

          {relatedBooks.length === 0 ? (
            <div className="bg-[#FAF6ED] border border-[#E8DDC8] p-8 text-center">
              <p className="font-editorial text-sm text-[#777264]">
                Bu janrda hələ ki kitab əlavə edilməyib.
              </p>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-5">
                {relatedBooks.slice(0, limit).map((book) => (
                  <BookCard key={book.id} book={book} />
                ))}
              </div>

              {limit < relatedBooks.length && (
                <div className="mt-8 text-center">
                  <button
                    type="button"
                    onClick={() => setLimit((prev) => prev + 5)}
                    className="px-8 py-3 bg-[#FAF6ED] border border-[#B69A65] text-[#29271F] text-sm font-medium hover:bg-[#48583B] hover:text-[#FAF6ED] hover:border-[#48583B] transition-colors cursor-pointer"
                  >
                    Daha çox göstər
                  </button>
                </div>
              )}
            </>
          )}
        </section>
      )}
    </div>
  );
}
