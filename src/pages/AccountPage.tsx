import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Bookmark,
  BookOpen,
  CreditCard,
  LogOut,
  Package,
  ShieldCheck,
  Trash2,
  User as UserIcon,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { useReader, type ReadingStatus } from '../context/ReaderContext';
import { BookCover } from '../components/BookCover';
import { WaveGreenDecor } from '../components/WaveGreenDecor';
import { ReadingGoalSection } from '../components/ReadingGoalSection';
import { PWAInstallButton } from '../components/PWAInstallButton';

const STATUS_LABELS: Record<ReadingStatus, string> = {
  reading: 'Oxuyuram',
  planned: 'Planlayıram',
  completed: 'Oxudum',
};

export function AccountPage() {
  const {
    user,
    authReady,
    isAdmin,
    userProfile,
    books,
    myOrders,
    favorites,
    cartCount,
    loginWithGoogle,
    logout,
    updateUserProfile,
  } = useStore();
  const { readingShelf, setReadingStatus, updateReadingProgress, openPreview } = useReader();

  const [displayName, setDisplayName] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState('');
  const [address, setAddress] = useState('');
  const [saving, setSaving] = useState(false);

  const shelfItems = useMemo(() => {
    return Object.values(readingShelf)
      .map((entry) => {
        const book = books.find((b) => b.id === entry.bookId);
        if (!book) return null;
        return { entry, book };
      })
      .filter((x): x is NonNullable<typeof x> => Boolean(x))
      .sort((a, b) => b.entry.updatedAt.localeCompare(a.entry.updatedAt));
  }, [readingShelf, books]);

  const cashbackBalance = useMemo(() => {
    const earned = myOrders.reduce((sum, o) => sum + o.total * 0.05, 0);
    return Number((earned + 5).toFixed(2));
  }, [myOrders]);

  useEffect(() => {
    if (userProfile) {
      setDisplayName(userProfile.displayName || '');
      setPhone(userProfile.phone || '');
      setCity(userProfile.city || '');
      setAddress(userProfile.address || '');
    } else if (user) {
      setDisplayName(user.displayName || '');
    }
  }, [user, userProfile]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await updateUserProfile({ displayName, phone, city, address });
    } finally {
      setSaving(false);
    }
  };

  if (!authReady) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center">
        <p className="text-sm text-[#646B7A] dark:text-[#9BA3B4]">Hesab məlumatları yüklənir...</p>
      </div>
    );
  }

  const renderReadingShelfSection = () => (
    <section className="mb-10">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div className="flex items-center gap-2">
          <Bookmark className="w-5 h-5 text-[#059669]" />
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#161922] dark:text-[#F3F5F9]">
            Şəxsi oxu rəfim ({shelfItems.length})
          </h2>
        </div>
        <Link
          to="/kitablar"
          className="text-xs font-semibold text-[#059669] hover:underline"
        >
          Kataloqdan kitab əlavə et →
        </Link>
      </div>

      {shelfItems.length === 0 ? (
        <div className="bg-white dark:bg-[#171A22] rounded-2xl border border-[#E4E7EC] dark:border-[#262B38] p-6 text-center space-y-2">
          <p className="text-sm text-[#646B7A] dark:text-[#9BA3B4]">
            Oxu rəfinizdə hələ ki kitab yoxdur. İstənilən kitabın səhifəsində və ya ön baxışda “Planlayıram”, “Oxuyuram” və ya “Oxudum” seçə bilərsiniz.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {shelfItems.map(({ entry, book }) => {
            const pct = Math.min(
              100,
              Math.round((entry.currentPage / Math.max(1, book.pages)) * 100)
            );
            return (
              <article
                key={book.id}
                className="bg-white dark:bg-[#171A22] rounded-2xl border border-[#E4E7EC] dark:border-[#262B38] p-4 flex gap-4"
              >
                <Link to={`/kitablar/${book.slug}`} className="w-16 shrink-0 rounded-lg overflow-hidden">
                  <BookCover book={book} size="sm" />
                </Link>

                <div className="flex-1 min-w-0 space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-[#059669]">
                        {STATUS_LABELS[entry.status]}
                      </span>
                      <h3 className="font-display text-base font-bold text-[#161922] dark:text-[#F3F5F9] truncate">
                        <Link to={`/kitablar/${book.slug}`} className="hover:text-[#059669]">
                          {book.title}
                        </Link>
                      </h3>
                      <p className="text-xs text-[#646B7A] dark:text-[#9BA3B4] truncate">{book.authorName}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setReadingStatus(book.id, null)}
                      aria-label={`${book.title} rəfdən sil`}
                      className="text-[#8C93A3] hover:text-[#059669] p-1 cursor-pointer shrink-0"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="space-y-1">
                    <div className="flex items-center justify-between text-[11px] text-[#646B7A] dark:text-[#9BA3B4] tabular-nums">
                      <span>
                        Səhifə {entry.currentPage} / {book.pages}
                      </span>
                      <span className="font-bold text-[#161922] dark:text-[#F3F5F9]">{pct}%</span>
                    </div>
                    <div className="h-1.5 rounded-full bg-[#ECEEF2] dark:bg-[#222634] overflow-hidden">
                      <div
                        className="h-full rounded-full bg-[#059669] transition-all"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>

                  {entry.note && (
                    <p className="italic text-xs text-[#646B7A] dark:text-[#9BA3B4] line-clamp-2">
                      “{entry.note}”
                    </p>
                  )}

                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <input
                      type="number"
                      min={0}
                      max={book.pages}
                      value={entry.currentPage}
                      onChange={(e) =>
                        updateReadingProgress(book.id, Number(e.target.value) || 0, book.pages)
                      }
                      aria-label={`${book.title} oxunan səhifə`}
                      className="w-16 rounded-lg px-2 py-1 bg-[#F4F5F7] dark:bg-[#0E1015] border border-[#E4E7EC] dark:border-[#262B38] text-xs tabular-nums focus:outline-none focus:border-[#059669]"
                    />
                    <button
                      type="button"
                      onClick={() => openPreview(book)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-[#E4E7EC] dark:border-[#262B38] text-[11px] font-semibold text-[#161922] dark:text-[#F3F5F9] hover:border-[#059669] cursor-pointer"
                    >
                      <BookOpen className="w-3 h-3" />
                      <span>Parça oxu</span>
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );

  if (!user) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-14 space-y-12">
        <div className="max-w-xl mx-auto bg-white dark:bg-[#171A22] rounded-3xl border border-[#E4E7EC] dark:border-[#262B38] p-8 sm:p-10 text-center space-y-5 shadow-xs">
          <span className="w-14 h-14 rounded-2xl bg-[#059669]/10 text-[#059669] inline-flex items-center justify-center mx-auto">
            <UserIcon className="w-7 h-7" />
          </span>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#161922] dark:text-[#F3F5F9]">
            Şəxsi kabinetə giriş
          </h1>
          <p className="text-sm text-[#646B7A] dark:text-[#9BA3B4] leading-relaxed">
            Seçilmiş kitablarınızı, keşbek balansınızı və sifariş tarixçənizi izləmək üçün Google hesabınızla daxil olun.
          </p>
          <button
            type="button"
            onClick={loginWithGoogle}
            className="w-full py-3 rounded-xl bg-[#059669] hover:bg-[#047857] text-white text-sm font-semibold transition-colors cursor-pointer"
          >
            Google ilə daxil ol
          </button>
          <p className="text-xs text-[#646B7A] dark:text-[#9BA3B4]">
            Şifrə sıfırlama və təhlükəsizlik parametrləri Google hesabınız üzərindən idarə olunur.
          </p>
        </div>

        <ReadingGoalSection />

        {shelfItems.length > 0 && renderReadingShelfSection()}
      </div>
    );
  }

  return (
    <div className="max-w-[1400px] mx-auto px-4 sm:px-6 py-10">
      <div className="pb-6 mb-8 border-b border-[#E4E7EC] dark:border-[#262B38] flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs tracking-[0.16em] uppercase text-[#059669] font-bold mb-1">
            Şəxsi kabinet
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#161922] dark:text-[#F3F5F9]">
            Xoş gəlmisiniz, {userProfile?.displayName || user.displayName || 'Oxucu'}
          </h1>
          <p className="text-sm text-[#646B7A] dark:text-[#9BA3B4] mt-1">{user.email}</p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <PWAInstallButton variant="card" />
          {isAdmin && (
            <Link
              to="/admin"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#059669] hover:bg-[#047857] text-white text-sm font-semibold"
            >
              <ShieldCheck className="w-4 h-4" />
              <span>İdarə paneli</span>
            </Link>
          )}
          <button
            type="button"
            onClick={logout}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-[#E4E7EC] dark:border-[#262B38] text-[#161922] dark:text-[#F3F5F9] text-sm font-semibold hover:border-[#059669] cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>Çıxış et</span>
          </button>
        </div>
      </div>

      {/* Wavy Green Virtual Reader Bonus Card + Summary Tiles */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 mb-10">
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-tr from-[#064E3B] via-[#059669] to-[#14B8A6] text-white p-5 shadow-md">
          <WaveGreenDecor variant="card" />
          <div className="relative">
            <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-white/90">
              <span>Keşbek balansı</span>
              <CreditCard className="w-4 h-4" />
            </div>
            <p className="font-display text-3xl font-bold tabular-nums mt-2">
              {cashbackBalance.toFixed(2)} ₼
            </p>
            <p className="text-[11px] text-white/85 mt-1">5% daimi keşbek</p>
          </div>
        </div>

        <Link
          to="/secilmisler"
          className="bg-white dark:bg-[#171A22] rounded-2xl border border-[#E4E7EC] dark:border-[#262B38] hover:border-[#059669] p-5 transition-colors"
        >
          <p className="text-xs text-[#646B7A] dark:text-[#9BA3B4]">Seçilmişlər</p>
          <p className="font-display text-3xl font-bold text-[#161922] dark:text-[#F3F5F9] tabular-nums mt-1">
            {favorites.length} kitab
          </p>
        </Link>
        <Link
          to="/sebet"
          className="bg-white dark:bg-[#171A22] rounded-2xl border border-[#E4E7EC] dark:border-[#262B38] hover:border-[#059669] p-5 transition-colors"
        >
          <p className="text-xs text-[#646B7A] dark:text-[#9BA3B4]">Səbətim</p>
          <p className="font-display text-3xl font-bold text-[#161922] dark:text-[#F3F5F9] tabular-nums mt-1">
            {cartCount} ədəd
          </p>
        </Link>
        <div className="bg-white dark:bg-[#171A22] rounded-2xl border border-[#E4E7EC] dark:border-[#262B38] p-5">
          <p className="text-xs text-[#646B7A] dark:text-[#9BA3B4]">Oxu rəfim</p>
          <p className="font-display text-3xl font-bold text-[#059669] tabular-nums mt-1">
            {shelfItems.length} kitab
          </p>
        </div>
        <div className="bg-white dark:bg-[#171A22] rounded-2xl border border-[#E4E7EC] dark:border-[#262B38] p-5">
          <p className="text-xs text-[#646B7A] dark:text-[#9BA3B4]">Sifarişlərim</p>
          <p className="font-display text-3xl font-bold text-[#161922] dark:text-[#F3F5F9] tabular-nums mt-1">
            {myOrders.length} sifariş
          </p>
        </div>
      </div>

      <ReadingGoalSection />

      {renderReadingShelfSection()}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Profile Form */}
        <div className="lg:col-span-5 bg-white dark:bg-[#171A22] rounded-2xl border border-[#E4E7EC] dark:border-[#262B38] p-6">
          <h2 className="font-display text-2xl font-bold text-[#161922] dark:text-[#F3F5F9] mb-4">
            Profil məlumatları
          </h2>
          <form onSubmit={handleSave} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-[#646B7A] dark:text-[#9BA3B4] mb-1">
                Ad və soyad
              </label>
              <input
                type="text"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                className="w-full rounded-xl px-3.5 py-2 bg-[#F4F5F7] dark:bg-[#0E1015] border border-[#E4E7EC] dark:border-[#262B38] text-sm text-[#161922] dark:text-[#F3F5F9] focus:outline-none focus:border-[#059669]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#646B7A] dark:text-[#9BA3B4] mb-1">
                Telefon
              </label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+994 50 000 00 00"
                className="w-full rounded-xl px-3.5 py-2 bg-[#F4F5F7] dark:bg-[#0E1015] border border-[#E4E7EC] dark:border-[#262B38] text-sm text-[#161922] dark:text-[#F3F5F9] tabular-nums focus:outline-none focus:border-[#059669]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#646B7A] dark:text-[#9BA3B4] mb-1">
                Şəhər
              </label>
              <input
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="Bakı"
                className="w-full rounded-xl px-3.5 py-2 bg-[#F4F5F7] dark:bg-[#0E1015] border border-[#E4E7EC] dark:border-[#262B38] text-sm text-[#161922] dark:text-[#F3F5F9] focus:outline-none focus:border-[#059669]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#646B7A] dark:text-[#9BA3B4] mb-1">
                Çatdırılma ünvanı
              </label>
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="w-full rounded-xl px-3.5 py-2 bg-[#F4F5F7] dark:bg-[#0E1015] border border-[#E4E7EC] dark:border-[#262B38] text-sm text-[#161922] dark:text-[#F3F5F9] focus:outline-none focus:border-[#059669]"
              />
            </div>
            <button
              type="submit"
              disabled={saving}
              className="px-6 py-2.5 rounded-xl bg-[#059669] hover:bg-[#047857] text-white text-sm font-semibold transition-colors cursor-pointer disabled:opacity-60"
            >
              {saving ? 'Yadda saxlanılır...' : 'Məlumatları yenilə'}
            </button>
          </form>
        </div>

        {/* Order History */}
        <div className="lg:col-span-7 space-y-4">
          <h2 className="font-display text-2xl font-bold text-[#161922] dark:text-[#F3F5F9]">
            Sifariş tarixçəsi
          </h2>
          {myOrders.length === 0 ? (
            <div className="bg-white dark:bg-[#171A22] rounded-2xl border border-[#E4E7EC] dark:border-[#262B38] p-8 text-center">
              <Package className="w-7 h-7 text-[#646B7A] mx-auto mb-2" />
              <p className="text-sm text-[#646B7A] dark:text-[#9BA3B4]">
                Hələ ki heç bir sifarişiniz yoxdur.
              </p>
            </div>
          ) : (
            myOrders.map((order) => (
              <article
                key={order.id}
                className="bg-white dark:bg-[#171A22] rounded-2xl border border-[#E4E7EC] dark:border-[#262B38] p-5 space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-[#E4E7EC] dark:border-[#262B38]">
                  <div>
                    <span className="text-sm font-bold text-[#161922] dark:text-[#F3F5F9] tabular-nums">
                      {order.id}
                    </span>
                    <span className="text-xs text-[#646B7A] dark:text-[#9BA3B4] ml-3 tabular-nums">
                      {new Date(order.createdAt).toLocaleDateString('az-AZ')}
                    </span>
                  </div>
                  <span className="text-xs font-semibold px-2.5 py-1 rounded-lg bg-[#F4F5F7] dark:bg-[#0E1015] text-[#161922] dark:text-[#F3F5F9]">
                    {order.status}
                  </span>
                </div>

                <div className="space-y-1 text-sm">
                  {order.items.map((item) => (
                    <div key={item.bookId} className="flex justify-between text-[#646B7A] dark:text-[#9BA3B4]">
                      <span>
                        {item.title} × {item.quantity}
                      </span>
                      <span className="tabular-nums text-[#161922] dark:text-[#F3F5F9]">
                        {(item.price * item.quantity).toFixed(2)} ₼
                      </span>
                    </div>
                  ))}
                </div>

                <div className="pt-2 border-t border-[#E4E7EC] dark:border-[#262B38] flex justify-between text-sm font-bold">
                  <span>Ümumi ödəniş ({order.paymentMethod === 'cash' ? 'Nağd' : 'Bank kartı'})</span>
                  <span className="tabular-nums text-[#059669]">
                    {order.total.toFixed(2)} ₼
                  </span>
                </div>
              </article>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
