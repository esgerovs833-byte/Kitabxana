import React, { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { AuthorPortrait } from '../components/AuthorPortrait';
import { BookCard } from '../components/BookCard';

export function AuthorDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const { authors, books } = useStore();
  const [limit, setLimit] = useState(5);

  useEffect(() => {
    setLimit(5);
  }, [slug]);

  const author = useMemo(
    () => authors.find((a) => a.slug === slug || a.id === slug),
    [authors, slug]
  );

  const authorBooks = useMemo(() => {
    if (!author) return [];
    return books.filter((b) => b.authorId === author.id);
  }, [books, author]);

  const relatedAuthors = useMemo(() => {
    if (!author) return [];
    return authors
      .filter(
        (a) =>
          a.id !== author.id &&
          (a.origin === author.origin || a.era === author.era)
      )
      .slice(0, 4);
  }, [authors, author]);

  if (!author) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center">
        <h1 className="font-display text-3xl text-[#29271F] mb-3">
          Müəllif tapılmadı
        </h1>
        <Link
          to="/muellifler"
          className="inline-flex items-center gap-2 px-6 py-2.5 bg-[#48583B] text-[#FAF6ED] text-sm font-medium"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Müəlliflər siyahısına qayıt</span>
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
      <Link
        to="/muellifler"
        className="inline-flex items-center gap-1.5 text-sm text-[#777264] hover:text-[#702D3D] mb-8 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Bütün müəlliflər</span>
      </Link>

      {/* Author Profile Header */}
      <div className="bg-[#FAF6ED] border border-[#B69A65]/55 p-6 sm:p-10 mb-10">
        <div className="flex flex-col md:flex-row gap-8 items-start">
          <AuthorPortrait author={author} size="lg" />
          <div className="flex-1 space-y-4">
            <div>
              <div className="flex flex-wrap items-center gap-2 text-xs text-[#702D3D] font-medium mb-1">
                <span>{author.nationality}</span>
                <span aria-hidden="true">·</span>
                <span>
                  {author.era === 'classic' ? 'Klassik ədəbiyyat' : 'Müasir ədəbiyyat'}
                </span>
                {author.birthYear && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">
                      {author.birthYear}
                      {author.deathYear ? ` – ${author.deathYear}` : ' – günümüz'}
                    </span>
                  </>
                )}
              </div>
              <h1 className="font-display text-4xl sm:text-5xl font-semibold text-[#29271F]">
                {author.fullName}
              </h1>
            </div>

            <p className="font-editorial text-base text-[#29271F]/90 leading-relaxed">
              {author.detailedBio}
            </p>

            {author.famousWorks && author.famousWorks.length > 0 && (
              <div className="pt-2">
                <h2 className="text-xs font-semibold uppercase tracking-[0.14em] text-[#777264] mb-1.5">
                  Məşhur əsərləri
                </h2>
                <p className="font-editorial text-sm text-[#48583B]">
                  {author.famousWorks.join(' · ')}
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Career, Achievements, Style */}
        {(author.literaryCareer || author.achievements || author.literaryStyle) && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-8 mt-8 border-t border-[#E8DDC8]">
            {author.literaryCareer && (
              <div>
                <h3 className="font-display text-xl font-semibold text-[#29271F] mb-2">
                  Ədəbi fəaliyyəti
                </h3>
                <p className="font-editorial text-sm text-[#777264] leading-relaxed">
                  {author.literaryCareer}
                </p>
              </div>
            )}
            {author.achievements && (
              <div>
                <h3 className="font-display text-xl font-semibold text-[#29271F] mb-2">
                  Əsas nailiyyətləri
                </h3>
                <p className="font-editorial text-sm text-[#777264] leading-relaxed">
                  {author.achievements}
                </p>
              </div>
            )}
            {author.literaryStyle && (
              <div>
                <h3 className="font-display text-xl font-semibold text-[#29271F] mb-2">
                  Ədəbi üslubu
                </h3>
                <p className="font-editorial text-sm text-[#777264] leading-relaxed">
                  {author.literaryStyle}
                </p>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Books Available in Store */}
      <section className="mb-14">
        <h2 className="font-display text-3xl font-semibold text-[#29271F] mb-6">
          Mağazamızda mövcud kitabları ({authorBooks.length})
        </h2>
        {authorBooks.length === 0 ? (
          <div className="bg-[#FAF6ED] border border-[#E8DDC8] p-8 text-center">
            <p className="font-editorial text-sm text-[#777264]">
              Hazırda bu müəllifin nəşrləri stokda yenilənir. Tezliklə əlavə olunacaq.
            </p>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-5">
              {authorBooks.slice(0, limit).map((book) => (
                <BookCard key={book.id} book={book} />
              ))}
            </div>

            {limit < authorBooks.length && (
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

      {/* Related Authors */}
      {relatedAuthors.length > 0 && (
        <section>
          <h2 className="font-display text-3xl font-semibold text-[#29271F] mb-6">
            Oxşar dövr və ənənədən müəlliflər
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {relatedAuthors.map((rel) => (
              <Link
                key={rel.id}
                to={`/muellifler/${rel.slug}`}
                className="bg-[#FAF6ED] border border-[#E8DDC8] hover:border-[#B69A65] p-4 flex items-center gap-3.5 transition-colors"
              >
                <AuthorPortrait author={rel} size="sm" />
                <div className="min-w-0">
                  <h3 className="font-display text-lg font-semibold text-[#29271F] truncate">
                    {rel.fullName}
                  </h3>
                  <p className="text-xs text-[#777264] truncate">{rel.nationality}</p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
