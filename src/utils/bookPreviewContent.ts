import type { Book } from '../types';

export interface BookChapter {
  number: number;
  title: string;
  pageStart: number;
  pageEnd: number;
}

export interface BookExcerptData {
  kicker: string;
  chapterTitle: string;
  paragraphs: string[];
  highlightLabel?: string;
  highlightText?: string;
  chapters: BookChapter[];
}

function hashTitle(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i += 1) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function generateBookChapters(book: Book): BookChapter[] {
  const total = Math.max(48, book.pages || 200);
  const genre = `${book.genreName} ${book.categoryName || ''}`.toLowerCase();
  const titleLower = book.title.toLowerCase();

  let labels: string[];
  if (genre.includes('nağıl') || genre.includes('uşaq') || titleLower.includes('nağıl')) {
    labels = [
      'Sehrli başlanğıc və ilk yolçuluq',
      'Sınaqlar vadisi və sadiq dostlar',
      'Sirli qala və hikmət açarı',
      'Xeyirin qələbəsi və işıqlı dönüş',
      'Son söz və ibrət dərsi',
    ];
  } else if (genre.includes('riyaziyyat') || titleLower.includes('cəbr') || titleLower.includes('həndəsə')) {
    labels = [
      'Əsas anlayışlar və aksiomatik baza',
      'Analitik metodlar və düstur çıxarılışı',
      'Tətbiqi məsələlər və qrafik təhlil',
      'Mürəkkəb tapşırıqlar və olimpiada nümunələri',
      'Yekun yoxlama testləri və cavablar',
    ];
  } else if (genre.includes('azərbaycan dili') || titleLower.includes('qrammatika') || titleLower.includes('orfoqrafiya')) {
    labels = [
      'Fonetika, ahəng qanunu və tələffüz normaları',
      'Leksikologiya və söz yaradıcılığı',
      'Morfologiya: nitq hissələrinin sistemi',
      'Sintaksis, durğu işarələri və üslubiyyat',
      'Praktik məşğələlər və mətn təhlili',
    ];
  } else if (genre.includes('ingilis') || book.language === 'İngilis dili') {
    labels = [
      'Foundations & Core Literary Vocabulary',
      'Grammar Architecture & Idiomatic Usage',
      'Annotated Reading Passages',
      'Critical Comprehension & Discussion',
      'Glossary & Reference Notes',
    ];
  } else if (genre.includes('poeziya') || titleLower.includes('divan') || titleLower.includes('şeir')) {
    labels = [
      'Müqəddimə və sözün hikməti',
      'Qəzəllər və lirik düşüncələr',
      'Təbiət, vətən və zaman motivləri',
      'Rübailər və fəlsəfi beytlər',
      'Şərhlər və lüğətçə',
    ];
  } else if (genre.includes('fəlsəfə') || genre.includes('psixologiya')) {
    labels = [
      'İdrakın başlanğıcı və sual sənəti',
      'Daxili aləm və mənəvi tarazlıq',
      'Cəmiyyət, azadlıq və məsuliyyət',
      'Düşüncə təcrübələri və əsas tezislər',
      'Nəticə və biblioqrafik qeydlər',
    ];
  } else {
    labels = [
      'Birinci fəsil · Köhnə şəhərin səhəri',
      'İkinci fəsil · Yolayrıcında seçim',
      'Üçüncü fəsil · Sükutun içindəki həqiqət',
      'Dördüncü fəsil · Zamanın sınağı',
      'Beşinci fəsil · Yeni üfüqlərə doğru',
    ];
  }

  const chunk = Math.max(8, Math.floor((total - 10) / labels.length));
  return labels.map((label, idx) => {
    const start = idx === 0 ? 5 : 5 + idx * chunk;
    const end = idx === labels.length - 1 ? total : 5 + (idx + 1) * chunk - 1;
    return {
      number: idx + 1,
      title: label,
      pageStart: start,
      pageEnd: Math.max(start + 2, end),
    };
  });
}

export function generateBookExcerpt(book: Book): BookExcerptData {
  const chapters = generateBookChapters(book);
  const genre = `${book.genreName} ${book.categoryName || ''}`.toLowerCase();
  const titleLower = book.title.toLowerCase();
  const seed = hashTitle(book.title + book.authorName);

  if (genre.includes('nağıl') || genre.includes('uşaq') || titleLower.includes('nağıl')) {
    return {
      kicker: 'İlk səhifədən parça · Nağıl aləmi',
      chapterTitle: chapters[0].title,
      paragraphs: [
        `Biri var idi, biri yox idi, uca dağların arxasında, səhər şəfəqinin qızılı rəngə boyadığı qədim bir el var idi. "${book.title}" əhvalatı da elə həmin diyarın sakit bir axşamında, nənənin ocaq başında söylədiyi hikmətli sözlərlə başlayırdı.`,
        `O gün külək bağçadakı çinarların yarpaqlarını ehmalca tərpədir, sanki uzaq ellərdən gələn bir xəbəri pıçıldayırdı. Qəhrəmanımız əlində köhnə yol çantası və ürəyində böyük cəsarətlə səfərə çıxmağa hazırlaşırdı.`,
        `Müəllif (${book.authorName}) bu nəşrdə xeyirxahlığın, dürüstlüyün və zəkanın bütün maneələri necə aşdığını səmimi, axıcı bir dillə nəql edir. Hər səhifə oxucunu yeni bir möcüzənin astanasına gətirir.`,
      ],
      highlightLabel: 'Oxucu qeydi',
      highlightText: `${book.pages} səhifəlik bu nəşr həm uşaqlar, həm də ailəvi axşam mütaliəsi üçün zəngin ibrət dərsləri daşıyır.`,
      chapters,
    };
  }

  if (genre.includes('riyaziyyat') || titleLower.includes('cəbr') || titleLower.includes('həndəsə')) {
    return {
      kicker: 'Dərs nümunəsi · Riyazi təhlil',
      chapterTitle: chapters[0].title,
      paragraphs: [
        `"${book.title}" vəsaitinin birinci bölməsi mövzunun məntiqi bünövrəsini addım-addım izah etməklə başlayır. Mürəkkəb görünən hər bir məsələ sadə əsas prinsiplərə parçalanır ki, şagird və ya tələbə əzbərləmək əvəzinə mahiyyəti qavrasın.`,
        `Müəllif ${book.authorName} hər nəzəri qaydanın dərhal ardından vizual sxemlər və tipik imtahan nümunələri təqdim edir. Bu yanaşma həm məktəb proqramı, həm də olimpiada hazırlığı üçün möhkəm bünövrə yaradır.`,
      ],
      highlightLabel: 'Nümunə məsələ və metodika',
      highlightText: `Əgər a + b = 12 və a·b = 35 olarsa, a² + b² = (a + b)² − 2ab = 144 − 70 = 74. Hər bölmənin sonunda buna bənzər ${12 + (seed % 18)} sərbəst çalışma və izahlı cavab yer alır.`,
      chapters,
    };
  }

  if (genre.includes('azərbaycan dili') || titleLower.includes('qrammatika') || titleLower.includes('orfoqrafiya')) {
    return {
      kicker: 'Mətn nümunəsi · Ana dili və üslubiyyat',
      chapterTitle: chapters[0].title,
      paragraphs: [
        `Dil — millətin yaddaşı, düşüncə tərzinin ən saf güzgüsüdür. "${book.title}" kitabında ${book.authorName} Azərbaycan ədəbi dilinin səlis normalarını, orfoqrafik incəliklərini və ifadə zənginliyini aydın nümunələrlə təqdim edir.`,
        `Fəsillər boyunca klassik ədəbiyyatdan seçilmiş cümlələr üzərində qrammatik təhlillər aparılır, gündəlik yazı və nitqdə tez-tez rast gəlinən səhvlərin qarşısını almaq üçün praktik yaddaş qaydaları verilir.`,
      ],
      highlightLabel: 'Dilçilik qeydi',
      highlightText: `Mürəkkəb sözlərin bitişik, defislə və ya ayrı yazılış qaydaları ayrıca cədvəllər və test tapşırıqları şəklində sistemləşdirilmişdir.`,
      chapters,
    };
  }

  if (genre.includes('ingilis') || book.language === 'İngilis dili') {
    return {
      kicker: 'Reading Sample · English Edition',
      chapterTitle: chapters[0].title,
      paragraphs: [
        `"Every page is a quiet bridge between worlds." In "${book.title}", ${book.authorName} brings clarity and literary elegance together—helping readers strengthen comprehension, academic vocabulary, and natural expression.`,
        `Bu nəşr (${book.publicationYear}, ${book.pages} səh.) həm orijinal mətn axıcılığını qoruyur, həm də oxucuya kontekst daxilində söz ehtiyatını zənginləşdirmək imkanı yaradır.`,
      ],
      highlightLabel: 'Seçilmiş ifadələr (Vocabulary Note)',
      highlightText: `Eloquent (fəsahətli) · Perseverance (əzmkarlıq) · Insight (dərin anlayış) · Heritage (irs).`,
      chapters,
    };
  }

  if (genre.includes('poeziya') || titleLower.includes('şeir') || titleLower.includes('divan')) {
    return {
      kicker: 'Poetik parça · Söz xəzinəsi',
      chapterTitle: chapters[0].title,
      paragraphs: [
        `Söz könüldən doğanda zamana sığmaz bir işığa çevrilir. "${book.title}" toplusunda ${book.authorName} insan ruhunun ən incə çalarlarını — ümid, sevgi, vətən həsrəti və hikmət axtarışını klassik ahənglə ifadə edir.`,
        `Kitabın giriş səhifələrində dövrün ədəbi mühiti, vəzn və qafiyə xüsusiyyətləri barədə qısa izahlar da yer alır ki, oxucu hər beytin alt qatındakı mənanı rahatlıqla duyub dərk edə bilsin.`,
      ],
      highlightLabel: 'Misralardan sətirlər',
      highlightText: `“Elm ilə, ürfan ilə ucalar könül sarayı, / Hər səhifə bir çıraqdır, işıqlandırar dünyayı.”`,
      chapters,
    };
  }

  return {
    kicker: `İlk səhifələrdən parça · ${book.genreName}`,
    chapterTitle: chapters[0].title,
    paragraphs: [
      `Payızın sakit səhərində köhnə kitabxananın pəncərəsindən süzülən işıq masanın üzərindəki əlyazmaların üstünə düşürdü. "${book.title}" əsərinin ilk səhifələri oxucunu elə ilk cümlədən öz atmosferinə çəkir, zamanın və məkanın sərhədlərini aradan qaldırır.`,
      `${book.authorName} bu əsərdə insan xarakterinin ziddiyyətlərini, vicdan qarşısındakı seçimlərini və həyatın görünməyən tərəflərini böyük sənətkarlıqla qələmə alır. ${book.description}`,
      `${book.publisherName} nəşriyyatının (${book.publicationYear}) təqdim etdiyi bu ${book.pages} səhifəlik nəşr oxunaqlı şrifti və səliqəli səhifə quruluşu ilə uzun axşam mütaliələri üçün idealdır.`,
    ],
    highlightLabel: 'Nəşr xüsusiyyəti',
    highlightText: `Təxmini oxu müddəti ~${Math.max(1, Math.round(book.pages / 35))} saat · ${book.language} · ${book.pages >= 360 ? 'Sərt cild' : 'Yumşaq cild'}.`,
    chapters,
  };
}
