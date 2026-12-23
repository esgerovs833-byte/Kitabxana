import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BookMarked,
  ChevronDown,
  Clock,
  Globe,
  MapPin,
  Phone,
  ShieldCheck,
  Truck,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';

interface InfoTopic {
  id: string;
  title: string;
  summary: string;
  details: string[];
}

export function InfoSection() {
  const { books, authors, publishers, settings } = useStore();
  const [openTopicId, setOpenTopicId] = useState<string>('catdirilma');

  const freeThreshold = settings.freeShippingThreshold ?? 50;
  const shippingFee = settings.shippingFee ?? 4;

  const languageCount = useMemo(
    () => new Set(books.map((b) => b.language)).size,
    [books]
  );

  const infoTopics: InfoTopic[] = useMemo(
    () => [
      {
        id: 'catdirilma',
        title: 'Çatdırılma şərtləri və müddətləri',
        summary: `Bakı daxilində 24 saat, ${freeThreshold} ₼ üzəri sifarişlərdə pulsuz kuryer xidməti.`,
        details: [
          `Bakı şəhəri üzrə standart çatdırılma haqqı ${shippingFee.toFixed(
            2
          )} ₼ təşkil edir. Sifariş məbləği ${freeThreshold} ₼ və ya daha yüksək olduqda çatdırılma tam pulsuzdur.`,
          'Bakı daxili sifarişlər iş günlərində 24 saat ərzində, ekspres sifarişlər isə 2–3 saat içində ünvana çatdırılır.',
          'Sumqayıt və Abşeron ərazisinə 1–2 iş günü, Azərbaycanın digər rayonlarına isə rəsmi poçt və ya ekspres daşıma ilə 2–4 iş günü ərzində göndəriş edilir.',
        ],
      },
      {
        id: 'keyfiyyet',
        title: 'Orijinal nəşr zəmanəti və qaytarılma qaydası',
        summary: 'Birbaşa nəşriyyat tədarükü, yüksək poliqrafiya və 14 gün ərzində dəyişdirilmə.',
        details: [
          'Kitablar Aləmində təqdim olunan bütün Azərbaycan və dünya ədəbiyyatı kitabları rəsmi nəşriyyatlardan birbaşa təmin edilir.',
          'Çap qüsuru, cild zədələnməsi və ya səhifə çatışmazlığı aşkar edildikdə 14 təqvim günü ərzində heç bir əlavə ödəniş olmadan dəyişdirilir.',
          'Hədiyyəlik nəşrlər xüsusi qoruyucu qablaşdırmada və istəyə uyğun bağlama ilə hazırlanır.',
        ],
      },
      {
        id: 'taksit-kesbek',
        title: '0% Taksit və 5% Keşbek şərtləri',
        summary: 'Bank və Oxucu kartları ilə 2–12 ay komissiyasız ödəniş və anında bonus.',
        details: [
          'Bütün kataloq nəşrlərini 2, 3, 6 və ya 12 aylıq 0% faizsiz taksitlə hissə-hissə ödəyə bilərsiniz.',
          'Bank və ya Oxucu kartı ilə birdəfəlik ödənişlərdə sifariş məbləğinin 5%-i keşbek olaraq hesablanır.',
          'Nağıllar və Fənlər bölməsindəki seçilmiş dərs vəsaitlərində kampaniya dövründə 10%-dək keşbek qüvvədə olur.',
        ],
      },
      {
        id: 'odenis-ve-destek',
        title: 'Ödəniş üsulları və oxucu dəstəyi',
        summary: 'Onlayn kart, taksit, qapıda nağd və operativ oxucu məsləhəti.',
        details: [
          'Sifarişinizi həm onlayn bank kartı / taksitlə, həm də kuryerə qapıda nağd ödəyə bilərsiniz.',
          'Toplu kitabxana sifarişləri, məktəb və korporativ hədiyyə dəstləri üçün fərdi endirim şərtləri tətbiq olunur.',
          'Kitab seçimi və ya sifariş statusu ilə bağlı suallarınız üçün hər gün 09:00–20:00 arası bizimlə əlaqə saxlaya bilərsiniz.',
        ],
      },
    ],
    [freeThreshold, shippingFee]
  );

  return (
    <section
      id="melumat"
      className="max-w-[1400px] mx-auto px-4 sm:px-6 py-10"
    >
      <div className="bg-white dark:bg-[#171A22] rounded-3xl border border-[#E4E7EC] dark:border-[#262B38] p-6 sm:p-8 lg:p-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8 pb-4 border-b border-[#E4E7EC] dark:border-[#262B38]">
          <div>
            <p className="text-xs tracking-[0.16em] uppercase text-[#059669] font-bold mb-1">
              Oxucu bələdçisi və şərtlər
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#161922] dark:text-[#F3F5F9] text-balance">
              Kitablar Aləmi haqqında məlumat
            </h2>
          </div>
          <Link
            to="/umumi"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#059669] hover:underline whitespace-nowrap"
          >
            <span>Ümumi icmal səhifəsi</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <div className="rounded-2xl bg-[#F4F5F7] dark:bg-[#0E1015] border border-[#E4E7EC] dark:border-[#262B38] p-5">
            <BookMarked className="w-5 h-5 text-[#059669] mb-2.5" />
            <p className="font-display text-3xl font-bold text-[#161922] dark:text-[#F3F5F9] tabular-nums">
              {books.length}
            </p>
            <p className="text-xs text-[#646B7A] dark:text-[#9BA3B4] mt-1">
              Aktiv kitab nəşri
            </p>
          </div>
          <div className="rounded-2xl bg-[#F4F5F7] dark:bg-[#0E1015] border border-[#E4E7EC] dark:border-[#262B38] p-5">
            <Globe className="w-5 h-5 text-[#059669] mb-2.5" />
            <p className="font-display text-3xl font-bold text-[#161922] dark:text-[#F3F5F9] tabular-nums">
              {languageCount} dil
            </p>
            <p className="text-xs text-[#646B7A] dark:text-[#9BA3B4] mt-1">
              Azərbaycan və 5 xarici dil
            </p>
          </div>
          <div className="rounded-2xl bg-[#F4F5F7] dark:bg-[#0E1015] border border-[#E4E7EC] dark:border-[#262B38] p-5">
            <ShieldCheck className="w-5 h-5 text-[#059669] mb-2.5" />
            <p className="font-display text-3xl font-bold text-[#161922] dark:text-[#F3F5F9] tabular-nums">
              {authors.length}+
            </p>
            <p className="text-xs text-[#646B7A] dark:text-[#9BA3B4] mt-1">
              Müəllif · {publishers.length} nəşriyyat
            </p>
          </div>
          <div className="rounded-2xl bg-[#F4F5F7] dark:bg-[#0E1015] border border-[#E4E7EC] dark:border-[#262B38] p-5">
            <Truck className="w-5 h-5 text-[#059669] mb-2.5" />
            <p className="font-display text-3xl font-bold text-[#161922] dark:text-[#F3F5F9] tabular-nums">
              {freeThreshold} ₼+
            </p>
            <p className="text-xs text-[#646B7A] dark:text-[#9BA3B4] mt-1">
              Pulsuz çatdırılma həddi
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-7 space-y-3">
            {infoTopics.map((topic) => {
              const isOpen = openTopicId === topic.id;
              return (
                <div
                  key={topic.id}
                  className="rounded-2xl bg-[#F4F5F7] dark:bg-[#0E1015] border border-[#E4E7EC] dark:border-[#262B38] transition-colors overflow-hidden"
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenTopicId(isOpen ? '' : topic.id)}
                    className="w-full flex items-center justify-between gap-4 p-5 text-left cursor-pointer hover:bg-[#ECEEF2]/70 dark:hover:bg-[#1E222D] transition-colors"
                  >
                    <div>
                      <h3 className="font-display text-lg font-bold text-[#161922] dark:text-[#F3F5F9]">
                        {topic.title}
                      </h3>
                      <p className="text-xs sm:text-sm text-[#646B7A] dark:text-[#9BA3B4] mt-0.5">
                        {topic.summary}
                      </p>
                    </div>
                    <ChevronDown
                      className={`w-5 h-5 text-[#059669] shrink-0 transition-transform duration-200 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>

                  {isOpen && (
                    <div className="px-5 pb-5 pt-3 border-t border-[#E4E7EC] dark:border-[#262B38] space-y-2 text-sm text-[#161922]/85 dark:text-[#F3F5F9]/85 leading-relaxed">
                      {topic.details.map((line, i) => (
                        <p key={i}>{line}</p>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <aside className="lg:col-span-5 rounded-2xl bg-[#F4F5F7] dark:bg-[#0E1015] border border-[#E4E7EC] dark:border-[#262B38] p-6 sm:p-7 space-y-5">
            <div>
              <p className="text-xs tracking-[0.16em] uppercase text-[#059669] font-bold mb-1">
                Kitab Evi və Əlaqə
              </p>
              <h3 className="font-display text-2xl font-bold text-[#161922] dark:text-[#F3F5F9]">
                Oxu salonu və sifariş məlumatı
              </h3>
              <p className="text-sm text-[#646B7A] dark:text-[#9BA3B4] leading-relaxed mt-2">
                Kitablar Aləmi həm onlayn sifarişlər, həm də mütaliə mədəniyyətini yaşadan oxu məkanı ilə xidmətinizdədir.
              </p>
            </div>

            <div className="space-y-3 pt-4 border-t border-[#E4E7EC] dark:border-[#262B38] text-sm">
              <div className="flex items-start gap-3">
                <MapPin className="w-4 h-4 text-[#059669] shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-[#161922] dark:text-[#F3F5F9]">Ünvan</p>
                  <p className="text-xs text-[#646B7A] dark:text-[#9BA3B4]">
                    İstiqlaliyyət küçəsi, 31, Bakı, Azərbaycan
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Clock className="w-4 h-4 text-[#059669] shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-[#161922] dark:text-[#F3F5F9]">İş saatları</p>
                  <p className="text-xs text-[#646B7A] dark:text-[#9BA3B4]">
                    Bazar ertəsi – Şənbə: 09:00–20:00 · Bazar: 10:00–18:00
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Phone className="w-4 h-4 text-[#059669] shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-[#161922] dark:text-[#F3F5F9]">Müştəri xidməti</p>
                  <p className="text-xs text-[#646B7A] dark:text-[#9BA3B4] tabular-nums">
                    +994 12 555 01 42 · info@kitablaralemi.az
                  </p>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                to="/melumat/elaqe"
                className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#059669] hover:bg-[#047857] text-white text-sm font-semibold transition-colors whitespace-nowrap"
              >
                <span>Əlaqə səhifəsi</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/umumi"
                className="inline-flex items-center justify-center px-4 py-2.5 rounded-xl border border-[#E4E7EC] dark:border-[#262B38] text-[#161922] dark:text-[#F3F5F9] text-sm font-semibold hover:border-[#059669] transition-colors whitespace-nowrap"
              >
                Haqqımızda
              </Link>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}
