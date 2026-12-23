import React, { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  ChevronDown,
  Heart,
  Menu,
  Moon,
  Search,
  ShieldCheck,
  ShoppingBag,
  Sun,
  User,
  X,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { useTheme } from '../context/ThemeContext';
import { useReader } from '../context/ReaderContext';
import { KitabOraLogo } from './KitabOraLogo';
import { PWAInstallButton } from './PWAInstallButton';

const PRIMARY_NAV = [
  { to: '/', label: 'Ana səhifə', end: true },
  { to: '/kitablar', label: 'Kitablar' },
  { to: '/fennler-ve-nagillar', label: 'Nağıllar və Fənlər' },
  { to: '/muellifler', label: 'Müəlliflər' },
  { to: '/nesriyyatlar', label: 'Nəşriyyatlar' },
];

const MORE_NAV = [
  { to: '/destler', label: 'Hazır kitab dəstləri' },
  { to: '/hediyye-kartlari', label: 'Hədiyyə sertifikatları' },
  { to: '/umumi', label: 'Ümumi icmal' },
  { to: '/bahali-olanlar', label: 'Bahalı və nadir nəşrlər' },
  { to: '/janrlar', label: 'Janrlar' },
  { to: '/kitablar?nov=az', label: 'Azərbaycan ədəbiyyatı' },
  { to: '/kitablar?nov=dunya', label: 'Dünya ədəbiyyatı' },
  { to: '/kitablar?endirim=1', label: 'Endirimli kitablar' },
];

export function Header() {
  const { favorites, cartCount, user, isAdmin } = useStore();
  const { isDark, toggleTheme } = useTheme();
  const { openCartDrawer } = useReader();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [sectionsOpen, setSectionsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setSectionsOpen(false);
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!sectionsOpen) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setSectionsOpen(false);
      }
    };
    window.addEventListener('mousedown', handleClickOutside);
    return () => window.removeEventListener('mousedown', handleClickOutside);
  }, [sectionsOpen]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim();
    setSearchOpen(false);
    setMobileOpen(false);
    if (q) {
      navigate(`/kitablar?axtar=${encodeURIComponent(q)}`);
    } else {
      navigate('/kitablar');
    }
  };

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-white/95 dark:bg-[#14171F]/95 backdrop-blur-md text-[#161922] dark:text-[#F3F5F9] border-b border-[#E4E7EC] dark:border-[#262B38] shadow-[0_1px_12px_rgba(16,24,40,0.05)]">
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-6">
        {/* Zone 1: Brand Logo */}
        <Link
          to="/"
          className="shrink-0 focus-visible:outline-2 focus-visible:outline-[#059669] rounded-lg"
        >
          <KitabOraLogo variant="compact" tone="dark" />
        </Link>

        {/* Zone 2: Clean Single-Line Navigation */}
        <nav
          aria-label="Əsas naviqasiya"
          className="hidden lg:flex items-center gap-6 text-[14px] font-medium"
        >
          {PRIMARY_NAV.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `relative py-1 whitespace-nowrap shrink-0 transition-colors hover:text-[#047857] dark:hover:text-[#34D399] ${
                  isActive
                    ? 'text-[#047857] dark:text-[#34D399] font-semibold after:absolute after:bottom-0 after:left-0 after:right-0 after:h-[2px] after:rounded-full after:bg-gradient-to-r after:from-[#047857] after:via-[#10B981] after:to-[#0D9488]'
                    : 'text-[#394050] dark:text-[#CBD1DE]'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}

          {/* Dropdown for additional sections */}
          <div className="relative" ref={dropdownRef}>
            <button
              type="button"
              onClick={() => setSectionsOpen((prev) => !prev)}
              aria-expanded={sectionsOpen}
              className={`inline-flex items-center gap-1 py-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer hover:text-[#047857] dark:hover:text-[#34D399] ${
                sectionsOpen
                  ? 'text-[#047857] dark:text-[#34D399] font-semibold'
                  : 'text-[#394050] dark:text-[#CBD1DE]'
              }`}
            >
              <span>Bölmələr</span>
              <ChevronDown
                className={`w-4 h-4 transition-transform duration-150 ${
                  sectionsOpen ? 'rotate-180' : ''
                }`}
              />
            </button>

            {sectionsOpen && (
              <div className="absolute left-0 top-full mt-3 w-60 rounded-2xl bg-white dark:bg-[#171A22] border border-[#E4E7EC] dark:border-[#262B38] shadow-xl p-2 z-50 page-turn-enter">
                {MORE_NAV.map((sub) => (
                  <Link
                    key={sub.to}
                    to={sub.to}
                    onClick={() => setSectionsOpen(false)}
                    className="block px-3.5 py-2.5 rounded-xl text-sm font-medium text-[#161922] dark:text-[#F3F5F9] hover:bg-[#F4F5F7] dark:hover:bg-[#222634] hover:text-[#047857] dark:hover:text-[#34D399] transition-colors"
                  >
                    {sub.label}
                  </Link>
                ))}
              </div>
            )}
          </div>
        </nav>

        {/* Zone 3: Utility Actions */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <PWAInstallButton variant="header" />
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={isDark ? 'Gündüz rejiminə keç' : 'Gecə rejiminə keç'}
            title={isDark ? 'Gündüz rejimi' : 'Gecə rejimi'}
            className="inline-flex items-center justify-center gap-1.5 h-10 px-2.5 rounded-xl border border-[#E4E7EC] dark:border-[#262B38] hover:border-[#059669]/50 text-[#394050] dark:text-[#CBD1DE] hover:text-[#047857] dark:hover:text-[#34D399] transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            {isDark ? (
              <Sun className="w-4 h-4 text-[#34D399]" />
            ) : (
              <Moon className="w-4 h-4 text-[#394050]" />
            )}
            <span className="hidden xl:inline text-xs font-medium">
              {isDark ? 'Gündüz' : 'Gecə'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setSearchOpen((prev) => !prev)}
            aria-label="Axtarış"
            className={`w-10 h-10 rounded-xl flex items-center justify-center transition-colors cursor-pointer ${
              searchOpen
                ? 'wave-green-btn text-white'
                : 'text-[#394050] dark:text-[#CBD1DE] hover:bg-[#F4F5F7] dark:hover:bg-[#222634]'
            }`}
          >
            <Search className="w-[18px] h-[18px]" />
          </button>

          <Link
            to="/secilmisler"
            aria-label="Seçilmişlər"
            className="relative w-10 h-10 rounded-xl flex items-center justify-center text-[#394050] dark:text-[#CBD1DE] hover:bg-[#F4F5F7] dark:hover:bg-[#222634] transition-colors"
          >
            <Heart className="w-[18px] h-[18px]" />
            {favorites.length > 0 && (
              <span className="absolute top-1 right-1 min-w-[17px] h-[17px] px-1 bg-[#171923] dark:bg-[#059669] text-white text-[10px] font-bold tabular-nums flex items-center justify-center rounded-full">
                {favorites.length}
              </span>
            )}
          </Link>

          <button
            type="button"
            onClick={openCartDrawer}
            aria-label="Səbəti aç"
            className="relative w-10 h-10 rounded-xl flex items-center justify-center text-[#394050] dark:text-[#CBD1DE] hover:bg-[#F4F5F7] dark:hover:bg-[#222634] transition-colors cursor-pointer"
          >
            <ShoppingBag className="w-[18px] h-[18px]" />
            {cartCount > 0 && (
              <span className="absolute top-1 right-1 min-w-[17px] h-[17px] px-1 bg-[#059669] text-white text-[10px] font-bold tabular-nums flex items-center justify-center rounded-full">
                {cartCount}
              </span>
            )}
          </button>

          {isAdmin && (
            <Link
              to="/admin"
              aria-label="İdarə paneli"
              className="hidden sm:inline-flex items-center gap-1.5 h-10 px-3 rounded-xl border border-[#E4E7EC] dark:border-[#262B38] text-xs font-semibold text-[#161922] dark:text-[#F3F5F9] hover:border-[#059669] transition-colors whitespace-nowrap shrink-0"
            >
              <ShieldCheck className="w-3.5 h-3.5 text-[#059669] dark:text-[#34D399]" />
              <span>Admin</span>
            </Link>
          )}

          <Link
            to="/hesab"
            aria-label="İstifadəçi hesabı"
            className="inline-flex items-center gap-2 h-10 px-3.5 rounded-xl wave-green-btn text-white text-xs sm:text-sm font-semibold transition-all whitespace-nowrap shrink-0 shadow-xs"
          >
            <User className="w-4 h-4" />
            <span className="hidden sm:inline">
              {user ? 'Kabinetim' : 'Daxil ol'}
            </span>
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Menyunu bağla' : 'Menyunu aç'}
            className="lg:hidden w-10 h-10 rounded-xl flex items-center justify-center text-[#161922] dark:text-[#F3F5F9] hover:bg-[#F4F5F7] dark:hover:bg-[#222634] cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Expandable Search Bar */}
      {searchOpen && (
        <div className="border-t border-[#E4E7EC] dark:border-[#262B38] bg-[#F8F9FB] dark:bg-[#171A22] px-4 py-3">
          <form onSubmit={handleSearchSubmit} className="max-w-3xl mx-auto flex items-center gap-2.5">
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Kitab adı, müəllif, nəşriyyat və ya ISBN axtarın..."
              autoFocus
              className="flex-1 rounded-xl bg-white dark:bg-[#0E1015] text-[#161922] dark:text-[#F3F5F9] placeholder-[#8C93A3] px-4 py-2.5 text-sm border border-[#E4E7EC] dark:border-[#262B38] focus:outline-none focus:border-[#059669]"
            />
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl wave-green-btn text-white text-sm font-semibold transition-all whitespace-nowrap cursor-pointer"
            >
              Axtar
            </button>
            <button
              type="button"
              onClick={() => setSearchOpen(false)}
              aria-label="Axtarışı bağla"
              className="p-2.5 rounded-xl text-[#646B7A] hover:text-[#161922] dark:hover:text-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}

      {/* Mobile Drawer Navigation */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-[#E4E7EC] dark:border-[#262B38] bg-white dark:bg-[#14171F] px-4 py-4 space-y-3 max-h-[calc(100vh-65px)] overflow-y-auto">
          <form onSubmit={handleSearchSubmit} className="flex gap-2">
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Kitab və ya müəllif axtar..."
              className="flex-1 rounded-xl bg-[#F4F5F7] dark:bg-[#1E222D] text-[#161922] dark:text-[#F3F5F9] placeholder-[#8C93A3] px-3.5 py-2 text-sm border border-[#E4E7EC] dark:border-[#262B38] focus:outline-none focus:border-[#059669]"
            />
            <button
              type="submit"
              className="px-4 py-2 rounded-xl wave-green-btn text-white text-sm font-semibold cursor-pointer"
            >
              Axtar
            </button>
          </form>

          <nav className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
            {[...PRIMARY_NAV, ...MORE_NAV].map((item) => (
              <Link
                key={item.to}
                to={item.to}
                onClick={() => setMobileOpen(false)}
                className="px-3.5 py-2.5 rounded-xl text-sm font-medium text-[#161922] dark:text-[#F3F5F9] hover:bg-[#F4F5F7] dark:hover:bg-[#222634] hover:text-[#047857] dark:hover:text-[#34D399] transition-colors"
              >
                {item.label}
              </Link>
            ))}
            {isAdmin && (
              <Link
                to="/admin"
                onClick={() => setMobileOpen(false)}
                className="px-3.5 py-2.5 rounded-xl text-sm font-semibold text-[#047857] dark:text-[#34D399] hover:bg-[#F4F5F7] dark:hover:bg-[#222634] transition-colors"
              >
                İdarə paneli
              </Link>
            )}
          </nav>

          <div className="pt-2 border-t border-[#E4E7EC] dark:border-[#262B38] flex justify-start">
            <PWAInstallButton variant="card" />
          </div>
        </div>
      )}
    </header>
  );
}
