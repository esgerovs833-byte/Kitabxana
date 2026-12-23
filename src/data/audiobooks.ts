import type { Book } from '../types';
import { generateBookChapters } from '../utils/bookPreviewContent';

export interface AudiobookSegment {
  id: string;
  chapterTitle: string;
  text: string;
  durationSec: number;
}

export interface AudiobookProduction {
  bookId: string;
  narrator: string;
  studioTag: string;
  langCode: string;
  segments: AudiobookSegment[];
}

export const CURATED_AUDIOBOOKS: AudiobookProduction[] = [
  {
    bookId: 'book-01',
    narrator: 'Səməd Əlizadə',
    studioTag: 'Klassik studiya yazısı',
    langCode: 'az-AZ',
    segments: [
      {
        id: 'seg-1',
        chapterTitle: 'I Fəsil · Bakı və Şərqin astanası',
        text: 'Məktəbimizin pəncərəsindən Xəzərin mavi suları görünürdü. Şəhər qala divarlarının içində Şərqin qədim səssizliyi, kənarda isə neft buruqlarının gur nəfəsi duyulurdu.',
        durationSec: 18,
      },
      {
        id: 'seg-2',
        chapterTitle: 'II Fəsil · Nino ilə ilk söhbət',
        text: 'Nino pəncərə önündə dayanıb dəniz küləyini dinləyirdi. Onun gözlərində həm Qafqaz dağlarının azadlığı, həm də ayrılıq qorxusunun incə kölgəsi var idi.',
        durationSec: 18,
      },
      {
        id: 'seg-3',
        chapterTitle: 'III Fəsil · Səhra və sükut',
        text: 'Asiyanın səhraları insana səbir öyrədir, Avropanın şəhərləri isə tələskənlik. Amma qəlbin səsi harada olmağından asılı olmayaraq eyni dildə danışır.',
        durationSec: 17,
      },
    ],
  },
  {
    bookId: 'book-03',
    narrator: 'Nigar Rəhimova',
    studioTag: 'Bədii qiraət',
    langCode: 'az-AZ',
    segments: [
      {
        id: 'seg-1',
        chapterTitle: 'Sirlər xəzinəsi · Sözün qüdrəti',
        text: 'Sözün qanadları var, quş kimi uçar, könüllər fəth edər, aləmi qucar. Köhnəlməz bir xəzinədir hikmətli kəlam, ona baş əyər bütün insanlıq müdam.',
        durationSec: 18,
      },
      {
        id: 'seg-2',
        chapterTitle: 'Yeddi gözəl · Hikmət məclisi',
        text: 'Hər rəngin öz sirri, hər günün öz nəğməsi vardır. İnsan öz daxili işığını tapanda qaranlıq gecə belə səhərə dönər.',
        durationSec: 16,
      },
      {
        id: 'seg-3',
        chapterTitle: 'Leyli və Məcnun · Sədaqət',
        text: 'Əsl eşq nə məkan tanıyar, nə zaman; o, ruhun ən uca zirvəsində yanan sönməz bir məşəldir.',
        durationSec: 15,
      },
    ],
  },
  {
    bookId: 'book-02',
    narrator: 'Elşən Məmmədov',
    studioTag: 'Epik nəsr qiraəti',
    langCode: 'az-AZ',
    segments: [
      {
        id: 'seg-1',
        chapterTitle: 'Kür sahilində səhər',
        text: 'Kür çayı bahar seli kimi coşub daşır, sahildəki qovaq ağacları səhər mehi ilə xışıldayırdı. Cahandar ağa atının cilovunu çəkib üfüqə baxdı.',
        durationSec: 17,
      },
      {
        id: 'seg-2',
        chapterTitle: 'Zamanın sınağı',
        text: 'Köhnə dədə-baba qaydaları ilə yeni dövrün işıqlı düşüncəsi üz-üzə gəlmişdi. Hər bir evdə bu dəyişikliyin səssiz fırtınası əsirdi.',
        durationSec: 16,
      },
      {
        id: 'seg-3',
        chapterTitle: 'Qori seminariyası yolu',
        text: 'Əhmədin əlindəki kitablar bir kəndin sabahını işıqlandıracaq ilk qığılcım idi.',
        durationSec: 14,
      },
    ],
  },
  {
    bookId: 'book-11',
    narrator: 'Rauf Həsənli',
    studioTag: 'Psixoloji dram qiraəti',
    langCode: 'az-AZ',
    segments: [
      {
        id: 'seg-1',
        chapterTitle: 'İyul axşamı · Sankt-Peterburq',
        text: 'İyul ayının son dərəcə isti bir axşamçağı gənc bir adam kirayə qaldığı kiçik otaqdan çıxıb küçəyə yönəldi və tərəddüdlə körpüyə doğru addımladı.',
        durationSec: 18,
      },
      {
        id: 'seg-2',
        chapterTitle: 'Vicdanın səsi',
        text: 'İnsan hər şeyi hesablaya bilər, bircə öz vicdanının səssiz məhkəməsindən qaça bilməz. Qanun pozula bilər, amma ruhun qanunu dəyişməzdir.',
        durationSec: 17,
      },
      {
        id: 'seg-3',
        chapterTitle: 'İşığa dönüş',
        text: 'Ən dərin qaranlığın belə içində bağışlanma və yenidən doğuluş üçün kiçik bir ümid qapısı qalır.',
        durationSec: 15,
      },
    ],
  },
  {
    bookId: 'book-16',
    narrator: 'Aynur Qasımova',
    studioTag: 'Fəlsəfi nağıl qiraəti',
    langCode: 'az-AZ',
    segments: [
      {
        id: 'seg-1',
        chapterTitle: 'B-612 planeti',
        text: 'Böyüklər rəqəmləri sevirlər. Onlara yeni bir dostdan danışanda əsas sualları heç vaxt verməzlər: Səsi necədir? Hansı oyunları sevir?',
        durationSec: 17,
      },
      {
        id: 'seg-2',
        chapterTitle: 'Tülkünün sirri',
        text: 'Bax, mənim sirrim çox sadədir: ən yaxşını yalnız ürəklə görmək olur. Əsl olan gözə görünməzdir.',
        durationSec: 16,
      },
      {
        id: 'seg-3',
        chapterTitle: 'Qızılgülün məsuliyyəti',
        text: 'Sən əhliləşdirdiyin hər şeyə görə əbədi məsuliyyət daşıyırsan. Sən öz qızılgülünə görə cavabdehsən.',
        durationSec: 15,
      },
    ],
  },
  {
    bookId: 'book-28',
    narrator: 'Tural Cabbarlı',
    studioTag: 'İlhamverici qiraət',
    langCode: 'az-AZ',
    segments: [
      {
        id: 'seg-1',
        chapterTitle: 'Şəxsi əfsanə',
        text: 'Sən bir şeyi həqiqətən istəyəndə, bütün kainat sənin o arzunu gerçəkləşdirməyin üçün əlbir olur.',
        durationSec: 15,
      },
      {
        id: 'seg-2',
        chapterTitle: 'Əlamətləri oxumaq',
        text: 'Həyat yolunda əlamətlər səssizdir, onları yalnız qəlbinə qulaq asmağı bacaran yolçular görə bilir.',
        durationSec: 16,
      },
      {
        id: 'seg-3',
        chapterTitle: 'Xəzinənin ünvanı',
        text: 'Bəzən ən uzaq səyahət elə insanın öz qəlbinə qayıtması üçün lazım olur.',
        durationSec: 14,
      },
    ],
  },
];

export function getAudiobookForBook(book: Book): AudiobookProduction {
  const curated = CURATED_AUDIOBOOKS.find((a) => a.bookId === book.id);
  if (curated) return curated;

  const chapters = generateBookChapters(book);
  const langCode =
    book.language === 'İngilis dili'
      ? 'en-US'
      : book.language === 'Türk dili'
      ? 'tr-TR'
      : book.language === 'Rus dili'
      ? 'ru-RU'
      : book.language === 'Fransız dili'
      ? 'fr-FR'
      : book.language === 'Alman dili'
      ? 'de-DE'
      : 'az-AZ';

  return {
    bookId: book.id,
    narrator: 'Kitablar Aləmi Studiyası',
    studioTag: 'Səsli kitab nümunəsi',
    langCode,
    segments: [
      {
        id: 'dyn-1',
        chapterTitle: chapters[0]?.title || 'Giriş hissəsi',
        text: book.description,
        durationSec: 16,
      },
      {
        id: 'dyn-2',
        chapterTitle: chapters[1]?.title || 'Əsas bölmədən parça',
        text: `${book.authorName} qələmindən “${book.title}” əsəri oxucunu dərin düşüncələrə və unudulmaz ədəbi səyahətə dəvət edir.`,
        durationSec: 15,
      },
      {
        id: 'dyn-3',
        chapterTitle: chapters[2]?.title || 'Son söz əvəzi',
        text: `${book.pages} səhifəlik bu nəşr ${book.publisherName} tərəfindən oxuculara təqdim olunur.`,
        durationSec: 14,
      },
    ],
  };
}
