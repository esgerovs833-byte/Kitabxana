import React, { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Search } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { BookCard } from '../components/BookCard';

export function PublishersPage() {
  const { slug } = useParams<{ slug?: string }>();
  const { publishers, books } = useStore();
  const [search, setSearch] = useState('');
  const [limit, setLimit] = useState(5);

  useEffect(() => {
    setLimit(5);
  }, [slug]);

  const bookCountByPub = useMemo(() => {
    const map = new Map<string, number>();
    for (const b of books) {
      map.set(b.publisherId, (map.get(b.publisherId) ?? 0) + 1);
    }
    return map;
  }, [books]);

  const activePublisher = useMemo(() => {
    if (!slug) return null;
    return publishers.find((p) => p.slug === slug || p.id === slug) || null;
  }, [publishers, slug]);

  const filteredPublishers = useMemo(() => {
    const q = search.trim().toLowerCase();
    return publishers.filter((p) => {
      if (!q) return true;
      return `${p.name} ${p.country} ${p.description}`.toLowerCase().includes(q);
    });
  }, [publishers, search]);

  if (slug && activePublisher) {
    const pubBooks = books.filter((b) => b.publisherId === activePublisher.id);
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
        <Link
          to="/nesriyyatlar"
          className="inline-flex items-center gap-1.5 text-sm text-[#777264] hover:text-[#702D3D] mb-8"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Bütün nəşriyyatlar</span>
        </Link>

        <div className="bg-[#FAF6ED] border border-[#B69A65]/55 p-6 sm:p-10 mb-10 flex flex-col md:flex-row gap-6 items-start">
          <div className="w-20 h-20 border border-[#B69A65] bg-[#303C2B] text-[#B69A65] font-display font-semibold text-3xl flex items-center justify-center shrink-0">
            {activePublisher.monogram || activePublisher.name.slice(0, 2).toUpperCase()}
          </div>
          <div className="space-y-2">
            <p className="text-xs text-[#702D3D] font-medium">
              {activePublisher.country}
              {activePublisher.foundedYear ? ` · Təsis ili: ${activePublisher.foundedYear}` : ''}
            </p>
            <h1 className="font-display text-4xl font-semibold text-[#29271F]">
              {activePublisher.name}
            </h1>
            <p className="font-editorial text-sm sm:text-base text-[#777264] leading-relaxed max-w-3xl">
              {activePublisher.description}
            </p>
          </div>
        </div>

        <h2 className="font-display text-3xl font-semibold text-[#29271F] mb-6">
          Nəşriyyatın kitabları ({pubBooks.length})
        </h2>

        {pubBooks.length === 0 ? (
          <div className="bg-[#FAF6ED] border border-[#E8DDC8] p-8 text-center">
            <p className="font-editorial text-sm text-[#777264]">
              Bu nəşriyyatdan hazırda kataloqda kitab yoxdur.
            </p>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-5">
              {pubBooks.slice(0, limit).map((book) => (
                <BookCard key={book.id} book={book} />
              ))}
            </div>

            {limit < pubBooks.length && (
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
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
      <div className="pb-6 mb-8 border-b border-[#B69A65]/40">
        <p className="text-xs tracking-[0.18em] uppercase text-[#48583B] mb-1">
          Nəşr evləri
        </p>
        <h1 className="font-display text-4xl sm:text-5xl font-semibold text-[#29271F]">
          Nəşriyyatlar
        </h1>
        <p className="font-editorial text-sm text-[#777264] mt-2">
          Azərbaycan və dünyanın aparıcı klassik və müasir nəşriyyatları.
        </p>
      </div>

      <div className="relative max-w-md mb-8">
        <Search className="w-4 h-4 text-[#777264] absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Nəşriyyat və ya ölkə axtarın..."
          className="w-full pl-10 pr-4 py-2.5 bg-[#FAF6ED] border border-[#B69A65]/60 text-sm text-[#29271F] focus:outline-none focus:border-[#48583B]"
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredPublishers.map((pub) => {
          const count = bookCountByPub.get(pub.id) ?? 0;
          return (
            <Link
              key={pub.id}
              to={`/nesriyyatlar/${pub.slug}`}
              className="group bg-[#FAF6ED] border border-[#E8DDC8] hover:border-[#B69A65] p-6 flex flex-col justify-between transition-colors"
            >
              <div>
                <div className="flex items-center gap-4 mb-4">
                  <div className="w-14 h-14 border border-[#B69A65] bg-[#303C2B] text-[#B69A65] font-display font-semibold text-xl flex items-center justify-center shrink-0">
                    {pub.monogram || pub.name.slice(0, 2).toUpperCase()}
                  </div>
                  <div>
                    <h2 className="font-display text-2xl font-semibold text-[#29271F] group-hover:text-[#702D3D] transition-colors">
                      {pub.name}
                    </h2>
                    <p className="text-xs text-[#777264]">
                      {pub.country}
                      {pub.foundedYear ? ` · ${pub.foundedYear}` : ''}
                    </p>
                  </div>
                </div>
                <p className="font-editorial text-sm text-[#777264] leading-relaxed">
                  {pub.description}
                </p>
              </div>
              <div className="pt-4 mt-4 border-t border-[#E8DDC8] flex items-center justify-between text-xs font-medium">
                <span className="text-[#48583B] tabular-nums">
                  {count} kitab mövcuddur
                </span>
                <span className="text-[#702D3D]">Nəşrlərə bax →</span>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
