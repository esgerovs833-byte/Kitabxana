/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { BrowserRouter, Link, Route, Routes } from 'react-router-dom';
import { ErrorBoundary } from './components/ErrorBoundary';
import { StoreProvider } from './context/StoreContext';
import { ThemeProvider } from './context/ThemeContext';
import { ReaderProvider } from './context/ReaderContext';
import { AudioPlayerProvider } from './context/AudioPlayerContext';
import { BookSplashLoader } from './components/BookLoader';
import { Layout } from './components/Layout';
import { OrnamentalCornerFrame } from './components/OrnamentalDecor';
import { HomePage } from './pages/HomePage';
import { CatalogPage } from './pages/CatalogPage';
import { BookDetailPage } from './pages/BookDetailPage';
import { AuthorsPage } from './pages/AuthorsPage';
import { AuthorDetailPage } from './pages/AuthorDetailPage';
import { PublishersPage } from './pages/PublishersPage';
import { GenresPage } from './pages/GenresPage';
import { FavoritesPage } from './pages/FavoritesPage';
import { BasketPage } from './pages/BasketPage';
import { AccountPage } from './pages/AccountPage';
import { InfoPage } from './pages/InfoPage';
import { AdminPage } from './pages/AdminPage';
import { GeneralPage } from './pages/GeneralPage';
import { ExpensiveBooksPage } from './pages/ExpensiveBooksPage';
import { SubjectsAndTalesPage } from './pages/SubjectsAndTalesPage';
import { GiftCardsPage } from './pages/GiftCardsPage';
import { BundlesPage } from './pages/BundlesPage';

function NotFoundPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-16">
      <OrnamentalCornerFrame className="bg-[#FAF6ED] p-10 sm:p-14 text-center">
        <p className="text-xs tracking-[0.2em] uppercase text-[#702D3D] font-medium mb-2 tabular-nums">
          404 · Səhifə tapılmadı
        </p>
        <h1 className="font-display text-3xl sm:text-5xl font-semibold text-[#29271F] mb-4">
          Axtardığınız səhifə mövcud deyil
        </h1>
        <p className="font-editorial text-sm sm:text-base text-[#777264] leading-relaxed max-w-lg mx-auto mb-8">
          Bu kitabxana rəfində belə bir ünvan tapılmadı. Ana səhifəyə qayıdaraq kataloqumuzu nəzərdən keçirə bilərsiniz.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-4">
          <Link
            to="/"
            className="px-6 py-2.5 bg-[#48583B] text-[#FAF6ED] text-sm font-medium hover:bg-[#303C2B] transition-colors whitespace-nowrap"
          >
            Ana səhifəyə qayıt
          </Link>
          <Link
            to="/kitablar"
            className="px-6 py-2.5 border border-[#B69A65] bg-[#F3EBDD] text-[#29271F] text-sm font-medium hover:bg-[#E8DDC8] transition-colors whitespace-nowrap"
          >
            Kitablara bax
          </Link>
        </div>
      </OrnamentalCornerFrame>
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider>
        <StoreProvider>
          <ReaderProvider>
            <AudioPlayerProvider>
              <BrowserRouter>
                <BookSplashLoader />
                <Layout>
                <Routes>
                  <Route path="/" element={<HomePage />} />
                  <Route path="/kitablar" element={<CatalogPage />} />
                  <Route path="/kitablar/:slug" element={<BookDetailPage />} />
                  <Route path="/muellifler" element={<AuthorsPage />} />
                  <Route path="/muellifler/:slug" element={<AuthorDetailPage />} />
                  <Route path="/nesriyyatlar" element={<PublishersPage />} />
                  <Route path="/nesriyyatlar/:slug" element={<PublishersPage />} />
                  <Route path="/janrlar" element={<GenresPage />} />
                  <Route path="/secilmisler" element={<FavoritesPage />} />
                  <Route path="/sebet" element={<BasketPage />} />
                  <Route path="/hesab" element={<AccountPage />} />
                  <Route path="/melumat/:topic" element={<InfoPage />} />
                  <Route path="/umumi" element={<GeneralPage />} />
                  <Route path="/bahali-olanlar" element={<ExpensiveBooksPage />} />
                  <Route path="/fennler-ve-nagillar" element={<SubjectsAndTalesPage />} />
                  <Route path="/destler" element={<BundlesPage />} />
                  <Route path="/hediyye-kartlari" element={<GiftCardsPage />} />
                  <Route path="/admin" element={<AdminPage />} />
                  <Route path="*" element={<NotFoundPage />} />
                </Routes>
              </Layout>
            </BrowserRouter>
          </AudioPlayerProvider>
          </ReaderProvider>
        </StoreProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}
