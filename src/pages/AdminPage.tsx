import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BookOpen,
  Building2,
  Check,
  Database,
  Edit3,
  FolderKanban,
  LayoutDashboard,
  MessageSquare,
  Percent,
  Quote,
  Settings,
  ShieldAlert,
  ShoppingCart,
  Sparkles,
  Tags,
  Trash2,
  Users,
  Feather,
  Layers,
  Plus,
  Upload,
} from 'lucide-react';
import { getEffectivePrice, useStore } from '../context/StoreContext';
import { KitabOraLogo } from '../components/KitabOraLogo';
import type {
  Author,
  Book,
  Category,
  CuratedCollection,
  Genre,
  LiteraryQuote,
  OrderStatus,
  Publisher,
} from '../types';

type AdminTab =
  | 'dashboard'
  | 'books'
  | 'authors'
  | 'publishers'
  | 'genres'
  | 'categories'
  | 'orders'
  | 'customers'
  | 'reviews'
  | 'collections'
  | 'book-of-day'
  | 'quotes'
  | 'discounts'
  | 'settings';

const SIDEBAR_ITEMS: Array<{ id: AdminTab; label: string; icon: React.ComponentType<{ className?: string }> }> = [
  { id: 'dashboard', label: 'İdarə paneli', icon: LayoutDashboard },
  { id: 'books', label: 'Kitablar', icon: BookOpen },
  { id: 'authors', label: 'Müəlliflər', icon: Feather },
  { id: 'publishers', label: 'Nəşriyyatlar', icon: Building2 },
  { id: 'genres', label: 'Janrlar', icon: Layers },
  { id: 'categories', label: 'Kateqoriyalar', icon: Tags },
  { id: 'orders', label: 'Sifarişlər', icon: ShoppingCart },
  { id: 'customers', label: 'Müştərilər', icon: Users },
  { id: 'reviews', label: 'Rəylər', icon: MessageSquare },
  { id: 'collections', label: 'Kolleksiyalar', icon: FolderKanban },
  { id: 'book-of-day', label: 'Günün kitabı', icon: Sparkles },
  { id: 'quotes', label: 'Günün sitatı', icon: Quote },
  { id: 'discounts', label: 'Endirimlər', icon: Percent },
  { id: 'settings', label: 'Parametrlər', icon: Settings },
];

const ORDER_STATUSES: OrderStatus[] = [
  'Gözləmədə',
  'Təsdiqləndi',
  'Hazırlanır',
  'Çatdırılmada',
  'Tamamlandı',
  'Ləğv edildi',
];

function slugify(input: string): string {
  return input
    .toLowerCase()
    .replace(/ə/g, 'e')
    .replace(/ı/g, 'i')
    .replace(/ö/g, 'o')
    .replace(/ü/g, 'u')
    .replace(/ğ/g, 'g')
    .replace(/ş/g, 's')
    .replace(/ç/g, 'c')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

async function compressImageToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxW = 480;
        const scale = Math.min(1, maxW / img.width);
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        if (!ctx) return reject(new Error('Canvas xətası'));
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', 0.78));
      };
      img.onerror = () => reject(new Error('Şəkil oxunmadı'));
      img.src = String(reader.result);
    };
    reader.onerror = () => reject(new Error('Fayl oxunmadı'));
    reader.readAsDataURL(file);
  });
}

export function AdminPage() {
  const {
    user,
    authReady,
    isAdmin,
    loginWithGoogle,
    books,
    authors,
    publishers,
    genres,
    categories,
    collections,
    quotes,
    settings,
    allOrders,
    allUsers,
    reviews,
    catalogSynced,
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
    updateOrderStatus,
    showToast,
  } = useStore();

  const [tab, setTab] = useState<AdminTab>('dashboard');
  const [seeding, setSeeding] = useState(false);

  // Book editor state
  const [editingBook, setEditingBook] = useState<Partial<Book> | null>(null);
  const [bookSearch, setBookSearch] = useState('');

  // Author editor state
  const [editingAuthor, setEditingAuthor] = useState<Partial<Author> | null>(null);
  const [authorSearch, setAuthorSearch] = useState('');

  // Publisher editor state
  const [editingPub, setEditingPub] = useState<Partial<Publisher> | null>(null);

  // Genre editor state
  const [editingGenre, setEditingGenre] = useState<Partial<Genre> | null>(null);

  // Category editor state
  const [editingCat, setEditingCat] = useState<Partial<Category> | null>(null);

  // Collection editor state
  const [editingCol, setEditingCol] = useState<Partial<CuratedCollection> | null>(null);

  // Quote editor state
  const [editingQuote, setEditingQuote] = useState<Partial<LiteraryQuote> | null>(null);

  // Settings local form
  const [announcement, setAnnouncement] = useState(settings.announcement || '');
  const [freeThreshold, setFreeThreshold] = useState(String(settings.freeShippingThreshold ?? 50));
  const [shippingFee, setShippingFee] = useState(String(settings.shippingFee ?? 4));

  const totalRevenue = useMemo(
    () =>
      allOrders
        .filter((o) => o.status !== 'Ləğv edildi')
        .reduce((sum, o) => sum + o.total, 0),
    [allOrders]
  );

  if (!authReady) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center">
        <p className="font-editorial text-sm text-[#777264]">Yoxlanılır...</p>
      </div>
    );
  }

  if (!user || !isAdmin) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16">
        <div className="bg-[#FAF6ED] border border-[#B69A65]/60 p-8 sm:p-10 text-center space-y-5">
          <ShieldAlert className="w-10 h-10 text-[#702D3D] mx-auto" />
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#29271F]">
            Kitablar Aləmi İdarə Paneli
          </h1>
          <p className="font-editorial text-sm text-[#777264] leading-relaxed">
            Bu bölmə yalnız təsdiqlənmiş administrator hesabı üçün nəzərdə tutulub.
            {user && !isAdmin
              ? ` Hazırda daxil olan hesab (${user.email}) administrator səlahiyyətinə malik deyil.`
              : ' Davam etmək üçün administrator Google hesabınızla daxil olun.'}
          </p>
          {!user && (
            <button
              type="button"
              onClick={loginWithGoogle}
              className="w-full py-3 bg-[#303C2B] text-[#FAF6ED] text-sm font-medium hover:bg-[#48583B] transition-colors cursor-pointer"
            >
              Administrator olaraq daxil ol
            </button>
          )}
          <Link
            to="/"
            className="inline-block text-xs font-medium text-[#702D3D] underline underline-offset-4"
          >
            Mağazaya qayıt
          </Link>
        </div>
      </div>
    );
  }

  const handleSeed = async () => {
    setSeeding(true);
    try {
      await seedCatalogToFirestore();
    } finally {
      setSeeding(false);
    }
  };

  const handleBookSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingBook) return;
    const id = editingBook.id || `book-${Date.now()}`;
    const title = (editingBook.title || '').trim();
    const author = authors.find((a) => a.id === editingBook.authorId);
    const publisher = publishers.find((p) => p.id === editingBook.publisherId);
    const genre = genres.find((g) => g.id === editingBook.genreId);

    const bookPayload: Book = {
      id,
      slug: editingBook.slug || `${slugify(title)}-${id.slice(-4)}`,
      title,
      authorId: author?.id || editingBook.authorId || authors[0].id,
      authorName: author?.fullName || editingBook.authorName || authors[0].fullName,
      publisherId: publisher?.id || editingBook.publisherId || publishers[0].id,
      publisherName: publisher?.name || editingBook.publisherName || publishers[0].name,
      genreId: genre?.id || editingBook.genreId || genres[0].id,
      genreName: genre?.name || editingBook.genreName || genres[0].name,
      categoryId: editingBook.categoryId || 'cat-azerbaycan',
      categoryName: editingBook.categoryName || 'Azərbaycan ədəbiyyatı',
      literatureType:
        editingBook.literatureType || 'Azərbaycan ədəbiyyatı',
      isbn: (editingBook.isbn || '9789952000000').trim(),
      publicationYear: Number(editingBook.publicationYear || 2024),
      pages: Number(editingBook.pages || 240),
      language: editingBook.language || 'Azərbaycan dili',
      description: (editingBook.description || '').trim(),
      price: Number(editingBook.price || 15),
      discountPercent: Number(editingBook.discountPercent || 0),
      stock: Number(editingBook.stock ?? 10),
      coverUrl: editingBook.coverUrl?.trim() || undefined,
      bindingColor: editingBook.bindingColor || '#48583B',
      isNewRelease: Boolean(editingBook.isNewRelease),
      isBestseller: Boolean(editingBook.isBestseller),
      createdAt: editingBook.createdAt || new Date().toISOString(),
    };

    await saveBook(bookPayload);
    setEditingBook(null);
  };

  const handleAuthorSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingAuthor) return;
    const id = editingAuthor.id || `auth-${Date.now()}`;
    const fullName = (editingAuthor.fullName || '').trim();
    const payload: Author = {
      id,
      slug: editingAuthor.slug || `${slugify(fullName)}-${id.slice(-4)}`,
      fullName,
      nationality: editingAuthor.nationality || 'Azərbaycan',
      origin: editingAuthor.origin || 'azerbaijani',
      era: editingAuthor.era || 'modern',
      birthYear: editingAuthor.birthYear || '',
      deathYear: editingAuthor.deathYear || '',
      shortBio: (editingAuthor.shortBio || '').trim(),
      detailedBio: (editingAuthor.detailedBio || editingAuthor.shortBio || '').trim(),
      literaryCareer: editingAuthor.literaryCareer || '',
      achievements: editingAuthor.achievements || '',
      literaryStyle: editingAuthor.literaryStyle || '',
      famousWorks: editingAuthor.famousWorks || [],
      portraitUrl: editingAuthor.portraitUrl?.trim() || undefined,
      isPopular: Boolean(editingAuthor.isPopular),
    };
    await saveAuthor(payload);
    setEditingAuthor(null);
  };

  return (
    <div className="min-h-[82vh] bg-[#F3EBDD]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Sidebar */}
          <aside className="lg:col-span-3 bg-[#303C2B] text-[#FAF6ED] border border-[#B69A65]/40 p-4">
            <div className="pb-4 mb-4 border-b border-[#B69A65]/30 flex items-center justify-between">
              <KitabOraLogo variant="compact" tone="light" />
              <span className="text-[11px] text-[#B69A65]">İdarəçi</span>
            </div>

            <nav className="space-y-1">
              {SIDEBAR_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = tab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setTab(item.id)}
                    className={`w-full flex items-center gap-2.5 px-3 py-2 text-sm font-medium transition-colors cursor-pointer text-left ${
                      active
                        ? 'bg-[#702D3D] text-[#FAF6ED]'
                        : 'text-[#E8DDC8]/90 hover:bg-[#48583B]/60 hover:text-[#FAF6ED]'
                    }`}
                  >
                    <Icon className="w-4 h-4 text-[#B69A65] shrink-0" />
                    <span className="truncate">{item.label}</span>
                  </button>
                );
              })}
            </nav>
          </aside>

          {/* Main Admin Workspace */}
          <div className="lg:col-span-9 bg-[#FAF6ED] border border-[#E8DDC8] p-5 sm:p-8 space-y-6">
            {/* 1. DASHBOARD */}
            {tab === 'dashboard' && (
              <div className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[#E8DDC8]">
                  <div>
                    <h1 className="font-display text-3xl font-semibold text-[#29271F]">
                      İdarə paneli
                    </h1>
                    <p className="text-sm text-[#777264]">
                      Kitablar Aləmi mağazasının ümumi statistikası və verilənlər bazası idarəetməsi.
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={seeding}
                    onClick={handleSeed}
                    className="inline-flex items-center gap-2 px-4 py-2 bg-[#48583B] text-[#FAF6ED] text-xs font-medium hover:bg-[#303C2B] cursor-pointer disabled:opacity-60"
                  >
                    <Database className="w-4 h-4 text-[#B69A65]" />
                    <span>
                      {seeding
                        ? 'Sinxronizasiya edilir...'
                        : catalogSynced
                        ? 'Kataloqu bazaya yenidən yaz'
                        : 'İlkin kataloqu bazaya yaz'}
                    </span>
                  </button>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  <div className="bg-[#F3EBDD] border border-[#E8DDC8] p-4">
                    <p className="text-xs text-[#777264]">Kitablar</p>
                    <p className="font-display text-3xl font-semibold tabular-nums mt-1">
                      {books.length}
                    </p>
                  </div>
                  <div className="bg-[#F3EBDD] border border-[#E8DDC8] p-4">
                    <p className="text-xs text-[#777264]">Müəlliflər</p>
                    <p className="font-display text-3xl font-semibold tabular-nums mt-1">
                      {authors.length}
                    </p>
                  </div>
                  <div className="bg-[#F3EBDD] border border-[#E8DDC8] p-4">
                    <p className="text-xs text-[#777264]">Sifarişlər</p>
                    <p className="font-display text-3xl font-semibold tabular-nums mt-1">
                      {allOrders.length}
                    </p>
                  </div>
                  <div className="bg-[#F3EBDD] border border-[#E8DDC8] p-4">
                    <p className="text-xs text-[#777264]">Ümumi dövriyyə</p>
                    <p className="font-display text-3xl font-semibold text-[#702D3D] tabular-nums mt-1">
                      {totalRevenue.toFixed(2)} ₼
                    </p>
                  </div>
                </div>

                <div>
                  <h2 className="font-display text-xl font-semibold mb-3">
                    Son sifarişlər
                  </h2>
                  {allOrders.length === 0 ? (
                    <p className="text-sm text-[#777264]">Hələ ki sifariş qeydə alınmayıb.</p>
                  ) : (
                    <div className="overflow-x-auto border border-[#E8DDC8]">
                      <table className="w-full text-sm text-left">
                        <thead className="bg-[#F3EBDD] text-xs text-[#777264]">
                          <tr>
                            <th className="p-3">Sifariş</th>
                            <th className="p-3">Müştəri</th>
                            <th className="p-3">Məbləğ</th>
                            <th className="p-3">Status</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#E8DDC8]">
                          {allOrders.slice(0, 5).map((o) => (
                            <tr key={o.id}>
                              <td className="p-3 tabular-nums font-medium">{o.id}</td>
                              <td className="p-3">{o.customerName}</td>
                              <td className="p-3 tabular-nums">{o.total.toFixed(2)} ₼</td>
                              <td className="p-3">{o.status}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* 2. BOOKS CRUD */}
            {tab === 'books' && (
              <div className="space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#E8DDC8]">
                  <h1 className="font-display text-3xl font-semibold">
                    Kitablar ({books.length})
                  </h1>
                  <button
                    type="button"
                    onClick={() =>
                      setEditingBook({
                        title: '',
                        authorId: authors[0]?.id,
                        publisherId: publishers[0]?.id,
                        genreId: genres[0]?.id,
                        literatureType: 'Azərbaycan ədəbiyyatı',
                        isbn: '',
                        publicationYear: 2024,
                        pages: 250,
                        language: 'Azərbaycan dili',
                        description: '',
                        price: 15,
                        discountPercent: 0,
                        stock: 20,
                        isNewRelease: true,
                      })
                    }
                    className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#48583B] text-[#FAF6ED] text-xs font-medium hover:bg-[#303C2B] cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Yeni kitab əlavə et</span>
                  </button>
                </div>

                {editingBook && (
                  <form
                    onSubmit={handleBookSave}
                    className="bg-[#F3EBDD] border border-[#B69A65] p-5 space-y-4"
                  >
                    <h2 className="font-display text-2xl font-semibold">
                      {editingBook.id ? 'Kitabı redaktə et' : 'Yeni kitab'}
                    </h2>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs text-[#777264] mb-1">Kitab adı</label>
                        <input
                          required
                          value={editingBook.title || ''}
                          onChange={(e) => setEditingBook({ ...editingBook, title: e.target.value })}
                          className="w-full px-3 py-2 bg-[#FAF6ED] border border-[#B69A65]/60 text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs text-[#777264] mb-1">ISBN</label>
                        <input
                          required
                          value={editingBook.isbn || ''}
                          onChange={(e) => setEditingBook({ ...editingBook, isbn: e.target.value })}
                          className="w-full px-3 py-2 bg-[#FAF6ED] border border-[#B69A65]/60 text-sm tabular-nums"
                        />
                      </div>
                      <div>
                        <label className="block text-xs text-[#777264] mb-1">Müəllif</label>
                        <select
                          value={editingBook.authorId || ''}
                          onChange={(e) => setEditingBook({ ...editingBook, authorId: e.target.value })}
                          className="w-full px-3 py-2 bg-[#FAF6ED] border border-[#B69A65]/60 text-sm"
                        >
                          {authors.map((a) => (
                            <option key={a.id} value={a.id}>
                              {a.fullName}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs text-[#777264] mb-1">Nəşriyyat</label>
                        <select
                          value={editingBook.publisherId || ''}
                          onChange={(e) => setEditingBook({ ...editingBook, publisherId: e.target.value })}
                          className="w-full px-3 py-2 bg-[#FAF6ED] border border-[#B69A65]/60 text-sm"
                        >
                          {publishers.map((p) => (
                            <option key={p.id} value={p.id}>
                              {p.name}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs text-[#777264] mb-1">Janr</label>
                        <select
                          value={editingBook.genreId || ''}
                          onChange={(e) => setEditingBook({ ...editingBook, genreId: e.target.value })}
                          className="w-full px-3 py-2 bg-[#FAF6ED] border border-[#B69A65]/60 text-sm"
                        >
                          {genres.map((g) => (
                            <option key={g.id} value={g.id}>
                              {g.name}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs text-[#777264] mb-1">Ədəbiyyat növü</label>
                        <select
                          value={editingBook.literatureType || 'Azərbaycan ədəbiyyatı'}
                          onChange={(e) =>
                            setEditingBook({
                              ...editingBook,
                              literatureType: e.target.value as Book['literatureType'],
                            })
                          }
                          className="w-full px-3 py-2 bg-[#FAF6ED] border border-[#B69A65]/60 text-sm"
                        >
                          <option value="Azərbaycan ədəbiyyatı">Azərbaycan ədəbiyyatı</option>
                          <option value="Dünya ədəbiyyatı">Dünya ədəbiyyatı</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs text-[#777264] mb-1">Qiymət (₼)</label>
                        <input
                          type="number"
                          step="0.1"
                          min="0"
                          required
                          value={editingBook.price ?? 0}
                          onChange={(e) => setEditingBook({ ...editingBook, price: Number(e.target.value) })}
                          className="w-full px-3 py-2 bg-[#FAF6ED] border border-[#B69A65]/60 text-sm tabular-nums"
                        />
                      </div>
                      <div>
                        <label className="block text-xs text-[#777264] mb-1">Endirim (%)</label>
                        <input
                          type="number"
                          min="0"
                          max="90"
                          value={editingBook.discountPercent ?? 0}
                          onChange={(e) =>
                            setEditingBook({ ...editingBook, discountPercent: Number(e.target.value) })
                          }
                          className="w-full px-3 py-2 bg-[#FAF6ED] border border-[#B69A65]/60 text-sm tabular-nums"
                        />
                      </div>
                      <div>
                        <label className="block text-xs text-[#777264] mb-1">Stok sayı</label>
                        <input
                          type="number"
                          min="0"
                          required
                          value={editingBook.stock ?? 0}
                          onChange={(e) => setEditingBook({ ...editingBook, stock: Number(e.target.value) })}
                          className="w-full px-3 py-2 bg-[#FAF6ED] border border-[#B69A65]/60 text-sm tabular-nums"
                        />
                      </div>
                      <div>
                        <label className="block text-xs text-[#777264] mb-1">Nəşr ili / Səhifə</label>
                        <div className="grid grid-cols-2 gap-2">
                          <input
                            type="number"
                            value={editingBook.publicationYear ?? 2024}
                            onChange={(e) =>
                              setEditingBook({ ...editingBook, publicationYear: Number(e.target.value) })
                            }
                            className="w-full px-3 py-2 bg-[#FAF6ED] border border-[#B69A65]/60 text-sm tabular-nums"
                          />
                          <input
                            type="number"
                            value={editingBook.pages ?? 240}
                            onChange={(e) =>
                              setEditingBook({ ...editingBook, pages: Number(e.target.value) })
                            }
                            className="w-full px-3 py-2 bg-[#FAF6ED] border border-[#B69A65]/60 text-sm tabular-nums"
                          />
                        </div>
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs text-[#777264] mb-1">
                        Üz qabığı şəkli (URL və ya fayl yükləmə)
                      </label>
                      <div className="flex flex-wrap gap-2 items-center">
                        <input
                          type="text"
                          value={editingBook.coverUrl || ''}
                          onChange={(e) => setEditingBook({ ...editingBook, coverUrl: e.target.value })}
                          placeholder="https://covers.openlibrary.org/..."
                          className="flex-1 px-3 py-2 bg-[#FAF6ED] border border-[#B69A65]/60 text-sm"
                        />
                        <label className="inline-flex items-center gap-1.5 px-3 py-2 bg-[#FAF6ED] border border-[#B69A65] text-xs font-medium cursor-pointer hover:bg-[#E8DDC8]">
                          <Upload className="w-3.5 h-3.5" />
                          <span>Şəkil yüklə</span>
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={async (e) => {
                              const file = e.target.files?.[0];
                              if (!file) return;
                              try {
                                const dataUrl = await compressImageToDataUrl(file);
                                setEditingBook({ ...editingBook, coverUrl: dataUrl });
                              } catch {
                                showToast('Şəkil yüklənə bilmədi.', 'error');
                              }
                            }}
                          />
                        </label>
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs text-[#777264] mb-1">Təsvir</label>
                      <textarea
                        rows={3}
                        required
                        value={editingBook.description || ''}
                        onChange={(e) => setEditingBook({ ...editingBook, description: e.target.value })}
                        className="w-full px-3 py-2 bg-[#FAF6ED] border border-[#B69A65]/60 text-sm"
                      />
                    </div>

                    <div className="flex flex-wrap items-center gap-4">
                      <label className="flex items-center gap-2 text-xs cursor-pointer">
                        <input
                          type="checkbox"
                          checked={Boolean(editingBook.isNewRelease)}
                          onChange={(e) =>
                            setEditingBook({ ...editingBook, isNewRelease: e.target.checked })
                          }
                        />
                        <span>Yeni nəşr</span>
                      </label>
                      <label className="flex items-center gap-2 text-xs cursor-pointer">
                        <input
                          type="checkbox"
                          checked={Boolean(editingBook.isBestseller)}
                          onChange={(e) =>
                            setEditingBook({ ...editingBook, isBestseller: e.target.checked })
                          }
                        />
                        <span>Ən çox satılan</span>
                      </label>
                    </div>

                    <div className="flex gap-2">
                      <button
                        type="submit"
                        className="px-5 py-2 bg-[#48583B] text-[#FAF6ED] text-xs font-medium hover:bg-[#303C2B] cursor-pointer"
                      >
                        Yadda saxla
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingBook(null)}
                        className="px-5 py-2 border border-[#B69A65] text-xs font-medium cursor-pointer"
                      >
                        Ləğv et
                      </button>
                    </div>
                  </form>
                )}

                <input
                  type="search"
                  value={bookSearch}
                  onChange={(e) => setBookSearch(e.target.value)}
                  placeholder="Kitab axtar..."
                  className="w-full max-w-sm px-3.5 py-2 bg-[#F3EBDD] border border-[#B69A65]/60 text-sm"
                />

                <div className="overflow-x-auto border border-[#E8DDC8]">
                  <table className="w-full text-sm text-left">
                    <thead className="bg-[#F3EBDD] text-xs text-[#777264]">
                      <tr>
                        <th className="p-3">Kitab</th>
                        <th className="p-3">Müəllif</th>
                        <th className="p-3">Qiymət</th>
                        <th className="p-3">Stok</th>
                        <th className="p-3 text-right">Əməliyyat</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E8DDC8]">
                      {books
                        .filter((b) =>
                          `${b.title} ${b.authorName}`.toLowerCase().includes(bookSearch.toLowerCase())
                        )
                        .map((b) => (
                          <tr key={b.id}>
                            <td className="p-3 font-medium">{b.title}</td>
                            <td className="p-3 text-[#777264]">{b.authorName}</td>
                            <td className="p-3 tabular-nums">{getEffectivePrice(b).toFixed(2)} ₼</td>
                            <td className="p-3 tabular-nums">{b.stock}</td>
                            <td className="p-3 text-right whitespace-nowrap">
                              <button
                                type="button"
                                onClick={() => setEditingBook(b)}
                                className="p-1.5 text-[#48583B] hover:text-[#303C2B] cursor-pointer"
                                title="Redaktə et"
                              >
                                <Edit3 className="w-4 h-4" />
                              </button>
                              <button
                                type="button"
                                onClick={() => deleteBook(b.id)}
                                className="p-1.5 text-[#702D3D] hover:text-[#51202D] cursor-pointer ml-1"
                                title="Sil"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </td>
                          </tr>
                        ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* 3. AUTHORS CRUD */}
            {tab === 'authors' && (
              <div className="space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#E8DDC8]">
                  <h1 className="font-display text-3xl font-semibold">
                    Müəlliflər ({authors.length})
                  </h1>
                  <button
                    type="button"
                    onClick={() =>
                      setEditingAuthor({
                        fullName: '',
                        nationality: 'Azərbaycan',
                        origin: 'azerbaijani',
                        era: 'modern',
                        shortBio: '',
                        detailedBio: '',
                      })
                    }
                    className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#48583B] text-[#FAF6ED] text-xs font-medium cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Yeni müəllif</span>
                  </button>
                </div>

                {editingAuthor && (
                  <form
                    onSubmit={handleAuthorSave}
                    className="bg-[#F3EBDD] border border-[#B69A65] p-5 space-y-4"
                  >
                    <h2 className="font-display text-2xl font-semibold">
                      {editingAuthor.id ? 'Müəllifi redaktə et' : 'Yeni müəllif'}
                    </h2>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs text-[#777264] mb-1">Tam ad</label>
                        <input
                          required
                          value={editingAuthor.fullName || ''}
                          onChange={(e) =>
                            setEditingAuthor({ ...editingAuthor, fullName: e.target.value })
                          }
                          className="w-full px-3 py-2 bg-[#FAF6ED] border border-[#B69A65]/60 text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs text-[#777264] mb-1">Ölkə / Milliyyət</label>
                        <input
                          required
                          value={editingAuthor.nationality || ''}
                          onChange={(e) =>
                            setEditingAuthor({ ...editingAuthor, nationality: e.target.value })
                          }
                          className="w-full px-3 py-2 bg-[#FAF6ED] border border-[#B69A65]/60 text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs text-[#777264] mb-1">Mənşə</label>
                        <select
                          value={editingAuthor.origin || 'azerbaijani'}
                          onChange={(e) =>
                            setEditingAuthor({
                              ...editingAuthor,
                              origin: e.target.value as Author['origin'],
                            })
                          }
                          className="w-full px-3 py-2 bg-[#FAF6ED] border border-[#B69A65]/60 text-sm"
                        >
                          <option value="azerbaijani">Azərbaycan müəllifi</option>
                          <option value="foreign">Xarici müəllif</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs text-[#777264] mb-1">Dövr</label>
                        <select
                          value={editingAuthor.era || 'classic'}
                          onChange={(e) =>
                            setEditingAuthor({
                              ...editingAuthor,
                              era: e.target.value as Author['era'],
                            })
                          }
                          className="w-full px-3 py-2 bg-[#FAF6ED] border border-[#B69A65]/60 text-sm"
                        >
                          <option value="classic">Klassik</option>
                          <option value="modern">Müasir</option>
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs text-[#777264] mb-1">
                        Portret şəkli (URL və ya yüklə)
                      </label>
                      <div className="flex flex-wrap gap-2 items-center">
                        <input
                          value={editingAuthor.portraitUrl || ''}
                          onChange={(e) =>
                            setEditingAuthor({ ...editingAuthor, portraitUrl: e.target.value })
                          }
                          className="flex-1 px-3 py-2 bg-[#FAF6ED] border border-[#B69A65]/60 text-sm"
                        />
                        <label className="inline-flex items-center gap-1.5 px-3 py-2 bg-[#FAF6ED] border border-[#B69A65] text-xs font-medium cursor-pointer">
                          <Upload className="w-3.5 h-3.5" />
                          <span>Portret yüklə</span>
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={async (e) => {
                              const file = e.target.files?.[0];
                              if (!file) return;
                              const dataUrl = await compressImageToDataUrl(file);
                              setEditingAuthor({ ...editingAuthor, portraitUrl: dataUrl });
                            }}
                          />
                        </label>
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs text-[#777264] mb-1">Qısa bioqrafiya</label>
                      <textarea
                        rows={2}
                        required
                        value={editingAuthor.shortBio || ''}
                        onChange={(e) =>
                          setEditingAuthor({ ...editingAuthor, shortBio: e.target.value })
                        }
                        className="w-full px-3 py-2 bg-[#FAF6ED] border border-[#B69A65]/60 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-[#777264] mb-1">Ətraflı bioqrafiya</label>
                      <textarea
                        rows={3}
                        required
                        value={editingAuthor.detailedBio || ''}
                        onChange={(e) =>
                          setEditingAuthor({ ...editingAuthor, detailedBio: e.target.value })
                        }
                        className="w-full px-3 py-2 bg-[#FAF6ED] border border-[#B69A65]/60 text-sm"
                      />
                    </div>

                    <div className="flex gap-2">
                      <button
                        type="submit"
                        className="px-5 py-2 bg-[#48583B] text-[#FAF6ED] text-xs font-medium cursor-pointer"
                      >
                        Yadda saxla
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingAuthor(null)}
                        className="px-5 py-2 border border-[#B69A65] text-xs font-medium cursor-pointer"
                      >
                        Ləğv et
                      </button>
                    </div>
                  </form>
                )}

                <input
                  type="search"
                  value={authorSearch}
                  onChange={(e) => setAuthorSearch(e.target.value)}
                  placeholder="Müəllif axtar..."
                  className="w-full max-w-sm px-3.5 py-2 bg-[#F3EBDD] border border-[#B69A65]/60 text-sm"
                />

                <div className="overflow-x-auto border border-[#E8DDC8] max-h-[480px]">
                  <table className="w-full text-sm text-left">
                    <thead className="bg-[#F3EBDD] text-xs text-[#777264] sticky top-0">
                      <tr>
                        <th className="p-3">Müəllif</th>
                        <th className="p-3">Ölkə</th>
                        <th className="p-3">Dövr</th>
                        <th className="p-3 text-right">Əməliyyat</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E8DDC8]">
                      {authors
                        .filter((a) =>
                          a.fullName.toLowerCase().includes(authorSearch.toLowerCase())
                        )
                        .map((a) => (
                          <tr key={a.id}>
                            <td className="p-3 font-medium">{a.fullName}</td>
                            <td className="p-3 text-[#777264]">{a.nationality}</td>
                            <td className="p-3 text-xs">
                              {a.era === 'classic' ? 'Klassik' : 'Müasir'}
                            </td>
                            <td className="p-3 text-right whitespace-nowrap">
                              <button
                                type="button"
                                onClick={() => setEditingAuthor(a)}
                                className="p-1.5 text-[#48583B] cursor-pointer"
                              >
                                <Edit3 className="w-4 h-4" />
                              </button>
                              <button
                                type="button"
                                onClick={() => deleteAuthor(a.id)}
                                className="p-1.5 text-[#702D3D] cursor-pointer ml-1"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </td>
                          </tr>
                        ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* 4. PUBLISHERS */}
            {tab === 'publishers' && (
              <div className="space-y-5">
                <div className="flex items-center justify-between pb-4 border-b border-[#E8DDC8]">
                  <h1 className="font-display text-3xl font-semibold">
                    Nəşriyyatlar ({publishers.length})
                  </h1>
                  <button
                    type="button"
                    onClick={() => setEditingPub({ name: '', country: 'Azərbaycan', description: '' })}
                    className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#48583B] text-[#FAF6ED] text-xs font-medium cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Yeni nəşriyyat</span>
                  </button>
                </div>

                {editingPub && (
                  <form
                    onSubmit={async (e) => {
                      e.preventDefault();
                      const id = editingPub.id || `pub-${Date.now()}`;
                      const name = (editingPub.name || '').trim();
                      await savePublisher({
                        id,
                        slug: editingPub.slug || slugify(name),
                        name,
                        country: editingPub.country || 'Azərbaycan',
                        description: editingPub.description || '',
                        monogram: editingPub.monogram || name.slice(0, 2).toUpperCase(),
                      });
                      setEditingPub(null);
                    }}
                    className="bg-[#F3EBDD] border border-[#B69A65] p-5 space-y-3"
                  >
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <input
                        required
                        placeholder="Nəşriyyat adı"
                        value={editingPub.name || ''}
                        onChange={(e) => setEditingPub({ ...editingPub, name: e.target.value })}
                        className="px-3 py-2 bg-[#FAF6ED] border border-[#B69A65]/60 text-sm"
                      />
                      <input
                        required
                        placeholder="Ölkə"
                        value={editingPub.country || ''}
                        onChange={(e) => setEditingPub({ ...editingPub, country: e.target.value })}
                        className="px-3 py-2 bg-[#FAF6ED] border border-[#B69A65]/60 text-sm"
                      />
                    </div>
                    <textarea
                      required
                      rows={2}
                      placeholder="Təsvir"
                      value={editingPub.description || ''}
                      onChange={(e) => setEditingPub({ ...editingPub, description: e.target.value })}
                      className="w-full px-3 py-2 bg-[#FAF6ED] border border-[#B69A65]/60 text-sm"
                    />
                    <div className="flex gap-2">
                      <button type="submit" className="px-5 py-2 bg-[#48583B] text-[#FAF6ED] text-xs font-medium cursor-pointer">
                        Yadda saxla
                      </button>
                      <button type="button" onClick={() => setEditingPub(null)} className="px-5 py-2 border border-[#B69A65] text-xs cursor-pointer">
                        Ləğv et
                      </button>
                    </div>
                  </form>
                )}

                <div className="space-y-2">
                  {publishers.map((p) => (
                    <div key={p.id} className="flex items-center justify-between p-4 border border-[#E8DDC8] bg-[#F3EBDD]/50">
                      <div>
                        <p className="font-semibold text-sm">{p.name}</p>
                        <p className="text-xs text-[#777264]">{p.country}</p>
                      </div>
                      <div className="flex gap-2">
                        <button type="button" onClick={() => setEditingPub(p)} className="p-1.5 text-[#48583B] cursor-pointer">
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button type="button" onClick={() => deletePublisher(p.id)} className="p-1.5 text-[#702D3D] cursor-pointer">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* 5. GENRES */}
            {tab === 'genres' && (
              <div className="space-y-5">
                <div className="flex items-center justify-between pb-4 border-b border-[#E8DDC8]">
                  <h1 className="font-display text-3xl font-semibold">Janrlar ({genres.length})</h1>
                  <button
                    type="button"
                    onClick={() => setEditingGenre({ name: '', description: '' })}
                    className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#48583B] text-[#FAF6ED] text-xs font-medium cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Yeni janr</span>
                  </button>
                </div>

                {editingGenre && (
                  <form
                    onSubmit={async (e) => {
                      e.preventDefault();
                      const id = editingGenre.id || `genre-${Date.now()}`;
                      const name = (editingGenre.name || '').trim();
                      await saveGenre({
                        id,
                        slug: editingGenre.slug || slugify(name),
                        name,
                        description: editingGenre.description || '',
                      });
                      setEditingGenre(null);
                    }}
                    className="bg-[#F3EBDD] border border-[#B69A65] p-5 space-y-3"
                  >
                    <input
                      required
                      placeholder="Janr adı"
                      value={editingGenre.name || ''}
                      onChange={(e) => setEditingGenre({ ...editingGenre, name: e.target.value })}
                      className="w-full px-3 py-2 bg-[#FAF6ED] border border-[#B69A65]/60 text-sm"
                    />
                    <textarea
                      required
                      rows={2}
                      placeholder="Janr təsviri"
                      value={editingGenre.description || ''}
                      onChange={(e) => setEditingGenre({ ...editingGenre, description: e.target.value })}
                      className="w-full px-3 py-2 bg-[#FAF6ED] border border-[#B69A65]/60 text-sm"
                    />
                    <div className="flex gap-2">
                      <button type="submit" className="px-5 py-2 bg-[#48583B] text-[#FAF6ED] text-xs font-medium cursor-pointer">
                        Yadda saxla
                      </button>
                      <button type="button" onClick={() => setEditingGenre(null)} className="px-5 py-2 border border-[#B69A65] text-xs cursor-pointer">
                        Ləğv et
                      </button>
                    </div>
                  </form>
                )}

                <div className="space-y-2">
                  {genres.map((g) => (
                    <div key={g.id} className="flex items-center justify-between p-4 border border-[#E8DDC8] bg-[#F3EBDD]/50">
                      <div>
                        <p className="font-semibold text-sm">{g.name}</p>
                        <p className="text-xs text-[#777264]">{g.description}</p>
                      </div>
                      <div className="flex gap-2">
                        <button type="button" onClick={() => setEditingGenre(g)} className="p-1.5 text-[#48583B] cursor-pointer">
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button type="button" onClick={() => deleteGenre(g.id)} className="p-1.5 text-[#702D3D] cursor-pointer">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* 6. CATEGORIES */}
            {tab === 'categories' && (
              <div className="space-y-5">
                <div className="flex items-center justify-between pb-4 border-b border-[#E8DDC8]">
                  <h1 className="font-display text-3xl font-semibold">
                    Kateqoriyalar ({categories.length})
                  </h1>
                  <button
                    type="button"
                    onClick={() => setEditingCat({ name: '', description: '', order: categories.length + 1 })}
                    className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#48583B] text-[#FAF6ED] text-xs font-medium cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Yeni kateqoriya</span>
                  </button>
                </div>

                {editingCat && (
                  <form
                    onSubmit={async (e) => {
                      e.preventDefault();
                      const id = editingCat.id || `cat-${Date.now()}`;
                      const name = (editingCat.name || '').trim();
                      await saveCategory({
                        id,
                        slug: editingCat.slug || slugify(name),
                        name,
                        description: editingCat.description || '',
                        order: Number(editingCat.order || 99),
                      });
                      setEditingCat(null);
                    }}
                    className="bg-[#F3EBDD] border border-[#B69A65] p-5 space-y-3"
                  >
                    <input
                      required
                      placeholder="Kateqoriya adı"
                      value={editingCat.name || ''}
                      onChange={(e) => setEditingCat({ ...editingCat, name: e.target.value })}
                      className="w-full px-3 py-2 bg-[#FAF6ED] border border-[#B69A65]/60 text-sm"
                    />
                    <input
                      placeholder="Qısa təsvir"
                      value={editingCat.description || ''}
                      onChange={(e) => setEditingCat({ ...editingCat, description: e.target.value })}
                      className="w-full px-3 py-2 bg-[#FAF6ED] border border-[#B69A65]/60 text-sm"
                    />
                    <div className="flex gap-2">
                      <button type="submit" className="px-5 py-2 bg-[#48583B] text-[#FAF6ED] text-xs font-medium cursor-pointer">
                        Yadda saxla
                      </button>
                      <button type="button" onClick={() => setEditingCat(null)} className="px-5 py-2 border border-[#B69A65] text-xs cursor-pointer">
                        Ləğv et
                      </button>
                    </div>
                  </form>
                )}

                <div className="space-y-2">
                  {categories.map((c) => (
                    <div key={c.id} className="flex items-center justify-between p-4 border border-[#E8DDC8] bg-[#F3EBDD]/50">
                      <div>
                        <p className="font-semibold text-sm">{c.name}</p>
                        {c.description && <p className="text-xs text-[#777264]">{c.description}</p>}
                      </div>
                      <div className="flex gap-2">
                        <button type="button" onClick={() => setEditingCat(c)} className="p-1.5 text-[#48583B] cursor-pointer">
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button type="button" onClick={() => deleteCategory(c.id)} className="p-1.5 text-[#702D3D] cursor-pointer">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* 7. ORDERS */}
            {tab === 'orders' && (
              <div className="space-y-5">
                <h1 className="font-display text-3xl font-semibold pb-4 border-b border-[#E8DDC8]">
                  Sifarişlər ({allOrders.length})
                </h1>
                {allOrders.length === 0 ? (
                  <p className="text-sm text-[#777264]">Hələ ki sifariş yoxdur.</p>
                ) : (
                  <div className="space-y-4">
                    {allOrders.map((order) => (
                      <div key={order.id} className="bg-[#F3EBDD] border border-[#E8DDC8] p-5 space-y-3">
                        <div className="flex flex-wrap items-center justify-between gap-3 pb-2 border-b border-[#B69A65]/30">
                          <div>
                            <p className="font-semibold text-sm tabular-nums">{order.id}</p>
                            <p className="text-xs text-[#777264]">
                              {order.customerName} · {order.phone} · {order.city}, {order.address}
                            </p>
                          </div>
                          <select
                            value={order.status}
                            onChange={(e) => updateOrderStatus(order.id, e.target.value as OrderStatus)}
                            className="px-3 py-1.5 bg-[#FAF6ED] border border-[#B69A65] text-xs font-semibold"
                          >
                            {ORDER_STATUSES.map((st) => (
                              <option key={st} value={st}>
                                {st}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div className="text-xs space-y-1">
                          {order.items.map((it) => (
                            <div key={it.bookId} className="flex justify-between">
                              <span>
                                {it.title} × {it.quantity}
                              </span>
                              <span className="tabular-nums">{(it.price * it.quantity).toFixed(2)} ₼</span>
                            </div>
                          ))}
                        </div>
                        <div className="pt-2 border-t border-[#B69A65]/30 flex justify-between text-sm font-semibold">
                          <span>Ödəniş: {order.paymentMethod === 'cash' ? 'Nağd' : 'Bank kartı'}</span>
                          <span className="tabular-nums text-[#702D3D]">{order.total.toFixed(2)} ₼</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* 8. CUSTOMERS */}
            {tab === 'customers' && (
              <div className="space-y-5">
                <h1 className="font-display text-3xl font-semibold pb-4 border-b border-[#E8DDC8]">
                  Müştərilər ({allUsers.length})
                </h1>
                {allUsers.length === 0 ? (
                  <p className="text-sm text-[#777264]">Qeydiyyatlı müştəri yoxdur.</p>
                ) : (
                  <div className="overflow-x-auto border border-[#E8DDC8]">
                    <table className="w-full text-sm text-left">
                      <thead className="bg-[#F3EBDD] text-xs text-[#777264]">
                        <tr>
                          <th className="p-3">Ad</th>
                          <th className="p-3">E-poçt</th>
                          <th className="p-3">Şəhər</th>
                          <th className="p-3">Telefon</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#E8DDC8]">
                        {allUsers.map((u) => (
                          <tr key={u.uid}>
                            <td className="p-3 font-medium">{u.displayName || 'Oxucu'}</td>
                            <td className="p-3">{u.email}</td>
                            <td className="p-3 text-[#777264]">{u.city || '—'}</td>
                            <td className="p-3 tabular-nums text-[#777264]">{u.phone || '—'}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}

            {/* 9. REVIEWS */}
            {tab === 'reviews' && (
              <div className="space-y-5">
                <h1 className="font-display text-3xl font-semibold pb-4 border-b border-[#E8DDC8]">
                  Oxucu rəyləri ({reviews.length})
                </h1>
                {reviews.length === 0 ? (
                  <p className="text-sm text-[#777264]">Hələ ki rəy yazılmayıb.</p>
                ) : (
                  <div className="space-y-3">
                    {reviews.map((r) => {
                      const bk = books.find((b) => b.id === r.bookId);
                      return (
                        <div key={r.id} className="p-4 border border-[#E8DDC8] bg-[#F3EBDD]/50 space-y-1">
                          <div className="flex justify-between text-xs text-[#777264]">
                            <span className="font-semibold text-[#29271F]">
                              {r.userName} · {bk?.title || r.bookId}
                            </span>
                            <span className="tabular-nums">{r.rating} / 5</span>
                          </div>
                          <p className="font-editorial text-sm">{r.comment}</p>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* 10. COLLECTIONS */}
            {tab === 'collections' && (
              <div className="space-y-5">
                <div className="flex items-center justify-between pb-4 border-b border-[#E8DDC8]">
                  <h1 className="font-display text-3xl font-semibold">
                    Kolleksiyalar ({collections.length})
                  </h1>
                  <button
                    type="button"
                    onClick={() => setEditingCol({ title: '', subtitle: '', bookIds: [] })}
                    className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#48583B] text-[#FAF6ED] text-xs font-medium cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Yeni kolleksiya</span>
                  </button>
                </div>

                {editingCol && (
                  <form
                    onSubmit={async (e) => {
                      e.preventDefault();
                      const id = editingCol.id || `col-${Date.now()}`;
                      const title = (editingCol.title || '').trim();
                      await saveCollection({
                        id,
                        slug: editingCol.slug || slugify(title),
                        title,
                        subtitle: editingCol.subtitle || '',
                        bookIds: editingCol.bookIds || [],
                        order: Number(editingCol.order || 99),
                      });
                      setEditingCol(null);
                    }}
                    className="bg-[#F3EBDD] border border-[#B69A65] p-5 space-y-3"
                  >
                    <input
                      required
                      placeholder="Kolleksiya başlığı"
                      value={editingCol.title || ''}
                      onChange={(e) => setEditingCol({ ...editingCol, title: e.target.value })}
                      className="w-full px-3 py-2 bg-[#FAF6ED] border border-[#B69A65]/60 text-sm"
                    />
                    <input
                      placeholder="Alt başlıq"
                      value={editingCol.subtitle || ''}
                      onChange={(e) => setEditingCol({ ...editingCol, subtitle: e.target.value })}
                      className="w-full px-3 py-2 bg-[#FAF6ED] border border-[#B69A65]/60 text-sm"
                    />
                    <div>
                      <p className="text-xs text-[#777264] mb-1.5">Kolleksiyadakı kitablar:</p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 max-h-48 overflow-y-auto p-2 bg-[#FAF6ED] border border-[#E8DDC8]">
                        {books.map((b) => {
                          const checked = (editingCol.bookIds || []).includes(b.id);
                          return (
                            <label key={b.id} className="flex items-center gap-2 text-xs cursor-pointer">
                              <input
                                type="checkbox"
                                checked={checked}
                                onChange={(e) => {
                                  const curr = editingCol.bookIds || [];
                                  const next = e.target.checked
                                    ? [...curr, b.id]
                                    : curr.filter((x) => x !== b.id);
                                  setEditingCol({ ...editingCol, bookIds: next });
                                }}
                              />
                              <span className="truncate">{b.title}</span>
                            </label>
                          );
                        })}
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <button type="submit" className="px-5 py-2 bg-[#48583B] text-[#FAF6ED] text-xs font-medium cursor-pointer">
                        Yadda saxla
                      </button>
                      <button type="button" onClick={() => setEditingCol(null)} className="px-5 py-2 border border-[#B69A65] text-xs cursor-pointer">
                        Ləğv et
                      </button>
                    </div>
                  </form>
                )}

                <div className="space-y-2">
                  {collections.map((col) => (
                    <div key={col.id} className="flex items-center justify-between p-4 border border-[#E8DDC8] bg-[#F3EBDD]/50">
                      <div>
                        <p className="font-semibold text-sm">{col.title}</p>
                        <p className="text-xs text-[#777264] tabular-nums">{col.bookIds.length} kitab</p>
                      </div>
                      <div className="flex gap-2">
                        <button type="button" onClick={() => setEditingCol(col)} className="p-1.5 text-[#48583B] cursor-pointer">
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button type="button" onClick={() => deleteCollection(col.id)} className="p-1.5 text-[#702D3D] cursor-pointer">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* 11. BOOK OF THE DAY */}
            {tab === 'book-of-day' && (
              <div className="space-y-5">
                <h1 className="font-display text-3xl font-semibold pb-4 border-b border-[#E8DDC8]">
                  Günün kitabı
                </h1>
                <p className="text-sm text-[#777264]">
                  Ana səhifədə xüsusi vitrin olaraq göstəriləcək günün kitabını seçin:
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[480px] overflow-y-auto">
                  {books.map((b) => {
                    const selected = settings.bookOfTheDayId === b.id;
                    return (
                      <button
                        key={b.id}
                        type="button"
                        onClick={() => saveSettings({ ...settings, bookOfTheDayId: b.id })}
                        className={`p-4 border text-left flex items-center justify-between gap-3 cursor-pointer ${
                          selected
                            ? 'bg-[#303C2B] text-[#FAF6ED] border-[#B69A65]'
                            : 'bg-[#F3EBDD] border-[#E8DDC8] hover:border-[#B69A65]'
                        }`}
                      >
                        <div className="min-w-0">
                          <p className="font-semibold text-sm truncate">{b.title}</p>
                          <p className={`text-xs truncate ${selected ? 'text-[#E8DDC8]' : 'text-[#777264]'}`}>
                            {b.authorName}
                          </p>
                        </div>
                        {selected && <Check className="w-4 h-4 text-[#B69A65] shrink-0" />}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* 12. QUOTES */}
            {tab === 'quotes' && (
              <div className="space-y-5">
                <div className="flex items-center justify-between pb-4 border-b border-[#E8DDC8]">
                  <h1 className="font-display text-3xl font-semibold">Günün sitatı</h1>
                  <button
                    type="button"
                    onClick={() => setEditingQuote({ text: '', author: '', work: '', isActive: false })}
                    className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#48583B] text-[#FAF6ED] text-xs font-medium cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Yeni sitat</span>
                  </button>
                </div>

                {editingQuote && (
                  <form
                    onSubmit={async (e) => {
                      e.preventDefault();
                      const id = editingQuote.id || `quote-${Date.now()}`;
                      await saveQuote({
                        id,
                        text: (editingQuote.text || '').trim(),
                        author: (editingQuote.author || '').trim(),
                        work: (editingQuote.work || '').trim(),
                        isActive: Boolean(editingQuote.isActive),
                      });
                      setEditingQuote(null);
                    }}
                    className="bg-[#F3EBDD] border border-[#B69A65] p-5 space-y-3"
                  >
                    <textarea
                      required
                      rows={2}
                      placeholder="Sitat mətni"
                      value={editingQuote.text || ''}
                      onChange={(e) => setEditingQuote({ ...editingQuote, text: e.target.value })}
                      className="w-full px-3 py-2 bg-[#FAF6ED] border border-[#B69A65]/60 text-sm"
                    />
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <input
                        required
                        placeholder="Müəllif"
                        value={editingQuote.author || ''}
                        onChange={(e) => setEditingQuote({ ...editingQuote, author: e.target.value })}
                        className="px-3 py-2 bg-[#FAF6ED] border border-[#B69A65]/60 text-sm"
                      />
                      <input
                        placeholder="Əsərin adı"
                        value={editingQuote.work || ''}
                        onChange={(e) => setEditingQuote({ ...editingQuote, work: e.target.value })}
                        className="px-3 py-2 bg-[#FAF6ED] border border-[#B69A65]/60 text-sm"
                      />
                    </div>
                    <div className="flex gap-2">
                      <button type="submit" className="px-5 py-2 bg-[#48583B] text-[#FAF6ED] text-xs font-medium cursor-pointer">
                        Yadda saxla
                      </button>
                      <button type="button" onClick={() => setEditingQuote(null)} className="px-5 py-2 border border-[#B69A65] text-xs cursor-pointer">
                        Ləğv et
                      </button>
                    </div>
                  </form>
                )}

                <div className="space-y-3">
                  {quotes.map((q) => {
                    const isAct = settings.activeQuoteId === q.id || (!settings.activeQuoteId && q.isActive);
                    return (
                      <div key={q.id} className="p-4 border border-[#E8DDC8] bg-[#F3EBDD]/50 flex flex-wrap items-center justify-between gap-4">
                        <div className="flex-1 min-w-[200px]">
                          <p className="font-editorial italic text-sm">“{q.text}”</p>
                          <p className="text-xs text-[#777264] mt-1">
                            {q.author} {q.work ? `· ${q.work}` : ''}
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => saveSettings({ ...settings, activeQuoteId: q.id })}
                            className={`px-3 py-1.5 text-xs font-medium cursor-pointer ${
                              isAct
                                ? 'bg-[#48583B] text-[#FAF6ED]'
                                : 'border border-[#B69A65] text-[#29271F]'
                            }`}
                          >
                            {isAct ? 'Aktiv sitatdır' : 'Aktiv et'}
                          </button>
                          <button type="button" onClick={() => deleteQuote(q.id)} className="p-1.5 text-[#702D3D] cursor-pointer">
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* 13. DISCOUNTS */}
            {tab === 'discounts' && (
              <div className="space-y-5">
                <h1 className="font-display text-3xl font-semibold pb-4 border-b border-[#E8DDC8]">
                  Endirimlər
                </h1>
                <div className="overflow-x-auto border border-[#E8DDC8] max-h-[500px]">
                  <table className="w-full text-sm text-left">
                    <thead className="bg-[#F3EBDD] text-xs text-[#777264] sticky top-0">
                      <tr>
                        <th className="p-3">Kitab</th>
                        <th className="p-3">Əsas qiymət</th>
                        <th className="p-3">Endirim (%)</th>
                        <th className="p-3">Yekun qiymət</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E8DDC8]">
                      {books.map((b) => (
                        <tr key={b.id}>
                          <td className="p-3 font-medium">{b.title}</td>
                          <td className="p-3 tabular-nums">{b.price.toFixed(2)} ₼</td>
                          <td className="p-3">
                            <input
                              type="number"
                              min="0"
                              max="90"
                              defaultValue={b.discountPercent ?? 0}
                              onBlur={(e) => {
                                const val = Math.min(90, Math.max(0, Number(e.target.value) || 0));
                                if (val !== (b.discountPercent ?? 0)) {
                                  saveBook({ ...b, discountPercent: val });
                                }
                              }}
                              className="w-20 px-2 py-1 bg-[#F3EBDD] border border-[#B69A65]/60 text-sm tabular-nums"
                            />
                          </td>
                          <td className="p-3 tabular-nums font-semibold text-[#702D3D]">
                            {getEffectivePrice(b).toFixed(2)} ₼
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* 14. SETTINGS */}
            {tab === 'settings' && (
              <div className="space-y-5">
                <h1 className="font-display text-3xl font-semibold pb-4 border-b border-[#E8DDC8]">
                  Parametrlər
                </h1>
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    await saveSettings({
                      ...settings,
                      announcement,
                      freeShippingThreshold: Number(freeThreshold) || 50,
                      shippingFee: Number(shippingFee) || 4,
                    });
                  }}
                  className="space-y-4 max-w-lg"
                >
                  <div>
                    <label className="block text-xs text-[#777264] mb-1">
                      Mağaza elanı
                    </label>
                    <input
                      value={announcement}
                      onChange={(e) => setAnnouncement(e.target.value)}
                      className="w-full px-3.5 py-2 bg-[#F3EBDD] border border-[#B69A65]/60 text-sm"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs text-[#777264] mb-1">
                        Ödənişsiz çatdırılma həddi (₼)
                      </label>
                      <input
                        type="number"
                        value={freeThreshold}
                        onChange={(e) => setFreeThreshold(e.target.value)}
                        className="w-full px-3.5 py-2 bg-[#F3EBDD] border border-[#B69A65]/60 text-sm tabular-nums"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-[#777264] mb-1">
                        Standart çatdırılma haqqı (₼)
                      </label>
                      <input
                        type="number"
                        value={shippingFee}
                        onChange={(e) => setShippingFee(e.target.value)}
                        className="w-full px-3.5 py-2 bg-[#F3EBDD] border border-[#B69A65]/60 text-sm tabular-nums"
                      />
                    </div>
                  </div>
                  <button
                    type="submit"
                    className="px-6 py-2.5 bg-[#48583B] text-[#FAF6ED] text-sm font-medium hover:bg-[#303C2B] cursor-pointer"
                  >
                    Parametrləri yadda saxla
                  </button>
                </form>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
