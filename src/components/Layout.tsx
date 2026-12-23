import React, { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { Header } from './Header';
import { Footer } from './Footer';
import { ToastBanner } from './ToastBanner';
import { BookPreviewModal } from './BookPreviewModal';
import { CartDrawer } from './CartDrawer';
import { MiniAudioPlayer } from './MiniAudioPlayer';
import { OfflineIndicator } from './OfflineIndicator';
import { useAudioPlayer } from '../context/AudioPlayerContext';

export function Layout({ children }: { children: React.ReactNode }) {
  const { pathname } = useLocation();
  const { activeBook } = useAudioPlayer();

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [pathname]);

  return (
    <div
      className={`min-h-screen flex flex-col bg-[#F4F5F7] dark:bg-[#0E1015] text-[#161922] dark:text-[#F3F5F9] overflow-x-clip ${
        activeBook ? 'pb-24' : ''
      }`}
    >
      <Header />
      <div className="h-16 shrink-0" aria-hidden="true" />
      <main key={pathname} className="flex-1 page-turn-enter">
        {children}
      </main>
      <Footer />
      <BookPreviewModal />
      <CartDrawer />
      <MiniAudioPlayer />
      <OfflineIndicator />
      <ToastBanner />
    </div>
  );
}
