import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Package } from 'lucide-react';
import { BookBundlesSection } from '../components/BookBundlesSection';
import { WaveGreenDecor } from '../components/WaveGreenDecor';

export function BundlesPage() {
  return (
    <div className="max-w-[1400px] mx-auto px-4 sm:px-6 py-10 space-y-8">
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#0F171E] via-[#0E241E] to-[#064E3B] text-white p-7 sm:p-10 border border-white/10 shadow-xl">
        <WaveGreenDecor variant="banner" />
        <div className="relative flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <div className="flex items-center gap-2 text-xs tracking-[0.16em] uppercase text-[#34D399] font-bold">
              <Package className="w-4 h-4" />
              <span>Xüsusi kitab paketləri</span>
            </div>
            <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold leading-tight">
              Hazır Kitab Dəstləri ilə 20%-dək Qənaət
            </h1>
            <p className="text-sm sm:text-base text-white/80 leading-relaxed">
              Məktəblilər, abituriyentlər, uşaqlar və klassika sevənlər üçün bir araya gətirilmiş hazır dəstləri tək kliklə səbətə əlavə edin — dəst endirimi səbətdə avtomatik hesablanır.
            </p>
          </div>

          <Link
            to="/hediyye-kartlari"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl wave-green-btn text-white text-sm font-semibold whitespace-nowrap self-start lg:self-auto"
          >
            <span>Hədiyyə sertifikatı və promokodlar</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>

      <BookBundlesSection initialLimit={12} showSectionLink={false} />
    </div>
  );
}
