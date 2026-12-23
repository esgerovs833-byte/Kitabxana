import type { Book } from '../types';

type PublisherCode =
  | 'pub-altun'
  | 'pub-serq-qerb'
  | 'pub-teas'
  | 'pub-qanun'
  | 'pub-xan'
  | 'pub-baku-club'
  | 'pub-azernsr';

const PUBLISHER_NAMES: Record<PublisherCode, string> = {
  'pub-altun': 'Altun Kitab',
  'pub-serq-qerb': 'Şərq-Qərb Nəşriyyat Evi',
  'pub-teas': 'TEAS Press Nəşriyyat Evi',
  'pub-qanun': 'Qanun Nəşriyyatı',
  'pub-xan': 'Xan Nəşriyyatı',
  'pub-baku-club': 'Bakı Kitab Klubu',
  'pub-azernsr': 'Azərnəşr',
};

const PUBLISHERS_ROTATION: PublisherCode[] = [
  'pub-serq-qerb',
  'pub-altun',
  'pub-teas',
  'pub-qanun',
  'pub-xan',
  'pub-baku-club',
  'pub-azernsr',
];

const BINDING_COLORS = [
  '#6B1F2C',
  '#1E3A4C',
  '#2D4230',
  '#3E2744',
  '#4E3724',
  '#1F2F3C',
  '#53252C',
  '#253D3B',
  '#702D3D',
  '#303C2B',
];

function slugifyAz(input: string): string {
  const map: Record<string, string> = {
    ə: 'e',
    Ə: 'e',
    ü: 'u',
    Ü: 'u',
    ö: 'o',
    Ö: 'o',
    ğ: 'g',
    Ğ: 'g',
    ş: 's',
    Ş: 's',
    ç: 'c',
    Ç: 'c',
    ı: 'i',
    İ: 'i',
  };
  return input
    .split('')
    .map((ch) => map[ch] ?? ch)
    .join('')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 140);
}

interface FlagshipSpec {
  title: string;
  desc: string;
  pages?: number;
  lang?: string;
}

interface TopicSpec {
  topic: string;
  detail: string;
}

interface SubjectBlueprint {
  genreId: string;
  genreName: string;
  categoryId: string;
  categoryName: string;
  authorId: string;
  authorName: string;
  litType: 'Azərbaycan ədəbiyyatı' | 'Dünya ədəbiyyatı';
  defaultLang: string;
  isbnPrefix: number;
  basePrice: number;
  flagships: FlagshipSpec[];
  topics: TopicSpec[];
  formats: Array<{
    titleFn: (topic: string) => string;
    descFn: (detail: string) => string;
  }>;
}

const SUBJECT_BLUEPRINTS: SubjectBlueprint[] = [
  // 1. TARIX (30 flagships + 32 * 3 = 126 books)
  {
    genreId: 'genre-tarix-tedris',
    genreName: 'Tarix fənni',
    categoryId: 'cat-tarix-tedris',
    categoryName: 'Tarix fənni',
    authorId: 'auth-tarix-heyeti',
    authorName: 'Tarix Tədris və Tədqiqat Heyəti',
    litType: 'Azərbaycan ədəbiyyatı',
    defaultLang: 'Azərbaycan dili',
    isbnPrefix: 3100000,
    basePrice: 12.0,
    flagships: [
      { title: 'Azərbaycan tarixi: 5-ci sinif oxu və tədqiqat dəftəri', desc: 'Qədim dövrlərdən müasir günümüzədək Vətən tarixinin əsas mərhələləri.', pages: 196 },
      { title: 'Azərbaycan tarixi: 6-cı sinif Qədim dövlətlər', desc: 'Manna, Atropatena, Qafqaz Albaniyası və qədim türk tayfaları.', pages: 224 },
      { title: 'Azərbaycan tarixi: 7-ci sinif Orta əsrlər və Atabəylər', desc: 'Sacilər, Salarilər, Şəddadilər, Şirvanşahlar və Eldənizlər dövrü.', pages: 248 },
      { title: 'Azərbaycan tarixi: 8-ci sinif Səfəvilər və Xanlıqlar dövrü', desc: 'Şah İsmayıl Xətai, Nadir şah və XVIII əsr Azərbaycan xanlıqları.', pages: 264 },
      { title: 'Azərbaycan tarixi: 9-cu sinif XIX–XX əsrin əvvəlləri', desc: 'Türkmənçay müqaviləsi, maarifçilik hərəkatı və Azərbaycan Xalq Cümhuriyyəti.', pages: 288 },
      { title: 'Azərbaycan tarixi: 10-cu sinif Cümhuriyyət və Sovet dövrü', desc: '1918–1991-ci illər siyasi, mədəni və iqtisadi proseslərin xronologiyası.', pages: 312 },
      { title: 'Azərbaycan tarixi: 11-ci sinif Müstəqillik və Zəfər salnaməsi', desc: 'Müstəqilliyin bərpası, 44 günlük Vətən müharibəsi və Böyük Qayıdış.', pages: 340 },
      { title: 'Ümumi tarix: 6-cı sinif Qədim Şərq və Antik dünya', desc: 'Misir, Şumer, Yunanıstan, Roma və Böyük İpək Yolu sivilizasiyaları.', pages: 230 },
      { title: 'Ümumi tarix: 7–8-ci sinif Orta əsrlər və Yeni dövr', desc: 'Böyük coğrafi kəşflər, İntibah, Osmanlı və Avropa dövlətləri.', pages: 276 },
      { title: 'Ümumi tarix: 9–11-ci sinif Müasir dünya tarixi', desc: 'Dünya müharibələri, Soyuq müharibə və XXI əsr qlobal tarixi.', pages: 352 },
      { title: 'Qarabağ tarixi: Sənədlər, abidələr və salnamə', desc: 'Qarabağın qədim alban abidələrindən Şuşanın dirçəlişinə qədər tam tarix.', pages: 410 },
      { title: 'Azərbaycan Xalq Cümhuriyyəti ensiklopedik məlumat kitabı', desc: 'Şərqin ilk demokratik respublikasının qurucuları, qanunları və diplomatiyası.', pages: 440 },
      { title: 'Səfəvilər imperiyası: Dövlətçilik və diplomatiya', desc: 'Şah I İsmayıl, Şah I Təhmasib və Şah I Abbas dövrünün hərbi-siyasi təhlili.', pages: 380 },
      { title: 'Tarix: DİM qəbul imtahanı sınaqları (II və III qruplar)', desc: 'Azərbaycan və ümumi tarixdən 50 tam blok sınaq imtahanı.', pages: 390 },
      { title: 'MİQ və Sertifikasiya: Tarix müəllimləri üçün test toplusu', desc: 'Tarix metodikası, xronologiya və mənbə təhlili üzrə 1800 test.', pages: 420 },
      { title: 'Tarix xronologiyası: Bütün əsrlər və müqavilələr cədvəli', desc: 'Eramızdan əvvəldən bu günə qədər əsas tarixi illərin yaddaş kitabçası.', pages: 210 },
      { title: 'Azərbaycan tarixi atlası və Kontur xəritələr toplusu', desc: 'Dövlətlərin sərhədləri, yürüşlər və tarixi şəhərlərin rəngli atlası.', pages: 164 },
      { title: 'Ümumi tarix atlası: Qədim dövrdən müasir dünyaya', desc: 'İmperiyaların yüksəlişi və müharibə xəritələri üzrə əyani bələdçi.', pages: 172 },
      { title: 'Tarixi terminlər və anlayışlar izahlı lüğəti', desc: 'Siyasi, hüquqi və hərbi-tarixi terminlərin dəqiq izahları.', pages: 290 },
      { title: 'Tarix olimpiada məsələləri və mənbə şərhləri', desc: 'Respublika fənn olimpiadalarına hazırlaşanlar üçün analitik tapşırıqlar.', pages: 260 },
      { title: 'Qədim Şirvanşahlar dövləti: Bakı və Şamaxı tarixi', desc: 'IX–XVI əsrlərdə Şirvanşahların memarlığı, pul sistemi və xarici siyasəti.', pages: 320 },
      { title: 'Azərbaycan Atabəyləri (Eldənizlər) və İntibah dövrü', desc: 'XII əsr Azərbaycan mədəniyyəti, memarlığı və dövlət idarəçiliyi.', pages: 310 },
      { title: 'Naxçıvan tarixi: Qədim mədəniyyət və dövlətçilik', desc: 'Gəmiqaya abidələri, Möminə xatun və Naxçıvan xanlığı tarixi.', pages: 295 },
      { title: 'Dərbənddən Təbrizə: Tarixi şəhərlərimizin portreti', desc: 'Gəncə, Bərdə, Şəki, Təbriz, Ərdəbil və Bakının orta əsr tarixi.', pages: 344 },
      { title: 'Türk dünyası tarixi: Göytürklərdən Səlcuqlulara', desc: 'Ortaq türk dövlətlərinin yaranması, mədəniyyəti və hərbi ənənələri.', pages: 368 },
      { title: '44 günlük Vətən müharibəsi: Zəfər xronikası', desc: '2020-ci il azadlıq mübarizəsinin gün-gün hərbi-diplomatik salnaməsi.', pages: 336 },
      { title: 'Tarixi şəxsiyyətlər ensiklopediyası: Hökmdarlar və sərkərdələr', desc: 'Tomiris, Cavanşir, Babək, Uzun Həsən və dünya sərkərdələri haqqında oçerklər.', pages: 400 },
      { title: 'Arxeologiya və Azıx mağarası: Daş dövrü irsimiz', desc: 'Azərbaycan ərazisində aşkarlanmış paleolit, tunc və dəmir dövrü abidələri.', pages: 248 },
      { title: 'Tarixdən situasiya və mətn tipli açıq suallar bankı', desc: 'Yeni imtahan modelinə uyğun tarixi mənbələr üzərində iş.', pages: 274 },
      { title: 'Tarix: Ekspress təkrar (35 gündə tam hazırlıq)', desc: 'Sürətli təkrar üçün sxemlər, müqayisə cədvəlləri və əsas faktlar.', pages: 232 },
    ],
    topics: [
      { topic: 'İbtidai icma quruluşu və Azıx mağarası', detail: 'Paleolit, mezolit, neolit və tunc dövrlərində Azərbaycanda həyat' },
      { topic: 'Manna dövləti və İskit padşahlığı', detail: 'E.ə. IX–VII əsrlərdə Manna dövlətçiliyi, İranzu və Aşşur münasibətləri' },
      { topic: 'Atropatena dövləti və Ellinizm', detail: 'Atropatın fəaliyyəti, Qazaka şəhəri və Roma ilə toqquşmalar' },
      { topic: 'Qafqaz Albaniyası və Hökmdar Cavanşir', detail: 'Alban dövlətinin quruluşu, Ktesifon və Mehrani sülaləsi' },
      { topic: 'Xürrəmilər hərəkatı və Babək', detail: 'IX əsr azadlıq mübarizəsi, Bəzz qalası və döyüş taktikaları' },
      { topic: 'Sacilər, Salarilər və Şəddadilər dövlətləri', detail: 'IX–XI əsrlərdə Azərbaycan torpaqlarının vahid dövlətdə birləşdirilməsi' },
      { topic: 'Böyük Səlcuq imperiyası və Azərbaycan', detail: 'Toğrul bəy, Alp Arslan və Malazgird zəfərinin bölgəyə təsiri' },
      { topic: 'Qaraqoyunlu və Ağqoyunlu dövlətləri', detail: 'Qara Yusif, Uzun Həsən, İslahatlar və Avropa ilə diplomatiya' },
      { topic: 'Şah İsmayıl Xətai və Çaldıran döyüşü', detail: '1501-ci ildə Səfəvi dövlətinin yaranması və XVI əsr ərazi genişlənməsi' },
      { topic: 'Şah I Abbasın islahatları və Səfəvi-Osmanlı sülhü', detail: 'İqtisadi, hərbi yeniliklər və XVI–XVII əsrlər diplomatiyası' },
      { topic: 'Nadir şah Əfşar dövrü və Muğan qurultayı', detail: 'XVIII əsrin 30–40-cı illərində yürüşlər və vergi siyasəti' },
      { topic: 'Azərbaycan xanlıqları: Şəki, Quba və Qarabağ', detail: 'Hacı Çələbi, Fətəli xan və Pənahəli xanın birləşdirmə siyasəti' },
      { topic: 'Gülüstan və Türkmənçay müqavilələri', detail: 'XIX əsrin əvvəllərində Azərbaycanın bölüşdürülməsi və köçürmə siyasəti' },
      { topic: 'XIX əsr Azərbaycan maarifçiliyi və milli mətbuat', detail: 'Əkinçi qəzeti, Bakı neft sənayesi və milli burjuaziyanın formalaşması' },
      { topic: 'Azərbaycan Xalq Cümhuriyyətinin xarici və daxili siyasəti', detail: '1918–1920-ci illərdə parlament, ordu quruculuğu və Paris Sülh Konfransı' },
      { topic: 'Qədim Misir və Mesopotamiya sivilizasiyaları', detail: 'Fironlar dövrü, Hammurapi qanunları və ilk yazı mədəniyyəti' },
      { topic: 'Qədim Yunanıstan: Afina və Sparta', detail: 'Solon və Perikl islahatları, Yunan-İran müharibələri və Makedoniyalı İsgəndər' },
      { topic: 'Qədim Roma: Respublika və İmperiya', detail: 'Pun müharibələri, Yuli Sezar, Oktavian Avqust və Roma hüququ' },
      { topic: 'Böyük Hun imperatorluğu və Mete xan', detail: 'Mərkəzi Asiyada türk dövlətçiliyinin əsasları və Çinlə münasibətlər' },
      { topic: 'Ərəb xilafəti və İslam mədəniyyəti', detail: 'VII–XI əsrlərdə xilafətin idarə sistemi, elm və ədəbiyyat intibahı' },
      { topic: 'Osmanlı imperiyasının yüksəlişi və İstanbulun fəthi', detail: 'Sultan II Mehmed, Qanuni Süleyman və Osmanlı dövlət quruluşu' },
      { topic: 'Avropada İntibah və Reformasiya dövrü', detail: 'XVI əsr humanizmi, Martin Lüter və Böyük Coğrafi Kəşflər' },
      { topic: 'İngiltərə və Fransa burjua inqilabları', detail: 'XVII–XVIII əsrlərdə parlamentarizm, İnsan hüquqları bəyannaməsi və Napoleon' },
      { topic: 'ABŞ-ın yaranması və Vətəndaş müharibəsi', detail: 'İstiqlaliyyət bəyannaməsi, Corc Vaşinqton və Avraam Linkoln dövrü' },
      { topic: 'Birinci Dünya müharibəsi və Versal-Vaşinqton sistemi', detail: '1914–1918-ci illər cəbhələri, sülh müqavilələri və Millətlər Cəmiyyəti' },
      { topic: 'İkinci Dünya müharibəsi və Azərbaycanın töhfəsi', detail: '1939–1945-ci illərdə Bakı nefti, Azərbaycan diviziyaları və Qələbə' },
      { topic: 'Soyuq müharibə və Qlobal qarşıdurma', detail: '1946–1991-ci illərdə NATO, Varşava Müqaviləsi və diplomatik böhranlar' },
      { topic: 'Böyük İpək Yolu və Qədim ticarət şəbəkələri', detail: 'Şərqlə Qərbi birləşdirən karvan yolları və mədəni mübadilə' },
      { topic: 'Azərbaycan memarlıq abidələrinin tarixi', detail: 'Qız qalası, Şirvanşahlar sarayı, Şəki Xan sarayı və Xudafərin körpüləri' },
      { topic: 'XIX–XX əsr Azərbaycan neft sənayesi tarixi', detail: 'Zeynalabdin Tağıyev, Şəmsi Əsədullayev və Əsrin müqaviləsi' },
      { topic: 'Müasir Azərbaycan diplomatiyası və beynəlxalq təşkilatlar', detail: 'BMT, Qoşulmama Hərəkatı və Türk Dövlətləri Təşkilatında rolu' },
      { topic: 'Müstəqil Azərbaycanın dövlət rəmzləri və Konstitusiyası', detail: '1995-ci il Konstitusiyası, bayraq, himn və gerbin tarixi yolu' },
    ],
    formats: [
      {
        titleFn: (t) => `${t}: İzahlı nəzəriyyə və mənbələr`,
        descFn: (d) => `${d} üzrə xronoloji ardıcıllıqla təqdim olunmuş ətraflı tarixi icmal.`,
      },
      {
        titleFn: (t) => `${t} üzrə test bankı və suallar`,
        descFn: (d) => `${d} mövzusunda bilikləri yoxlayan müqayisəli testlər və cavab izahları.`,
      },
      {
        titleFn: (t) => `${t}: Xəritələr və situasiya təhlili`,
        descFn: (d) => `${d} ilə bağlı tarixi sənədlər, sxemlər və açıq tipli imtahan tapşırıqları.`,
      },
    ],
  },

  // 2. COĞRAFİYA (30 flagships + 32 * 3 = 126 books)
  {
    genreId: 'genre-cografiya',
    genreName: 'Coğrafiya',
    categoryId: 'cat-cografiya',
    categoryName: 'Coğrafiya',
    authorId: 'auth-cografiya-heyeti',
    authorName: 'Azərbaycan Coğrafiya Tədris Mərkəzi',
    litType: 'Azərbaycan ədəbiyyatı',
    defaultLang: 'Azərbaycan dili',
    isbnPrefix: 3300000,
    basePrice: 11.5,
    flagships: [
      { title: 'Coğrafiya: 6-cı sinif Yer kürəsi və təbiətə səyahət', desc: 'Üfüqün cəhətləri, xəritə oxuma, materiklər və okeanlara giriş.', pages: 192 },
      { title: 'Coğrafiya: 7-ci sinif Materiklər və Okeanlar', desc: 'Avrasiya, Afrika, Amerika, Avstraliya və Antarktidanın təbii xüsusiyyətləri.', pages: 236 },
      { title: 'Coğrafiya: 8-ci sinif Azərbaycanın təbiəti və iqlimi', desc: 'Relyef, çaylar, göllər, landşaft qurşaqları və Xəzər dənizi.', pages: 256 },
      { title: 'Coğrafiya: 9-cu sinif Azərbaycanın iqtisadi coğrafiyası', desc: 'Əhali, sənaye, kənd təsərrüfatı və iqtisadi rayonların coğrafiyası.', pages: 268 },
      { title: 'Coğrafiya: 10-cu sinif Ümumi fiziki coğrafiya', desc: 'Litosfer, atmosfer, hidrosfer, biosfer və coğrafi təbəqə qanunları.', pages: 296 },
      { title: 'Coğrafiya: 11-ci sinif Dünya təsərrüfatı və geosiyasət', desc: 'Beynəlxalq iqtisadi əlaqələr, enerji resursları və demoqrafiya.', pages: 318 },
      { title: 'Azərbaycan Respublikasının böyük fiziki-iqtisadi atlası', desc: 'İqtisadi rayonlar, relyef, torpaq və iqlim xəritələrinin tam nəşri.', pages: 180 },
      { title: 'Dünya ölkələri və paytaxtları ensiklopedik bələdçisi', desc: '195 müstəqil ölkənin bayraqları, əhalisi, iqtisadiyyatı və təbiəti.', pages: 440 },
      { title: 'Coğrafiya: DİM II və III qrup qəbul sınaqları toplusu', desc: 'Məsələ həlli, xəritə tapşırıqları və 45 tam blok sınaq variantı.', pages: 380 },
      { title: 'Coğrafiya məsələləri: Saat qurşaqları, miqyas və temperatur', desc: 'Bütün riyazi-coğrafi hesablama məsələlərinin addım-addım izahlı həlli.', pages: 244 },
      { title: 'Kontur xəritələr toplusu: Azərbaycan və Dünya (6–11)', desc: 'Dənizlər, boğazlar, dağlar və ölkələri qeyd etmək üçün iş dəftəri.', pages: 144 },
      { title: 'MİQ və Sertifikasiya: Coğrafiya ixtisas test bankı', desc: 'Müəllimlər üçün kurikulum və dərinləşdirilmiş coğrafiya sualları.', pages: 364 },
      { title: 'Xəzər dənizinin coğrafiyası və ekologiyası', desc: 'Xəzərin səviyyə tərəddüdləri, körfəzləri, adaları və bioloji sərvətləri.', pages: 260 },
      { title: 'Qarabağ və Şərqi Zəngəzurun təbii sərvətləri və turizmi', desc: 'Bəsitçay qoruğu, Kəlbəcər mineral suları və təbii landşaftları.', pages: 248 },
      { title: 'Coğrafi kəşflər tarixi: Kolumbdan Amundsenə', desc: 'Böyük səyyahların dəniz və qütb ekspedisiyalarının xəritəli tarixi.', pages: 310 },
      { title: 'Coğrafi terminlər və toponimlər lüğəti', desc: 'Geomorfoloji, iqlim və iqtisadi terminlərin dəqiq izahlı lüğəti.', pages: 278 },
      { title: 'Coğrafiya olimpiada tapşırıqları və praktik həllər', desc: 'Beynəlxalq və respublika coğrafiya olimpiadalarına hazırlıq.', pages: 254 },
      { title: 'Azərbaycanın qoruqları, milli parkları və ekoturizm', desc: 'Şahdağ, Göygöl, Hirkan və Qızılağac milli parklarına bələdçi.', pages: 230 },
      { title: 'Okeanlar və dənizlər atlası: Cərəyanlar və dərinliklər', desc: 'Dünya okeanının dib relyefi, isti-soyuq cərəyanlar və marşrutlar.', pages: 212 },
      { title: 'Kartoqrafiya və Topoqrafik xəritə oxuma bacarıqları', desc: 'Horizontallar, azimut, koordinat şəbəkəsi və profil qurma.', pages: 198 },
      { title: 'İqlim dəyişmələri və Yaşıl enerji coğrafiyası', desc: 'Qlobal istiləşmə, COP təşəbbüsləri və bərpa olunan enerji mənbələri.', pages: 270 },
      { title: 'Dünyanın təbii möcüzələri və UNESCO irsi', desc: 'Qitələrin ən heyrətamiz kanyonları, şəlalələri və vulkanları.', pages: 320 },
      { title: 'Azərbaycanın çayları, gölləri və su anbarları', desc: 'Kür, Araz, Mingəçevir, Göygöl və yeraltı suların hidroloji təhlili.', pages: 228 },
      { title: 'Geopolitika və Beynəlxalq nəqliyyat dəhlizləri', desc: 'Orta Dəhliz, Bakı-Tbilisi-Qars və qlobal logistika mərkəzləri.', pages: 290 },
      { title: 'Demoqrafiya və Dünya əhalisinin yerləşməsi', desc: 'Urbanizasiya, meqapolislər, miqrasiya və əmək ehtiyatları.', pages: 256 },
      { title: 'Vulkanlar, zəlzələlər və Tektonik plitələr', desc: 'Yer qabığının hərəkəti, Sakit okean odlu halqası və seysmik zonalar.', pages: 240 },
      { title: 'Torpaq coğrafiyası və Kənd təsərrüfatı rayonları', desc: 'Qara, şabalıdı, boz-qonur torpaqlar və aqroiqlim resursları.', pages: 218 },
      { title: 'Coğrafiyadan 400 qrafik və cədvəl təhlili', desc: 'İqlim diaqramları, demoqrafik piramidalar və təsərrüfat göstəriciləri.', pages: 242 },
      { title: 'Turizm coğrafiyası: Dünya kurortları və marşrutlar', desc: 'Beynəlxalq turizm regionları və Azərbaycanın turizm potensialı.', pages: 266 },
      { title: 'Coğrafiya: Ekspress təkrar və Xəritə yaddaşı', desc: 'İmtahan öncəsi bütün əsas boğazlar, adalar və resursların xülasəsi.', pages: 204 },
    ],
    topics: [
      { topic: 'Günəş sistemi və Yerin öz oxu ətrafında hərəkəti', detail: 'Coğrafi enlik, uzunluq, saat qurşaqları və yerli vaxt hesablamaları' },
      { topic: 'Yerin Günəş ətrafında hərəkəti və İşıqlanma qurşaqları', detail: 'Gündönümü, bərabərlik günləri və günəş şüalarının düşmə bucağı' },
      { topic: 'Plan, miqyas və Azimut hesablamaları', detail: 'Ədədi, izahlı və xətti miqyasdan istifadə edərək sahə və məsafə tapma' },
      { topic: 'Topoqrafik xəritələr və Nisbi-mütləq hündürlük', detail: 'Berqştrixlər, horizontallar və relyef formalarının kəsmə yüksəkliyi' },
      { topic: 'Litosfer plitələri və Dağəmələgəlmə mərhələləri', detail: 'Geosinklinallar, platformalar, qırışıq və faylı dağlar' },
      { topic: 'Endogen və Ekzogen relyef prosesləri', detail: 'Aşınma, karst, eol, buzlaq və çay relyef formaları' },
      { topic: 'Atmosferin quruluşu və Temperaturun dəyişməsi', detail: 'Troposferdə hündürlüyə görə temperatur fərqi və amplitudlar' },
      { topic: 'Atmosfer təzyiqi, Küləklər və Siklonlar', detail: 'Passatlar, mussonlar, brizlər və dağ-dərə küləkləri' },
      { topic: 'Rütubətlilik, Buludluluq və Yağıntıların paylanması', detail: 'Mütləq və nisbi rütubət hesablamaları, yağıntı rejimi' },
      { topic: 'Dünyanın iqlim qurşaqları və Tipləri', detail: 'Ekvatorial, tropik, mülayim və arktik iqlimlərin müqayisəsi' },
      { topic: 'Dünya okeanının suları: Duzluluq və Cərəyanlar', detail: 'Qolfstrim, Kuroşio, Labrador cərəyanları və okean boğazları' },
      { topic: 'Quru suları: Çay hövzələri, axım və göllər', detail: 'Çayların düşməsi, meyilliyi, qidalanma mənbələri və su rejimi' },
      { topic: 'Buzlaqlar, Yeraltı sular və Bataqlıqlar', detail: 'Dağ və örtük buzlaqları, artezian və qruntsuları' },
      { topic: 'Biosfer, Təbii zonalar və Şaquli qurşaqlıq', detail: 'Meşələr, savannalar, səhralar, tundra və hündürlük qurşaqlığı' },
      { topic: 'Azərbaycanın geoloji quruluşu və Faydalı qazıntıları', detail: 'Neft, qaz, dəmir filizi, alunit və mineral su yataqları' },
      { topic: 'Azərbaycanın iqlim tipləri və Landşaftları', detail: 'Böyük və Kiçik Qafqaz, Kür-Araz, Talış və Naxçıvan təbiəti' },
      { topic: 'Azərbaycanın iqtisadi rayonları (Yenilənmiş bölgü)', detail: '14 iqtisadi rayonun təsərrüfat ixtisaslaşması və mərkəzləri' },
      { topic: 'Avrasiyanın fiziki və siyasi xəritəsi', detail: 'Avropa və Asiya ölkələrinin relyefi, çayları və paytaxtları' },
      { topic: 'Afrika materikinin təbiəti və ölkələri', detail: 'Nil, Konqo, Böyük Səhra, savanna və Şərqi Afrika sınma zonası' },
      { topic: 'Şimali və Cənubi Amerika coğrafiyası', detail: 'Kordilyer, And, Amazon, Missisipi və Amerika regionları' },
      { topic: 'Avstraliya və Antarktida materikləri', detail: 'Endemik canlı aləmi, Böyük Suayırıcı sıra dağları və buz qalxanı' },
      { topic: 'Dünya əhalisinin təbii artımı və Tərkibi', detail: 'Əhali sıxlığı, milli-dini tərkib və demoqrafik siyasət' },
      { topic: 'Təbii ehtiyatlar və Təsərrüfatda istifadə', detail: 'Tükənən və tükənməyən ehtiyatlar, resursla təminat düsturları' },
      { topic: 'Dünya yanacaq-energetika kompleksi', detail: 'Neft, təbii qaz, daş kömür hasilatı və elektrik stansiyaları' },
      { topic: 'Metallurgiya, Maşınqayırma və Kimya sənayesi', detail: 'Ağır sənayenin yerləşmə prinsipləri və aparıcı ölkələr' },
      { topic: 'Dünya kənd təsərrüfatı və Bitkiçilik', detail: 'Taxılçılıq, texniki bitkilər və heyvandarlığın coğrafi yayılması' },
      { topic: 'Beynəlxalq nəqliyyat növləri və Dəniz limanları', detail: 'Süveyş, Panama, Bosfor, Malakka boğazları və yük dövriyyəsi' },
      { topic: 'Beynəlxalq təşkilatlar və İqtisadi inteqrasiya', detail: 'BMT, OPEK, Avropa İttifaqı və regional iqtisadi bloklar' },
      { topic: 'Qlobal ekoloji problemlər və Davamlı inkişaf', detail: 'Səhralaşma, ozon qatı, su qıtlığı və təbiətin mühafizəsi' },
      { topic: 'Hava kütlələri və Atmosfer cəbhələri', detail: 'İsti və soyuq cəbhələr, sinoptik xəritələrin oxunması' },
      { topic: 'Azərbaycanın nəqliyyat və sənaye coğrafiyası', detail: 'Sumqayıt, Gəncə, Mingəçevir, Ələt limanı və boru kəmərləri' },
      { topic: 'Dünyanın mühüm boğazları, kanalları və yarımadaları', detail: 'Kontur xəritələrdə ən çox soruşulan coğrafi obyektlər' },
    ],
    formats: [
      {
        titleFn: (t) => `${t}: Nəzəriyyə və Xəritə izahı`,
        descFn: (d) => `${d} üzrə əyani sxemlər və aydın izahlı tədris kitabı.`,
      },
      {
        titleFn: (t) => `${t} üzrə məsələ və test toplusu`,
        descFn: (d) => `${d} mövzusunda hesablama məsələləri və DİM tipli testlər.`,
      },
      {
        titleFn: (t) => `${t}: Praktikum və Situasiya tapşırıqları`,
        descFn: (d) => `${d} ilə bağlı kontur xəritə çalışmaları və qrafik suallar.`,
      },
    ],
  },

  // 3. FİZİKA (30 flagships + 32 * 3 = 126 books)
  {
    genreId: 'genre-fizika',
    genreName: 'Fizika',
    categoryId: 'cat-fizika',
    categoryName: 'Fizika',
    authorId: 'auth-fizika-heyeti',
    authorName: 'Fizika və Astronomiya Tədris Kollektivi',
    litType: 'Azərbaycan ədəbiyyatı',
    defaultLang: 'Azərbaycan dili',
    isbnPrefix: 3500000,
    basePrice: 12.5,
    flagships: [
      { title: 'Fizika: 6-cı sinif Təbiət hadisələri və İlk təcrübələr', desc: 'Fiziki kəmiyyətlər, ölçmə cihazları və sadə təcrübələr.', pages: 184 },
      { title: 'Fizika: 7-ci sinif Mexaniki hərəkət və Qüvvələr', desc: 'Sürət, sıxlıq, ağırlıq, sürtünmə qüvvəsi, təzyiq və Arximed qanunu.', pages: 232 },
      { title: 'Fizika: 8-ci sinif İstilik hadisələri və Elektrik', desc: 'Daxili enerji, istilik miqdarı, elektrik yükü və Om qanunu.', pages: 256 },
      { title: 'Fizika: 9-cu sinif Kinematika, Dinamika və Rəqslər', desc: 'Təcil, Nyuton qanunları, impuls, enerji və mexaniki dalğalar.', pages: 288 },
      { title: 'Fizika: 10-cu sinif Molekulyar fizika və Elektrodinamika', desc: 'İdeal qaz qanunları, termodinamika, elektrostatika və maqnit sahəsi.', pages: 328 },
      { title: 'Fizika: 11-ci sinif Optika, Nisbilik və Kvant fizikası', desc: 'Həndəsi və dalğa optikası, atom və nüvə fizikası kursu.', pages: 344 },
      { title: 'Fizikadan böyük məsələlər toplusu (I və IV qruplar)', desc: 'Çətinlik dərəcəsinə görə sıralanmış 2500 izahlı fizika məsələsi.', pages: 480 },
      { title: 'Fizika düsturları və fiziki sabitlər cib kitabçası', desc: 'Mexanikadan kvant fizikasına qədər bütün düsturlar və vahidlər.', pages: 168 },
      { title: 'DİM Fizika sınaq imtahanları (40 tam blok variantı)', desc: 'Abituriyentlər üçün yeni model situasiya və qapalı suallar.', pages: 360 },
      { title: 'MİQ və Sertifikasiya: Fizika müəllimləri üçün vəsait', desc: 'Mürəkkəb olimpiada tipli məsələlər və tədris metodikası.', pages: 396 },
      { title: 'Beynəlxalq Fizika Olimpiadaları (IPhO) seçmə məsələləri', desc: 'Olimpiada iştirakçıları üçün dərin fizika məsələləri və həlləri.', pages: 350 },
      { title: 'Ümumi Fizika kursu: Mexanika və Molekulyar fizika', desc: 'Texniki universitetlərin I kurs tələbələri üçün fundamental dərslik.', pages: 460 },
      { title: 'Ümumi Fizika kursu: Elektrik, Maqnetizm və Optika', desc: 'Maksvell tənlikləri, elektromaqnit dalğaları və interferensiya.', pages: 472 },
      { title: 'Kvant mexanikasına və Nisbilik nəzəriyyəsinə giriş', desc: 'Şredinger tənliyi, Eynşteyn postulatları və müasir fizikanın əsasları.', pages: 312 },
      { title: 'Astronomiya və Astrofizika: Kainatın sirləri', desc: 'Planetlər, ulduzların təkamülü, qara dəliklər və Böyük Partlayış.', pages: 336 },
      { title: 'Fizika qrafik məsələlərinin həlli üsulları', desc: 'Hərəkət, izoproses, VAX və rəqs qrafiklərinin oxunması sirləri.', pages: 224 },
      { title: 'Evdə və məktəbdə 100 əyləncəli fizika təcrübəsi', desc: 'Sadə əşyalarla optika, təzyiq və elektrik təcrübələri.', pages: 210 },
      { title: 'Fizikadan laboratoriya praktikumu və ölçü xətaları', desc: 'Mühəndis və şagirdlər üçün təcrübi işlərin aparılması qaydaları.', pages: 228 },
      { title: 'Radiofizika və Elektronika əsasları', desc: 'Diodlar, tranzistorlar, gücləndiricilər və rəqs konturları.', pages: 280 },
      { title: 'Termodinamika və İstilik mühərrikləri fizikası', desc: 'Karno tsikli, entropiya və istilik balansının hesablanması.', pages: 246 },
      { title: 'Nüvə fizikası və Elementar zərrəciklər', desc: 'Radioaktivlik, nüvə reaksiyaları və standart modelin əsasları.', pages: 264 },
      { title: 'Dahi fiziklərin həyatı: Nyutondan Feynmana', desc: 'Qaliley, Faradey, Maksvell, Küri və Eynşteynin elmi kəşfləri.', pages: 304 },
      { title: 'Vektorlar və Fiziki kəmiyyətlərin layihələndirilməsi', desc: 'Statika və dinamika məsələlərində vektorial toplama metodları.', pages: 196 },
      { title: 'Elektrik dövrələrinin hesablanması (300 məsələ)', desc: 'Ardıcıl, paralel və qarışıq birləşmələrin Kirxhof qaydaları ilə həlli.', pages: 252 },
      { title: 'Həndəsi optika: Güzgülər, Linza və Şüaların qurulması', desc: 'Böyütmə, fokus məsafəsi və xəyal qurulması üzrə tam praktikum.', pages: 220 },
      { title: 'Fizika üzrə BSQ və KSQ qiymətləndirmə topluları', desc: '7–11-ci siniflər üçün hazır summativ yoxlama variantları.', pages: 240 },
      { title: 'Fizikada enerji saxlanma qanunu və tətbiqləri', desc: 'Mexaniki iş, kinetik-potensial enerji və zərbə məsələləri.', pages: 238 },
      { title: 'Aero- və Hidrodinamika: Bernulli qanunu və Axınlar', desc: 'Təyyarə qanadının qaldırıcı qüvvəsi və maye axını məsələləri.', pages: 224 },
      { title: 'Bərk cisimlər fizikası və Yarımkeçiricilər', desc: 'Kristal qəfəs, elektrik keçiriciliyi və müasir texnologiyalar.', pages: 268 },
      { title: 'Fizika: Ekspress təkrar (Bütün bölmələr üzrə icmal)', desc: 'İmtahan öncəsi düstur əlaqələri və tipik məsələ nümunələri.', pages: 212 },
    ],
    topics: [
      { topic: 'Düzxətli bərabərsürətli və dəyişənsürətli hərəkət', detail: 'Sürət, təcil, yerdəyişmə və yolun qrafik-analitik hesablanması' },
      { topic: 'Çevrə üzrə bərabərsürətli hərəkət', detail: 'Bucaq sürəti, dövretmə periodu, tezlik və mərkəzəqaçma təcili' },
      { topic: 'Sərbəstdüşmə və Şaquli atılmış cisimlərin hərəkəti', detail: 'Qravitasiya sahəsində bərabərtəcilli hərəkət məsələləri' },
      { topic: 'Nyutonun qanunları və Əvəzləyici qüvvə', detail: 'Ətalət sistemləri, kütlə, təcil və qüvvələrin tarazlığı' },
      { topic: 'Ümumdünya cazibə qanunu və Kosmik sürətlər', detail: 'Qravitasiya sabiti, peyklərin hərəkəti və çəkisizlik' },
      { topic: 'Elastiklik və Sürtünmə qüvvələri', detail: 'Huk qanunu, sərtlik əmsalı, sükunət və sürüşmə sürtünməsi' },
      { topic: 'Statika və Sadə mexanizmlər', detail: 'Qüvvə momenti, ling, tərpənən-tərpənməz bloklar və FİƏ' },
      { topic: 'İmpuls və İmpulsun saxlanma qanunu', detail: 'Elastik və qeyri-elastik toqquşmalar, reaktiv hərəkət' },
      { topic: 'Mexaniki iş, Güc və Enerji', detail: 'Kinetik və potensial enerji, tam mexaniki enerjinin saxlanması' },
      { topic: 'Aero- və Hidrostatika: Paskal və Arximed qanunları', detail: 'Maye sütununun təzyiqi, birləşmiş qablar və üzmə şərtləri' },
      { topic: 'Mexaniki rəqslər və Dalğalar', detail: 'Riyazi və yaylı rəqqas, rezonans, səs dalğaları və akustika' },
      { topic: 'Molekulyar-kinetik nəzəriyyənin əsasları', detail: 'Maddə miqdarı, Avoqadro sabiti, orta kvadratik sürət və təzyiq' },
      { topic: 'İdeal qazın hal tənliyi və İzoproseslər', detail: 'İzotermik, izobar və izoxor proseslərin qrafik və analitik təhlili' },
      { topic: 'Doymuş buxar, Havanın rütubəti və Səthi gərilmə', detail: 'Qaynama, kapillyar hadisələr və şeh nöqtəsi məsələləri' },
      { topic: 'Termodinamikanın qanunları və İstilik balansı', detail: 'Daxili enerji, qazın işi, ərimə və buxarlanma istiliyi' },
      { topic: 'Elektrostatika: Kulon qanunu və Sahə intensivliyi', detail: 'Nöqtəvi yüklərin qarşılıqlı təsiri və superpozisiya prinsipi' },
      { topic: 'Elektrik sahəsinin potensialı və Kondensatorlar', detail: 'Gərginlik, elektrik tutumu, dielektriklər və sahənin enerjisi' },
      { topic: 'Sabit cərəyan qanunları və Om qanunu', detail: 'Dövrə hissəsi və tam dövrə üçün Om qanunu, EHQ və daxili müqavimət' },
      { topic: 'Cərəyanın işi, Gücü və Coul-Lens qanunu', detail: 'İstilik ayrılması, lampaların parlaqlığı və qısa qapanma' },
      { topic: 'Müxtəlif mühitlərdə elektrik cərəyanı', detail: 'Metallarda, elektrolitlərdə (Faradey qanunları), qazlarda və yarımkeçiricilərdə' },
      { topic: 'Maqnit sahəsi, Amper və Lorens qüvvələri', detail: 'Sol əl qaydası, yüklü zərrəciklərin maqnit sahəsində hərəkəti' },
      { topic: 'Elektromaqnit induksiyası və Öz-özünə induksiya', detail: 'Maqnit seli, Lens qaydası, induktivlik və maqnit enerjisi' },
      { topic: 'Elektromaqnit rəqsləri və Dəyişən cərəyan', detail: 'Tomson düsturu, transformatorlar və rezonans tezliyi' },
      { topic: 'Elektromaqnit dalğaları və Radiotexnikanın əsasları', detail: 'Dalğa şkalası, modulyasiya və siqnalların yayılması' },
      { topic: 'İşığın qayıtması və Sınması qanunları', detail: 'Tam daxili qayıtma, sındırma əmsalı və prizmada şüa gedişi' },
      { topic: 'Nazik linzalar və Optik cihazlar', detail: 'Linza düsturu, optik qüvvə, mikroskop və gözün optik sistemi' },
      { topic: 'Dalğa optikası: İnterferensiya, Difraksiya və Dispersiya', detail: 'Koherent dalğalar, difraksiya qəfəsi və polyarizasiya' },
      { topic: 'Xüsusi nisbilik nəzəriyyəsi', detail: 'Zamanın ləngiməsi, uzunluğun qısalması və relyativistik enerji' },
      { topic: 'İşıq kvantları, Fotoeffekt və Fotonlar', detail: 'Eynşteyn tənliyi, qırmızı sərhəd, işığın təzyiqi' },
      { topic: 'Atom fizikası və Bor postulatları', detail: 'Rezerford təcrübəsi, enerji səviyyələri və şüalanma spektrləri' },
      { topic: 'Radioaktivlik və Atom nüvəsinin quruluşu', detail: 'Alfa, beta, qamma şüalanması, yarımçevrilmə periodu və rabitə enerjisi' },
      { topic: 'Nüvə reaksiyaları və Termonüvə sintezi', detail: 'Uranın bölünməsi, zəncirvari reaksiya və atom energetikası' },
    ],
    formats: [
      {
        titleFn: (t) => `${t}: Nəzəriyyə və Düsturlar`,
        descFn: (d) => `${d} üzrə əsas qanunlar, törəmələr və qrafik izahlar.`,
      },
      {
        titleFn: (t) => `${t} üzrə məsələlər toplusu`,
        descFn: (d) => `${d} mövzusunda müxtəlif çətinlikli məsələlər və ətraflı həllər.`,
      },
      {
        titleFn: (t) => `${t}: Test bankı və Situasiya sualları`,
        descFn: (d) => `${d} ilə bağlı DİM formatlı qapalı və açıq test tapşırıqları.`,
      },
    ],
  },

  // 4. KİMYA (30 flagships + 32 * 3 = 126 books)
  {
    genreId: 'genre-kimya',
    genreName: 'Kimya',
    categoryId: 'cat-kimya',
    categoryName: 'Kimya',
    authorId: 'auth-kimya-heyeti',
    authorName: 'Kimya və Laboratoriya Tədris Heyəti',
    litType: 'Azərbaycan ədəbiyyatı',
    defaultLang: 'Azərbaycan dili',
    isbnPrefix: 3700000,
    basePrice: 12.0,
    flagships: [
      { title: 'Kimya: 7-ci sinif İlk kimyəvi anlayışlar və Maddələr', desc: 'Atom, molekul, kimyəvi işarələr, valentlik və saf maddələr.', pages: 196 },
      { title: 'Kimya: 8-ci sinif Dövri qanun, Rabitələr və Siniflər', desc: 'Oksidlər, əsaslar, turşular, duzlar və mol anlayışı.', pages: 248 },
      { title: 'Kimya: 9-cu sinif Qeyri-metallar və Metallar kimyası', desc: 'Halogenlər, kükürd, azot, karbon və metalların xassələri.', pages: 276 },
      { title: 'Kimya: 10-cu sinif Üzvi kimyanın əsasları', desc: 'Alkanlar, alkenlər, alkinlər, aromatik karbohidrogenlər və spirtlər.', pages: 312 },
      { title: 'Kimya: 11-ci sinif Polimerlər, Zülallar və İstehsalat', desc: 'Karbon turşuları, mürəkkəb efirlər, karbohidratlar və kimya sənayesi.', pages: 320 },
      { title: 'Kimya: 3000 test tapşırığı və İzahlı cavablar (I və IV qruplar)', desc: 'Abituriyent proqramının bütün bölmələrini əhatə edən əsas bank.', pages: 488 },
      { title: 'Kimya reaksiyaları tənlikləri ensiklopediyası', desc: '2000-dən çox qeyri-üzvi və üzvi reaksiya tənliyi və şərtləri.', pages: 390 },
      { title: 'Mendeleyevin Dövri sistemi: Elementlərin tam xarakteristikası', desc: '118 elementin kəşf tarixi, izotopları və tətbiqləri.', pages: 344 },
      { title: 'Kimyadan hesablama məsələləri: Stexiometriya və Məhlullar', desc: 'Qarışıq, məhlul, çıxım və qaz qanunları məsələlərinin həlli.', pages: 268 },
      { title: 'DİM Kimya sınaq toplusu: 45 tam blok imtahanı', desc: 'Situasiya mətnləri və hesablama sualları ilə sınaq variantları.', pages: 356 },
      { title: 'MİQ və Sertifikasiya: Kimya ixtisas və metodika toplusu', desc: 'Müəllimlər üçün nəzəri və praktiki kimya sualları.', pages: 380 },
      { title: 'Beynəlxalq Kimya Olimpiadaları (IChO) hazırlıq kitabı', desc: 'Fiziki, analitik və üzvi kimyadan yüksək səviyyəli məsələlər.', pages: 364 },
      { title: 'Üzvi sintez və Zəncirvari çevrilmələr praktikumu', desc: 'Karbohidrogenlərdən oksigenli və azotlu birləşmələrə keçidlər.', pages: 256 },
      { title: 'Analitik kimya: Kəmiyyət və Keyfiyyət analizi', desc: 'Kation və anionların təyini reaksiyaları, titrləmə və pH.', pages: 294 },
      { title: 'Neft kimyası və Azərbaycanın neft-qaz sənayesi', desc: 'Neftin fraksiyalı distilləsi, krekinq, riforminq və Yusif Məmmədəliyev məktəbi.', pages: 272 },
      { title: 'Məktəb və ev üçün 80 təhlükəsiz kimya təcrübəsi', desc: 'Rəng dəyişmələri, kristalların yetişdirilməsi və indikatorlar.', pages: 204 },
      { title: 'Oksidləşmə-reduksiya reaksiyalarının əmsallaşdırılması', desc: 'Elektron balansı və yarımreaksiya metodları üzrə 400 nümunə.', pages: 216 },
      { title: 'Elektroliz və Elektrokimyəvi proseslər bələdçisi', desc: 'Ərintilərin və suda məhlulların elektrolizi üzrə hesablamalar.', pages: 224 },
      { title: 'Kimya terminləri və maddə adları lüğəti', desc: 'Trivial və IUPAC nomenklaturasının müqayisəli sorğu kitabı.', pages: 240 },
      { title: 'Fiziki kimya: Termokimya, Kinetika və Tarazlıq', desc: 'Reaksiya sürəti, Le Şatelye prinsipi və istilik effekti.', pages: 280 },
      { title: 'Biokimya əsasları: Vitaminlər, Fermentlər və Hormonlar', desc: 'Canlı orqanizmlərdə gedən kimyəvi çevrilmələrin molekulyar əsasları.', pages: 308 },
      { title: 'Kimyəvi rabitələr və Molekulların fəza quruluşu', desc: 'Hibridləşmə, sigma-pi rabitələr və kristal qəfəs tipləri.', pages: 212 },
      { title: 'Qrafik və Diaqramlar üzrə kimya məsələləri', desc: 'Kütlə, həcm, mol və qatılıq qrafiklərinin şərhi.', pages: 232 },
      { title: 'Məişət kimyası: Hər gün rastlaşdığımız molekullar', desc: 'Sabunlar, dərmanlar, gübrələr, ətirlər və qida əlavələrinin kimyası.', pages: 248 },
      { title: 'Silikat sənayesi: Şüşə, Sement və Keramika kimyası', desc: 'Qeyri-üzvi materialların istehsal texnologiyası.', pages: 198 },
      { title: 'Polimerlər və Plastik materiallar kimyası', desc: 'Polietilen, kauçuk, liflər və sintetik qətranların alınması.', pages: 228 },
      { title: 'Metallurgiya kimyası: Dəmir, Alüminium və Mis istehsalı', desc: 'Filizlərdən metalların reduksiyası və ərintilər.', pages: 236 },
      { title: 'Kimyadan KSQ və BSQ yoxlama tapşırıqları (7–11)', desc: 'Bütün siniflər üzrə proqram standartlarına uyğun testlər.', pages: 244 },
      { title: 'Kimya: İmtahan tələləri və Çətin sualların izahı', desc: 'İstisna reaksiyalar, passivləşmə və kompleks duzlar.', pages: 218 },
      { title: 'Kimya: Ekspress təkrar və Sxemlər toplusu', desc: 'Bütün siniflər üzrə reaksiyaların genetik əlaqə cədvəlləri.', pages: 200 },
    ],
    topics: [
      { topic: 'Atomun quruluşu, İzotoplar və Elektron örtüyü', detail: 'Kvant ədədləri, elektron konfiqurasiyası və ionların əmələ gəlməsi' },
      { topic: 'Dövri qanun və Elementlərin xassələrinin dəyişməsi', detail: 'Atom radiusu, elektromənfilik və ionlaşma enerjisi qanunauyğunluqları' },
      { topic: 'Kimyəvi rabitələrin növləri və Hibridləşmə', detail: 'Kovalent, ion, metal, hidrogen rabitələri və sp, sp2, sp3 hibridləşməsi' },
      { topic: 'Valentinlik, Oksidləşmə dərəcəsi və Formulların tərtibi', detail: 'Bir- və dəyişənvalentli elementlərin birləşmələrinin adlandırılması' },
      { topic: 'Maddə miqdarı, Molyar kütlə və Avoqadro qanunu', detail: 'Qazların normal şəraitdə həcmi, nisbi sıxlıq və orta molyar kütlə' },
      { topic: 'Oksidlərin təsnifatı, Alınması və Xassələri', detail: 'Əsasi, turşu, amfoter və duz əmələ gətirməyən oksidlər' },
      { topic: 'Əsaslar və Qələvilərin kimyəvi xassələri', detail: 'Həll olan və həll olmayan əsasların alınması və parçalanması' },
      { topic: 'Turşuların təsnifatı və Aktivlik sırası', detail: 'Oksigensiz və oksigenli turşular, metallarla qarşılıqlı təsiri' },
      { topic: 'Duzlar: Normal, Turş, Əsasi və İkiqat duzlar', detail: 'Duzların hidrolizi, alınma üsulları və dəyişmə reaksiyaları' },
      { topic: 'Kimyəvi reaksiyaların istilik effekti və Termokimya', detail: 'Ekzotermik və endotermik reaksiyalar, əmələgəlmə istiliyi' },
      { topic: 'Kimyəvi reaksiyaların sürəti və Katalizatorlar', detail: 'Qatılıq, temperatur, təzyiq və səth sahəsinin təsiri' },
      { topic: 'Kimyəvi tarazlıq və Le Şatelye prinsipi', detail: 'Dönən və dönməyən reaksiyalar, tarazlığın yerdəyişməsi' },
      { topic: 'Məhlullar, Həllolma əmsalı və Qatılıq', detail: 'Kütlə payı, molyar qatılıq, məhlulların durulaşdırılması və qarışdırılması' },
      { topic: 'Elektrolitik dissosiasiya və İon mübadiləsi', detail: 'Güclü və zəif elektrolitlər, tam və qısa ion tənlikləri' },
      { topic: 'Oksidləşmə-reduksiya reaksiyaları və Elektroliz', detail: 'Oksidləşdiricilər, reduksiyaedicilər və Faradey qanunları' },
      { topic: 'Hidrogen, Oksigen və Su kimyası', detail: 'Ozon, hidrogen peroksid, suyun codluğu və aradan qaldırılması' },
      { topic: 'Halogenlər: Xlor, Brom, Yod və Birləşmələri', detail: 'Halogenid turşuları, xlorlu əhəng və keyfiyyət reaksiyaları' },
      { topic: 'Kükürd, Hidrogen-sulfid və Sulfat turşusu', detail: 'Kükürdün allotropiyası, SO2, SO3 və qatı sulfat turşusu' },
      { topic: 'Azot, Ammonyak və Nitrat turşusu', detail: 'Azotun oksidləri, ammonium duzları və azotlu gübrələr' },
      { topic: 'Fosfor və Ortofosfat turşusu', detail: 'Ağ və qırmızı fosfor, fosforlu gübrələr və duzlar' },
      { topic: 'Karbon, Silisium və Onların birləşmələri', detail: 'Almaz, qrafit, CO, CO2, karbonatlar və silikatlar' },
      { topic: 'Qələvi və Qələvi-torpaq metalları', detail: 'Natrium, kalium, kalsium, maqnezium və onların birləşmələri' },
      { topic: 'Alüminium, Dəmir, Mis və Sink kimyası', detail: 'Amfoterlik, çuqun-polad istehsalı və metalların korroziyası' },
      { topic: 'Alkanlar və Tsikloalkanlar', detail: 'Homoloji sıra, izomerlik, əvəzetmə və krekinq reaksiyaları' },
      { topic: 'Alkenlər, Alkadienlər və Alkinlər', detail: 'Markovnikov qaydası, polimerləşmə və asetilen kimyası' },
      { topic: 'Aromatik karbohidrogenlər: Benzol və Toluol', detail: 'Kekule formulu, benzolun xüsusi reaksiyaları və stirol' },
      { topic: 'Spirtlər və Fenollar', detail: 'Biratomlu və çoxatomlu spirtlər, qliserin, fenolun xassələri' },
      { topic: 'Aldehidlər və Ketonlar', detail: 'Gümüş güzgü reaksiyası, formaldehid və aseton' },
      { topic: 'Karbon turşuları, Yağlar və Mürəkkəb efirlər', detail: 'Eterifikasiya, sabunlaşma, doymuş və doymamış yağ turşuları' },
      { topic: 'Karbohidratlar: Qlükoza, Saxaroza, Nişasta və Sellüloza', detail: 'Fotosintez, qıcqırma reaksiyaları və təbii polimerlər' },
      { topic: 'Azotlu üzvi birləşmələr: Aminlər və Amin turşuları', detail: 'Anilin, peptid rabitəsi, zülalların quruluşu və denaturasiyası' },
      { topic: 'Genetik əlaqələr və Qarışıq tərkib məsələləri', detail: 'Qeyri-üzvi və üzvi maddələr arasında çoxmərhələli hesablamalar' },
    ],
    formats: [
      {
        titleFn: (t) => `${t}: Nəzəri əsaslar və Reaksiyalar`,
        descFn: (d) => `${d} üzrə izahlı qaydalar, tənliklər və sxemlər.`,
      },
      {
        titleFn: (t) => `${t} üzrə məsələ və test bankı`,
        descFn: (d) => `${d} mövzusunda hesablama məsələləri və DİM tipli testlər.`,
      },
      {
        titleFn: (t) => `${t}: Praktikum və İzahlı həllər`,
        descFn: (d) => `${d} üzrə tipik imtahan tələləri, cədvəllər və açıq suallar.`,
      },
    ],
  },

  // 5. BİOLOGİYA (30 flagships + 32 * 3 = 126 books)
  {
    genreId: 'genre-biologiya',
    genreName: 'Biologiya',
    categoryId: 'cat-biologiya',
    categoryName: 'Biologiya',
    authorId: 'auth-biologiya-heyeti',
    authorName: 'Biologiya və Təbiət Elmləri Kollektivi',
    litType: 'Azərbaycan ədəbiyyatı',
    defaultLang: 'Azərbaycan dili',
    isbnPrefix: 3900000,
    basePrice: 12.0,
    flagships: [
      { title: 'Biologiya: 6-cı sinif Canlılar aləmi və Botanikaya giriş', desc: 'Hüceyrə, bitki orqanları, bakteriyalar və göbələklər aləmi.', pages: 196 },
      { title: 'Biologiya: 7-ci sinif Bitkilərin və Heyvanların müxtəlifliyi', desc: 'Ali bitkilər, onurğasızlar və onurğalı heyvanların sistematikası.', pages: 240 },
      { title: 'Biologiya: 8-ci sinif İnsan orqanizmi və Sağlamlıq', desc: 'İnsan anatomiyası, fiziologiyası və orqan sistemlərinin quruluşu.', pages: 272 },
      { title: 'Biologiya: 9-cu sinif Sitologiya, Genetika və Ekologiya', desc: 'Hüceyrənin kimyəvi tərkibi, irsiyyət qanunları və biosfer.', pages: 288 },
      { title: 'Biologiya: 10-cu sinif Molekulyar biologiya və Təkamül', desc: 'Zülal sintezi, DNT replikasiyası, mitoz-meyoz və təkamül təlimi.', pages: 312 },
      { title: 'Biologiya: 11-ci sinif Antropogenez və Ekoloji sistemlər', desc: 'İnsanın mənşəyi, populyasiya ekologiyası və biotexnologiya.', pages: 320 },
      { title: 'Tibb Universitetinə hazırlıq: Biologiya 3000 test bankı', desc: 'IV qrup abituriyentləri üçün izahlı və situasiya tipli test toplusu.', pages: 480 },
      { title: 'İnsan anatomiyası atlası (Rəngli illüstrasiyalı)', desc: 'Skelet, əzələ, qan-damar, sinir və daxili orqanların ətraflı atlası.', pages: 360 },
      { title: 'Genetikadan məsələlər toplusu: Mendel qanunlarından irsiyyətə', desc: 'Mono-, di-, polihibrid çarpazlaşma və cinsiyyətlə ilişikli irsiyyət.', pages: 248 },
      { title: 'Molekulyar biologiya məsələləri: DNT, RNT və ATF', desc: 'Nukleotid, amin turşusu və enerji mübadiləsi hesablamalarının həlli.', pages: 224 },
      { title: 'DİM Biologiya blok sınaq imtahanları (45 tam variant)', desc: 'Yeni imtahan formatında açıq, qapalı və şəkil təhlili sualları.', pages: 372 },
      { title: 'MİQ və Sertifikasiya: Biologiya müəllimləri üçün vəsait', desc: 'Dərinləşdirilmiş bioloji biliklər və pedaqoji test tapşırıqları.', pages: 390 },
      { title: 'Beynəlxalq Biologiya Olimpiadaları (IBO) hazırlıq kitabı', desc: 'Fiziologiya, genetika, etologiya və biosistematika üzrə olimpiada kursu.', pages: 368 },
      { title: 'Azərbaycanın Qırmızı Kitabı: Nadir flora və fauna', desc: 'Qafqaz bəbiri, ceyran, dəmirağac və endemik növlərin mühafizəsi.', pages: 310 },
      { title: 'Botanika: Bitki anatomiyası və Sistematika kursu', desc: 'Yosunlardan örtülütoxumlulara qədər bitki aləminin tam təsviri.', pages: 296 },
      { title: 'Zoologiya: Onurğasızlar və Onurğalılar aləmi', desc: 'İbtidailərdən məməlilərə qədər heyvanların quruluşu və həyat tərzi.', pages: 324 },
      { title: 'Mikrobiologiya və Virusologiya əsasları', desc: 'Bakteriyalar, bakteriofaqlar, viruslar və immunitet sistemi.', pages: 260 },
      { title: 'İnsan fiziologiyası: Sinir, Hormon və Ürək-damar sistemi', desc: 'Reflekslər, hormon tənzimlənməsi və metabolizm prosesləri.', pages: 288 },
      { title: 'Biologiya terminləri və Latınca adlar lüğəti', desc: 'Sitologiya, anatomiya və ekologiya terminlərinin izahlı sorğusu.', pages: 244 },
      { title: 'Ekologiya və Ətraf mühitin mühafizəsi', desc: 'Ekosistemlər, qida zəncirləri, biosfer və ekoloji tarazlıq.', pages: 236 },
      { title: 'Biologiyadan sxemlər və müqayisə cədvəlləri', desc: 'Bitki fəsilələri, heyvan sinifləri və orqanların yığcam cədvəlləri.', pages: 212 },
      { title: 'Tibbi genetika və İrsi xəstəliklərin diaqnostikası', desc: 'Nəsil ağacının təhlili, xromosom anomaliyaları və genetik məsləhət.', pages: 268 },
      { title: 'Fotosintez və Hüceyrə tənəffüsünün biokimyası', desc: 'İşıq və qaranlıq fazaları, qlikoliz və Krebs tsiklinin aydın izahı.', pages: 220 },
      { title: 'Təkamül nəzəriyyəsi: Darvindən müasir sintezə', desc: 'Təbii seçmə, uyğunlaşma, növəmələgəlmə və paleontoloji sübutlar.', pages: 276 },
      { title: 'Azərbaycanın dərman bitkiləri ensiklopediyası', desc: 'Xalq təbabətində və farmakologiyada istifadə olunan 250 bitki növü.', pages: 330 },
      { title: 'Histologiya və Embrional inkişaf əsasları', desc: 'Toxuma növləri, blastula, qastrula və orqanogenez mərhələləri.', pages: 252 },
      { title: 'Şəkilli biologiya tapşırıqları: Mikroskopdan makrosistemə', desc: 'Şəkillər üzərində orqanoid, toxuma və skelet hissələrinin tapılması.', pages: 236 },
      { title: 'Biologiya üzrə BSQ və KSQ qiymətləndirmə variantları', desc: '6–11-ci siniflər üçün hazır summativ test kitabçaları.', pages: 240 },
      { title: 'Biotexnologiya və Gen mühəndisliyi gələcəyi', desc: 'CRISPR, klonlaşdırma, kök hüceyrələr və tibbi innovasiyalar.', pages: 264 },
      { title: 'Biologiya: Ekspress təkrar (30 mövzu icmalı)', desc: 'İmtahan öncəsi bütün hesablama düsturları və əsas faktlar.', pages: 208 },
    ],
    topics: [
      { topic: 'Hüceyrənin quruluşu və Orqanoidlər', detail: 'Plazmatik membran, nüvə, mitoxondri, plastidlər və ribosomlar' },
      { topic: 'Prokariot və Eukariot hüceyrələrin müqayisəsi', detail: 'Bakteriya, bitki, göbələk və heyvan hüceyrələrinin fərqləri' },
      { topic: 'Hüceyrənin kimyəvi tərkibi: Zülallar və Nuklein turşuları', detail: 'Su, mineral duzlar, karbohidratlar, lipidlər, DNT və RNT' },
      { topic: 'Energetik mübadilə və ATF sintezi', detail: 'Hazırlıq, qlikoliz, oksigenli mərhələ və enerji çıxımı məsələləri' },
      { topic: 'Plastik mübadilə: Fotosintez və Xemosintez', detail: 'Xlorofil, suyun fotolizi, qlükoza sintezi və xemosintetik bakteriyalar' },
      { topic: 'Genetik kod və Zülal biosintezi', detail: 'Transkripsiya, translyasiya, kodon-antikodon cədvəli hesablamaları' },
      { topic: 'Hüceyrənin bölünməsi: Mitoz və Meyoz', detail: 'İnterfaza, profaza, metafaza, anafaza, telofaza və xromosom dəsti' },
      { topic: 'Çoxalma formaları və Ontogenez', detail: 'Cinsi və qeyri-cinsi çoxalma, qametogenez və mayalanma' },
      { topic: 'Bitki toxumaları və Vegetativ orqanlar', detail: 'Kök, gövdə, yarpağın daxili quruluşu və şəkil dəyişmələri' },
      { topic: 'Çiçək, Meyvə, Toxum və Çiçək qrupları', detail: 'Tozlanma, ikiqat mayalanma və çiçək düsturları' },
      { topic: 'Ali sporlu və Toxumlu bitkilər', detail: 'Mamırlar, qıjılar, çılpaqtoxumlular və örtülütoxumlu fəsilələr' },
      { topic: 'Göbələklər və Şibyələr aləmi', detail: 'Papaqlı göbələklər, kif göbələkləri, mayalar və simbioz' },
      { topic: 'İbtidailər, Bağırsaqboşluqlular və Yastı-sap qurdlar', detail: 'Amöb, evqlena, hidra və parazit qurdların inkişaf dövrü' },
      { topic: 'Həlqəvi qurdlar, Molyusklar və Buğumayaqlılar', detail: 'Xərçəngkimilər, hörümçəkkimilər və cücülərin quruluşu' },
      { topic: 'Balıqlar və Suda-quruda yaşayanlar', detail: 'Qəlsəmə və ağciyər tənəffüsü, qan dövranı və çoxalma' },
      { topic: 'Sürünənlər və Quşlar sinfi', detail: 'Quru həyatına uyğunlaşma, uçuş mexanizmi və ikiqat tənəffüs' },
      { topic: 'Məməlilər sinfi və Onların dəstələri', detail: 'Bədən örtüyü, diş sistemi, plasenta və təkamül üstünlükləri' },
      { topic: 'İnsan toxumaları: Epitel, Birləşdirici, Əzələ və Sinir', detail: 'Toxumaların quruluş xüsusiyyətləri və regenerasiya' },
      { topic: 'Dayanacaq-hərəkət aparatı: Skelet və Əzələlər', detail: 'Sümüklərin birləşməsi, onurğa sütunu, kəllə və əzələ işi' },
      { topic: 'Qan və İmmunitet sistemi', detail: 'Eritrositlər, leykositlər, qan qrupları, laxtalanma və peyvənd' },
      { topic: 'Ürək-damar sistemi və Qan dövranı', detail: 'Böyük və kiçik qan dövranı, ürək tsikli, nəbz və təzyiq' },
      { topic: 'Tənəffüs sistemi və Qazlar mübadiləsi', detail: 'Ağciyərlərin həyat tutumu, alveollar və səs aparatı' },
      { topic: 'Həzm sistemi və Maddələr mübadiləsi', detail: 'Ağız boşluğu, mədə, bağırsaq fermentləri və vitaminlər' },
      { topic: 'İfrazat sistemi və Dərinin quruluşu', detail: 'Böyrəklər, nefronlarda sidik əmələ gəlməsi və termotənzimləmə' },
      { topic: 'Sinir sistemi və Ali sinir fəaliyyəti', detail: 'Baş və onurğa beyni, şərti-şərtsiz reflekslər, yuxu və yaddaş' },
      { topic: 'Duyğu orqanları: Görmə və Eşitmə analizatorları', detail: 'Göz alması, yaxından-uzaqdan görmə qüsurları və daxili qulaq' },
      { topic: 'Endokrin sistem və Vəzilər', detail: 'Hipofiz, qalxanabənzər, mədəaltı vəzi və böyrəküstü hormonlar' },
      { topic: 'Mendel qanunları və Genlərin qarşılıqlı təsiri', detail: 'Tam və natamam dominantlıq, analizator çarpazlaşma' },
      { topic: 'Morqan qanunu və Cinsiyyətin genetikası', detail: 'İlişikli irsiyyət, krossinqover və X-ə bağlı əlamətlər' },
      { topic: 'Dəyişkənlik və Seleksiyanın əsasları', detail: 'Modifikasiya və mutasiya dəyişkənliyi, Vavilov mərkəzləri' },
      { topic: 'Təkamülün istiqamətləri: Aromorfoz və İdioadaptasiya', detail: 'Makrotəkamül, analoji və homoloji orqanlar' },
      { topic: 'Ekoloji amillər və Biosenozlar', detail: 'Biotik münasibətlər, biokütlə piramidası və maddələr dövranı' },
    ],
    formats: [
      {
        titleFn: (t) => `${t}: Nəzəriyyə və Anatomik atlas`,
        descFn: (d) => `${d} üzrə aydın sxemlər, terminlər və tədris şərhləri.`,
      },
      {
        titleFn: (t) => `${t} üzrə test bankı və məsələlər`,
        descFn: (d) => `${d} mövzusunda DİM proqramına uyğun izahlı testlər.`,
      },
      {
        titleFn: (t) => `${t}: Şəkilli tapşırıqlar və Situasiya`,
        descFn: (d) => `${d} üzrə praktik bioloji situasiyalar və açıq sual nümunələri.`,
      },
    ],
  },

  // 6. İNFORMATİKA (30 flagships + 32 * 3 = 126 books)
  {
    genreId: 'genre-informatika',
    genreName: 'İnformatika',
    categoryId: 'cat-informatika',
    categoryName: 'İnformatika',
    authorId: 'auth-informatika-heyeti',
    authorName: 'Rəqəmsal Texnologiyalar və İnformatika Mərkəzi',
    litType: 'Azərbaycan ədəbiyyatı',
    defaultLang: 'Azərbaycan dili',
    isbnPrefix: 4100000,
    basePrice: 13.0,
    flagships: [
      { title: 'İnformatika: 5–6-cı sinif Rəqəmsal düşüncə və Alqoritmlər', desc: 'İnformasiya prosesləri, kompüterin quruluşu və blok-sxemlər.', pages: 204 },
      { title: 'İnformatika: 7–8-ci sinif Say sistemləri və Python başlanğıc', desc: 'İkilik say sistemi, mətn redaktorları və ilk Python proqramları.', pages: 248 },
      { title: 'İnformatika: 9-cu sinif Proqramlaşdırma və Veb texnologiyaları', desc: 'Dövr operatorları, siyahılar, HTML/CSS əsasları və məlumat bazası.', pages: 276 },
      { title: 'İnformatika: 10–11-ci sinif Alqoritmik məntiq və Şəbəkələr', desc: 'Rekursiya, qraflar, relyasiya bazaları və kibertəhlükəsizlik.', pages: 312 },
      { title: 'Python ilə Proqramlaşdırma: Sıfırdan Peşəkara', desc: 'Dəyişənlər, funksiyalar, OOP, fayllar və real layihələr.', pages: 420 },
      { title: 'DİM I qrup İnformatika qəbul test bankı (2026)', desc: 'Say sistemləri, Python kod izləri və informasiya həcmi testləri.', pages: 388 },
      { title: 'Magistratura və Dövlət qulluğu: İnformatika tam kurs', desc: 'Windows, MS Office (Word, Excel, PowerPoint), İKT və şəbəkə testləri.', pages: 410 },
      { title: 'MİQ və Sertifikasiya: İnformatika ixtisas və metodika', desc: 'Müəllimlər üçün alqoritmləşdirmə, proqramlaşdırma və məntiq sualları.', pages: 396 },
      { title: 'Alqoritmlər və Verilənlər strukturu (Azərbaycan dilində)', desc: 'Massivlər, stek, növbə, ağaclar, qraflar və dinamik proqramlaşdırma.', pages: 448 },
      { title: 'Rəqəmsal məntiq və Bul cəbri əsasları', desc: 'Məntiq ventilləri (AND, OR, XOR, NOT), həqiqət cədvəlləri və çevirmələr.', pages: 236 },
      { title: 'Excel və Məlumat təhlili: Düsturlardan Pivot cədvəllərə', desc: 'VLOOKUP, XLOOKUP, şərti formatlama və maliyyə analitikası.', pages: 292 },
      { title: 'HTML5, CSS3 və Müasir Veb Dizayn bələdçisi', desc: 'Responsiv maketlər, Flexbox, Grid və veb səhifələrin qurulması.', pages: 328 },
      { title: 'JavaScript və İnteraktiv veb proqramlaşdırma', desc: 'DOM manipulyasiyası, asinxron sorğular və müasir ES6+ standartları.', pages: 384 },
      { title: 'SQL və Relyasiya Verilənlər Bazalarının layihələndirilməsi', desc: 'Cədvəllər, əlaqələr, JOIN sorğuları və normalizasiya.', pages: 310 },
      { title: 'Süni İntellekt və Maşın Öyrənməsinə giriş', desc: 'Neyron şəbəkələri, təsnifat alqoritmləri və verilənlər elmi.', pages: 344 },
      { title: 'Kibertəhlükəsizlik və Şəbəkə müdafiəsi əsasları', desc: 'Şifrələmə, fişinq hücumları, firewall və təhlükəsizlik protokolları.', pages: 296 },
      { title: 'İnformatika olimpiadaları (IOI) üçün C++ və Alqoritmlər', desc: 'Acgöz alqoritmlər, BFS/DFS və qısayol tapma metodları.', pages: 376 },
      { title: 'Kompüter şəbəkələri və İnternet protokolları (TCP/IP)', desc: 'OSI modeli, IP ünvanlama, DNS, HTTP və marşrutlaşdırma.', pages: 288 },
      { title: 'İnformasiyanın kodlaşdırılması və Ölçülməsi məsələləri', desc: 'Bit, bayt, ASCII, Unicode, səs və qrafik fayl həcmi hesablamaları.', pages: 224 },
      { title: 'Scratch və Uşaqlar üçün əyləncəli proqramlaşdırma', desc: 'Oyunlar və animasiyalar yaradaraq alqoritmik düşüncə qurma.', pages: 196 },
      { title: 'Qrafika və Dizayn proqramları: Rastr və Vektor qrafikası', desc: 'Piksel, DPI, RGB/CMYK rəng modelləri və vektor alətləri.', pages: 232 },
      { title: 'Əməliyyat sistemləri: Memarlıq və Fayl sistemləri', desc: 'Proseslər, yaddaş idarəetməsi, Windows və Linux terminal əsasları.', pages: 304 },
      { title: 'Git və Komanda ilə proqram təminatı hazırlanması', desc: 'Versiya nəzarəti, budaqlanma və müasir proqram mühəndisliyi.', pages: 218 },
      { title: 'Robototexnika və Arduino layihələri (Məktəblilər üçün)', desc: 'Sensorlar, LED-lər, mühərriklər və sadə avtomatlaşdırma.', pages: 244 },
      { title: 'Python kodlarının addım-addım izlənməsi (300 tapşırıq)', desc: 'İmtahanlarda rast gəlinən dövr, sətir və funksiya suallarının təhlili.', pages: 256 },
      { title: 'İnformatika və İKT terminləri lüğəti', desc: 'Proqramlaşdırma, aparat təminatı və internet terminlərinin izahı.', pages: 240 },
      { title: 'Bulud texnologiyaları və Müasir rəqəmsal infrastruktur', desc: 'Serverlər, konteynerlər, SaaS/PaaS və məlumat saxlanması.', pages: 270 },
      { title: 'İnformatikadan KSQ və BSQ yoxlama işləri (5–11)', desc: 'Məktəb proqramı üzrə hazır summativ qiymətləndirmə topluları.', pages: 228 },
      { title: 'Texnologiya və Rəqəmsal etika: Məsuliyyətli istifadə', desc: 'Müəllif hüquqları, məlumat məxfiliyi və media savadlılığı.', pages: 192 },
      { title: 'İnformatika: Ekspress təkrar (Düsturlar və Kod nümunələri)', desc: 'İmtahana az qalmış say sistemləri, Excel və Python xülasəsi.', pages: 216 },
    ],
    topics: [
      { topic: 'İnformasiya, Xassələri və İnformasiya prosesləri', detail: 'İnformasiyanın toplanması, emalı, saxlanması və ötürülməsi' },
      { topic: 'İnformasiyanın ölçü vahidləri və Hesablamalar', detail: 'Bit, bayt, kilobayt, meqabayt, giqabayt və ötürmə sürəti' },
      { topic: 'Mətn, Qrafik və Səs informasiyasının kodlaşdırılması', detail: 'ASCII, Unicode, RGB modeli, piksellər və diskretləşmə tezliyi' },
      { topic: 'Say sistemləri: İkilik, Səkkizlik, Onaltılıq', detail: 'Say sistemləri arasında sürətli keçidlər və arifmetik əməllər' },
      { topic: 'Məntiq əməlləri və Həqiqət cədvəlləri', detail: 'Konyunksiya, dizyunksiya, inkar, implikasiya və ekvivalentlik' },
      { topic: 'Kompüterin aparat təminatı və Fon Neyman prinsipləri', detail: 'Prosessor, əməli yaddaş, keş, şin və periferiya qurğuları' },
      { topic: 'Proqram təminatının təsnifatı: Sistem və Tətbiqi', detail: 'Əməliyyat sistemləri, drayverlər, arxivatorlar və utilitlər' },
      { topic: 'Fayl sistemi, Qovluqlar ağacı və Maskalar', detail: 'Tam fayl yolu, genişlənmələr və axtarış şablonları (* və ?)' },
      { topic: 'Alqoritm anlayışı, Xassələri və Təsvir üsulları', detail: 'Xətti, budaqlanan və dövri alqoritmlərin blok-sxemlə qurulması' },
      { topic: 'Python: Dəyişənlər, Tiplər və Giriş-Çıxış', detail: 'int, float, str, bool tipləri, formatlı çap və operatorlar' },
      { topic: 'Python: Şərt operatorları (if, elif, else)', detail: 'Mürəkkəb məntiqi şərtlərin qurulması və iç-içə şərtlər' },
      { topic: 'Python: For və While dövrləri', detail: 'İterasiyalar, break-continue və dövr nəticələrinin hesablanması' },
      { topic: 'Python: Sətirlər (String) və Metodları', detail: 'İndeksləmə, kəsmə (slicing), split, join və axtarış funksiyaları' },
      { topic: 'Python: Siyahılar (List) və Çoxölçülü massivlər', detail: 'Siyahıların emalı, çeşidləmə və matrisa tapşırıqları' },
      { topic: 'Python: Lüğətlər, Kortejlər və Çoxluqlar', detail: 'dict, tuple, set strukturlarının alqoritmlərdə istifadəsi' },
      { topic: 'Python: Funksiyalar və Rekursiya', detail: 'Parametrlər, return, lokal-qlobal dəyişənlər və rekursiv çağırışlar' },
      { topic: 'Axtarış və Çeşidləmə alqoritmləri', detail: 'Xətti və ikili axtarış, qabarcıq və birləşdirmə çeşidləməsi' },
      { topic: 'Qraflar nəzəriyyəsi və Ağac strukturları', detail: 'Qonşuluq matrisi, yolların sayının tapılması və ən qısa yol' },
      { topic: 'Mətn prosessorları və Sənəd tərtibatı (Word)', detail: 'Səhifə parametrləri, cədvəllər, üslublar və mündəricat' },
      { topic: 'Elektron cədvəllər və Düsturlar (Excel)', detail: 'Nisbi-mütləq ünvanlama, SUM, IF, COUNTIF, AVERAGE funksiyaları' },
      { topic: 'Verilənlər bazası modelləri və SQL sorğuları', detail: 'Açar sahələr, cədvəllər və SELECT-WHERE şərtləri' },
      { topic: 'Kompüter qrafikası və Multimedia texnologiyaları', detail: 'Rastr, vektor, fraktal qrafika və fayl formatları' },
      { topic: 'Lokal və Qlobal kompüter şəbəkələri', detail: 'Topologiyalar, şəbəkə avadanlıqları, IPv4 və domen adları' },
      { topic: 'İnternet xidmətləri və Veb səhifələrin qurulması', detail: 'HTML teqləri, hiperkeçidlər, cədvəllər və CSS üslubları' },
      { topic: 'İnformasiya təhlükəsizliyi və Kriptoqrafiya', detail: 'Antiviruslar, rəqəmsal imza, Sezar və açıq açarlı şifrələmə' },
      { topic: 'Modelləşdirmə və Kompüter simulyasiyası', detail: 'İnformasiya modelləri: cədvəl, iyerarxik və şəbəkə modelləri' },
      { topic: 'Bulud saxlanc sistemləri və Birgə iş alətləri', detail: 'Onlayn sənədlər, sinxronizasiya və versiya tarixçəsi' },
      { topic: 'Mobil tətbiqlərin və İstifadəçi interfeysinin əsasları', detail: 'UX/UI prinsipləri, ekran naviqasiyası və prototipləmə' },
      { topic: 'Obyekt-yönümlü proqramlaşdırmaya giriş', detail: 'Siniflər, obyektlər, miras və kapsullaşdırma prinsipləri' },
      { topic: 'Verilənlərin vizuallaşdırılması və Diaqramlar', detail: 'Histoqram, dairəvi və xətti qrafiklərlə analitik hesabatlar' },
      { topic: 'Kütləvi hesablamalar: Böyük verilənlər (Big Data)', detail: 'Məlumatların toplanması, təmizlənməsi və trend analizi' },
      { topic: 'İmtahan blok-sxemləri və Kod təhlili praktikumları', detail: 'DİM açıq suallarında alqoritmin son qiymətinin tapılması' },
    ],
    formats: [
      {
        titleFn: (t) => `${t}: Nəzəriyyə və Kod nümunələri`,
        descFn: (d) => `${d} üzrə aydın izahlar, sxemlər və praktik proqram fraqmentləri.`,
      },
      {
        titleFn: (t) => `${t} üzrə məsələ və test toplusu`,
        descFn: (d) => `${d} mövzusunda DİM və magistratura səviyyəli testlər.`,
      },
      {
        titleFn: (t) => `${t}: Alqoritmik praktikum`,
        descFn: (d) => `${d} üzrə izahlı kod izləri, blok-sxemlər və açıq tapşırıqlar.`,
      },
    ],
  },

  // 7. RUS DİLİ (30 flagships + 32 * 3 = 126 books)
  {
    genreId: 'genre-rus-dili',
    genreName: 'Rus dili',
    categoryId: 'cat-rus-dili',
    categoryName: 'Rus dili',
    authorId: 'auth-rus-dili-heyeti',
    authorName: 'Slavyanşünaslıq və Rus Dili Mərkəzi',
    litType: 'Dünya ədəbiyyatı',
    defaultLang: 'Azərbaycan dili',
    isbnPrefix: 4300000,
    basePrice: 11.5,
    flagships: [
      { title: 'Rus dili: Sıfırdan Başlayanlar üçün Əlifba və Oxu (A1)', desc: 'Kiril əlifbası, səslərin tələffüzü, vurğu və ilk dialoqlar.', pages: 184 },
      { title: 'Rus dili: Başlanğıc danışıq və qrammatika (A2)', desc: 'Cinslər, hallar, sadə zamanlar və gündəlik ünsiyyət mövzuları.', pages: 224 },
      { title: 'Rus dili: Orta səviyyə qrammatika və oxu (B1)', desc: 'Feilin növləri, hərəkət feilləri və bağlayıcılı cümlələr.', pages: 268 },
      { title: 'Rus dili: İrəli səviyyə üslub və nitq mədəniyyəti (B2–C1)', desc: 'Feli sifət, feli bağlama, akademik mətnlər və frazeologizmlər.', pages: 312, lang: 'Rus dili' },
      { title: 'Rusca-Azərbaycanca böyük izahlı lüğət (45.000 söz)', desc: 'Müasir rus ədəbi dilinin sözləri, ifadələr və azərbaycanca qarşılıqları.', pages: 680 },
      { title: 'Azərbaycanca-Rusca tam lüğət (40.000 söz)', desc: 'İşgüzar, bədii və gündəlik leksikanı əhatə edən ikidilli lüğət.', pages: 640 },
      { title: 'Rus dilinin 6 halı: Praktiki cədvəllər və çalışmalar', desc: 'İsim, sifət və əvəzliklərin hallanması üzrə 800 nümunə.', pages: 236 },
      { title: 'Rus dilində hərəkət feilləri: Идти–ходить, ехать–ездить', desc: 'Ön şəkilçili və ön şəkilçisiz hərəkət feillərinin tam bələdçisi.', pages: 212 },
      { title: 'Rus dilində feilin növləri: СВ və НСВ sirləri', desc: 'Bitmiş və bitməmiş tərzli feillərin işlənmə qaydaları və testlər.', pages: 228 },
      { title: '5–8-ci siniflər üçün Rus dili dərs vəsaiti və mətnlər', desc: 'Məktəb proqramına uyğun qrammatika, lüğət və çalışmalar.', pages: 244 },
      { title: '9-cu sinif buraxılış və Abituriyentlər üçün Rus dili', desc: 'DİM standartlı dinləmə, oxu mətnləri və qrammatika testləri.', pages: 320 },
      { title: '11-ci sinif qəbul: Rus dili 2000 test tapşırığı', desc: 'Bütün qrammatik bölmələri əhatə edən izahlı sınaq bankı.', pages: 380 },
      { title: 'MİQ və Sertifikasiya: Rus dili müəllimləri üçün toplu', desc: 'Rus dilçiliyi, morfologiya, sintaksis və tədris metodikası.', pages: 364 },
      { title: 'Magistratura hazırlığı: Rus dili bölməsi üzrə sınaqlar', desc: 'Mətn təhlili, sinonimlik və leksik-qrammatik tapşırıqlar.', pages: 296 },
      { title: 'Gündəlik Rus dili danışıq kitabçası (Tələffüzlə)', desc: 'Hava limanı, mağaza, iş görüşü, həkim və səyahət dialoqları.', pages: 208 },
      { title: 'İşgüzar Rus dili və Korporativ yazışmalar', desc: 'Rəsmi məktublar, müqavilələr, prezentasiya və görüş etiketi.', pages: 264, lang: 'Rus dili' },
      { title: 'Rus və Azərbaycan frazeologizmləri lüğəti', desc: 'İki xalqın dillərindəki idiomatik ifadələrin müqayisəli tərcüməsi.', pages: 248 },
      { title: 'Paralel mətnlər: Rus klassiklərinin qısa hekayələri (A2–B1)', desc: 'Çexov, Puşkin və Tolstoyun seçilmiş hekayələri qarşı tərcümə ilə.', pages: 256 },
      { title: 'Paralel mətnlər: Müasir rus novellaları (B1–B2)', desc: 'Söz ehtiyatını zənginləşdirən ikidilli oxu və sual kitabı.', pages: 272 },
      { title: 'Rus dili fonetikası və Vurğu qaydaları', desc: 'Saitlərin reduksiyası, kar-cingiltili samitlər və intonasiya.', pages: 196 },
      { title: 'Rus dilində önlüklər (Предлоги): В, На, С, Из, К, От, По', desc: 'Məkan, zaman və səbəb bildirən önlüklərin hallarla işlənməsi.', pages: 216 },
      { title: 'Rus dilinin orfoqrafiya və durğu işarələri bələdçisi', desc: 'Н/НН, НЕ/НИ yazılışı, vergül və tire qaydaları.', pages: 240 },
      { title: 'Uşaqlar üçün şəkilli ilk Rus dili kitabım', desc: 'Rəngli sözlər, qısa şeirlər, heyvanlar və sayma oyunları.', pages: 148 },
      { title: 'Rusca ən vacib 3000 söz (Nümunə cümlələrlə)', desc: 'Tezlik prinsipinə əsaslanan tematik söz ehtiyatı kitabı.', pages: 310 },
      { title: 'Tibb və Texniki sahələr üçün Rusca terminlər lüğəti', desc: 'Tələbə və mütəxəssislər üçün 18.000 termin və ifadə.', pages: 340 },
      { title: 'Rus ədəbiyyatı oxu müntəxəbatı (Şərhlərlə)', desc: 'Lermontov, Turgenev, Bunin və Yesenin yaradıcılığından parçalar.', pages: 328, lang: 'Rus dili' },
      { title: 'Rusca dinləmə və danışıq vərdişləri (Dialoqlar)', desc: 'Təbii danışıq tempi, sual-cavab modelləri və gündəlik ifadələr.', pages: 224 },
      { title: 'Rus dilində ən çox edilən 300 səhv və düzəlişi', desc: 'Azərbaycan dilli öyrənənlərin çətinlik çəkdiyi qrammatik məqamlar.', pages: 212 },
      { title: 'Rus dili: 45 gündə intensiv danışıq kursu', desc: 'Hər gün 30 dəqiqəlik məşğələlərlə praktiki rus dili proqramı.', pages: 252 },
      { title: 'Rus dili: Ekspress təkrar (Cədvəllər və Testlər)', desc: 'İmtahan öncəsi hallar, zamanlar və önlüklərin tam icmalı.', pages: 204 },
    ],
    topics: [
      { topic: 'Rus əlifbası, Sait və Samitlərin təsnifatı', detail: 'Yumşaq-qalın samitlər, Ъ və Ь işarələri, səs-hərf təhlili' },
      { topic: 'Rus dilində söz vurğusu və Sait reduksiyası', detail: 'Vurğusuz o, e, ya saitlərinin tələffüz normaları' },
      { topic: 'İsmin qrammatik cinsi: Kişi, Qadın və Orta cins', detail: 'Sonluqlara görə cinsin təyini və istisna isimlər' },
      { topic: 'İsimlərin cəm forması və Xüsusi sonluqlar', detail: 'Şəxs, əşya və toplu isimlərin cəmlənmə qaydaları' },
      { topic: 'Adlıq hal (Именительный падеж) və Cümlə baş üzvləri', detail: 'Кто? Что? sualları və mübtəda-xəbər uzlaşması' },
      { topic: 'Yiyəlik hal (Родительный падеж): Sahiblik və Yoxluq', detail: 'Нет, без, из, от, до, у önlükləri və miqdar sayları ilə işlənmə' },
      { topic: 'Yönlük hal (Дательный падеж): Ünvan və Yaş', detail: 'Кому? Чему? sualları, к və по önlükləri, şəxssiz cümlələr' },
      { topic: 'Təsirlik hal (Винительный падеж): Canlı və Cansız obyekt', detail: 'Кого? Что? sualları, istiqamət və zaman bildirən konstruksiyalar' },
      { topic: 'Alət halı (Творительный падеж): Birgəlik və Peşə', detail: 'Кем? Чем? sualları, с, над, под, перед, за önlükləri' },
      { topic: 'Çıxışlıq-yerlik halı (Предложный падеж): Məkan və Mövzu', detail: 'О ком? О чём? Где? sualları, в, на, о, при önlükləri' },
      { topic: 'Sifətlərin cins, kəmiyyət və hal üzrə dəyişməsi', detail: 'Qalın, yumşaq əsaslı sifətlər və müqayisə dərəcələri' },
      { topic: 'Qısa sifətlər və Onların cümlədə rolu', detail: 'Рад, должен, готов, прав kimi xəbər vəzifəli sifətlər' },
      { topic: 'Şəxs, İşarə və Mənsubiyyət əvəzlikləri', detail: 'Мой, твой, свой, этот, тот əvəzliklərinin hallanması' },
      { topic: 'Sual, Qeyri-müəyyən və İnkar əvəzlikləri', detail: 'Кто-то, кто-нибудь, никто, некого konstruksiyaları' },
      { topic: 'Miqdar və Sıra saylarının isimlə uzlaşması', detail: 'Один, два-четыре, пять+ saylarından sonra hal seçimi' },
      { topic: 'Feilin məsdər forması və I–II təsriflənmələr', detail: '-ать, -ять, -ить sonluqlu feillər və istisnalar' },
      { topic: 'İndiki, Keçmiş və Gələcək zaman formaları', detail: 'Şəxs sonluqları, keçmiş zamanda cins uzlaşması və mürəkkəb gələcək' },
      { topic: 'Bitmiş və Bitməmiş tərzli feillər (СВ / НСВ)', detail: 'Hərəkətin prosesi və nəticəsinə görə feil cütlərinin seçimi' },
      { topic: 'Ön şəkilçisiz hərəkət feilləri', detail: 'Идти-ходить, бежать-бегать, лететь-летать cütləri' },
      { topic: 'Ön şəkilçili hərəkət feilləri (При-, У-, В-, Вы-, Пере-)', detail: 'Hərəkətin istiqamətini dəyişən ön şəkilçilərin mənaları' },
      { topic: 'Qayıdış feilləri (-СЯ / -СЬ) və Məchul növ', detail: 'Учиться, заниматься, начинаться feillərinin işlənməsi' },
      { topic: 'Feilin əmr və şərt şəkilləri', detail: 'Читай/читайте, давай/давайте və бы hissəciyi' },
      { topic: 'Feli sifət (Причастие) formaları və işlənməsi', detail: 'Aktiv və passiv feli sifətlər, vergül qaydaları' },
      { topic: 'Feli bağlama (Деепричастие) tərkibləri', detail: 'Əsas və əlavə hərəkətlərin sintaktik birləşməsi' },
      { topic: 'Zərflər və Dərəcə kateqoriyası', detail: 'Yer, zaman, tərz zərfləri və -о/-е yazılışı' },
      { topic: 'Bağlayıcılar və Mürəkkəb cümlələr', detail: 'И, а, но, что, чтобы, который, потому что, если konstruksiyaları' },
      { topic: 'Mətn və Vasitəsiz nitqin vasitəli nitqə çevrilməsi', detail: 'Dialoqların nəqli və xahiş cümlələrinin transformasiyası' },
      { topic: 'Rus dilində vaxt, tarix və saatın deyilməsi', detail: 'Который час? Какого числа? ifadələrinin dəqiq qrammatikası' },
      { topic: 'Söz yaradıcılığı: Kök, Ön şəkilçi və Şəkilçilər', detail: 'Eyniköklü sözlər, samit növbələşməsi və morfem təhlili' },
      { topic: 'Sinonimlər, Antonimlər və Paronimlər', detail: 'Одеть/надеть, представить/предоставить kimi qarışdırılan sözlər' },
      { topic: 'Rus mədəniyyəti, Tarixi və Şəhərləri haqqında oxu', detail: 'Sankt-Peterburq, Moskva, ədəbi muzeylər və mədəni ənənələr' },
      { topic: 'İmtahan mətnləri və Dinləmə-anlama tapşırıqları', detail: 'Mətnin əsas fikri, başlıq seçimi və kontekstual leksika' },
    ],
    formats: [
      {
        titleFn: (t) => `${t}: Nəzəriyyə və Cədvəllər`,
        descFn: (d) => `${d} üzrə azərbaycanca aydın şərhlər və nümunə cümlələr.`,
      },
      {
        titleFn: (t) => `${t} üzrə çalışmalar və test bankı`,
        descFn: (d) => `${d} mövzusunda praktiki tapşırıqlar və imtahan testləri.`,
      },
      {
        titleFn: (t) => `${t}: Danışıq və Oxu praktikumu`,
        descFn: (d) => `${d} üzrə gündəlik dialoqlar, tərcümə məşqləri və lüğət.`,
      },
    ],
  },
];

function buildBlueprintBooks(startIdNum: number, bp: SubjectBlueprint): Book[] {
  const entries: Array<{ title: string; desc: string; pages?: number; lang?: string }> = [
    ...bp.flagships.map((f) => ({
      title: f.title,
      desc: f.desc,
      pages: f.pages,
      lang: f.lang,
    })),
  ];

  bp.topics.forEach((tp) => {
    bp.formats.forEach((fmt) => {
      entries.push({
        title: fmt.titleFn(tp.topic),
        desc: fmt.descFn(tp.detail),
      });
    });
  });

  return entries.map((item, idx) => {
    const idNum = startIdNum + idx;
    const id = `book-${idNum}`;
    const year = 2020 + (idx % 6);
    const hasDiscount = idx % 5 === 0 ? 10 : undefined;
    const rating = Number((4.6 + (idx % 4) * 0.1).toFixed(1));
    const stock = 14 + ((idx * 7) % 32);
    const day = 1 + (idx % 28);
    const month = 1 + (Math.floor(idx / 28) % 12);
    const pub = PUBLISHERS_ROTATION[idx % PUBLISHERS_ROTATION.length];
    const isbnBody = String(bp.isbnPrefix + idx).padStart(7, '0');
    const pages = item.pages ?? 188 + ((idx * 17) % 240);
    const price = Number((bp.basePrice + (idx % 14) * 1.15).toFixed(2));

    return {
      id,
      slug: `${slugifyAz(item.title)}-${idNum}`,
      title: item.title,
      authorId: bp.authorId,
      authorName: bp.authorName,
      publisherId: pub,
      publisherName: PUBLISHER_NAMES[pub],
      genreId: bp.genreId,
      genreName: bp.genreName,
      categoryId: bp.categoryId,
      categoryName: bp.categoryName,
      literatureType: bp.litType,
      isbn: `978995${isbnBody}`,
      publicationYear: year,
      pages,
      language: item.lang ?? bp.defaultLang,
      description: item.desc,
      price,
      ...(hasDiscount ? { discountPercent: hasDiscount } : {}),
      stock,
      bindingColor: BINDING_COLORS[idNum % BINDING_COLORS.length],
      isNewRelease: year >= 2024 && idx % 3 === 0,
      isBestseller: idx % 7 === 0,
      rating,
      likesCount: 88 + ((idx * 19) % 250),
      createdAt: `2026-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}T10:00:00Z`,
    };
  });
}

let cursorId = 700;
export const MORE_SUBJECT_CATALOG_BOOKS: Book[] = SUBJECT_BLUEPRINTS.flatMap((bp) => {
  const created = buildBlueprintBooks(cursorId, bp);
  cursorId += created.length;
  return created;
});
