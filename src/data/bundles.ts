import { getEffectivePrice } from '../context/StoreContext';
import type { Book, CartItem } from '../types';

export interface BookBundle {
  id: string;
  slug: string;
  title: string;
  kicker: string;
  description: string;
  audience: string;
  discountPercent: number;
  bookIds?: string[];
  genreIds?: string[];
  limit?: number;
}

export const BOOK_BUNDLES: BookBundle[] = [
  {
    id: 'bundle-klassik',
    slug: 'azerbaycan-klassikleri-qizil-desti',
    title: 'Azərbaycan Klassikləri Qızıl Dəsti',
    kicker: 'Milli ədəbi irs',
    description:
      'Əli və Nino, Dəli Kür, Xəmsə və Leyli və Məcnun əsərlərindən ibarət dördcildlik əsas ev kitabxanası.',
    audience: 'Bütün yaşlar',
    discountPercent: 18,
    bookIds: ['book-01', 'book-02', 'book-03', 'book-04'],
  },
  {
    id: 'bundle-abituriyent',
    slug: 'abituriyent-tam-hazirliq-desti',
    title: 'Abituriyent Tam Hazırlıq Dəsti',
    kicker: 'İmtahan və məktəb',
    description:
      'Azərbaycan dili, Riyaziyyat, Ədəbiyyat və Tarix fənləri üzrə əsas hazırlıq və test vəsaitləri bir paketdə.',
    audience: '9–11-ci siniflər',
    discountPercent: 20,
    genreIds: [
      'genre-azerbaycan-dili',
      'genre-riyaziyyat',
      'genre-edebiyyat-tedris',
      'genre-tarix-tedris',
    ],
  },
  {
    id: 'bundle-nagil',
    slug: 'kicik-oxucunun-nagil-xezinesi',
    title: 'Kiçik Oxucunun Nağıl Xəzinəsi',
    kicker: 'Uşaqlar və ailə',
    description:
      'Uşaqların təxəyyülünü zənginləşdirən, illüstrasiyalı 4 sevilən Azərbaycan və dünya nağıl kitabı.',
    audience: '4–10 yaş',
    discountPercent: 18,
    genreIds: ['genre-nagillar'],
    limit: 4,
  },
  {
    id: 'bundle-dunya',
    slug: 'dunya-edebiyyati-sedevrleri-desti',
    title: 'Dünya Ədəbiyyatı Şedevrləri',
    kicker: 'Qızıl rəf',
    description:
      'Dostoyevski, Hüqo, Oruell və Ekzüperinin dünya ədəbiyyatını dəyişən 4 ölməz romanı.',
    audience: 'Klassika sevənlər',
    discountPercent: 16,
    bookIds: ['book-11', 'book-12', 'book-13', 'book-16'],
  },
  {
    id: 'bundle-deqiq',
    slug: 'deqiq-elmler-olimpiada-desti',
    title: 'Dəqiq Elmlər Olimpiada Dəsti',
    kicker: 'STEM və olimpiada',
    description:
      'Fizika, Kimya, Biologiya və İnformatika üzrə dərinləşdirilmiş məsələlər və nəzəriyyə toplusu.',
    audience: 'Tələbə və abituriyent',
    discountPercent: 20,
    genreIds: ['genre-fizika', 'genre-kimya', 'genre-biologiya', 'genre-informatika'],
  },
  {
    id: 'bundle-inkisaf',
    slug: 'dusunce-ve-hediyye-qutusu',
    title: 'Zümrüd Hədiyyə və İnkişaf Qutusu',
    kicker: 'Hədiyyəlik seçim',
    description:
      'Sapiens, Atomik vərdişlər, İnsanın məna axtarışı və Kimyagər kitablarından ibarət ilhamverici dəst.',
    audience: 'Hədiyyəlik paket',
    discountPercent: 15,
    bookIds: ['book-41', 'book-42', 'book-43', 'book-28'],
  },
];

export interface ResolvedBundle {
  bundle: BookBundle;
  books: Book[];
  originalTotal: number;
  bundleTotal: number;
  savings: number;
}

export function resolveBundle(bundle: BookBundle, allBooks: Book[]): ResolvedBundle | null {
  let matched: Book[] = [];

  if (bundle.bookIds && bundle.bookIds.length > 0) {
    matched = bundle.bookIds
      .map((id) => allBooks.find((b) => b.id === id))
      .filter((b): b is Book => Boolean(b));
  } else if (bundle.genreIds && bundle.genreIds.length > 0) {
    if (bundle.genreIds.length === 1) {
      matched = allBooks
        .filter((b) => b.genreId === bundle.genreIds![0] && b.stock > 0)
        .slice(0, bundle.limit ?? 4);
    } else {
      matched = bundle.genreIds
        .map((gid) => allBooks.find((b) => b.genreId === gid && b.stock > 0) || allBooks.find((b) => b.genreId === gid))
        .filter((b): b is Book => Boolean(b));
    }
  }

  if (matched.length < 2) return null;

  const originalTotal = Number(
    matched.reduce((sum, b) => sum + getEffectivePrice(b), 0).toFixed(2)
  );
  const bundleTotal = Number(
    (originalTotal * (1 - bundle.discountPercent / 100)).toFixed(2)
  );
  const savings = Number((originalTotal - bundleTotal).toFixed(2));

  return {
    bundle,
    books: matched,
    originalTotal,
    bundleTotal,
    savings,
  };
}

export interface CartBundleDiscount {
  appliedBundles: Array<{ title: string; discountAmount: number; discountPercent: number }>;
  totalBundleDiscount: number;
}

export function detectCartBundleDiscounts(
  cart: CartItem[],
  allBooks: Book[]
): CartBundleDiscount {
  if (cart.length < 2 || allBooks.length === 0) {
    return { appliedBundles: [], totalBundleDiscount: 0 };
  }

  const cartQtyMap = new Map<string, number>();
  for (const item of cart) {
    cartQtyMap.set(item.bookId, (cartQtyMap.get(item.bookId) || 0) + item.quantity);
  }

  const appliedBundles: Array<{ title: string; discountAmount: number; discountPercent: number }> = [];
  let totalBundleDiscount = 0;

  for (const def of BOOK_BUNDLES) {
    const resolved = resolveBundle(def, allBooks);
    if (!resolved) continue;
    const hasAllBooks = resolved.books.every((b) => (cartQtyMap.get(b.id) || 0) >= 1);
    if (hasAllBooks) {
      appliedBundles.push({
        title: resolved.bundle.title,
        discountAmount: resolved.savings,
        discountPercent: resolved.bundle.discountPercent,
      });
      totalBundleDiscount += resolved.savings;
    }
  }

  return {
    appliedBundles,
    totalBundleDiscount: Number(totalBundleDiscount.toFixed(2)),
  };
}
