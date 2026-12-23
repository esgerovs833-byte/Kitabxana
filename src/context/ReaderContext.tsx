import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import type { Book } from '../types';

export type ReadingStatus = 'planned' | 'reading' | 'completed';

export interface ReadingShelfEntry {
  bookId: string;
  status: ReadingStatus;
  currentPage: number;
  note: string;
  updatedAt: string;
}

interface ReaderContextValue {
  previewBook: Book | null;
  openPreview: (book: Book) => void;
  closePreview: () => void;

  isCartDrawerOpen: boolean;
  openCartDrawer: () => void;
  closeCartDrawer: () => void;
  toggleCartDrawer: () => void;

  readingShelf: Record<string, ReadingShelfEntry>;
  getReadingEntry: (bookId: string) => ReadingShelfEntry | undefined;
  setReadingStatus: (bookId: string, status: ReadingStatus | null, totalPages?: number) => void;
  updateReadingProgress: (bookId: string, currentPage: number, totalPages?: number) => void;
  updateReadingNote: (bookId: string, note: string) => void;
  annualGoal: number;
  setAnnualGoal: (goal: number) => void;
}

const ReaderContext = createContext<ReaderContextValue | undefined>(undefined);

const LS_READING_SHELF_KEY = 'kitabora_reading_shelf_v1';
const LS_ANNUAL_GOAL_KEY = 'kitabora_annual_goal_v1';

function readShelfFromStorage(): Record<string, ReadingShelfEntry> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(LS_READING_SHELF_KEY);
    return raw ? (JSON.parse(raw) as Record<string, ReadingShelfEntry>) : {};
  } catch {
    return {};
  }
}

function readAnnualGoalFromStorage(): number {
  if (typeof window === 'undefined') return 12;
  try {
    const raw = window.localStorage.getItem(LS_ANNUAL_GOAL_KEY);
    const parsed = raw ? Number(raw) : 12;
    if (!Number.isFinite(parsed) || parsed < 1) return 12;
    return Math.min(200, Math.round(parsed));
  } catch {
    return 12;
  }
}

export function ReaderProvider({ children }: { children: React.ReactNode }) {
  const [previewBook, setPreviewBook] = useState<Book | null>(null);
  const [isCartDrawerOpen, setIsCartDrawerOpen] = useState(false);
  const [readingShelf, setReadingShelf] = useState<Record<string, ReadingShelfEntry>>(
    readShelfFromStorage
  );
  const [annualGoal, setAnnualGoalState] = useState<number>(readAnnualGoalFromStorage);

  useEffect(() => {
    try {
      window.localStorage.setItem(LS_READING_SHELF_KEY, JSON.stringify(readingShelf));
    } catch {
      // ignore storage quota restrictions
    }
  }, [readingShelf]);

  useEffect(() => {
    try {
      window.localStorage.setItem(LS_ANNUAL_GOAL_KEY, String(annualGoal));
    } catch {
      // ignore storage quota restrictions
    }
  }, [annualGoal]);

  const setAnnualGoal = useCallback((goal: number) => {
    const safe = Math.max(1, Math.min(200, Math.round(goal) || 12));
    setAnnualGoalState(safe);
  }, []);

  const openPreview = useCallback((book: Book) => {
    setPreviewBook(book);
  }, []);

  const closePreview = useCallback(() => {
    setPreviewBook(null);
  }, []);

  const openCartDrawer = useCallback(() => setIsCartDrawerOpen(true), []);
  const closeCartDrawer = useCallback(() => setIsCartDrawerOpen(false), []);
  const toggleCartDrawer = useCallback(
    () => setIsCartDrawerOpen((prev) => !prev),
    []
  );

  const getReadingEntry = useCallback(
    (bookId: string) => readingShelf[bookId],
    [readingShelf]
  );

  const setReadingStatus = useCallback(
    (bookId: string, status: ReadingStatus | null, totalPages = 200) => {
      setReadingShelf((prev) => {
        const next = { ...prev };
        if (status === null) {
          delete next[bookId];
          return next;
        }
        const existing = next[bookId];
        const nextPage =
          status === 'completed'
            ? totalPages
            : existing?.currentPage ?? (status === 'reading' ? 1 : 0);
        next[bookId] = {
          bookId,
          status,
          currentPage: Math.max(0, Math.min(totalPages, nextPage)),
          note: existing?.note ?? '',
          updatedAt: new Date().toISOString(),
        };
        return next;
      });
    },
    []
  );

  const updateReadingProgress = useCallback(
    (bookId: string, currentPage: number, totalPages = 200) => {
      setReadingShelf((prev) => {
        const clamped = Math.max(0, Math.min(totalPages, Math.round(currentPage)));
        const existing = prev[bookId];
        const nextStatus: ReadingStatus =
          clamped >= totalPages
            ? 'completed'
            : existing?.status === 'planned' && clamped > 0
            ? 'reading'
            : existing?.status || (clamped > 0 ? 'reading' : 'planned');
        return {
          ...prev,
          [bookId]: {
            bookId,
            status: nextStatus,
            currentPage: clamped,
            note: existing?.note ?? '',
            updatedAt: new Date().toISOString(),
          },
        };
      });
    },
    []
  );

  const updateReadingNote = useCallback((bookId: string, note: string) => {
    setReadingShelf((prev) => {
      const existing = prev[bookId];
      return {
        ...prev,
        [bookId]: {
          bookId,
          status: existing?.status ?? 'planned',
          currentPage: existing?.currentPage ?? 0,
          note: note.slice(0, 280),
          updatedAt: new Date().toISOString(),
        },
      };
    });
  }, []);

  return (
    <ReaderContext.Provider
      value={{
        previewBook,
        openPreview,
        closePreview,
        isCartDrawerOpen,
        openCartDrawer,
        closeCartDrawer,
        toggleCartDrawer,
        readingShelf,
        getReadingEntry,
        setReadingStatus,
        updateReadingProgress,
        updateReadingNote,
        annualGoal,
        setAnnualGoal,
      }}
    >
      {children}
    </ReaderContext.Provider>
  );
}

export function useReader(): ReaderContextValue {
  const ctx = useContext(ReaderContext);
  if (!ctx) {
    throw new Error('useReader ReaderProvider daxilində istifadə edilməlidir.');
  }
  return ctx;
}
