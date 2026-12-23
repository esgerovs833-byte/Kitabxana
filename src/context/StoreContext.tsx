import React, { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  onSnapshot,
  orderBy,
  query,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import {
  ADMIN_EMAIL,
  auth,
  db,
  googleAuthProvider,
  handleFirestoreError,
  OperationType,
  testConnection,
} from '../lib/firebase';
import { INITIAL_AUTHORS } from '../data/authors';
import { INITIAL_BOOKS } from '../data/books';
import { isBundledCoverUrl } from '../data/coverAssets';
import {
  INITIAL_CATEGORIES,
  INITIAL_COLLECTIONS,
  INITIAL_GENRES,
  INITIAL_PUBLISHERS,
  INITIAL_QUOTES,
  INITIAL_SETTINGS,
} from '../data/taxonomy';
import { detectCartBundleDiscounts } from '../data/bundles';
import {
  consumeGiftCardBalance,
  evaluatePromoOrGiftCode,
} from '../data/promotions';
import type {
  Author,
  Book,
  CartItem,
  Category,
  CuratedCollection,
  Genre,
  LiteraryQuote,
  Order,
  OrderStatus,
  Publisher,
  Review,
  SiteSettings,
  UserProfile,
} from '../types';

interface StoreContextValue {
  user: User | null;
  authReady: boolean;
  isAdmin: boolean;
  userProfile: UserProfile | null;
  loginWithGoogle: () => Promise<void>;
  logout: () => Promise<void>;
  updateUserProfile: (data: Partial<UserProfile>) => Promise<void>;

  books: Book[];
  authors: Author[];
  publishers: Publisher[];
  genres: Genre[];
  categories: Category[];
  collections: CuratedCollection[];
  quotes: LiteraryQuote[];
  settings: SiteSettings;
  catalogSynced: boolean;

  favorites: string[];
  toggleFavorite: (bookId: string) => Promise<void>;
  isFavorite: (bookId: string) => boolean;

  cart: CartItem[];
  addToCart: (bookId: string, quantity?: number) => Promise<void>;
  addBundleToCart: (bookIds: string[], bundleTitle?: string) => Promise<void>;
  updateCartQty: (bookId: string, quantity: number) => Promise<void>;
  removeFromCart: (bookId: string) => Promise<void>;
  clearCart: () => Promise<void>;
  cartCount: number;
  cartSubtotal: number;
  appliedPromoCode: string;
  setAppliedPromoCode: (code: string) => void;

  myOrders: Order[];
  allOrders: Order[];
  allUsers: UserProfile[];
  reviews: Review[];
  placeOrder: (input: {
    customerName: string;
    phone: string;
    email: string;
    city: string;
    address: string;
    note?: string;
    paymentMethod: 'cash' | 'card';
    promoCode?: string;
  }) => Promise<Order>;
  updateOrderStatus: (orderId: string, status: OrderStatus) => Promise<void>;
  submitReview: (bookId: string, rating: number, comment: string) => Promise<void>;
  subscribeNewsletter: (email: string) => Promise<void>;

  // Admin CRUD
  seedCatalogToFirestore: () => Promise<void>;
  saveBook: (book: Book) => Promise<void>;
  deleteBook: (bookId: string) => Promise<void>;
  saveAuthor: (author: Author) => Promise<void>;
  deleteAuthor: (authorId: string) => Promise<void>;
  savePublisher: (publisher: Publisher) => Promise<void>;
  deletePublisher: (publisherId: string) => Promise<void>;
  saveGenre: (genre: Genre) => Promise<void>;
  deleteGenre: (genreId: string) => Promise<void>;
  saveCategory: (category: Category) => Promise<void>;
  deleteCategory: (categoryId: string) => Promise<void>;
  saveCollection: (col: CuratedCollection) => Promise<void>;
  deleteCollection: (colId: string) => Promise<void>;
  saveQuote: (quote: LiteraryQuote) => Promise<void>;
  deleteQuote: (quoteId: string) => Promise<void>;
  saveSettings: (nextSettings: SiteSettings) => Promise<void>;

  toast: { message: string; type: 'success' | 'info' | 'error' } | null;
  showToast: (message: string, type?: 'success' | 'info' | 'error') => void;
}

const StoreContext = createContext<StoreContextValue | undefined>(undefined);

const LS_FAVORITES_KEY = 'kitabora_favorites_v1';
const LS_CART_KEY = 'kitabora_cart_v1';
const LS_ORDERS_KEY = 'kitabora_guest_orders_v1';

function readLocalJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeLocalJson<T>(key: string, value: T) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore storage quota errors
  }
}

export function getEffectivePrice(book: Book): number {
  const discount = book.discountPercent ?? 0;
  if (discount <= 0) return Number(book.price.toFixed(2));
  return Number((book.price * (1 - discount / 100)).toFixed(2));
}

function stripUndefined<T extends Record<string, unknown>>(obj: T): Record<string, unknown> {
  const clean: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(obj)) {
    if (v !== undefined) clean[k] = v;
  }
  return clean;
}

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isAdminDoc, setIsAdminDoc] = useState(false);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);

  const [books, setBooks] = useState<Book[]>(INITIAL_BOOKS);
  const [authors, setAuthors] = useState<Author[]>(INITIAL_AUTHORS);
  const [publishers, setPublishers] = useState<Publisher[]>(INITIAL_PUBLISHERS);
  const [genres, setGenres] = useState<Genre[]>(INITIAL_GENRES);
  const [categories, setCategories] = useState<Category[]>(INITIAL_CATEGORIES);
  const [collections, setCollections] = useState<CuratedCollection[]>(INITIAL_COLLECTIONS);
  const [quotes, setQuotes] = useState<LiteraryQuote[]>(INITIAL_QUOTES);
  const [settings, setSettings] = useState<SiteSettings>(INITIAL_SETTINGS);
  const [catalogSynced, setCatalogSynced] = useState(false);

  const [favorites, setFavorites] = useState<string[]>(() =>
    readLocalJson<string[]>(LS_FAVORITES_KEY, [])
  );
  const [cart, setCart] = useState<CartItem[]>(() =>
    readLocalJson<CartItem[]>(LS_CART_KEY, [])
  );
  const [myOrders, setMyOrders] = useState<Order[]>(() =>
    readLocalJson<Order[]>(LS_ORDERS_KEY, [])
  );
  const [allOrders, setAllOrders] = useState<Order[]>([]);
  const [allUsers, setAllUsers] = useState<UserProfile[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [appliedPromoCode, setAppliedPromoCode] = useState<string>('');

  const [toast, setToast] = useState<{
    message: string;
    type: 'success' | 'info' | 'error';
  } | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const showToast = (message: string, type: 'success' | 'info' | 'error' = 'success') => {
    setToast({ message, type });
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(null), 3200);
  };

  const isAdmin = Boolean(
    user &&
      ((user.email === ADMIN_EMAIL && user.emailVerified) || isAdminDoc)
  );

  useEffect(() => {
    testConnection();
  }, []);

  // Auth listener
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      setAuthReady(true);

      if (!currentUser) {
        setIsAdminDoc(false);
        setUserProfile(null);
        setAllOrders([]);
        setAllUsers([]);
        setFavorites(readLocalJson<string[]>(LS_FAVORITES_KEY, []));
        setCart(readLocalJson<CartItem[]>(LS_CART_KEY, []));
        setMyOrders(readLocalJson<Order[]>(LS_ORDERS_KEY, []));
        return;
      }

      try {
        const adminSnap = await getDoc(doc(db, 'admins', currentUser.uid));
        setIsAdminDoc(adminSnap.exists());
      } catch {
        setIsAdminDoc(false);
      }

      // Ensure user profile exists and merge guest cart/favorites
      try {
        const userRef = doc(db, 'users', currentUser.uid);
        const profileSnap = await getDoc(userRef);
        if (!profileSnap.exists()) {
          const initialProfile: UserProfile = {
            uid: currentUser.uid,
            email: currentUser.email || '',
            displayName: currentUser.displayName || 'Oxucu',
            createdAt: new Date().toISOString(),
          };
          await setDoc(userRef, stripUndefined(initialProfile as unknown as Record<string, unknown>));
          setUserProfile(initialProfile);
        } else {
          setUserProfile(profileSnap.data() as UserProfile);
        }

        // Merge local favorites
        const localFavs = readLocalJson<string[]>(LS_FAVORITES_KEY, []);
        for (const bookId of localFavs) {
          await setDoc(
            doc(db, 'users', currentUser.uid, 'favorites', bookId),
            { bookId, addedAt: new Date().toISOString() },
            { merge: true }
          );
        }

        // Merge local cart
        const localCart = readLocalJson<CartItem[]>(LS_CART_KEY, []);
        for (const item of localCart) {
          await setDoc(
            doc(db, 'users', currentUser.uid, 'cart', item.bookId),
            {
              bookId: item.bookId,
              quantity: Math.min(99, Math.max(1, item.quantity)),
              updatedAt: new Date().toISOString(),
            },
            { merge: true }
          );
        }
      } catch (err) {
        console.error('Profil sinxronizasiya xətası:', err);
      }
    });
    return () => unsub();
  }, []);

  // Public catalog real-time subscriptions
  useEffect(() => {
    const unsubs: Array<() => void> = [];

    const REQUIRED_LANGUAGES = [
      'İngilis dili',
      'Türk dili',
      'Rus dili',
      'Fransız dili',
      'Alman dili',
    ];

    const SUBJECT_GENRE_IDS = new Set([
      'genre-nagillar',
      'genre-azerbaycan-dili',
      'genre-riyaziyyat',
      'genre-edebiyyat-tedris',
      'genre-ingilis-dili',
      'genre-tarix-tedris',
      'genre-cografiya',
      'genre-fizika',
      'genre-kimya',
      'genre-biologiya',
      'genre-informatika',
      'genre-rus-dili',
    ]);

    const getMissingBundledBooks = (dbBooks: Book[]) => {
      const counts = new Map<string, number>();
      for (const b of dbBooks) {
        if (b.language) counts.set(b.language, (counts.get(b.language) || 0) + 1);
      }
      const existingIds = new Set(dbBooks.map((b) => b.id));
      const needsForeign = REQUIRED_LANGUAGES.some((lang) => (counts.get(lang) || 0) < 20);
      const needsSubjects =
        !existingIds.has('book-170') ||
        !existingIds.has('book-200') ||
        !existingIds.has('book-630') ||
        !existingIds.has('book-700') ||
        !existingIds.has('book-1500');

      if (!needsForeign && !needsSubjects) return [];

      return INITIAL_BOOKS.filter((b) => {
        if (existingIds.has(b.id)) return false;
        const isSubjectOrTale = SUBJECT_GENRE_IDS.has(b.genreId);
        if (needsSubjects && isSubjectOrTale) return true;
        if (needsForeign && b.language !== 'Azərbaycan dili') return true;
        return false;
      });
    };

    unsubs.push(
      onSnapshot(
        collection(db, 'books'),
        (snap) => {
          if (!snap.empty) {
            const bundledById = new Map(INITIAL_BOOKS.map((b) => [b.id, b]));
            const list = snap.docs.map((d) => {
              const data = d.data() as Book;
              const bundled = bundledById.get(data.id);
              if (bundled) {
                const isSubjectBook = SUBJECT_GENRE_IDS.has(bundled.genreId);
                if (isSubjectBook && (!data.coverUrl || isBundledCoverUrl(data.coverUrl))) {
                  if (bundled.coverUrl) {
                    return { ...data, coverUrl: bundled.coverUrl };
                  }
                  const withoutCover: Book = { ...data };
                  delete withoutCover.coverUrl;
                  return withoutCover;
                }
                if (!data.coverUrl && bundled.coverUrl) {
                  return { ...data, coverUrl: bundled.coverUrl };
                }
              }
              return data;
            });
            const missingBooks = getMissingBundledBooks(list);
            setBooks(missingBooks.length > 0 ? [...list, ...missingBooks] : list);
            setCatalogSynced(true);
          }
        },
        (err) => console.warn('Books snapshot:', err.message)
      )
    );

    unsubs.push(
      onSnapshot(
        collection(db, 'authors'),
        (snap) => {
          if (!snap.empty) {
            const list = snap.docs.map((d) => d.data() as Author);
            const existingIds = new Set(list.map((a) => a.id));
            const missingAuthors = INITIAL_AUTHORS.filter((a) => !existingIds.has(a.id));
            setAuthors(missingAuthors.length > 0 ? [...list, ...missingAuthors] : list);
          }
        },
        (err) => console.warn('Authors snapshot:', err.message)
      )
    );

    unsubs.push(
      onSnapshot(
        collection(db, 'publishers'),
        (snap) => {
          if (!snap.empty) {
            setPublishers(snap.docs.map((d) => d.data() as Publisher));
          }
        },
        (err) => console.warn('Publishers snapshot:', err.message)
      )
    );

    unsubs.push(
      onSnapshot(
        collection(db, 'genres'),
        (snap) => {
          if (!snap.empty) {
            const list = snap.docs.map((d) => d.data() as Genre);
            const existingIds = new Set(list.map((g) => g.id));
            const missingGenres = INITIAL_GENRES.filter((g) => !existingIds.has(g.id));
            setGenres(missingGenres.length > 0 ? [...list, ...missingGenres] : list);
          }
        },
        (err) => console.warn('Genres snapshot:', err.message)
      )
    );

    unsubs.push(
      onSnapshot(
        collection(db, 'categories'),
        (snap) => {
          if (!snap.empty) {
            const list = snap.docs.map((d) => d.data() as Category);
            const existingIds = new Set(list.map((c) => c.id));
            const missingCategories = INITIAL_CATEGORIES.filter((c) => !existingIds.has(c.id));
            const merged = missingCategories.length > 0 ? [...list, ...missingCategories] : list;
            merged.sort((a, b) => (a.order ?? 99) - (b.order ?? 99));
            setCategories(merged);
          }
        },
        (err) => console.warn('Categories snapshot:', err.message)
      )
    );

    unsubs.push(
      onSnapshot(
        collection(db, 'collections'),
        (snap) => {
          if (!snap.empty) {
            const list = snap.docs.map((d) => d.data() as CuratedCollection);
            list.sort((a, b) => (a.order ?? 99) - (b.order ?? 99));
            setCollections(list);
          }
        },
        (err) => console.warn('Collections snapshot:', err.message)
      )
    );

    unsubs.push(
      onSnapshot(
        collection(db, 'quotes'),
        (snap) => {
          if (!snap.empty) {
            setQuotes(snap.docs.map((d) => d.data() as LiteraryQuote));
          }
        },
        (err) => console.warn('Quotes snapshot:', err.message)
      )
    );

    unsubs.push(
      onSnapshot(
        doc(db, 'settings', 'storefront'),
        (snap) => {
          if (snap.exists()) {
            setSettings(snap.data() as SiteSettings);
          }
        },
        (err) => console.warn('Settings snapshot:', err.message)
      )
    );

    unsubs.push(
      onSnapshot(
        query(collection(db, 'reviews'), orderBy('createdAt', 'desc')),
        (snap) => {
          setReviews(snap.docs.map((d) => ({ ...(d.data() as Review), id: d.id })));
        },
        (err) => console.warn('Reviews snapshot:', err.message)
      )
    );

    return () => unsubs.forEach((u) => u());
  }, []);

  // User-specific subscriptions (favorites, cart, orders)
  useEffect(() => {
    if (!authReady || !user) return;

    const unsubFav = onSnapshot(
      collection(db, 'users', user.uid, 'favorites'),
      (snap) => {
        const ids = snap.docs.map((d) => d.id);
        setFavorites(ids);
        writeLocalJson(LS_FAVORITES_KEY, ids);
      },
      (error) => handleFirestoreError(error, OperationType.LIST, `users/${user.uid}/favorites`)
    );

    const unsubCart = onSnapshot(
      collection(db, 'users', user.uid, 'cart'),
      (snap) => {
        const items = snap.docs.map((d) => d.data() as CartItem);
        setCart(items);
        writeLocalJson(LS_CART_KEY, items);
      },
      (error) => handleFirestoreError(error, OperationType.LIST, `users/${user.uid}/cart`)
    );

    const unsubOrders = onSnapshot(
      query(collection(db, 'orders'), where('userId', '==', user.uid)),
      (snap) => {
        const list = snap.docs.map((d) => ({ ...(d.data() as Order), id: d.id }));
        list.sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
        setMyOrders(list);
      },
      (error) => handleFirestoreError(error, OperationType.LIST, 'orders')
    );

    return () => {
      unsubFav();
      unsubCart();
      unsubOrders();
    };
  }, [authReady, user]);

  // Admin subscriptions & automatic initial seed if Firestore empty
  useEffect(() => {
    if (!authReady || !isAdmin) return;

    let cancelled = false;
    (async () => {
      try {
        const existingBooks = await getDocs(collection(db, 'books'));
        if (cancelled) return;
        if (existingBooks.empty) {
          await seedCatalogToFirestore();
        } else {
          const docs = existingBooks.docs.map((d) => d.data() as Book);
          const existingIds = new Set(docs.map((b) => b.id));
          const langCounts = new Map<string, number>();
          for (const b of docs) {
            if (b.language) langCounts.set(b.language, (langCounts.get(b.language) || 0) + 1);
          }
          const needsForeignSeed = [
            'İngilis dili',
            'Türk dili',
            'Rus dili',
            'Fransız dili',
            'Alman dili',
          ].some((lang) => (langCounts.get(lang) || 0) < 20);
          const needsSubjectSeed =
            !existingIds.has('book-170') ||
            !existingIds.has('book-200') ||
            !existingIds.has('book-630') ||
            !existingIds.has('book-700') ||
            !existingIds.has('book-1500');
          const bundledById = new Map(INITIAL_BOOKS.map((b) => [b.id, b]));
          const needsCoverBackfill = docs.some((b) => {
            const bundled = bundledById.get(b.id);
            if (!bundled) return false;
            if (!b.coverUrl && Boolean(bundled.coverUrl)) return true;
            if (isBundledCoverUrl(b.coverUrl) && b.coverUrl !== bundled.coverUrl) return true;
            return false;
          });

          if (needsForeignSeed || needsSubjectSeed || needsCoverBackfill) {
            const toSyncEntries: Array<{ col: string; id: string; data: Record<string, unknown> }> = [];
            if (needsForeignSeed || needsSubjectSeed) {
              const subjectGenreSet = new Set([
                'genre-nagillar',
                'genre-azerbaycan-dili',
                'genre-riyaziyyat',
                'genre-edebiyyat-tedris',
                'genre-ingilis-dili',
                'genre-tarix-tedris',
                'genre-cografiya',
                'genre-fizika',
                'genre-kimya',
                'genre-biologiya',
                'genre-informatika',
                'genre-rus-dili',
              ]);
              const missingBooks = INITIAL_BOOKS.filter((b) => {
                if (existingIds.has(b.id)) return false;
                const isSubjectOrTale = subjectGenreSet.has(b.genreId);
                if (needsSubjectSeed && isSubjectOrTale) return true;
                if (needsForeignSeed && b.language !== 'Azərbaycan dili') return true;
                return false;
              });

              for (const b of missingBooks) {
                toSyncEntries.push({ col: 'books', id: b.id, data: b as unknown as Record<string, unknown> });
              }
            }

            // Synchronize coverUrl onto already-seeded books needing unique covers
            for (const existingBook of docs) {
              const bundled = bundledById.get(existingBook.id);
              if (!bundled) continue;
              const shouldSetBundled = !existingBook.coverUrl && Boolean(bundled.coverUrl);
              const shouldReplaceStaleLocal =
                isBundledCoverUrl(existingBook.coverUrl) && existingBook.coverUrl !== bundled.coverUrl;
              if (shouldSetBundled || shouldReplaceStaleLocal) {
                if (bundled.coverUrl) {
                  toSyncEntries.push({
                    col: 'books',
                    id: existingBook.id,
                    data: { ...existingBook, coverUrl: bundled.coverUrl } as unknown as Record<string, unknown>,
                  });
                } else {
                  const withoutCover: Book = { ...existingBook };
                  delete withoutCover.coverUrl;
                  toSyncEntries.push({
                    col: 'books',
                    id: existingBook.id,
                    data: withoutCover as unknown as Record<string, unknown>,
                  });
                }
              }
            }

            if (needsSubjectSeed) {
              const existingAuthors = await getDocs(collection(db, 'authors'));
              const authorIds = new Set(existingAuthors.docs.map((d) => d.id));
              for (const a of INITIAL_AUTHORS) {
                if (!authorIds.has(a.id)) {
                  toSyncEntries.push({ col: 'authors', id: a.id, data: a as unknown as Record<string, unknown> });
                }
              }

              const existingGenres = await getDocs(collection(db, 'genres'));
              const genreIds = new Set(existingGenres.docs.map((d) => d.id));
              for (const g of INITIAL_GENRES) {
                if (!genreIds.has(g.id)) {
                  toSyncEntries.push({ col: 'genres', id: g.id, data: g as unknown as Record<string, unknown> });
                }
              }

              const existingCategories = await getDocs(collection(db, 'categories'));
              const catIds = new Set(existingCategories.docs.map((d) => d.id));
              for (const c of INITIAL_CATEGORIES) {
                if (!catIds.has(c.id)) {
                  toSyncEntries.push({ col: 'categories', id: c.id, data: c as unknown as Record<string, unknown> });
                }
              }
            }

            if (toSyncEntries.length > 0 && !cancelled) {
              await commitBatches(toSyncEntries);
            }
          }
        }
      } catch (err) {
        console.warn('Admin auto-seed check:', err);
      }
    })();

    const unsubAllOrders = onSnapshot(
      collection(db, 'orders'),
      (snap) => {
        const list = snap.docs.map((d) => ({ ...(d.data() as Order), id: d.id }));
        list.sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
        setAllOrders(list);
      },
      (error) => handleFirestoreError(error, OperationType.LIST, 'orders')
    );

    const unsubUsers = onSnapshot(
      collection(db, 'users'),
      (snap) => {
        setAllUsers(snap.docs.map((d) => d.data() as UserProfile));
      },
      (error) => handleFirestoreError(error, OperationType.LIST, 'users')
    );

    return () => {
      cancelled = true;
      unsubAllOrders();
      unsubUsers();
    };
  }, [authReady, isAdmin]);

  const loginWithGoogle = async () => {
    try {
      await signInWithPopup(auth, googleAuthProvider);
      showToast('Hesabınıza uğurla daxil oldunuz.');
    } catch (err: any) {
      showToast('Daxil olmaq mümkün olmadı. Yenidən cəhd edin.', 'error');
      throw err;
    }
  };

  const logout = async () => {
    await signOut(auth);
    showToast('Hesabdan çıxış edildi.', 'info');
  };

  const updateUserProfile = async (data: Partial<UserProfile>) => {
    if (!user) return;
    const path = `users/${user.uid}`;
    try {
      const payload = stripUndefined({
        displayName: data.displayName ?? userProfile?.displayName ?? user.displayName ?? '',
        phone: data.phone ?? userProfile?.phone ?? '',
        city: data.city ?? userProfile?.city ?? '',
        address: data.address ?? userProfile?.address ?? '',
      });
      await updateDoc(doc(db, 'users', user.uid), payload);
      setUserProfile((prev) => (prev ? { ...prev, ...payload } : null));
      showToast('Profil məlumatlarınız yeniləndi.');
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, path);
    }
  };

  const isFavorite = (bookId: string) => favorites.includes(bookId);

  const toggleFavorite = async (bookId: string) => {
    const exists = favorites.includes(bookId);
    const next = exists ? favorites.filter((id) => id !== bookId) : [...favorites, bookId];
    setFavorites(next);
    writeLocalJson(LS_FAVORITES_KEY, next);

    if (user) {
      const path = `users/${user.uid}/favorites/${bookId}`;
      try {
        if (exists) {
          await deleteDoc(doc(db, 'users', user.uid, 'favorites', bookId));
        } else {
          await setDoc(doc(db, 'users', user.uid, 'favorites', bookId), {
            bookId,
            addedAt: new Date().toISOString(),
          });
        }
      } catch (error) {
        handleFirestoreError(error, exists ? OperationType.DELETE : OperationType.CREATE, path);
      }
    }

    showToast(
      exists ? 'Kitab seçilmişlərdən çıxarıldı.' : 'Kitab seçilmişlərə əlavə olundu.',
      exists ? 'info' : 'success'
    );
  };

  const addToCart = async (bookId: string, quantity = 1) => {
    const existingItem = cart.find((c) => c.bookId === bookId);
    const nextQty = Math.min(99, (existingItem?.quantity ?? 0) + quantity);
    const nextCart = existingItem
      ? cart.map((c) => (c.bookId === bookId ? { ...c, quantity: nextQty } : c))
      : [...cart, { bookId, quantity: nextQty, updatedAt: new Date().toISOString() }];

    setCart(nextCart);
    writeLocalJson(LS_CART_KEY, nextCart);

    if (user) {
      const path = `users/${user.uid}/cart/${bookId}`;
      try {
        await setDoc(doc(db, 'users', user.uid, 'cart', bookId), {
          bookId,
          quantity: nextQty,
          updatedAt: new Date().toISOString(),
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, path);
      }
    }

    showToast('Kitab səbətə əlavə olundu.');
  };

  const addBundleToCart = async (bookIds: string[], bundleTitle?: string) => {
    const uniqueIds = Array.from(new Set(bookIds));
    if (uniqueIds.length === 0) return;

    const now = new Date().toISOString();
    const updatedMap = new Map<string, CartItem>();
    for (const c of cart) {
      updatedMap.set(c.bookId, { ...c });
    }

    const touchedIds: string[] = [];
    for (const bookId of uniqueIds) {
      const existingItem = updatedMap.get(bookId);
      const nextQty = existingItem ? existingItem.quantity : 1;
      updatedMap.set(bookId, { bookId, quantity: nextQty, updatedAt: now });
      touchedIds.push(bookId);
    }

    const nextCart = Array.from(updatedMap.values());
    setCart(nextCart);
    writeLocalJson(LS_CART_KEY, nextCart);

    if (user) {
      for (const bookId of touchedIds) {
        const item = updatedMap.get(bookId);
        if (!item) continue;
        const path = `users/${user.uid}/cart/${bookId}`;
        try {
          await setDoc(doc(db, 'users', user.uid, 'cart', bookId), {
            bookId,
            quantity: item.quantity,
            updatedAt: now,
          });
        } catch (error) {
          handleFirestoreError(error, OperationType.WRITE, path);
        }
      }
    }

    showToast(
      bundleTitle
        ? `“${bundleTitle}” dəsti səbətə əlavə edildi!`
        : 'Kitab dəsti səbətə əlavə edildi!'
    );
  };

  const updateCartQty = async (bookId: string, quantity: number) => {
    if (quantity <= 0) {
      await removeFromCart(bookId);
      return;
    }
    const clamped = Math.min(99, Math.max(1, quantity));
    const nextCart = cart.map((c) =>
      c.bookId === bookId ? { ...c, quantity: clamped, updatedAt: new Date().toISOString() } : c
    );
    setCart(nextCart);
    writeLocalJson(LS_CART_KEY, nextCart);

    if (user) {
      const path = `users/${user.uid}/cart/${bookId}`;
      try {
        await updateDoc(doc(db, 'users', user.uid, 'cart', bookId), {
          quantity: clamped,
          updatedAt: new Date().toISOString(),
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, path);
      }
    }
  };

  const removeFromCart = async (bookId: string) => {
    const nextCart = cart.filter((c) => c.bookId !== bookId);
    setCart(nextCart);
    writeLocalJson(LS_CART_KEY, nextCart);

    if (user) {
      const path = `users/${user.uid}/cart/${bookId}`;
      try {
        await deleteDoc(doc(db, 'users', user.uid, 'cart', bookId));
      } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, path);
      }
    }
    showToast('Məhsul səbətdən silindi.', 'info');
  };

  const clearCart = async () => {
    const prev = [...cart];
    setCart([]);
    writeLocalJson(LS_CART_KEY, []);

    if (user) {
      for (const item of prev) {
        const path = `users/${user.uid}/cart/${item.bookId}`;
        try {
          await deleteDoc(doc(db, 'users', user.uid, 'cart', item.bookId));
        } catch (error) {
          handleFirestoreError(error, OperationType.DELETE, path);
        }
      }
    }
  };

  const cartCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart]
  );

  const cartSubtotal = useMemo(() => {
    return Number(
      cart
        .reduce((sum, item) => {
          const book = books.find((b) => b.id === item.bookId);
          if (!book) return sum;
          return sum + getEffectivePrice(book) * item.quantity;
        }, 0)
        .toFixed(2)
    );
  }, [cart, books]);

  const placeOrder = async (input: {
    customerName: string;
    phone: string;
    email: string;
    city: string;
    address: string;
    note?: string;
    paymentMethod: 'cash' | 'card';
    promoCode?: string;
  }): Promise<Order> => {
    if (!user) {
      throw new Error('Sifariş vermək üçün əvvəlcə hesabınıza daxil olun.');
    }
    const items = cart
      .map((c) => {
        const b = books.find((bk) => bk.id === c.bookId);
        if (!b) return null;
        return {
          bookId: b.id,
          title: b.title,
          authorName: b.authorName,
          price: getEffectivePrice(b),
          quantity: c.quantity,
        };
      })
      .filter(Boolean) as Order['items'];

    if (items.length === 0) {
      throw new Error('Səbətiniz boşdur.');
    }

    const subtotal = Number(
      items.reduce((sum, i) => sum + i.price * i.quantity, 0).toFixed(2)
    );
    const { totalBundleDiscount } = detectCartBundleDiscounts(cart, books);
    const subtotalAfterBundle = Math.max(0, Number((subtotal - totalBundleDiscount).toFixed(2)));
    const threshold = settings.freeShippingThreshold ?? 50;
    const baseFee = subtotal >= threshold ? 0 : settings.shippingFee ?? 4;

    const promoEval = input.promoCode
      ? evaluatePromoOrGiftCode(input.promoCode, subtotalAfterBundle, baseFee)
      : null;

    const fee = promoEval?.valid && promoEval.freeShipping ? 0 : baseFee;
    const promoDiscount = promoEval?.valid ? promoEval.discountAmount : 0;
    const total = Math.max(
      0,
      Number((subtotalAfterBundle + fee - promoDiscount).toFixed(2))
    );

    const discountNotes: string[] = [];
    if (totalBundleDiscount > 0) {
      discountNotes.push(`[Dəst endirimi: -${totalBundleDiscount.toFixed(2)} ₼]`);
    }
    if (promoEval?.valid) {
      discountNotes.push(
        `[${promoEval.kind === 'gift_card' ? 'Hədiyyə sertifikatı' : 'Promokod'}: ${promoEval.code} (-${promoDiscount.toFixed(2)} ₼)]`
      );
    }

    const combinedNote = [discountNotes.join(' '), input.note?.trim() || '']
      .filter(Boolean)
      .join(' ')
      .slice(0, 780);

    const orderId = `ord-${Date.now()}`;

    const order: Order = {
      id: orderId,
      userId: user.uid,
      customerName: input.customerName.trim(),
      phone: input.phone.trim(),
      email: input.email.trim(),
      city: input.city.trim(),
      address: input.address.trim(),
      note: combinedNote,
      paymentMethod: input.paymentMethod,
      status: 'Gözləmədə',
      items,
      subtotal,
      shippingFee: fee,
      total,
      createdAt: new Date().toISOString(),
    };

    const path = `orders/${orderId}`;
    try {
      await setDoc(doc(db, 'orders', orderId), stripUndefined(order as unknown as Record<string, unknown>));
      if (promoEval?.valid && promoEval.kind === 'gift_card') {
        consumeGiftCardBalance(promoEval.code, promoDiscount);
      }
      setAppliedPromoCode('');
      await clearCart();
      showToast('Sifarişiniz uğurla qeydə alındı!');
      return order;
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, path);
    }
  };

  const updateOrderStatus = async (orderId: string, status: OrderStatus) => {
    const path = `orders/${orderId}`;
    try {
      await updateDoc(doc(db, 'orders', orderId), { status });
      showToast('Sifariş statusu yeniləndi.');
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, path);
    }
  };

  const submitReview = async (bookId: string, rating: number, comment: string) => {
    if (!user) {
      showToast('Rəy yazmaq üçün hesabınıza daxil olun.', 'error');
      return;
    }
    const reviewId = `rev-${Date.now()}`;
    const review: Review = {
      id: reviewId,
      bookId,
      userId: user.uid,
      userName: userProfile?.displayName || user.displayName || 'Oxucu',
      rating: Math.min(5, Math.max(1, Math.round(rating))),
      comment: comment.trim(),
      createdAt: new Date().toISOString(),
    };
    const path = `reviews/${reviewId}`;
    try {
      await setDoc(doc(db, 'reviews', reviewId), stripUndefined(review as unknown as Record<string, unknown>));
      showToast('Rəyiniz dərc olundu. Təşəkkür edirik!');
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, path);
    }
  };

  const subscribeNewsletter = async (email: string) => {
    const clean = email.trim().toLowerCase();
    const subId = `sub-${Date.now()}`;
    const path = `newsletter/${subId}`;
    try {
      await setDoc(doc(db, 'newsletter', subId), {
        email: clean,
        subscribedAt: new Date().toISOString(),
      });
      showToast('Xəbər bülletenimizə uğurla abunə oldunuz!');
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, path);
    }
  };

  // --- ADMIN SEED & CRUD ---
  const commitBatches = async (
    entries: Array<{ col: string; id: string; data: Record<string, unknown> }>
  ) => {
    const chunkSize = 400;
    for (let i = 0; i < entries.length; i += chunkSize) {
      const batch = writeBatch(db);
      const slice = entries.slice(i, i + chunkSize);
      for (const entry of slice) {
        batch.set(doc(db, entry.col, entry.id), stripUndefined(entry.data));
      }
      await batch.commit();
    }
  };

  const seedCatalogToFirestore = async () => {
    const entries: Array<{ col: string; id: string; data: Record<string, unknown> }> = [];
    for (const b of INITIAL_BOOKS) entries.push({ col: 'books', id: b.id, data: b as unknown as Record<string, unknown> });
    for (const a of INITIAL_AUTHORS) entries.push({ col: 'authors', id: a.id, data: a as unknown as Record<string, unknown> });
    for (const p of INITIAL_PUBLISHERS) entries.push({ col: 'publishers', id: p.id, data: p as unknown as Record<string, unknown> });
    for (const g of INITIAL_GENRES) entries.push({ col: 'genres', id: g.id, data: g as unknown as Record<string, unknown> });
    for (const c of INITIAL_CATEGORIES) entries.push({ col: 'categories', id: c.id, data: c as unknown as Record<string, unknown> });
    for (const colItem of INITIAL_COLLECTIONS) entries.push({ col: 'collections', id: colItem.id, data: colItem as unknown as Record<string, unknown> });
    for (const q of INITIAL_QUOTES) entries.push({ col: 'quotes', id: q.id, data: q as unknown as Record<string, unknown> });
    entries.push({ col: 'settings', id: 'storefront', data: INITIAL_SETTINGS as unknown as Record<string, unknown> });

    try {
      await commitBatches(entries);
      setCatalogSynced(true);
      showToast('Kataloq verilənlər bazasına uğurla sinxronizasiya edildi.');
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'books');
    }
  };

  const saveBook = async (book: Book) => {
    const path = `books/${book.id}`;
    try {
      await setDoc(doc(db, 'books', book.id), stripUndefined(book as unknown as Record<string, unknown>));
      showToast('Kitab məlumatları yadda saxlanıldı.');
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, path);
    }
  };

  const deleteBook = async (bookId: string) => {
    const path = `books/${bookId}`;
    try {
      await deleteDoc(doc(db, 'books', bookId));
      showToast('Kitab silindi.', 'info');
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, path);
    }
  };

  const saveAuthor = async (author: Author) => {
    const path = `authors/${author.id}`;
    try {
      await setDoc(doc(db, 'authors', author.id), stripUndefined(author as unknown as Record<string, unknown>));
      showToast('Müəllif məlumatları yadda saxlanıldı.');
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, path);
    }
  };

  const deleteAuthor = async (authorId: string) => {
    const path = `authors/${authorId}`;
    try {
      await deleteDoc(doc(db, 'authors', authorId));
      showToast('Müəllif silindi.', 'info');
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, path);
    }
  };

  const savePublisher = async (publisher: Publisher) => {
    const path = `publishers/${publisher.id}`;
    try {
      await setDoc(doc(db, 'publishers', publisher.id), stripUndefined(publisher as unknown as Record<string, unknown>));
      showToast('Nəşriyyat yadda saxlanıldı.');
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, path);
    }
  };

  const deletePublisher = async (publisherId: string) => {
    const path = `publishers/${publisherId}`;
    try {
      await deleteDoc(doc(db, 'publishers', publisherId));
      showToast('Nəşriyyat silindi.', 'info');
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, path);
    }
  };

  const saveGenre = async (genre: Genre) => {
    const path = `genres/${genre.id}`;
    try {
      await setDoc(doc(db, 'genres', genre.id), stripUndefined(genre as unknown as Record<string, unknown>));
      showToast('Janr yadda saxlanıldı.');
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, path);
    }
  };

  const deleteGenre = async (genreId: string) => {
    const path = `genres/${genreId}`;
    try {
      await deleteDoc(doc(db, 'genres', genreId));
      showToast('Janr silindi.', 'info');
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, path);
    }
  };

  const saveCategory = async (category: Category) => {
    const path = `categories/${category.id}`;
    try {
      await setDoc(doc(db, 'categories', category.id), stripUndefined(category as unknown as Record<string, unknown>));
      showToast('Kateqoriya yadda saxlanıldı.');
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, path);
    }
  };

  const deleteCategory = async (categoryId: string) => {
    const path = `categories/${categoryId}`;
    try {
      await deleteDoc(doc(db, 'categories', categoryId));
      showToast('Kateqoriya silindi.', 'info');
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, path);
    }
  };

  const saveCollection = async (col: CuratedCollection) => {
    const path = `collections/${col.id}`;
    try {
      await setDoc(doc(db, 'collections', col.id), stripUndefined(col as unknown as Record<string, unknown>));
      showToast('Kolleksiya yadda saxlanıldı.');
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, path);
    }
  };

  const deleteCollection = async (colId: string) => {
    const path = `collections/${colId}`;
    try {
      await deleteDoc(doc(db, 'collections', colId));
      showToast('Kolleksiya silindi.', 'info');
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, path);
    }
  };

  const saveQuote = async (quote: LiteraryQuote) => {
    const path = `quotes/${quote.id}`;
    try {
      await setDoc(doc(db, 'quotes', quote.id), stripUndefined(quote as unknown as Record<string, unknown>));
      showToast('Ədəbi sitat yadda saxlanıldı.');
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, path);
    }
  };

  const deleteQuote = async (quoteId: string) => {
    const path = `quotes/${quoteId}`;
    try {
      await deleteDoc(doc(db, 'quotes', quoteId));
      showToast('Sitat silindi.', 'info');
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, path);
    }
  };

  const saveSettings = async (nextSettings: SiteSettings) => {
    const path = 'settings/storefront';
    try {
      await setDoc(doc(db, 'settings', 'storefront'), stripUndefined(nextSettings as unknown as Record<string, unknown>));
      setSettings(nextSettings);
      showToast('Mağaza parametrləri yeniləndi.');
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, path);
    }
  };

  const value: StoreContextValue = {
    user,
    authReady,
    isAdmin,
    userProfile,
    loginWithGoogle,
    logout,
    updateUserProfile,

    books,
    authors,
    publishers,
    genres,
    categories,
    collections,
    quotes,
    settings,
    catalogSynced,

    favorites,
    toggleFavorite,
    isFavorite,

    cart,
    addToCart,
    addBundleToCart,
    updateCartQty,
    removeFromCart,
    clearCart,
    cartCount,
    cartSubtotal,
    appliedPromoCode,
    setAppliedPromoCode,

    myOrders,
    allOrders,
    allUsers,
    reviews,
    placeOrder,
    updateOrderStatus,
    submitReview,
    subscribeNewsletter,

    seedCatalogToFirestore,
    saveBook,
    deleteBook,
    saveAuthor,
    deleteAuthor,
    savePublisher,
    deletePublisher,
    saveGenre,
    deleteGenre,
    saveCategory,
    deleteCategory,
    saveCollection,
    deleteCollection,
    saveQuote,
    deleteQuote,
    saveSettings,

    toast,
    showToast,
  };

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore yalnız StoreProvider daxilində istifadə oluna bilər.');
  return ctx;
}
