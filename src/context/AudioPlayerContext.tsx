import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import { getAudiobookForBook, type AudiobookProduction } from '../data/audiobooks';
import type { Book } from '../types';

export type PlaybackRate = 0.85 | 1 | 1.25 | 1.5;

interface AudioPlayerContextValue {
  activeBook: Book | null;
  production: AudiobookProduction | null;
  isPlaying: boolean;
  segmentIndex: number;
  segmentProgressPct: number;
  overallProgressPct: number;
  elapsedSeconds: number;
  totalSeconds: number;
  playbackRate: PlaybackRate;
  ambientEnabled: boolean;
  playBookAudio: (book: Book, startSegment?: number) => void;
  togglePlay: () => void;
  selectSegment: (index: number) => void;
  nextSegment: () => void;
  prevSegment: () => void;
  seekOverall: (pct: number) => void;
  cyclePlaybackRate: () => void;
  toggleAmbient: () => void;
  closePlayer: () => void;
}

const AudioPlayerContext = createContext<AudioPlayerContextValue | undefined>(undefined);

const RATES: PlaybackRate[] = [0.85, 1, 1.25, 1.5];

export function AudioPlayerProvider({ children }: { children: React.ReactNode }) {
  const [activeBook, setActiveBook] = useState<Book | null>(null);
  const [production, setProduction] = useState<AudiobookProduction | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [segmentIndex, setSegmentIndex] = useState(0);
  const [segmentElapsed, setSegmentElapsed] = useState(0);
  const [playbackRate, setPlaybackRate] = useState<PlaybackRate>(1);
  const [ambientEnabled, setAmbientEnabled] = useState(false);

  // Subtle Web Audio API ambient pad refs
  const audioCtxRef = useRef<AudioContext | null>(null);
  const gainNodeRef = useRef<GainNode | null>(null);
  const oscNodesRef = useRef<OscillatorNode[]>([]);

  const stopAmbientSound = () => {
    try {
      oscNodesRef.current.forEach((osc) => {
        try {
          osc.stop();
          osc.disconnect();
        } catch {
          // ignore already stopped
        }
      });
      oscNodesRef.current = [];
      if (gainNodeRef.current) {
        gainNodeRef.current.disconnect();
        gainNodeRef.current = null;
      }
      if (audioCtxRef.current && audioCtxRef.current.state !== 'closed') {
        audioCtxRef.current.close().catch(() => {});
        audioCtxRef.current = null;
      }
    } catch {
      // ignore audio cleanup issues
    }
  };

  const startAmbientSound = () => {
    stopAmbientSound();
    try {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const masterGain = ctx.createGain();
      masterGain.gain.setValueAtTime(0.018, ctx.currentTime);
      masterGain.connect(ctx.destination);

      // Gentle calm major-7th ambient chord (C3, G3, E4)
      const freqs = [130.81, 196.0, 329.63];
      const oscs = freqs.map((f, idx) => {
        const osc = ctx.createOscillator();
        osc.type = idx === 0 ? 'sine' : 'triangle';
        osc.frequency.setValueAtTime(f, ctx.currentTime);
        const oscGain = ctx.createGain();
        oscGain.gain.setValueAtTime(idx === 0 ? 0.55 : 0.25, ctx.currentTime);
        osc.connect(oscGain);
        oscGain.connect(masterGain);
        osc.start();
        return osc;
      });

      audioCtxRef.current = ctx;
      gainNodeRef.current = masterGain;
      oscNodesRef.current = oscs;
    } catch {
      // ignore if autoplay blocked
    }
  };

  const cancelSpeech = () => {
    try {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    } catch {
      // ignore
    }
  };

  const speakSegment = (prod: AudiobookProduction, idx: number, rate: PlaybackRate) => {
    cancelSpeech();
    try {
      if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
      const seg = prod.segments[idx];
      if (!seg) return;
      const utter = new SpeechSynthesisUtterance(seg.text);
      utter.rate = rate;
      utter.pitch = 1;
      const voices = window.speechSynthesis.getVoices();
      const langPrefix = prod.langCode.split('-')[0];
      const matchedVoice =
        voices.find((v) => v.lang.toLowerCase() === prod.langCode.toLowerCase()) ||
        voices.find((v) => v.lang.toLowerCase().startsWith(langPrefix)) ||
        voices.find((v) => v.lang.toLowerCase().startsWith('tr'));
      if (matchedVoice) {
        utter.voice = matchedVoice;
        utter.lang = matchedVoice.lang;
      } else {
        utter.lang = prod.langCode;
      }
      window.speechSynthesis.speak(utter);
    } catch {
      // fallback silently to visual timed player
    }
  };

  useEffect(() => {
    if (isPlaying && ambientEnabled) {
      startAmbientSound();
    } else {
      stopAmbientSound();
    }
    return () => stopAmbientSound();
  }, [isPlaying, ambientEnabled]);

  useEffect(() => {
    if (!isPlaying || !production) return;
    const currentSeg = production.segments[segmentIndex];
    if (!currentSeg) return;

    const timer = window.setInterval(() => {
      setSegmentElapsed((prev) => {
        const step = 0.25 * playbackRate;
        const next = prev + step;
        if (next >= currentSeg.durationSec) {
          if (segmentIndex + 1 < production.segments.length) {
            const nextIdx = segmentIndex + 1;
            setSegmentIndex(nextIdx);
            speakSegment(production, nextIdx, playbackRate);
            return 0;
          }
          setIsPlaying(false);
          cancelSpeech();
          return currentSeg.durationSec;
        }
        return next;
      });
    }, 250);

    return () => window.clearInterval(timer);
  }, [isPlaying, production, segmentIndex, playbackRate]);

  useEffect(() => {
    return () => {
      cancelSpeech();
      stopAmbientSound();
    };
  }, []);

  const playBookAudio = (book: Book, startSegment = 0) => {
    const prod = getAudiobookForBook(book);
    const safeIdx = Math.max(0, Math.min(prod.segments.length - 1, startSegment));
    setActiveBook(book);
    setProduction(prod);
    setSegmentIndex(safeIdx);
    setSegmentElapsed(0);
    setIsPlaying(true);
    speakSegment(prod, safeIdx, playbackRate);
  };

  const togglePlay = () => {
    if (!production) return;
    if (isPlaying) {
      setIsPlaying(false);
      cancelSpeech();
    } else {
      const currentSeg = production.segments[segmentIndex];
      if (
        segmentIndex === production.segments.length - 1 &&
        currentSeg &&
        segmentElapsed >= currentSeg.durationSec - 0.3
      ) {
        setSegmentIndex(0);
        setSegmentElapsed(0);
        setIsPlaying(true);
        speakSegment(production, 0, playbackRate);
      } else {
        setIsPlaying(true);
        speakSegment(production, segmentIndex, playbackRate);
      }
    }
  };

  const selectSegment = (index: number) => {
    if (!production) return;
    const clamped = Math.max(0, Math.min(production.segments.length - 1, index));
    setSegmentIndex(clamped);
    setSegmentElapsed(0);
    if (isPlaying) {
      speakSegment(production, clamped, playbackRate);
    }
  };

  const nextSegment = () => {
    if (!production) return;
    if (segmentIndex + 1 < production.segments.length) {
      selectSegment(segmentIndex + 1);
    }
  };

  const prevSegment = () => {
    if (!production) return;
    if (segmentElapsed > 3) {
      setSegmentElapsed(0);
      if (isPlaying) speakSegment(production, segmentIndex, playbackRate);
      return;
    }
    if (segmentIndex > 0) {
      selectSegment(segmentIndex - 1);
    }
  };

  const totalSeconds = production
    ? production.segments.reduce((sum, s) => sum + s.durationSec, 0)
    : 0;

  const elapsedBeforeCurrent = production
    ? production.segments
        .slice(0, segmentIndex)
        .reduce((sum, s) => sum + s.durationSec, 0)
    : 0;

  const elapsedSeconds = Math.min(totalSeconds, elapsedBeforeCurrent + segmentElapsed);
  const currentDuration = production?.segments[segmentIndex]?.durationSec || 1;
  const segmentProgressPct = Math.min(100, Math.round((segmentElapsed / currentDuration) * 100));
  const overallProgressPct =
    totalSeconds > 0 ? Math.min(100, Math.round((elapsedSeconds / totalSeconds) * 100)) : 0;

  const seekOverall = (pct: number) => {
    if (!production || totalSeconds <= 0) return;
    const targetSec = Math.max(0, Math.min(totalSeconds, (pct / 100) * totalSeconds));
    let acc = 0;
    for (let i = 0; i < production.segments.length; i++) {
      const seg = production.segments[i];
      if (targetSec <= acc + seg.durationSec || i === production.segments.length - 1) {
        setSegmentIndex(i);
        setSegmentElapsed(Math.max(0, targetSec - acc));
        if (isPlaying) speakSegment(production, i, playbackRate);
        break;
      }
      acc += seg.durationSec;
    }
  };

  const cyclePlaybackRate = () => {
    const curIdx = RATES.indexOf(playbackRate);
    const nextRate = RATES[(curIdx + 1) % RATES.length];
    setPlaybackRate(nextRate);
    if (isPlaying && production) {
      speakSegment(production, segmentIndex, nextRate);
    }
  };

  const toggleAmbient = () => {
    setAmbientEnabled((prev) => !prev);
  };

  const closePlayer = () => {
    setIsPlaying(false);
    cancelSpeech();
    stopAmbientSound();
    setActiveBook(null);
    setProduction(null);
    setSegmentIndex(0);
    setSegmentElapsed(0);
  };

  return (
    <AudioPlayerContext.Provider
      value={{
        activeBook,
        production,
        isPlaying,
        segmentIndex,
        segmentProgressPct,
        overallProgressPct,
        elapsedSeconds,
        totalSeconds,
        playbackRate,
        ambientEnabled,
        playBookAudio,
        togglePlay,
        selectSegment,
        nextSegment,
        prevSegment,
        seekOverall,
        cyclePlaybackRate,
        toggleAmbient,
        closePlayer,
      }}
    >
      {children}
    </AudioPlayerContext.Provider>
  );
}

export function useAudioPlayer() {
  const ctx = useContext(AudioPlayerContext);
  if (!ctx) {
    throw new Error('useAudioPlayer yalnız AudioPlayerProvider daxilində istifadə oluna bilər.');
  }
  return ctx;
}
