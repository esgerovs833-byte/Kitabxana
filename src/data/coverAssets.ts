import coverNagillar from '../assets/images/cover_nagillar_tales_1796138757037.jpg';
import coverSimurq from '../assets/images/cover_simurq_tale_1796139079267.jpg';
import coverSnowQueen from '../assets/images/cover_snow_queen_tale_1796139078996.jpg';
import coverArabianNights from '../assets/images/cover_arabian_nights_1796139081049.jpg';
import coverAzerbaycanDili from '../assets/images/cover_azerbaijan_lang_1796138758591.jpg';
import coverRiyaziyyat from '../assets/images/cover_riyaziyyat_math_1796138758911.jpg';
import coverGeometryCompass from '../assets/images/cover_geometry_compass_1796139081358.jpg';
import coverEdebiyyat from '../assets/images/cover_edebiyyat_lit_1796138760013.jpg';
import coverOrientalPoetry from '../assets/images/cover_oriental_poetry_1796139082314.jpg';
import coverIngilisDili from '../assets/images/cover_ingilis_dili_1796138761042.jpg';
import coverEnglishOxford from '../assets/images/cover_english_oxford_1796139081831.jpg';
import coverKlassik from '../assets/images/cover_classic_prose_1796138760966.jpg';
import coverLiteraryHeritage from '../assets/images/azerbaijan_literary_heritage_1795602097656.jpg';
import coverOpenBooks from '../assets/images/editorial_open_books_1795602097244.jpg';
import coverVintageReading from '../assets/images/vintage_library_reading_1795602098214.jpg';
import coverClassicalLibrary from '../assets/images/hero_classical_library_1795602095998.jpg';

export const COVER_ASSETS = {
  nagillar: coverNagillar,
  simurq: coverSimurq,
  snowQueen: coverSnowQueen,
  arabianNights: coverArabianNights,
  azerbaycanDili: coverAzerbaycanDili,
  riyaziyyat: coverRiyaziyyat,
  geometryCompass: coverGeometryCompass,
  edebiyyat: coverEdebiyyat,
  orientalPoetry: coverOrientalPoetry,
  ingilisDili: coverIngilisDili,
  englishOxford: coverEnglishOxford,
  klassik: coverKlassik,
  literaryHeritage: coverLiteraryHeritage,
  openBooks: coverOpenBooks,
  vintageReading: coverVintageReading,
  classicalLibrary: coverClassicalLibrary,
} as const;

const ASSET_FILENAME_MAP: Array<[string, string]> = [
  ['cover_nagillar_tales_', COVER_ASSETS.nagillar],
  ['cover_simurq_tale_', COVER_ASSETS.simurq],
  ['cover_snow_queen_tale_', COVER_ASSETS.snowQueen],
  ['cover_arabian_nights_', COVER_ASSETS.arabianNights],
  ['cover_azerbaijan_lang_', COVER_ASSETS.azerbaycanDili],
  ['cover_riyaziyyat_math_', COVER_ASSETS.riyaziyyat],
  ['cover_geometry_compass_', COVER_ASSETS.geometryCompass],
  ['cover_edebiyyat_lit_', COVER_ASSETS.edebiyyat],
  ['cover_oriental_poetry_', COVER_ASSETS.orientalPoetry],
  ['cover_ingilis_dili_', COVER_ASSETS.ingilisDili],
  ['cover_english_oxford_', COVER_ASSETS.englishOxford],
  ['cover_classic_prose_', COVER_ASSETS.klassik],
  ['azerbaijan_literary_heritage_', COVER_ASSETS.literaryHeritage],
  ['editorial_open_books_', COVER_ASSETS.openBooks],
  ['vintage_library_reading_', COVER_ASSETS.vintageReading],
  ['hero_classical_library_', COVER_ASSETS.classicalLibrary],
];

const BUNDLED_URLS = new Set<string>(Object.values(COVER_ASSETS));

export function isBundledCoverUrl(url?: string): boolean {
  if (!url) return false;
  if (BUNDLED_URLS.has(url)) return true;
  if (url.startsWith('/src/assets/')) return true;
  if (url.startsWith('data:')) return true;
  return ASSET_FILENAME_MAP.some(([key]) => url.includes(key));
}

export function normalizeLocalCoverUrl(url?: string): string | undefined {
  if (!url) return undefined;
  for (const [key, resolved] of ASSET_FILENAME_MAP) {
    if (url.includes(key)) {
      return resolved;
    }
  }
  return url;
}
