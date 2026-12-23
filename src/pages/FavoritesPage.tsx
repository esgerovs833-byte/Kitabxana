import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Heart } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { BookCard } from '../components/BookCard';

export function FavoritesPage() {
  const { books, favorites } = useStore();

  const favoriteBooks = useMemo(
    () => books.filter((b) => favorites.includes(b.id)),
    [books, favorites]
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
      <div className="pb-6 mb-8 border-b border-[#B69A65]/40">
        <p className="text-xs tracking-[0.18em] uppercase text-[#702D3D] mb-1">
          Şəxsi siyahım
        </p>
        <h1 className="font-display text-4xl sm:text-5xl font-semibold text-[#29271F]">
          Seçilmişlər ({favoriteBooks.length})
        </h1>
        <p className="font-editorial text-sm text-[#777264] mt-2">
          Sonradan oxumaq və ya sifariş etmək üçün bəyəndiyiniz kitablar.
        </p>
      </div>

      {favoriteBooks.length === 0 ? (
        <div className="bg-[#FAF6ED] border border-[#E8DDC8] p-12 text-center max-w-xl mx-auto">
          <Heart className="w-8 h-8 text-[#702D3D] mx-auto mb-3 opacity-80" />
          <h2 className="font-display text-2xl font-semibold text-[#29271F] mb-2">
            Seçilmişlər siyahınız boşdur
          </h2>
          <p className="font-editorial text-sm text-[#777264] mb-6">
            Kataloqumuzu gəzərək sevdiyiniz kitabları ürək işarəsi ilə bura əlavə edə bilərsiniz.
          </p>
          <Link
            to="/kitablar"
            className="inline-block px-6 py-2.5 bg-[#48583B] text-[#FAF6ED] text-sm font-medium hover:bg-[#303C2B] transition-colors"
          >
            Kitabları kəşf et
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-5">
          {favoriteBooks.map((book) => (
            <BookCard key={book.id} book={book} />
          ))}
        </div>
      )}
    </div>
  );
}
