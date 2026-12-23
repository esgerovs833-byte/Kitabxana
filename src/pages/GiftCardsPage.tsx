import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Check, Copy, Gift, Sparkles, Tag } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import {
  createGiftCard,
  readStoredGiftCards,
  STORE_PROMO_CODES,
  type GiftCardTheme,
  type StoredGiftCard,
} from '../data/promotions';
import { WaveGreenDecor } from '../components/WaveGreenDecor';

const NOMINAL_OPTIONS = [25, 50, 100, 150] as const;

const CARD_THEMES: Array<{
  id: GiftCardTheme;
  label: string;
  gradient: string;
}> = [
  {
    id: 'emerald',
    label: 'Zümrüd dalğa',
    gradient: 'bg-gradient-to-br from-[#064E3B] via-[#059669] to-[#14B8A6]',
  },
  {
    id: 'midnight',
    label: 'Gecə oxucusu',
    gradient: 'bg-gradient-to-br from-[#0F171E] via-[#0E241E] to-[#047857]',
  },
  {
    id: 'forest',
    label: 'Tünd meşə',
    gradient: 'bg-gradient-to-br from-[#022C22] via-[#065F46] to-[#10B981]',
  },
];

export function GiftCardsPage() {
  const { setAppliedPromoCode, showToast } = useStore();
  const navigate = useNavigate();

  const [amount, setAmount] = useState<number>(50);
  const [recipientName, setRecipientName] = useState('');
  const [senderName, setSenderName] = useState('');
  const [message, setMessage] = useState('');
  const [theme, setTheme] = useState<GiftCardTheme>('emerald');
  const [savedCards, setSavedCards] = useState<StoredGiftCard[]>(() =>
    readStoredGiftCards()
  );
  const [copiedCode, setCopiedCode] = useState<string>('');

  const activeTheme =
    CARD_THEMES.find((t) => t.id === theme) || CARD_THEMES[0];

  const handleCreateCard = (e: React.FormEvent) => {
    e.preventDefault();
    const created = createGiftCard({
      amount,
      recipientName,
      senderName,
      message,
      theme,
    });
    setSavedCards(readStoredGiftCards());
    setRecipientName('');
    setSenderName('');
    setMessage('');
    showToast(`Elektron hədiyyə sertifikatı yaradıldı: ${created.code}`);
  };

  const handleCopy = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedCode(code);
      showToast(`${code} buferə kopyalandı.`, 'info');
      window.setTimeout(() => setCopiedCode(''), 2000);
    } catch {
      showToast('Kodu kopyalamaq mümkün olmadı.', 'error');
    }
  };

  const handleApplyToBasket = (code: string) => {
    setAppliedPromoCode(code);
    showToast(`${code} səbətinizdə tətbiq edildi!`);
    navigate('/sebet');
  };

  return (
    <div className="max-w-[1400px] mx-auto px-4 sm:px-6 py-10 space-y-12">
      {/* Page Header */}
      <div className="pb-6 border-b border-[#E4E7EC] dark:border-[#262B38] flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs tracking-[0.16em] uppercase text-[#059669] dark:text-[#34D399] font-bold mb-1">
            <Gift className="w-3.5 h-3.5" />
            <span>Hədiyyə və endirim mərkəzi</span>
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#161922] dark:text-[#F3F5F9]">
            Elektron Hədiyyə Sertifikatları və Promokodlar
          </h1>
          <p className="text-sm sm:text-base text-[#646B7A] dark:text-[#9BA3B4] mt-2 max-w-2xl">
            Sevdiklərinizə kitab seçmək azadlığı hədiyyə edin və ya aktiv promokodları dərhal səbətinizə tətbiq edin.
          </p>
        </div>

        <Link
          to="/sebet"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl wave-green-btn text-white text-sm font-semibold whitespace-nowrap self-start md:self-auto"
        >
          <span>Səbətə keçid</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>

      {/* Gift Card Builder */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Live Preview */}
        <div className="lg:col-span-5 space-y-4">
          <div
            className={`relative overflow-hidden rounded-3xl ${activeTheme.gradient} text-white p-7 sm:p-8 shadow-xl min-h-[260px] flex flex-col justify-between`}
          >
            <WaveGreenDecor variant="card" />

            <div className="relative flex items-start justify-between gap-4">
              <div>
                <p className="text-[11px] uppercase tracking-[0.18em] text-white/85 font-bold">
                  Kitablar Aləmi
                </p>
                <h2 className="font-display text-xl sm:text-2xl font-bold mt-0.5">
                  Elektron Hədiyyə Sertifikatı
                </h2>
              </div>
              <span className="font-display text-3xl font-bold tabular-nums">
                {amount} ₼
              </span>
            </div>

            <div className="relative space-y-2 my-6">
              <p className="text-xs text-white/80">
                Alıcı: <strong className="text-white">{recipientName.trim() || 'Dəyərli oxucu'}</strong>
              </p>
              <p className="font-literary italic text-base text-white/95 leading-snug">
                “{message.trim() || 'Hər səhifədə yeni bir dünya kəşf etməyinizi arzulayıram!'}”
              </p>
            </div>

            <div className="relative pt-4 border-t border-white/20 flex items-center justify-between text-xs text-white/85">
              <span>Göndərən: {senderName.trim() || 'Kitabsevər'}</span>
              <span className="font-mono tracking-wider">HEDIYYE-{amount}-XXXX</span>
            </div>
          </div>

          <p className="text-xs text-[#646B7A] dark:text-[#9BA3B4] leading-relaxed">
            Yaradılan sertifikat kodu bütün kitablar, nağıllar, fənlər və hazır kitab dəstləri üçün səbətdə keçərlidir.
          </p>
        </div>

        {/* Builder Form */}
        <form
          onSubmit={handleCreateCard}
          className="lg:col-span-7 bg-white dark:bg-[#171A22] rounded-3xl border border-[#E4E7EC] dark:border-[#262B38] p-6 sm:p-8 space-y-5 shadow-xs"
        >
          <h2 className="font-display text-2xl font-bold text-[#161922] dark:text-[#F3F5F9]">
            Yeni hədiyyə sertifikatı hazırla
          </h2>

          {/* Nominal */}
          <div className="space-y-2">
            <label className="block text-xs font-bold uppercase tracking-wider text-[#646B7A] dark:text-[#9BA3B4]">
              Sertifikat məbləği (₼)
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
              {NOMINAL_OPTIONS.map((val) => (
                <button
                  key={val}
                  type="button"
                  onClick={() => setAmount(val)}
                  className={`py-2.5 rounded-xl text-sm font-bold border transition-colors cursor-pointer tabular-nums ${
                    amount === val
                      ? 'bg-[#059669] text-white border-[#059669]'
                      : 'bg-[#F4F5F7] dark:bg-[#0E1015] text-[#161922] dark:text-[#F3F5F9] border-[#E4E7EC] dark:border-[#262B38] hover:border-[#059669]'
                  }`}
                >
                  {val} ₼
                </button>
              ))}
              <input
                type="number"
                min={10}
                max={500}
                value={amount}
                onChange={(e) => setAmount(Math.max(10, Math.min(500, Number(e.target.value) || 10)))}
                aria-label="Fərdi məbləğ"
                className="rounded-xl px-3 py-2 bg-[#F4F5F7] dark:bg-[#0E1015] border border-[#E4E7EC] dark:border-[#262B38] text-sm font-bold text-center tabular-nums focus:outline-none focus:border-[#059669]"
              />
            </div>
          </div>

          {/* Card Theme */}
          <div className="space-y-2">
            <label className="block text-xs font-bold uppercase tracking-wider text-[#646B7A] dark:text-[#9BA3B4]">
              Dizayn üslubu
            </label>
            <div className="grid grid-cols-3 gap-2.5">
              {CARD_THEMES.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setTheme(item.id)}
                  className={`py-2.5 px-3 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
                    theme === item.id
                      ? 'bg-[#0E241E] text-white border-[#059669]'
                      : 'bg-[#F4F5F7] dark:bg-[#0E1015] text-[#161922] dark:text-[#F3F5F9] border-[#E4E7EC] dark:border-[#262B38] hover:border-[#059669]'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#646B7A] dark:text-[#9BA3B4] mb-1">
                Alıcının adı
              </label>
              <input
                type="text"
                required
                value={recipientName}
                onChange={(e) => setRecipientName(e.target.value)}
                placeholder="Məs: Aysel Məmmədova"
                className="w-full rounded-xl px-3.5 py-2.5 bg-[#F4F5F7] dark:bg-[#0E1015] border border-[#E4E7EC] dark:border-[#262B38] text-sm text-[#161922] dark:text-[#F3F5F9] focus:outline-none focus:border-[#059669]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#646B7A] dark:text-[#9BA3B4] mb-1">
                Sizin adınız
              </label>
              <input
                type="text"
                required
                value={senderName}
                onChange={(e) => setSenderName(e.target.value)}
                placeholder="Məs: Orxan"
                className="w-full rounded-xl px-3.5 py-2.5 bg-[#F4F5F7] dark:bg-[#0E1015] border border-[#E4E7EC] dark:border-[#262B38] text-sm text-[#161922] dark:text-[#F3F5F9] focus:outline-none focus:border-[#059669]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#646B7A] dark:text-[#9BA3B4] mb-1">
              Təbrik mesajı
            </label>
            <textarea
              rows={2}
              maxLength={180}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Sertifikat üzərində görünəcək xoş sözlər..."
              className="w-full rounded-xl px-3.5 py-2.5 bg-[#F4F5F7] dark:bg-[#0E1015] border border-[#E4E7EC] dark:border-[#262B38] text-sm text-[#161922] dark:text-[#F3F5F9] focus:outline-none focus:border-[#059669]"
            />
          </div>

          <button
            type="submit"
            className="w-full sm:w-auto px-7 py-3 rounded-xl wave-green-btn text-white text-sm font-semibold transition-all cursor-pointer shadow-sm"
          >
            Sertifikat yarat və kodu əldə et ({amount} ₼)
          </button>
        </form>
      </div>

      {/* Saved / Generated Gift Certificates */}
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-[#059669]" />
          <h2 className="font-display text-2xl font-bold text-[#161922] dark:text-[#F3F5F9]">
            Mövcud hədiyyə sertifikatlarınız ({savedCards.length})
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {savedCards.map((card) => (
            <article
              key={card.code}
              className="bg-white dark:bg-[#171A22] rounded-2xl border border-[#E4E7EC] dark:border-[#262B38] p-5 flex flex-col justify-between gap-4"
            >
              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-sm font-bold text-[#059669] dark:text-[#34D399]">
                    {card.code}
                  </span>
                  <span className="font-display text-lg font-bold text-[#161922] dark:text-[#F3F5F9] tabular-nums">
                    {card.remainingBalance.toFixed(2)} ₼
                  </span>
                </div>
                <p className="text-xs text-[#646B7A] dark:text-[#9BA3B4]">
                  Alıcı: {card.recipientName} · Göndərən: {card.senderName}
                </p>
                <p className="text-xs italic text-[#161922]/80 dark:text-[#F3F5F9]/80 line-clamp-2">
                  “{card.message}”
                </p>
              </div>

              <div className="flex items-center gap-2 pt-3 border-t border-[#E4E7EC] dark:border-[#262B38]">
                <button
                  type="button"
                  onClick={() => handleCopy(card.code)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-[#E4E7EC] dark:border-[#262B38] text-xs font-semibold hover:border-[#059669] cursor-pointer"
                >
                  {copiedCode === card.code ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-[#059669]" />
                      <span>Kopyalandı</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Kopyala</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  disabled={card.remainingBalance <= 0}
                  onClick={() => handleApplyToBasket(card.code)}
                  className="flex-1 px-3 py-1.5 rounded-xl bg-[#059669] hover:bg-[#047857] text-white text-xs font-semibold transition-colors cursor-pointer disabled:opacity-45"
                >
                  {card.remainingBalance <= 0 ? 'İstifadə olunub' : 'Səbətdə tətbiq et'}
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Active Store Promo Codes */}
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <Tag className="w-4 h-4 text-[#059669]" />
          <h2 className="font-display text-2xl font-bold text-[#161922] dark:text-[#F3F5F9]">
            Aktiv mağaza promokodları
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {STORE_PROMO_CODES.map((promo) => (
            <article
              key={promo.code}
              className="bg-white dark:bg-[#171A22] rounded-2xl border border-[#E4E7EC] dark:border-[#262B38] p-5 flex flex-col justify-between gap-4"
            >
              <div className="space-y-1.5">
                <p className="font-mono text-base font-bold text-[#059669] dark:text-[#34D399]">
                  {promo.code}
                </p>
                <h3 className="font-display text-base font-bold text-[#161922] dark:text-[#F3F5F9]">
                  {promo.title}
                </h3>
                <p className="text-xs text-[#646B7A] dark:text-[#9BA3B4] leading-relaxed">
                  {promo.description}
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleCopy(promo.code)}
                  className="px-3 py-1.5 rounded-xl border border-[#E4E7EC] dark:border-[#262B38] text-xs font-semibold hover:border-[#059669] cursor-pointer"
                >
                  {copiedCode === promo.code ? 'Kopyalandı' : 'Kopyala'}
                </button>
                <button
                  type="button"
                  onClick={() => handleApplyToBasket(promo.code)}
                  className="flex-1 px-3 py-1.5 rounded-xl bg-[#059669] hover:bg-[#047857] text-white text-xs font-semibold cursor-pointer"
                >
                  Tətbiq et
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
