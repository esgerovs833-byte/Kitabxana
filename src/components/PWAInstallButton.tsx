import React, { useState } from 'react';
import { Download, Share, Smartphone, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  variant?: 'header' | 'card' | 'footer';
}

export function PWAInstallButton({ variant = 'header' }: PWAInstallButtonProps) {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  // Keep header compact: only show in header when native prompt or iOS is ready
  if (variant === 'header' && !isInstallable && !isIOS) {
    return null;
  }

  const handleClick = async () => {
    if (isInstallable) {
      await install();
      return;
    }
    setShowGuide(true);
  };

  return (
    <>
      {variant === 'header' && (
        <button
          type="button"
          onClick={handleClick}
          aria-label="Mobil tətbiqi yüklə"
          className="inline-flex items-center gap-1.5 h-10 px-3 rounded-xl border border-[#059669]/40 bg-[#059669]/10 hover:bg-[#059669] text-[#047857] dark:text-[#34D399] hover:text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          <Download className="w-3.5 h-3.5" />
          <span className="hidden xl:inline">Tətbiqi yüklə</span>
        </button>
      )}

      {variant === 'footer' && (
        <button
          type="button"
          onClick={handleClick}
          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl border border-[#10B981]/40 bg-[#059669]/15 hover:bg-[#059669] text-[#34D399] hover:text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
        >
          <Smartphone className="w-3.5 h-3.5" />
          <span>Mobil tətbiq kimi quraşdır</span>
        </button>
      )}

      {variant === 'card' && (
        <button
          type="button"
          onClick={handleClick}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl wave-green-btn text-white text-xs font-semibold transition-all cursor-pointer whitespace-nowrap shadow-xs"
        >
          <Download className="w-4 h-4" />
          <span>{isInstallable ? 'Tətbiqi quraşdır' : 'Telefona yüklə (PWA)'}</span>
        </button>
      )}

      {showGuide && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Mobil tətbiq kimi quraşdırma"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-[2px] p-4"
          onClick={() => setShowGuide(false)}
        >
          <div
            className="w-full max-w-sm rounded-3xl bg-white dark:bg-[#171A22] border border-[#E4E7EC] dark:border-[#262B38] p-6 shadow-2xl space-y-4 text-left"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span className="w-10 h-10 rounded-xl bg-[#059669]/10 text-[#059669] flex items-center justify-center">
                  <Smartphone className="w-5 h-5" />
                </span>
                <div>
                  <h3 className="font-display text-lg font-bold text-[#161922] dark:text-[#F3F5F9]">
                    Kitablar Aləmi Tətbiqi
                  </h3>
                  <p className="text-xs text-[#646B7A] dark:text-[#9BA3B4]">
                    Əsas ekrana əlavə et
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                aria-label="Bağla"
                className="w-8 h-8 rounded-lg flex items-center justify-center text-[#646B7A] hover:bg-[#F4F5F7] dark:hover:bg-[#222634] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {isIOS ? (
              <ol className="space-y-2.5 text-sm text-[#394050] dark:text-[#CBD1DE]">
                <li className="flex items-start gap-2">
                  <span className="font-bold text-[#059669]">1.</span>
                  <span>
                    Safari panelində <strong className="inline-flex items-center gap-1"><Share className="w-3.5 h-3.5" /> Paylaş</strong> düyməsinə toxunun.
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="font-bold text-[#059669]">2.</span>
                  <span>
                    Aşağı sürüşdürüb <strong>“Əsas ekrana əlavə et”</strong> (Add to Home Screen) seçin.
                  </span>
                </li>
              </ol>
            ) : (
              <ol className="space-y-2.5 text-sm text-[#394050] dark:text-[#CBD1DE]">
                <li className="flex items-start gap-2">
                  <span className="font-bold text-[#059669]">1.</span>
                  <span>
                    Brauzerin ünvan sətrindəki <strong>Quraşdır (Install)</strong> işarəsinə və ya sağ üst menyuya klikləyin.
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="font-bold text-[#059669]">2.</span>
                  <span>
                    <strong>“Tətbiqi quraşdır” / “Əsas ekrana əlavə et”</strong> seçimini təsdiqləyin.
                  </span>
                </li>
              </ol>
            )}

            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="w-full py-2.5 rounded-xl bg-[#059669] hover:bg-[#047857] text-white text-sm font-semibold transition-colors cursor-pointer"
            >
              Başa düşdüm
            </button>
          </div>
        </div>
      )}
    </>
  );
}
