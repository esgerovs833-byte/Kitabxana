import React from 'react';
import { Link } from 'react-router-dom';
import { Moon, Sun } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { KitabOraLogo } from './KitabOraLogo';
import { PWAInstallButton } from './PWAInstallButton';

export function Footer() {
  const { isDark, toggleTheme } = useTheme();
  return (
    <footer className="bg-[#171923] text-white border-t border-[#262B38]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 md:py-14">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-10 border-b border-white/10">
          {/* Brand Column */}
          <div className="md:col-span-4 space-y-4">
            <Link to="/" className="inline-block">
              <KitabOraLogo variant="full" tone="light" />
            </Link>
            <p className="text-base font-medium text-white/90">
              “Hər səhifədə yeni bir dünya.”
            </p>
            <p className="text-sm text-white/65 leading-relaxed max-w-sm">
              Kitabların öz hekayəsi, sənin öz dünyan. Azərbaycan və dünya ədəbiyyatının seçmə nəşrlərini 0% taksit və 5% keşbek üstünlüyü ilə təqdim edirik.
            </p>
          </div>

          {/* Navigation */}
          <div className="md:col-span-3 space-y-3">
            <h3 className="font-display text-base font-bold text-white tracking-wide">
              Naviqasiya
            </h3>
            <ul className="space-y-2 text-sm text-white/70">
              <li>
                <Link to="/umumi" className="hover:text-[#34D399] transition-colors">
                  Ümumi icmal
                </Link>
              </li>
              <li>
                <Link to="/kitablar" className="hover:text-[#34D399] transition-colors">
                  Kitab kataloqu
                </Link>
              </li>
              <li>
                <Link to="/fennler-ve-nagillar" className="hover:text-[#34D399] transition-colors">
                  Nağıllar və Fənlər
                </Link>
              </li>
              <li>
                <Link to="/bahali-olanlar" className="hover:text-[#34D399] transition-colors">
                  Bahalı olanlar
                </Link>
              </li>
              <li>
                <Link to="/muellifler" className="hover:text-[#34D399] transition-colors">
                  Müəlliflər (100+)
                </Link>
              </li>
              <li>
                <Link to="/nesriyyatlar" className="hover:text-[#34D399] transition-colors">
                  Nəşriyyatlar
                </Link>
              </li>
              <li>
                <Link to="/janrlar" className="hover:text-[#34D399] transition-colors">
                  Janrlar
                </Link>
              </li>
              <li>
                <Link to="/secilmisler" className="hover:text-[#34D399] transition-colors">
                  Seçilmişlər
                </Link>
              </li>
            </ul>
          </div>

          {/* Customer Information */}
          <div className="md:col-span-3 space-y-3">
            <h3 className="font-display text-base font-bold text-white tracking-wide">
              Müştəri məlumatları
            </h3>
            <ul className="space-y-2 text-sm text-white/70">
              <li>
                <Link to="/destler" className="hover:text-[#34D399] transition-colors">
                  Hazır kitab dəstləri
                </Link>
              </li>
              <li>
                <Link to="/hediyye-kartlari" className="hover:text-[#34D399] transition-colors">
                  Hədiyyə sertifikatları və promokodlar
                </Link>
              </li>
              <li>
                <Link to="/melumat/catdirilma" className="hover:text-[#34D399] transition-colors">
                  Çatdırılma şərtləri
                </Link>
              </li>
              <li>
                <Link to="/melumat/qaytarma" className="hover:text-[#34D399] transition-colors">
                  Geri qaytarma siyasəti
                </Link>
              </li>
              <li>
                <Link to="/melumat/mexfilik" className="hover:text-[#34D399] transition-colors">
                  Məxfilik siyasəti
                </Link>
              </li>
              <li>
                <Link to="/melumat/elaqe" className="hover:text-[#34D399] transition-colors">
                  Əlaqə və kitabxana ünvanı
                </Link>
              </li>
              <li>
                <Link to="/hesab" className="hover:text-[#34D399] transition-colors">
                  Şəxsi kabinet
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact & Socials */}
          <div className="md:col-span-2 space-y-3">
            <h3 className="font-display text-base font-bold text-white tracking-wide">
              Əlaqə
            </h3>
            <div className="space-y-2 text-sm text-white/70">
              <p>Bakı ş., Nizami küç. 42</p>
              <p className="tabular-nums">+994 12 492 00 00</p>
              <p>info@kitablaralemi.az</p>
              <div className="pt-2 flex items-center gap-3 text-xs text-[#34D399]">
                <a
                  href="https://instagram.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white underline underline-offset-4"
                >
                  Instagram
                </a>
                <a
                  href="https://t.me"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white underline underline-offset-4"
                >
                  Telegram
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom copyright & theme switch */}
        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-white/60">
          <p>© {new Date().getFullYear()} Kitablar Aləmi. Bütün hüquqlar qorunur.</p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <PWAInstallButton variant="footer" />
            <button
              type="button"
              onClick={toggleTheme}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl border border-white/15 hover:border-[#059669] text-white transition-colors cursor-pointer whitespace-nowrap"
            >
              {isDark ? (
                <>
                  <Sun className="w-3.5 h-3.5 text-[#34D399]" />
                  <span>Gündüz rejimi</span>
                </>
              ) : (
                <>
                  <Moon className="w-3.5 h-3.5 text-[#34D399]" />
                  <span>Gecə rejimi</span>
                </>
              )}
            </button>
            <p className="hidden md:block">Hər səhifədə yeni bir dünya.</p>
          </div>
        </div>
      </div>
    </footer>
  );
}
