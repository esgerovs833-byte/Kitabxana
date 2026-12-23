import React, { useId } from 'react';
import type { Book } from '../types';

type MotifKey =
  | 'chest'
  | 'woodland'
  | 'turret'
  | 'crown-castle'
  | 'butterflies'
  | 'syntax-arch'
  | 'laurel-nib'
  | 'scroll-ink'
  | 'quill-ink'
  | 'open-folio'
  | 'fibonacci'
  | 'prism'
  | 'sine-wave'
  | 'compass-rose'
  | 'abacus'
  | 'pyramid-cone'
  | 'lyric-harp'
  | 'pomegranate'
  | 'feather-book'
  | 'astrolabe-tense'
  | 'reading-lamp'
  | 'twin-globes'
  | 'lighthouse'
  | 'owl'
  | 'globe-meridian'
  | 'mountain-peak'
  | 'atom-orbit'
  | 'flask-beaker'
  | 'molecule-hex'
  | 'dna-helix'
  | 'leaf-botany'
  | 'circuit-node'
  | 'shield-crest';

interface ClothPalette {
  bgTop: string;
  bgBottom: string;
  accent: string;
  glow: string;
}

const CLOTH_PALETTES: ClothPalette[] = [
  { bgTop: '#5E2332', bgBottom: '#33111A', accent: '#D8BA7C', glow: '#9F4258' },
  { bgTop: '#2E3F2C', bgBottom: '#182217', accent: '#D3B778', glow: '#53724F' },
  { bgTop: '#233243', bgBottom: '#121A24', accent: '#D9BC82', glow: '#3F5D7C' },
  { bgTop: '#593322', bgBottom: '#2F1A11', accent: '#DEC184', glow: '#8B5439' },
  { bgTop: '#4A2B43', bgBottom: '#261423', accent: '#D4B77C', glow: '#76466B' },
  { bgTop: '#243C38', bgBottom: '#12201E', accent: '#D4B87C', glow: '#3D6962' },
  { bgTop: '#3B3429', bgBottom: '#1F1B15', accent: '#D8BA7C', glow: '#645845' },
  { bgTop: '#422229', bgBottom: '#221014', accent: '#DEC184', glow: '#6E3A46' },
  { bgTop: '#2B354B', bgBottom: '#151B29', accent: '#E0C589', glow: '#485A82' },
  { bgTop: '#4A3A21', bgBottom: '#261D0F', accent: '#E4C98B', glow: '#7B6138' },
  { bgTop: '#32443A', bgBottom: '#18231D', accent: '#D5BB82', glow: '#537361' },
  { bgTop: '#532934', bgBottom: '#2A1319', accent: '#DFC389', glow: '#874455' },
  { bgTop: '#28382F', bgBottom: '#131C17', accent: '#D7BD84', glow: '#456151' },
  { bgTop: '#3E2D3B', bgBottom: '#1F151D', accent: '#D8BC83', glow: '#6B4E65' },
  { bgTop: '#4B3227', bgBottom: '#261812', accent: '#E1C487', glow: '#7C5341' },
  { bgTop: '#29303B', bgBottom: '#13171E', accent: '#D9BE85', glow: '#49566A' },
  { bgTop: '#6B1F2C', bgBottom: '#350D15', accent: '#E7C88B', glow: '#A73649' },
  { bgTop: '#1E3A4C', bgBottom: '#0E1D27', accent: '#D9C28E', glow: '#346685' },
  { bgTop: '#2D4230', bgBottom: '#152117', accent: '#DFC58A', glow: '#4E7354' },
  { bgTop: '#3E2744', bgBottom: '#1D1121', accent: '#E2C58E', glow: '#6B4275' },
  { bgTop: '#4E3724', bgBottom: '#271A10', accent: '#E6CA8E', glow: '#845D3C' },
  { bgTop: '#1F2F3C', bgBottom: '#0E171E', accent: '#DBC38C', glow: '#38546B' },
  { bgTop: '#53252C', bgBottom: '#291014', accent: '#E4C88D', glow: '#8C3D49' },
  { bgTop: '#253D3B', bgBottom: '#101E1D', accent: '#DCC188', glow: '#3D6965' },
];

const SPECIFIC_MOTIF_BY_ID: Record<
  string,
  { motif: MotifKey; paletteIdx: number; frameIdx: number; layoutIdx: number; texIdx: number }
> = {
  'book-172': { motif: 'chest', paletteIdx: 0, frameIdx: 0, layoutIdx: 0, texIdx: 0 },
  'book-173': { motif: 'woodland', paletteIdx: 1, frameIdx: 1, layoutIdx: 1, texIdx: 1 },
  'book-175': { motif: 'turret', paletteIdx: 2, frameIdx: 2, layoutIdx: 2, texIdx: 2 },
  'book-179': { motif: 'syntax-arch', paletteIdx: 3, frameIdx: 3, layoutIdx: 0, texIdx: 3 },
  'book-180': { motif: 'laurel-nib', paletteIdx: 4, frameIdx: 4, layoutIdx: 1, texIdx: 0 },
  'book-182': { motif: 'scroll-ink', paletteIdx: 5, frameIdx: 5, layoutIdx: 2, texIdx: 1 },
  'book-185': { motif: 'fibonacci', paletteIdx: 8, frameIdx: 3, layoutIdx: 0, texIdx: 2 },
  'book-186': { motif: 'prism', paletteIdx: 6, frameIdx: 2, layoutIdx: 1, texIdx: 3 },
  'book-187': { motif: 'sine-wave', paletteIdx: 5, frameIdx: 1, layoutIdx: 2, texIdx: 0 },
  'book-188': { motif: 'compass-rose', paletteIdx: 3, frameIdx: 0, layoutIdx: 0, texIdx: 1 },
  'book-191': { motif: 'lyric-harp', paletteIdx: 7, frameIdx: 4, layoutIdx: 1, texIdx: 2 },
  'book-196': { motif: 'astrolabe-tense', paletteIdx: 2, frameIdx: 0, layoutIdx: 2, texIdx: 3 },
  'book-197': { motif: 'reading-lamp', paletteIdx: 9, frameIdx: 5, layoutIdx: 0, texIdx: 0 },
  'book-198': { motif: 'twin-globes', paletteIdx: 10, frameIdx: 1, layoutIdx: 1, texIdx: 1 },
};

const ALL_MOTIFS: MotifKey[] = [
  'pomegranate',
  'lyric-harp',
  'open-folio',
  'compass-rose',
  'syntax-arch',
  'twin-globes',
  'laurel-nib',
  'scroll-ink',
  'quill-ink',
  'feather-book',
  'lighthouse',
  'butterflies',
  'astrolabe-tense',
  'reading-lamp',
  'turret',
  'crown-castle',
  'prism',
  'fibonacci',
  'abacus',
  'pyramid-cone',
  'chest',
  'woodland',
  'sine-wave',
  'owl',
  'globe-meridian',
  'mountain-peak',
  'atom-orbit',
  'flask-beaker',
  'molecule-hex',
  'dna-helix',
  'leaf-botany',
  'circuit-node',
  'shield-crest',
];

function hashString(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

function extractNumericId(id?: string): number {
  if (!id) return 0;
  const match = id.match(/\d+/);
  return match ? Number(match[0]) : 0;
}

function resolveVisualSpec(
  book: Pick<Book, 'title' | 'genreId' | 'genreName' | 'language'> & { id?: string }
) {
  if (book.id && SPECIFIC_MOTIF_BY_ID[book.id]) {
    const spec = SPECIFIC_MOTIF_BY_ID[book.id];
    return {
      motif: spec.motif,
      palette: CLOTH_PALETTES[spec.paletteIdx],
      frameIdx: spec.frameIdx,
      layoutIdx: spec.layoutIdx,
      texIdx: spec.texIdx,
    };
  }

  const numId = extractNumericId(book.id);
  const titleHash = hashString(`${book.id || ''}:${book.title}:${book.genreId || ''}`);
  const gId = book.genreId || '';
  const gName = (book.genreName || '').toLowerCase();

  let pool: MotifKey[] = ALL_MOTIFS;
  if (gId === 'genre-nagillar' || gId === 'genre-usaq' || gName.includes('nağıl')) {
    pool = ['chest', 'woodland', 'turret', 'crown-castle', 'butterflies', 'owl', 'pomegranate', 'lighthouse'];
  } else if (gId === 'genre-azerbaycan-dili' || gName.includes('azərbaycan dili')) {
    pool = ['syntax-arch', 'laurel-nib', 'scroll-ink', 'quill-ink', 'open-folio', 'feather-book', 'owl', 'pomegranate'];
  } else if (gId === 'genre-riyaziyyat' || gName.includes('riyaziyyat')) {
    pool = ['fibonacci', 'prism', 'sine-wave', 'compass-rose', 'abacus', 'pyramid-cone', 'astrolabe-tense', 'owl'];
  } else if (gId === 'genre-ingilis-dili' || book.language === 'İngilis dili') {
    pool = ['astrolabe-tense', 'reading-lamp', 'twin-globes', 'lighthouse', 'quill-ink', 'feather-book', 'owl', 'compass-rose'];
  } else if (gId === 'genre-tarix' || gId === 'genre-tarix-tedris' || gName.includes('tarix')) {
    pool = ['shield-crest', 'crown-castle', 'scroll-ink', 'compass-rose', 'turret', 'pomegranate', 'laurel-nib'];
  } else if (gId === 'genre-cografiya' || gName.includes('coğrafiya')) {
    pool = ['globe-meridian', 'mountain-peak', 'compass-rose', 'twin-globes', 'lighthouse', 'astrolabe-tense'];
  } else if (gId === 'genre-fizika' || gName.includes('fizika')) {
    pool = ['atom-orbit', 'prism', 'sine-wave', 'astrolabe-tense', 'reading-lamp', 'fibonacci'];
  } else if (gId === 'genre-kimya' || gName.includes('kimya')) {
    pool = ['flask-beaker', 'molecule-hex', 'atom-orbit', 'prism', 'abacus', 'reading-lamp'];
  } else if (gId === 'genre-biologiya' || gName.includes('biologiya')) {
    pool = ['dna-helix', 'leaf-botany', 'butterflies', 'pomegranate', 'owl', 'woodland'];
  } else if (gId === 'genre-informatika' || gName.includes('informatika')) {
    pool = ['circuit-node', 'abacus', 'fibonacci', 'prism', 'sine-wave', 'astrolabe-tense'];
  } else if (gId === 'genre-rus-dili' || book.language === 'Rus dili' || gName.includes('rus dili')) {
    pool = ['quill-ink', 'open-folio', 'syntax-arch', 'feather-book', 'lyric-harp', 'scroll-ink', 'turret'];
  } else {
    pool = [
      'pomegranate',
      'lyric-harp',
      'open-folio',
      'butterflies',
      'laurel-nib',
      'scroll-ink',
      'quill-ink',
      'feather-book',
      'syntax-arch',
      'lighthouse',
      'compass-rose',
      'owl',
    ];
  }

  const mix = numId > 0 ? numId : titleHash;
  return {
    motif: pool[(mix * 5 + titleHash) % pool.length],
    palette: CLOTH_PALETTES[(mix * 7 + (titleHash >> 2)) % CLOTH_PALETTES.length],
    frameIdx: (mix * 3 + (titleHash >> 4)) % 6,
    layoutIdx: (mix + (titleHash >> 6)) % 3,
    texIdx: (mix * 11 + (titleHash >> 8)) % 4,
  };
}

function MotifArtwork({ motif, accent }: { motif: MotifKey; accent: string }) {
  switch (motif) {
    case 'chest':
      return (
        <g stroke={accent} fill="none" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
          <path d="M58 106h64v38H58z" fill={accent} fillOpacity="0.12" />
          <path d="M54 106c0-18 16-28 36-28s36 10 36 28z" fill={accent} fillOpacity="0.16" />
          <path d="M74 79v65M106 79v65M86 102h8v12h-8z" />
          <circle cx="90" cy="60" r="9" />
          <path d="M90 51v-8M78 60h-8M102 60h8M82 52l-5-5M98 52l5-5" />
        </g>
      );
    case 'woodland':
      return (
        <g stroke={accent} fill="none" strokeWidth="1.35" strokeLinecap="round" strokeLinejoin="round">
          <path d="M90 56l-20 34h12l-18 30h52L98 90h12z" fill={accent} fillOpacity="0.14" />
          <path d="M58 84l-14 26h10l-12 22h30" />
          <path d="M122 84l14 26h-10l12 22h-30" />
          <path d="M90 120v24M74 144c8-10 24-10 32 0" />
          <circle cx="128" cy="62" r="7" fill={accent} fillOpacity="0.2" />
        </g>
      );
    case 'turret':
      return (
        <g stroke={accent} fill="none" strokeWidth="1.35" strokeLinecap="round" strokeLinejoin="round">
          <path d="M74 86h32v58H74z" fill={accent} fillOpacity="0.12" />
          <path d="M68 86l22-32 22 32z" fill={accent} fillOpacity="0.2" />
          <path d="M90 42v12M84 144v-20a6 6 0 0 1 12 0v20" />
          <path d="M84 98h12v10H84z" />
          <circle cx="56" cy="64" r="2.2" fill={accent} />
          <circle cx="124" cy="58" r="2.2" fill={accent} />
          <circle cx="129" cy="84" r="1.6" fill={accent} />
          <path d="M52 144h76" />
        </g>
      );
    case 'crown-castle':
      return (
        <g stroke={accent} fill="none" strokeWidth="1.35" strokeLinecap="round" strokeLinejoin="round">
          <path d="M52 140h76M58 140V92h14v-16h36v16h14v48" fill={accent} fillOpacity="0.12" />
          <path d="M65 92l8-18 8 18M99 92l8-18 8 18M82 76l8-20 8 20" fill={accent} fillOpacity="0.18" />
          <path d="M83 140v-20a7 7 0 0 1 14 0v20" />
          <circle cx="90" cy="48" r="3" fill={accent} />
        </g>
      );
    case 'syntax-arch':
      return (
        <g stroke={accent} fill="none" strokeWidth="1.35" strokeLinecap="round" strokeLinejoin="round">
          <path d="M56 142V92c0-20 15-36 34-36s34 16 34 36v50" />
          <path d="M64 142V94c0-15 12-28 26-28s26 13 26 28v48" fill={accent} fillOpacity="0.1" />
          <path d="M50 142h80M74 96h32M90 74v48M78 112h24" />
          <circle cx="90" cy="60" r="4" fill={accent} />
        </g>
      );
    case 'laurel-nib':
      return (
        <g stroke={accent} fill="none" strokeWidth="1.35" strokeLinecap="round" strokeLinejoin="round">
          <path d="M90 56l14 34-14 48-14-48z" fill={accent} fillOpacity="0.15" />
          <path d="M90 56v44" />
          <circle cx="90" cy="103" r="3" fill={accent} />
          <path d="M62 134c-12-16-14-40-2-60M118 134c12-16 14-40 2-60" />
          <path d="M54 90l8 6M53 106l9 4M57 122l9 2M126 90l-8 6M127 106l-9 4M123 122l-9 2" />
        </g>
      );
    case 'scroll-ink':
      return (
        <g stroke={accent} fill="none" strokeWidth="1.35" strokeLinecap="round" strokeLinejoin="round">
          <path d="M60 68h58c6 0 10 4 10 10v50c0 6-4 10-10 10H60c-6 0-10-4-10-10V78c0-6 4-10 10-10z" fill={accent} fillOpacity="0.1" />
          <path d="M68 86h44M68 98h44M68 110h32M68 122h24" />
          <path d="M104 126l26-44" strokeWidth="1.8" />
          <circle cx="118" cy="134" r="7" fill={accent} fillOpacity="0.2" />
        </g>
      );
    case 'quill-ink':
      return (
        <g stroke={accent} fill="none" strokeWidth="1.35" strokeLinecap="round" strokeLinejoin="round">
          <path d="M74 114h32l4 24H70z" fill={accent} fillOpacity="0.16" />
          <path d="M80 114v-8h20v8" />
          <path d="M90 106c10-22 24-38 34-48-16 4-30 16-34 32" fill={accent} fillOpacity="0.14" />
          <path d="M90 106l24-36" />
        </g>
      );
    case 'feather-book':
      return (
        <g stroke={accent} fill="none" strokeWidth="1.35" strokeLinecap="round" strokeLinejoin="round">
          <rect x="60" y="64" width="60" height="78" rx="4" fill={accent} fillOpacity="0.12" />
          <path d="M70 64v78M80 82h28M80 94h28M80 106h20" />
          <circle cx="94" cy="122" r="7" />
        </g>
      );
    case 'fibonacci':
      return (
        <g stroke={accent} fill="none" strokeWidth="1.3" strokeLinecap="round">
          <rect x="52" y="64" width="76" height="76" opacity="0.55" />
          <path d="M99 64v76M52 111h47M81 111v29" opacity="0.55" />
          <path d="M52 140a47 47 0 0 1 47-47 29 29 0 0 1 29 29 18 18 0 0 1-18 18 11 11 0 0 1-11-11" strokeWidth="1.7" />
          <circle cx="99" cy="129" r="2.5" fill={accent} />
        </g>
      );
    case 'prism':
      return (
        <g stroke={accent} fill="none" strokeWidth="1.35" strokeLinejoin="round">
          <polygon points="90,54 128,84 114,138 66,138 52,84" fill={accent} fillOpacity="0.12" />
          <polygon points="90,68 114,90 104,126 76,126 66,90" />
          <path d="M90 54v14M128 84l-14 6M114 138l-10-12M66 138l10-12M52 84l14 6" />
          <circle cx="90" cy="98" r="5" fill={accent} fillOpacity="0.45" />
        </g>
      );
    case 'sine-wave':
      return (
        <g stroke={accent} fill="none" strokeWidth="1.3" strokeLinecap="round">
          <path d="M48 102h84M90 56v88" opacity="0.55" />
          <path d="M50 102c12-36 28-36 40 0s28 36 40 0" strokeWidth="1.7" />
          <path d="M56 64c20 56 48 56 68 0" strokeDasharray="3 3" />
          <circle cx="70" cy="75" r="2.6" fill={accent} />
          <circle cx="110" cy="129" r="2.6" fill={accent} />
        </g>
      );
    case 'abacus':
      return (
        <g stroke={accent} fill="none" strokeWidth="1.35" strokeLinecap="round">
          <rect x="54" y="64" width="72" height="72" rx="4" fill={accent} fillOpacity="0.08" />
          <path d="M54 84h72M54 102h72M54 120h72" />
          <circle cx="72" cy="84" r="4" fill={accent} />
          <circle cx="84" cy="84" r="4" fill={accent} />
          <circle cx="96" cy="102" r="4" fill={accent} />
          <circle cx="108" cy="102" r="4" fill={accent} />
          <circle cx="68" cy="120" r="4" fill={accent} />
          <circle cx="102" cy="120" r="4" fill={accent} />
        </g>
      );
    case 'pyramid-cone':
      return (
        <g stroke={accent} fill="none" strokeWidth="1.35" strokeLinejoin="round">
          <polygon points="90,56 54,126 90,140 126,126" fill={accent} fillOpacity="0.14" />
          <path d="M90 56v84M54 126l36-16 36 16" strokeDasharray="3 3" opacity="0.7" />
          <ellipse cx="90" cy="96" rx="20" ry="6" opacity="0.65" />
        </g>
      );
    case 'compass-rose':
      return (
        <g stroke={accent} fill="none" strokeWidth="1.3">
          <circle cx="90" cy="100" r="38" />
          <circle cx="90" cy="100" r="28" opacity="0.6" />
          <polygon points="90,56 98,92 134,100 98,108 90,144 82,108 46,100 82,92" fill={accent} fillOpacity="0.16" />
          <path d="M68 78l44 44M112 78l-44 44" opacity="0.65" />
          <circle cx="90" cy="100" r="4" fill={accent} />
        </g>
      );
    case 'lyric-harp':
      return (
        <g stroke={accent} fill="none" strokeWidth="1.35" strokeLinecap="round">
          <path d="M62 66c0 42 10 68 28 76 18-8 28-34 28-76" strokeWidth="1.8" />
          <path d="M58 66c12-10 52-10 64 0" />
          <path d="M74 63v68M82 62v74M90 61v80M98 62v74M106 63v68" opacity="0.8" />
          <path d="M76 142h28" strokeWidth="2" />
        </g>
      );
    case 'astrolabe-tense':
      return (
        <g stroke={accent} fill="none" strokeWidth="1.3">
          <circle cx="90" cy="102" r="36" fill={accent} fillOpacity="0.09" />
          <circle cx="90" cy="102" r="24" />
          <circle cx="90" cy="94" r="14" opacity="0.7" />
          <path d="M90 54v12M54 102h72M90 66v72" />
          <path d="M90 102l22-16M90 102l-14 18" strokeWidth="1.7" />
          <circle cx="90" cy="59" r="5" />
        </g>
      );
    case 'reading-lamp':
      return (
        <g stroke={accent} fill="none" strokeWidth="1.35" strokeLinecap="round" strokeLinejoin="round">
          <path d="M64 84h52l-10-22H74z" fill={accent} fillOpacity="0.22" />
          <path d="M90 84v44M72 132h36" strokeWidth="1.6" />
          <path d="M52 122c14-6 26-4 38 4 12-8 24-10 38-4v18c-14-6-26-4-38 4-12-8-24-10-38-4z" fill={accent} fillOpacity="0.1" />
          <path d="M74 88l-10 20M106 88l10 20" strokeDasharray="2 3" opacity="0.7" />
        </g>
      );
    case 'twin-globes':
      return (
        <g stroke={accent} fill="none" strokeWidth="1.3">
          <circle cx="72" cy="102" r="23" fill={accent} fillOpacity="0.1" />
          <circle cx="108" cy="102" r="23" fill={accent} fillOpacity="0.1" />
          <ellipse cx="72" cy="102" rx="10" ry="23" />
          <ellipse cx="108" cy="102" rx="10" ry="23" />
          <path d="M49 102h46M85 102h46" />
          <path d="M72 68c12-10 24-10 36 0" strokeDasharray="3 3" />
        </g>
      );
    case 'pomegranate':
      return (
        <g stroke={accent} fill="none" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
          <path d="M82 64l4-8 4 6 4-6 4 8" />
          <path d="M90 64c-22 2-32 18-32 38 0 22 14 38 32 38s32-16 32-38c0-20-10-36-32-38z" fill={accent} fillOpacity="0.14" />
          <path d="M76 86c-6 12-6 26 2 38M104 86c6 12 6 26-2 38" opacity="0.65" />
          <circle cx="90" cy="102" r="4" fill={accent} />
          <circle cx="82" cy="112" r="2.2" fill={accent} />
          <circle cx="98" cy="112" r="2.2" fill={accent} />
        </g>
      );
    case 'butterflies':
      return (
        <g stroke={accent} fill="none" strokeWidth="1.3" strokeLinecap="round">
          <path d="M90 80v44" strokeWidth="1.8" />
          <path d="M90 92c-16-24-36-18-32 4 3 16 18 18 32 10z" fill={accent} fillOpacity="0.16" />
          <path d="M90 92c16-24 36-18 32 4-3 16-18 18-32 10z" fill={accent} fillOpacity="0.16" />
          <path d="M90 108c-12 2-24 14-18 24 6 8 18 2 18-10z" fill={accent} fillOpacity="0.12" />
          <path d="M90 108c12 2 24 14 18 24-6 8-18 2-18-10z" fill={accent} fillOpacity="0.12" />
          <path d="M90 80c-5-8-10-10-14-8M90 80c5-8 10-10 14-8" />
        </g>
      );
    case 'open-folio':
      return (
        <g stroke={accent} fill="none" strokeWidth="1.35" strokeLinecap="round" strokeLinejoin="round">
          <path d="M48 76c14-8 28-8 42 2 14-10 28-10 42-2v54c-14-8-28-8-42 2-14-10-28-10-42-2z" fill={accent} fillOpacity="0.14" />
          <path d="M90 78v54M56 90h24M56 100h24M56 110h18M100 90h24M100 100h24M100 110h18" />
        </g>
      );
    case 'owl':
      return (
        <g stroke={accent} fill="none" strokeWidth="1.35" strokeLinecap="round" strokeLinejoin="round">
          <ellipse cx="90" cy="102" rx="22" ry="30" fill={accent} fillOpacity="0.12" />
          <circle cx="81" cy="88" r="6" />
          <circle cx="99" cy="88" r="6" />
          <circle cx="81" cy="88" r="2" fill={accent} />
          <circle cx="99" cy="88" r="2" fill={accent} />
          <path d="M88 94l2 5 2-5M74 72l8 6M106 72l-8 6M66 136h48" />
        </g>
      );
    case 'globe-meridian':
      return (
        <g stroke={accent} fill="none" strokeWidth="1.35" strokeLinecap="round">
          <circle cx="90" cy="100" r="36" fill={accent} fillOpacity="0.12" />
          <ellipse cx="90" cy="100" rx="18" ry="36" />
          <ellipse cx="90" cy="100" rx="36" ry="14" />
          <path d="M54 100h72M90 56v88M68 140h44" />
          <circle cx="90" cy="64" r="2.5" fill={accent} />
        </g>
      );
    case 'mountain-peak':
      return (
        <g stroke={accent} fill="none" strokeWidth="1.35" strokeLinecap="round" strokeLinejoin="round">
          <polygon points="48,136 82,74 104,110 116,90 134,136" fill={accent} fillOpacity="0.14" />
          <path d="M72 92l10 6 8-6M108 106l8 5 6-5" />
          <circle cx="118" cy="64" r="8" fill={accent} fillOpacity="0.18" />
          <path d="M44 142h92" />
        </g>
      );
    case 'atom-orbit':
      return (
        <g stroke={accent} fill="none" strokeWidth="1.3" strokeLinecap="round">
          <ellipse cx="90" cy="100" rx="40" ry="15" transform="rotate(30 90 100)" />
          <ellipse cx="90" cy="100" rx="40" ry="15" transform="rotate(-30 90 100)" />
          <ellipse cx="90" cy="100" rx="15" ry="40" />
          <circle cx="90" cy="100" r="6" fill={accent} fillOpacity="0.45" />
          <circle cx="122" cy="82" r="2.5" fill={accent} />
          <circle cx="58" cy="118" r="2.5" fill={accent} />
        </g>
      );
    case 'flask-beaker':
      return (
        <g stroke={accent} fill="none" strokeWidth="1.35" strokeLinecap="round" strokeLinejoin="round">
          <path d="M78 58h24M82 58v24l-22 46c-2 5 1 10 7 10h46c6 0 9-5 7-10L98 82V58" fill={accent} fillOpacity="0.14" />
          <path d="M64 114h52" strokeDasharray="3 2" />
          <circle cx="84" cy="126" r="3" fill={accent} />
          <circle cx="98" cy="122" r="2" fill={accent} />
          <circle cx="91" cy="48" r="3" />
        </g>
      );
    case 'molecule-hex':
      return (
        <g stroke={accent} fill="none" strokeWidth="1.35" strokeLinejoin="round">
          <polygon points="90,68 112,81 112,107 90,120 68,107 68,81" fill={accent} fillOpacity="0.12" />
          <circle cx="90" cy="68" r="3.5" fill={accent} />
          <circle cx="112" cy="81" r="3.5" fill={accent} />
          <circle cx="112" cy="107" r="3.5" fill={accent} />
          <circle cx="90" cy="120" r="3.5" fill={accent} />
          <circle cx="68" cy="107" r="3.5" fill={accent} />
          <circle cx="68" cy="81" r="3.5" fill={accent} />
          <circle cx="90" cy="94" r="10" strokeDasharray="3 2" />
        </g>
      );
    case 'dna-helix':
      return (
        <g stroke={accent} fill="none" strokeWidth="1.4" strokeLinecap="round">
          <path d="M70 58c0 22 40 24 40 42s-40 20-40 42" />
          <path d="M110 58c0 22-40 24-40 42s40 20 40 42" />
          <path d="M74 68h32M78 82h24M78 118h24M74 132h32" opacity="0.8" />
          <circle cx="90" cy="100" r="3" fill={accent} />
        </g>
      );
    case 'leaf-botany':
      return (
        <g stroke={accent} fill="none" strokeWidth="1.35" strokeLinecap="round" strokeLinejoin="round">
          <path d="M90 56c22 14 30 38 22 60-6 14-14 20-22 24-8-4-16-10-22-24-8-22 0-46 22-60z" fill={accent} fillOpacity="0.14" />
          <path d="M90 58v86M90 86l14-10M90 102l-16-10M90 116l16-10" />
        </g>
      );
    case 'circuit-node':
      return (
        <g stroke={accent} fill="none" strokeWidth="1.35" strokeLinecap="round" strokeLinejoin="round">
          <rect x="74" y="84" width="32" height="32" rx="4" fill={accent} fillOpacity="0.16" />
          <path d="M90 60v24M90 116v24M50 100h24M106 100h24M62 72l14 14M118 72l-14 14M62 128l14-14M118 128l-14-14" />
          <circle cx="90" cy="58" r="3" fill={accent} />
          <circle cx="90" cy="142" r="3" fill={accent} />
          <circle cx="48" cy="100" r="3" fill={accent} />
          <circle cx="132" cy="100" r="3" fill={accent} />
        </g>
      );
    case 'shield-crest':
      return (
        <g stroke={accent} fill="none" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
          <path d="M60 66h60v34c0 22-14 36-30 42-16-6-30-20-30-42V66z" fill={accent} fillOpacity="0.14" />
          <path d="M90 66v76M60 94h60" />
          <circle cx="90" cy="84" r="5" fill={accent} fillOpacity="0.4" />
        </g>
      );
    case 'lighthouse':
    default:
      return (
        <g stroke={accent} fill="none" strokeWidth="1.35" strokeLinecap="round" strokeLinejoin="round">
          <path d="M80 140l6-58h8l6 58z" fill={accent} fillOpacity="0.15" />
          <rect x="82" y="68" width="16" height="14" />
          <path d="M80 68l10-10 10 10z" />
          <path d="M72 74l-22-8M72 78l-22 6M108 74l22-8M108 78l22 6" opacity="0.7" />
          <path d="M58 140h64" />
        </g>
      );
  }
}

interface BookSvgCoverProps {
  book: Pick<
    Book,
    'title' | 'authorName' | 'publisherName' | 'genreId' | 'genreName' | 'language'
  > & { id?: string };
  size?: 'sm' | 'md' | 'lg';
}

export function BookSvgCover({ book, size = 'md' }: BookSvgCoverProps) {
  const uid = useId().replace(/:/g, '');
  const { motif, palette, frameIdx, layoutIdx, texIdx } = resolveVisualSpec(book);
  const motifTransform =
    layoutIdx === 0
      ? 'translate(0, 6)'
      : layoutIdx === 1
      ? 'translate(0, -14) scale(0.92)'
      : 'translate(0, 18) scale(0.94)';

  return (
    <div
      className="relative w-full h-full select-none overflow-hidden"
      style={{
        background: `linear-gradient(${layoutIdx === 1 ? '142deg' : layoutIdx === 2 ? '174deg' : '158deg'}, ${palette.bgTop} 0%, ${palette.bgBottom} 100%)`,
      }}
    >
      <svg
        viewBox="0 0 180 240"
        className="w-full h-full block"
        aria-hidden="true"
        preserveAspectRatio="xMidYMid slice"
      >
        <defs>
          <radialGradient id={`glow-${uid}`} cx="50%" cy={layoutIdx === 1 ? '34%' : '45%'} r="58%">
            <stop offset="0%" stopColor={palette.glow} stopOpacity="0.48" />
            <stop offset="100%" stopColor={palette.bgBottom} stopOpacity="0" />
          </radialGradient>
          <pattern id={`tex-${uid}`} width="8" height="8" patternUnits="userSpaceOnUse">
            {texIdx === 0 && (
              <path d="M0 4h8M4 0v8" stroke="#FFFFFF" strokeOpacity="0.038" strokeWidth="0.6" />
            )}
            {texIdx === 1 && (
              <path d="M0 8L8 0" stroke="#FFFFFF" strokeOpacity="0.045" strokeWidth="0.6" />
            )}
            {texIdx === 2 && (
              <circle cx="4" cy="4" r="0.8" fill="#FFFFFF" fillOpacity="0.055" />
            )}
            {texIdx === 3 && (
              <rect x="1" y="1" width="6" height="6" fill="none" stroke="#FFFFFF" strokeOpacity="0.03" strokeWidth="0.5" />
            )}
          </pattern>
        </defs>

        <rect width="180" height="240" fill={`url(#glow-${uid})`} />
        <rect width="180" height="240" fill={`url(#tex-${uid})`} />

        {/* Subtle cloth spine shadow on left */}
        <rect x="0" y="0" width="9" height="240" fill="#000000" fillOpacity="0.24" />
        <line x1="9" y1="0" x2="9" y2="240" stroke={palette.accent} strokeOpacity="0.3" strokeWidth="0.7" />

        {/* 6 Ornamental Frame Variants */}
        {frameIdx === 0 && (
          <g stroke={palette.accent} fill="none" strokeOpacity="0.65">
            <rect x="14" y="10" width="156" height="220" strokeWidth="0.9" />
            <rect x="18" y="14" width="148" height="212" strokeWidth="0.5" strokeOpacity="0.45" />
            <path d="M14 24h14M14 216h14M156 24h14M156 216h14" strokeWidth="1" />
          </g>
        )}
        {frameIdx === 1 && (
          <g stroke={palette.accent} fill="none" strokeOpacity="0.65">
            <path d="M18 32c0-10 8-18 18-18h112c10 0 18 8 18 18v176c0 10-8 18-18 18H36c-10 0-18-8-18-18z" strokeWidth="0.9" />
            <circle cx="24" cy="20" r="2.2" fill={palette.accent} fillOpacity="0.6" />
            <circle cx="160" cy="20" r="2.2" fill={palette.accent} fillOpacity="0.6" />
            <circle cx="24" cy="220" r="2.2" fill={palette.accent} fillOpacity="0.6" />
            <circle cx="160" cy="220" r="2.2" fill={palette.accent} fillOpacity="0.6" />
          </g>
        )}
        {frameIdx === 2 && (
          <g stroke={palette.accent} fill="none" strokeOpacity="0.65">
            <rect x="15" y="11" width="154" height="218" strokeWidth="0.85" />
            <path d="M22 40c0-14 14-24 28-24h84c14 0 28 10 28 24v160c0 14-14 24-28 24H50c-14 0-28-10-28-24z" strokeWidth="0.55" strokeOpacity="0.5" />
          </g>
        )}
        {frameIdx === 3 && (
          <g stroke={palette.accent} fill="none" strokeOpacity="0.65">
            <rect x="14" y="10" width="156" height="220" strokeWidth="0.9" />
            <polygon points="92,14 96,18 92,22 88,18" fill={palette.accent} fillOpacity="0.7" />
            <polygon points="92,218 96,222 92,226 88,222" fill={palette.accent} fillOpacity="0.7" />
          </g>
        )}
        {frameIdx === 4 && (
          <g stroke={palette.accent} fill="none" strokeOpacity="0.65">
            <rect x="16" y="12" width="152" height="216" strokeWidth="0.9" strokeDasharray="4 2" />
            <rect x="20" y="16" width="144" height="208" strokeWidth="0.6" />
          </g>
        )}
        {frameIdx === 5 && (
          <g stroke={palette.accent} fill="none" strokeOpacity="0.65">
            <path d="M16 28L30 12h124l14 16v184l-14 16H30l-14-16z" strokeWidth="0.9" />
            <circle cx="92" cy="100" r="54" strokeWidth="0.5" strokeOpacity="0.35" />
          </g>
        )}

        {/* Central Thematic SVG Motif */}
        <g opacity="0.88" transform={motifTransform}>
          <MotifArtwork motif={motif} accent={palette.accent} />
        </g>
      </svg>

      {/* Editorial Title & Author Typography */}
      <div className="absolute inset-0 flex flex-col justify-between p-4 sm:p-5 text-[#FAF6ED] bg-gradient-to-t from-[#110F0B]/78 via-transparent to-[#110F0B]/68">
        <div className="text-center pt-0.5">
          <p className="text-[9px] sm:text-[10px] tracking-[0.15em] uppercase text-[#E8DDC8] truncate px-2">
            {book.authorName}
          </p>
          <div className="w-8 h-px bg-[#B69A65]/75 mx-auto mt-1" />
        </div>

        <div className={`${layoutIdx === 2 ? 'my-auto' : 'mt-auto mb-2'} text-center px-1.5`}>
          <h4
            className={`font-display font-semibold leading-tight text-[#FAF6ED] drop-shadow-[0_2px_6px_rgba(0,0,0,0.85)] line-clamp-3 ${
              size === 'lg'
                ? 'text-lg sm:text-xl'
                : size === 'sm'
                ? 'text-xs sm:text-sm'
                : 'text-sm sm:text-base'
            }`}
          >
            {book.title}
          </h4>
        </div>

        <div className="text-center pb-0.5">
          <p className="text-[8px] sm:text-[9px] tracking-[0.14em] uppercase text-[#D8BA7C] truncate px-2">
            {book.publisherName}
          </p>
        </div>
      </div>
    </div>
  );
}
