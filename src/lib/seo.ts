import type { Lang, ProductCategory } from '../types/store';

export interface GeoFaqItem {
  question: string;
  answer: string;
}

export interface GeoSeoPageConfig {
  slug: string;
  lang: Lang;
  alternateSlug: string;
  category: ProductCategory;
  city: string;
  label: string;
  title: string;
  metaDescription: string;
  h1: string;
  subtitle: string;
  deliverySummary: string;
  faqs: GeoFaqItem[];
}

export const STORE_LOCATION_URL = 'https://yandex.uz/maps/org/acer/181930898050/';
export const STORE_COORDS = { lat: 42.461024, lon: 59.607009 };
export const STORE_MAP_EMBED_URL =
  'https://yandex.uz/map-widget/v1/?ll=59.607009%2C42.461024&z=16&pt=59.607009%2C42.461024%2Cpm2blm';

export const GEO_SEO_PAGES: GeoSeoPageConfig[] = [
  {
    slug: 'noutbuk-nukus',
    lang: 'kaa',
    alternateSlug: 'noutbuki-nukus',
    category: 'laptop',
    city: 'Nukus',
    label: 'Noutbuklar Nókis',
    title: 'Nókiste noutbuklar — TechnoLux Nukus | So’m hám USD baǵaları',
    metaDescription:
      'Nókis qalasında original noutbuklar: ASUS, Apple MacBook, Lenovo, HP. Bólip tólew (Uzum Nasiya), Nókis boylap 24 saat hám Qaraqalpaqstanǵa 1–3 kúnlik jetkerip beriw.',
    h1: 'Nókiste noutbuklar — tekserilgen hám kepillikli modellar',
    subtitle:
      'Báribir oqıw, programmalastırıw yamasa oyın ushın: hár bir noutbuk Nókis showrumında tekseriledi.',
    deliverySummary:
      "1 000 000 so'm hám onnan joqarı buyırtpalarda Nókis qalası boylap 24 saat ishinde biypul jetkerip beremiz. Ónimdi kóz aldında tekserip qabıl etiw múmkin.",
    faqs: [
      {
        question: 'Nókiste noutbuktı bólip tólewge (rassrochka) alsa bolama?',
        answer:
          'Álbette. Uzum Nasiya hám sherik bankler arqalı 6, 12 yamasa 24 ayǵa deyin rásmiylestirip beremiz. Pasport hám Humo/Uzcard kartası jetkilikli.',
      },
      {
        question: 'Baǵalar nege USD hám so’mda kórsetilgen?',
        answer:
          'Barlıq noutbuklar import etilgeni sebepli bazalıq bahası USD-da saqlanadı, al sayttaǵı so’m bahası global kurs boyınsha avtomat túrde ROUND(..., -3) qaǵıydası menen jańalanadı.',
      },
      {
        question: 'Nókisten tıs rayonlarǵa jetkerip beriw bar ma?',
        answer:
          'Álbette: Xojeli, Taxtakópir, Beruniy, Tórtkúl hám Qaraqalpaqstannıń barlıq rayonlarına 1–3 kún ishinde jetkerip beremiz.',
      },
    ],
  },
  {
    slug: 'kompyuter-nukus',
    lang: 'kaa',
    alternateSlug: 'kompyutery-nukus',
    category: 'gaming-pc',
    city: 'Nukus',
    label: 'Kompyuterler Nókis',
    title: 'Nókiste kompyuterler hám jıynalǵan bloklar — TechnoLux Nukus',
    metaDescription:
      'Nókis qalasında kancelyariya, dizayn hám oyın ushın tayın kompyuterler. Taza komponentlar, kepillik hám 24 saat ishinde jetkerip beriw.',
    h1: 'Nókiste kompyuterler hám jumıs stanciyaları',
    subtitle:
      '3D rendering, montaj hám ofis jumısları ushın testten ótken tayın sistemalı bloklar. Hár bir jıynaqqa 6 - 12 ay kepillik.',
    deliverySummary:
      'Nókis ishinde jetkerip beriw hám Windows / drayverlerdi aldın-ala tekseriw biypul. Showrumda óz kóz benen kórip tekseriwge boladı.',
    faqs: [
      {
        question: 'Kompyuterdi óz qálewińiz boyınsha jıynap beresiz be?',
        answer:
          'Álbette. CPU, videokarta, RAM hám SSD kólemin Telegram arqalı kelisip, 24 saat ishinde stress-testten ótkerip tayınlap beremiz.',
      },
      {
        question: 'Kredit yamasa Uzum Nasiya arqalı satıp alıw múmkin be?',
        answer:
          'Awa, barlıq tayın kompyuterler hám monitor toplamarı Uzum Nasiya arqalı 12 ayǵa deyin bólip tólenedi.',
      },
    ],
  },
  {
    slug: 'oyin-pc-nukus',
    lang: 'kaa',
    alternateSlug: 'igrovye-pk-nukus',
    category: 'gaming-pc',
    city: 'Nukus',
    label: 'Oyın PC Nókis',
    title: 'Nókiste oyın PC hám RTX sistemalar — TechnoLux Nukus',
    metaDescription:
      'Nókiste RTX 4060 / 4070 / 4080 videokartalı oyın kompyuterleri. Balanslanǵan suwıtıw, taza komponentlar hám Nókis boylap jetkerip beriw.',
    h1: 'Nókiste oyın PC hám RTX jıynaqları',
    subtitle:
      'Qaytqısız suwıtıw, original blok pitaniya hám 1440p / 4K oyınlarda joqarı FPS. Qaysı model bar ekenin dárhal sorap biliń.',
    deliverySummary:
      'Nókis showrumınan alıp ketiw yamasa qala boylap kuryer arqalı jetkerip beriw. FPS hám temperatura test nátiyjesi jiberiledi.',
    faqs: [
      {
        question: 'Oyın PC ishinde eski/b/u detallar bolama?',
        answer:
          'Joq. Barlıq videokarta, processor hám operativ yadlar tek jana qorabında (plomba menen) jetkiziledi hám rásmiy kepillikke iye.',
      },
      {
        question: 'Jetkerip beriwden aldın stress-test ótkerile me?',
        answer:
          'Awa, hár bir oyın PC 3DMark hám temperatura testinen ótkerilip, Telegram arqalı video/foto esabat jiberiledi.',
      },
    ],
  },
  {
    slug: 'aksessuarlar-nukus',
    lang: 'kaa',
    alternateSlug: 'aksessuary-nukus',
    category: 'accessory',
    city: 'Nukus',
    label: 'Aksessuarlar Nókis',
    title: 'Nókiste monitorlar hám aksessuarlar — TechnoLux Nukus',
    metaDescription:
      'Nókiste IPS/OLED monitorlar, mexanikalıq klaviaturalar hám sımsız tıshqanlar. Noutbuk hám PC ushın original aksessuarlar.',
    h1: 'Nókiste monitorlar, klaviatura hám aksessuarlar',
    subtitle:
      'Jumıs hám oyın ornıńızdı tolıqtırıwshı 144–240Hz monitorlar, ergonomik tıshqanlar hám USB-C dock stanciyaları.',
    deliverySummary:
      'Nókis qalasındaǵı ofis yamasa úyge tez jetkerip beriw. Monitorlardı satıp alıwdan aldın bit-piksel tekseriw múmkin.',
    faqs: [
      {
        question: 'Monitorlardı bit-pikselge tekserip beresiz be?',
        answer:
          'Álbette, Nókis showrumında yamasa jetkerip bergende arnawlı reńli testler menen tekserip tapsıramız.',
      },
    ],
  },
  {
    slug: 'printer-orgtehnika-nukus',
    lang: 'kaa',
    alternateSlug: 'printery-orgtehnika-nukus',
    category: 'printers',
    city: 'Nukus',
    label: 'Printer hám orgtexnika',
    title: 'Nókiste printer, MFO hám orgtexnika — TechnoLux Nukus',
    metaDescription:
      'Nókis qalasında lazerli hám struylı printerler, MFO hám orgtexnika satıw. Ofis ushın HP, Canon, Epson modelleri, kepillik hám jetkerip beriw.',
    h1: 'Nókiste printerler, MFO hám orgtexnika',
    subtitle:
      'Ofis hám úy ushın lazerli hám SNPCh printerler, skanerler hám kóshiriw texnikası. Kepillik hám sazlap beriw xızmeti bar.',
    deliverySummary:
      '1 000 000 so’m hám onnan joqarı buyırtpalarda Nókis boylap 24 saat ishinde biypul jetkerip beremiz.',
    faqs: [
      {
        question: 'Ofis ushın qanday printer saylaǵan maqul?',
        answer:
          'Kóp hújjet shıǵarıw ushın qara-aq lazerli MFO, al reńli baspa ushın SNPCh struylı printerlerdi usınamız.',
      },
      {
        question: 'Printerni ornatıp hám drayverlerin sazlap beresiz be?',
        answer:
          'Awa. Nókis showrumında tekserip, kerek bolsa kompyuterge qosıw hám birinshi baspa testin ótkeriw boyınsha járdem beremiz.',
      },
    ],
  },
  {
    slug: 'kompyuter-onlaw-nukus',
    lang: 'kaa',
    alternateSlug: 'remont-kompyuterov-nukus',
    category: 'components',
    city: 'Nukus',
    label: 'Kompyuter ońlaw Nókis',
    title: 'Nókiste kompyuter hám printer ońlaw — TechnoLux Nukus',
    metaDescription:
      'Nókis qalasında kompyuter, noutbuk hám printer ońlaw servisi. Diagnostika, termopasta almastırıw, Windows ornatıw hám kepillikli remont.',
    h1: 'Nókiste kompyuter, noutbuk hám printer ońlaw',
    subtitle:
      'Tez diagnostika, shan tazalaw, detal almastırıw hám orgtexnika servisi. Hár bir ońlaw jumısına kepillik beriledi.',
    deliverySummary:
      'Texnikanı Nókis showrumında qabıl etemiz yamasa Telegram arqalı aldın-ala baylanısıp waqıttı belgilew múmkin.',
    faqs: [
      {
        question: 'Kompyuter yamasa printer ońlaw qansha waqıt aladı?',
        answer:
          'Kópshilik profilaktika, diagnostika hám detal almastırıw jumısları 1 jumıs kúni ishinde orınlanadı.',
      },
      {
        question: 'Noutbuk qızıp ketse yamasa áste islese ne qılıw kerek?',
        answer:
          'Shań tazalaw, termopasta almastırıw hám SSD/RAM jańalaw jumısların orınlap, sistema tezligin qayta tiklep beremiz.',
      },
      {
        question: 'Ońlaw jumısına kepillik berile me?',
        answer:
          'Awa. Almastırılǵan detallar hám orınlanǵan servis jumıslarına jazba kepillik beriledi.',
      },
    ],
  },
  {
    slug: 'toner-fotobaraban-nukus',
    lang: 'kaa',
    alternateSlug: 'rashodnye-materialy-nukus',
    category: 'consumables',
    city: 'Nukus',
    label: 'Toner hám fotobaraban',
    title: 'Nókiste toner, fotobaraban hám kartridjler — TechnoLux',
    metaDescription:
      'Nókis qalasında printer hám MFO ushın sarp materialları: toner, fotobaraban, kartridjler hám sıyalar. Original hám sapa analoqlar.',
    h1: 'Nókiste toner, fotobaraban hám sarp materialları',
    subtitle:
      'HP, Canon, Epson, Samsung hám Kyocera printerleri ushın kartridj, toner, fotobaraban hám zapchastlar.',
    deliverySummary:
      'Ofisler ushın kótere hám bólshek satıw. Telegram arqalı printer modelin jiberip bar-joǵın dárhal biliń.',
    faqs: [
      {
        question: 'Printer modeline say toner yamasa fotobarabandı qalay tabaman?',
        answer:
          'Printer yamasa kartridj markasın Telegram arqalı jazıń — sáykes original yamasa sapa analoqtı dárhal tańlap beremiz.',
      },
      {
        question: 'Baspada sızıqlar yamasa aq daqlar payda bolsa ne almastırıladı?',
        answer:
          'Kópshilik jaǵdayda fotobaraban, rakel yamasa toner kartridji tozǵan boladı. Tekserip anıq sebebin aytıp beremiz.',
      },
      {
        question: 'Ofisler ushın kótere sarp materialları bar ma?',
        answer:
          'Awa, korporativ buyırtpalar ushın HP, Canon, Epson, Samsung hám Kyocera sarp materialların turaqlı jetkerip beremiz.',
      },
    ],
  },
  // Karakalpak Cyrillic (kaa-cyrl) Geo-SEO pages
  {
    slug: 'noutbuk-nukus',
    lang: 'kaa-cyrl',
    alternateSlug: 'noutbuki-nukus',
    category: 'laptop',
    city: 'Нөкис',
    label: 'Ноутбуклар Нөкис',
    title: 'Нөкисте ноутбуклар сатыў — TechnoLux Нөкис (Нукус)',
    metaDescription:
      'Нөкис қаласында (Нукус) оригинал ноутбуклар: ASUS, Apple MacBook, Lenovo, HP. Бөлип төлеў, кепиллик ҳәм 24 саат ишинде жеткерип бериў.',
    h1: 'Нөкисте ноутбуклар — тексерилген ҳәм кепилликли моделлер',
    subtitle:
      'Оқыў, программаластырыў, офис ямаса ойын ушын: ҳәр бир ноутбук Нөкис шоурумында тексериледи.',
    deliverySummary:
      '1 000 000 сўм ҳәм оннан жоқары буйыртпаларда Нөкис қаласы бойлап 24 саат ишинде бийпул жеткерип беремиз.',
    faqs: [
      {
        question: 'Нөкисте ноутбукты бөлип төлеўге (рассрочка) алса бола ма?',
        answer:
          'Әлбетте. Uzum Nasiya ҳәм шерик банклер арқалы 6, 12 ямаса 24 айға дейин рәсмийлестирип беремиз.',
      },
      {
        question: 'Нөкистен тыс районларға жеткерип бериў бар ма?',
        answer:
          'Аўа: Хожели, Тахтакөпир, Беруний, Төрткүл ҳәм Қарақалпақстанның барлық районларына 1–3 күн ишинде жеткеремиз.',
      },
    ],
  },
  {
    slug: 'kompyuter-nukus',
    lang: 'kaa-cyrl',
    alternateSlug: 'kompyutery-nukus',
    category: 'gaming-pc',
    city: 'Нөкис',
    label: 'Компьютерлер Нөкис',
    title: 'Нөкисте компьютер сатыў ҳәм жыйнаў — TechnoLux Нөкис',
    metaDescription:
      'Нөкис (Нукус) қаласында офис, дизайн ҳәм ойын ушын таяр компьютерлер. Таза компонентлер, 6–12 ай кепиллик ҳәм тез жеткерип бериў.',
    h1: 'Нөкисте компьютерлер ҳәм жумыс станциялары',
    subtitle:
      '3D рендеринг, монтаж ҳәм офис жумыслары ушын тесттен өткен таяр системалы блоклар.',
    deliverySummary:
      'Нөкис ишинде жеткерип бериў ҳәм Windows / драйверлерди тексериў бар.',
    faqs: [
      {
        question: 'Компьютерди өз қәлеўиңиз бойынша жыйнап бересиз бе?',
        answer:
          'Әлбетте. CPU, видеокарта, RAM ҳәм SSD көлемин Telegram арқалы келисип, 24 саат ишинде тесттен өткерип таярлаймыз.',
      },
    ],
  },
  {
    slug: 'oyin-pc-nukus',
    lang: 'kaa-cyrl',
    alternateSlug: 'igrovye-pk-nukus',
    category: 'gaming-pc',
    city: 'Нөкис',
    label: 'Ойын PC Нөкис',
    title: 'Нөкисте ойын PC ҳәм RTX системалар — TechnoLux Нөкис',
    metaDescription:
      'Нөкисте (Нукус) RTX 4060 / 4070 / 4080 видеокарталы ойын компьютерлери. Сапалы суўытыў, таза бөлшеклер ҳәм жеткерип бериў.',
    h1: 'Нөкисте ойын PC ҳәм RTX жыйнақлары',
    subtitle:
      'Исенимли блок питания, жақсы суўытыў ҳәм 1440p / 4K ойынларда жоқары FPS.',
    deliverySummary:
      'Нөкис шоурумынан алып кетиў ямаса курьер арқалы жеткерип бериў.',
    faqs: [
      {
        question: 'Ойын PC ишинде ески (б/у) деталлар бола ма?',
        answer:
          'Жоқ. Барлық видеокарта, процессор ҳәм оператив ядлар тек жаңа, пломбалы ҳалда орнатылады.',
      },
    ],
  },
  {
    slug: 'aksessuarlar-nukus',
    lang: 'kaa-cyrl',
    alternateSlug: 'aksessuary-nukus',
    category: 'accessory',
    city: 'Нөкис',
    label: 'Монитор ҳәм аксессуар',
    title: 'Нөкисте мониторлар ҳәм аксессуарлар — TechnoLux Нөкис',
    metaDescription:
      'Нөкисте (Нукус) IPS/OLED мониторлар, механикалық клавиатуралар ҳәм сымсыз тышқанлар. Ноутбук ҳәм компьютер ушын оригинал аксессуарлар.',
    h1: 'Нөкисте мониторлар, клавиатура ҳәм аксессуарлар',
    subtitle:
      'Жумыс ҳәм ойын орныңызды толықтырыўшы 144–240Hz мониторлар ҳәм эргономик периферия.',
    deliverySummary:
      'Мониторларды сатып алыўдан алдын бит-пиксельге тексерип беремиз.',
    faqs: [
      {
        question: 'Мониторларды бит-пиксельге тексерип бересиз бе?',
        answer:
          'Әлбетте, Нөкис шоурумында ямаса жеткерип бергенде арнаўлы реңли тестлер менен тексерип тапсырамыз.',
      },
    ],
  },
  {
    slug: 'printer-orgtehnika-nukus',
    lang: 'kaa-cyrl',
    alternateSlug: 'printery-orgtehnika-nukus',
    category: 'printers',
    city: 'Нөкис',
    label: 'Принтер ҳәм оргтехника',
    title: 'Нөкисте принтер, МФУ ҳәм оргтехника — TechnoLux Нөкис',
    metaDescription:
      'Нөкис (Нукус) қаласында лазерли ҳәм струйлы принтерлер, МФУ ҳәм оргтехника сатыў. HP, Canon, Epson моделлери, кепиллик ҳәм жеткерип бериў.',
    h1: 'Нөкисте принтерлер, МФУ ҳәм оргтехника сатыў',
    subtitle:
      'Офис ҳәм үй ушын лазерли, реңли ҳәм СНПЧ принтерлер, сканерлер ҳәм көшириў техникасы.',
    deliverySummary:
      '1 000 000 сўмнан жоқары буйыртпаларда Нөкис бойлап 24 саат ишинде бийпул жеткерип беремиз.',
    faqs: [
      {
        question: 'Офис ушын қандай принтер таңлаған дурыс?',
        answer:
          'Көп ҳүжжет басып шығарыў ушын қара-ақ лазерли МФУ, ал реңли баспа ушын СНПЧ струйлы принтерлерди усынамыз.',
      },
      {
        question: 'Принтерди орнатып ҳәм драйверлерин сазлап бересиз бе?',
        answer:
          'Аўа. Нөкис шоурумында тексерип, компьютерге қосыў ҳәм дәслепки баспа тестин өткериў бойынша жәрдем беремиз.',
      },
    ],
  },
  {
    slug: 'kompyuter-onlaw-nukus',
    lang: 'kaa-cyrl',
    alternateSlug: 'remont-kompyuterov-nukus',
    category: 'components',
    city: 'Нөкис',
    label: 'Компьютер оңлаў Нөкис',
    title: 'Нөкисте компьютер ҳәм принтер оңлаў — TechnoLux Нөкис',
    metaDescription:
      'Нөкисте (Нукус) компьютер оңлаў, ноутбук ҳәм принтер ремонт сервиси. Диагностика, термопаста алмастырыў, Windows орнатыў ҳәм кепиллик.',
    h1: 'Нөкисте компьютер, ноутбук ҳәм принтер оңлаў сервиси',
    subtitle:
      'Тез диагностика, шаң тазалаў, детал алмастырыў ҳәм оргтехника сервиси. Ҳәр бир исленген жумысқа кепиллик бериледи.',
    deliverySummary:
      'Техниканы Нөкис шоурумында қабыл етемиз — алдын-ала Telegram арқалы мүрәжат етсеңиз болады.',
    faqs: [
      {
        question: 'Компьютер ямаса принтер оңлаў қанша ўақыт алады?',
        answer:
          'Көпшилик диагностика, профилактика ҳәм детал алмастырыў жумыслары 1 жумыс күни ишинде таяр болады.',
      },
      {
        question: 'Ноутбук қызып кетсе ямаса әсте ислесе не қылыў керек?',
        answer:
          'Шаң тазалаў, термопаста алмастырыў ҳәм SSD/RAM жаңалаў арқалы системаның тезлигин қайта тиклеп беремиз.',
      },
      {
        question: 'Оңлаў жумысларына кепиллик бериле ме?',
        answer:
          'Аўа. Алмастырылған деталлар ҳәм орынланған сервис жумысларына кепиллик бериледи.',
      },
    ],
  },
  {
    slug: 'toner-fotobaraban-nukus',
    lang: 'kaa-cyrl',
    alternateSlug: 'rashodnye-materialy-nukus',
    category: 'consumables',
    city: 'Нөкис',
    label: 'Тонер ҳәм фотобарабан',
    title: 'Нөкисте тонер, фотобарабан ҳәм сарп материаллары',
    metaDescription:
      'Нөкис (Нукус) қаласында принтер ҳәм оргтехника ушын сарп материаллары: тонер, фотобарабан, картриджлер. Оригинал ҳәм сапалы аналоглар.',
    h1: 'Нөкисте тонер, фотобарабан, картридж ҳәм сарп материаллары',
    subtitle:
      'HP, Canon, Epson, Samsung ҳәм Kyocera принтерлери ушын тонер, фотобарабан ҳәм картриджлер.',
    deliverySummary:
      'Офис ҳәм шөлкемлер ушын көтере ҳәм бөлшек сатыў бар. Принтер моделин Telegram арқалы жиберип тексериң.',
    faqs: [
      {
        question: 'Принтер моделине сәйкес тонер ямаса фотобарабанды қалай таңлайман?',
        answer:
          'Принтер ямаса картридж моделин Telegram арқалы жазың — сәйкес оригинал ямаса сапалы аналогты дәрҳал таўып беремиз.',
      },
      {
        question: 'Баспада сызықлар ямаса дақлар шықса не алмастырылады?',
        answer:
          'Көпшилик жағдайда фотобарабан, ракель ямаса тонер картриджи тозған болады. Тексерип анық шешимин айтып беремиз.',
      },
    ],
  },
  {
    slug: 'noutbuki-nukus',
    lang: 'ru',
    alternateSlug: 'noutbuk-nukus',
    category: 'laptop',
    city: 'Nukus',
    label: 'Ноутбуки Нукус',
    title: 'Купить ноутбук в Нукусе — TechnoLux Nukus | Цены в сумах и USD',
    metaDescription:
      'Оригинальные ноутбуки в Нукусе: ASUS, Apple MacBook, Lenovo Legion, HP. Динамический расчёт цены UZS/USD, рассрочка Uzum Nasiya и быстрая доставка.',
    h1: 'Ноутбуки в Нукусе — оригинальные модели с гарантией',
    subtitle:
      'Для разработки, дизайна, учёбы и игр. Удобный выбор и консультация в шоуруме Нукуса и Telegram.',
    deliverySummary:
      'Доставка по Нукусу работает при заказе от 1 000 000 сум за 24 часа, по Каракалпакстану — 1–3 дня. Проверка техники перед получением.',
    faqs: [
      {
        question: 'Можно ли оформить ноутбук в рассрочку в Нукусе?',
        answer:
          'Да. Доступна рассрочка на 6, 12 или 24 месяца через Uzum Nasiya и банки-партнёры. Потребуется паспорт и карта Humo/Uzcard.',
      },
      {
        question: 'Почему указаны две цены — в сумах и долларах?',
        answer:
          'Импортная техника закупается с базовой ценой в USD. Итоговая сумма в сумах рассчитывается автоматически по актуальному курсу магазина с округлением до 1 000 сум.',
      },
      {
        question: 'Есть ли доставка в районы Каракалпакстана?',
        answer:
          'Да, отправляем проверенной доставкой за 1–3 дня в Ходжейли, Кунград, Беруни, Турткуль и другие районы.',
      },
    ],
  },
  {
    slug: 'kompyutery-nukus',
    lang: 'ru',
    alternateSlug: 'kompyuter-nukus',
    category: 'gaming-pc',
    city: 'Nukus',
    label: 'Компьютеры Нукус',
    title: 'Компьютеры и рабочие станции в Нукусе — TechnoLux Nukus',
    metaDescription:
      'Готовые настольные компьютеры и рабочие станции в Нукусе для монтажа, 3D и офиса. Новые комплектующие, гарантия 6 - 12 месяцев и доставка.',
    h1: 'Компьютеры и рабочие станции в Нукусе',
    subtitle:
      'Сбалансированные системные блоки для 3D-графики, видеомонтажа и повседневных задач. Все сборки проходят предпродажный тест.',
    deliverySummary:
      'Бесплатная доставка по Нукусу и первичная проверка драйверов. Самовывоз из шоурума с возможностью протестировать систему на месте.',
    faqs: [
      {
        question: 'Возможна ли индивидуальная сборка под мой бюджет?',
        answer:
          'Да, подбираем процессор, видеокарту, ОЗУ и SSD в Telegram и собираем систему со стресс-тестом за 24 часа.',
      },
      {
        question: 'Какая гарантия предоставляется на ПК?',
        answer:
          'Официальная гарантия 6 - 12 месяцев на сборку и гарантийные талоны производителя на ключевые комплектующие.',
      },
    ],
  },
  {
    slug: 'igrovye-pk-nukus',
    lang: 'ru',
    alternateSlug: 'oyin-pc-nukus',
    category: 'gaming-pc',
    city: 'Nukus',
    label: 'Игровые ПК Нукус',
    title: 'Игровые ПК с RTX в Нукусе — TechnoLux Nukus',
    metaDescription:
      'Игровые компьютеры в Нукусе на базе RTX 4060 / 4070 / 4080. Тихое охлаждение, оригинальные блоки питания, доставка и рассрочка.',
    h1: 'Игровые ПК и сборки RTX в Нукусе',
    subtitle:
      'Продуманное охлаждение, честные блоки питания и стабильный FPS в 1440p и 4K. Спросите конфигурацию в один клик.',
    deliverySummary:
      'Перед отправкой по Нукусу проводим тест температур и отправляем фото- или видеоотчёт в Telegram.',
    faqs: [
      {
        question: 'Используются ли б/у детали в игровых сборках?',
        answer:
          'Нет. Все видеокарты, процессоры и накопители устанавливаются строго новыми с заводскими пломбами.',
      },
      {
        question: 'Можно ли заказать индивидуальную сборку под мои задачи?',
        answer:
          'Да, подбираем комплектующие под ваш бюджет и отправляем готовый ПК с тестом температур за 24 часа.',
      },
    ],
  },
  {
    slug: 'aksessuary-nukus',
    lang: 'ru',
    alternateSlug: 'aksessuarlar-nukus',
    category: 'accessory',
    city: 'Nukus',
    label: 'Аксессуары Нукус',
    title: 'Мониторы и аксессуары для ПК в Нукусе — TechnoLux Nukus',
    metaDescription:
      'IPS и OLED мониторы 144–240 Гц, механические клавиатуры и беспроводные мыши в Нукусе. Проверка на битые пиксели при покупке.',
    h1: 'Мониторы, клавиатуры и аксессуары в Нукусе',
    subtitle:
      'Профессиональная периферия для рабочего места и киберспорта: цветопередача, эргономика и официальная гарантия.',
    deliverySummary:
      'Доставим в офис или домой по Нукусу в день заказа. Мониторы проверяются на битые пиксели перед передачей.',
    faqs: [
      {
        question: 'Проверяете ли мониторы на битые пиксели?',
        answer:
          'Да, проводим проверку на заливках RGB, чёрном и белом экране прямо в шоуруме или при доставке.',
      },
    ],
  },
  {
    slug: 'printery-orgtehnika-nukus',
    lang: 'ru',
    alternateSlug: 'printer-orgtehnika-nukus',
    category: 'printers',
    city: 'Нукус',
    label: 'Принтеры и оргтехника',
    title: 'Принтеры, МФУ и оргтехника в Нукусе — TechnoLux Нукус',
    metaDescription:
      'Продажа принтеров, МФУ и оргтехники в Нукусе: лазерные и струйные модели HP, Canon, Epson. Гарантия, настройка и быстрая доставка по городу.',
    h1: 'Принтеры, МФУ и оргтехника в Нукусе',
    subtitle:
      'Надёжные принтеры для дома, офиса и организаций: ч/б и цветные лазерные МФУ, струйные СНПЧ, сканеры и копировальная техника.',
    deliverySummary:
      'Доставка по Нукусу за 24 часа при заказе от 1 000 000 сум. Подбор оргтехники под объём печати и бюджет.',
    faqs: [
      {
        question: 'Какой принтер лучше выбрать для офиса в Нукусе?',
        answer:
          'Для большого объёма документов рекомендуем лазерные МФУ (HP, Canon), для цветной печати — струйные модели с СНПЧ (Epson).',
      },
      {
        question: 'Помогаете ли с подключением и настройкой принтера?',
        answer:
          'Да, проверяем устройство при выдаче и помогаем с установкой драйверов и тестовой печатью.',
      },
    ],
  },
  {
    slug: 'remont-kompyuterov-nukus',
    lang: 'ru',
    alternateSlug: 'kompyuter-onlaw-nukus',
    category: 'components',
    city: 'Нукус',
    label: 'Ремонт компьютеров',
    title: 'Ремонт компьютеров и принтеров в Нукусе — TechnoLux',
    metaDescription:
      'Профессиональный ремонт компьютеров, ноутбуков и принтеров в Нукусе. Диагностика, чистка, замена деталей, установка Windows и гарантия сервиса.',
    h1: 'Ремонт компьютеров, ноутбуков и оргтехники в Нукусе',
    subtitle:
      'Оперативная диагностика, замена комплектующих, профилактика систем охлаждения и обслуживание офисных принтеров.',
    deliverySummary:
      'Принимаем технику в сервисном центре в Нукусе. Уточните стоимость и сроки ремонта через Telegram.',
    faqs: [
      {
        question: 'Сколько времени занимает ремонт компьютеров и принтеров?',
        answer:
          'Большинство диагностических работ, профилактика и замена типовых деталей выполняются в течение 1 рабочего дня.',
      },
      {
        question: 'Что делать, если ноутбук греется или сильно тормозит?',
        answer:
          'Проводим чистку от пыли, замену термопасты и апгрейд SSD/RAM — это заметно снижает нагрев и ускоряет работу.',
      },
      {
        question: 'Предоставляется ли гарантия на ремонт и замену деталей?',
        answer:
          'Да, на выполненные работы и установленные комплектующие действует гарантия сервисного центра.',
      },
    ],
  },
  {
    slug: 'rashodnye-materialy-nukus',
    lang: 'ru',
    alternateSlug: 'toner-fotobaraban-nukus',
    category: 'consumables',
    city: 'Нукус',
    label: 'Тонер и фотобарабан',
    title: 'Тонер, фотобарабан и расходные материалы в Нукусе',
    metaDescription:
      'Расходные материалы для принтеров и оргтехники в Нукусе: тонер, фотобарабан, картриджи и чернила для HP, Canon, Epson, Samsung и Kyocera.',
    h1: 'Расходные материалы, тонер и фотобарабан в Нукусе',
    subtitle:
      'Оригинальные и совместимые картриджи, тонер, фотобарабаны и комплектующие для обслуживания офисной печати.',
    deliverySummary:
      'Розничные и оптовые поставки для офисов и организаций в Нукусе и Каракалпакстане. Напишите модель принтера в Telegram.',
    faqs: [
      {
        question: 'Как подобрать тонер или фотобарабан к моему принтеру?',
        answer:
          'Отправьте модель принтера или картриджа в Telegram — мы быстро подберём совместимый тонер, фотобарабан или новый картридж.',
      },
      {
        question: 'Почему принтер печатает полосами или бледно?',
        answer:
          'Чаще всего требуется замена фотобарабана, ракеля или свежая заправка тонером. Подскажем точную причину по фото пробной страницы.',
      },
      {
        question: 'Есть ли оптовые поставки расходников для офисов?',
        answer:
          'Да, обеспечиваем организации в Нукусе регулярными поставками картриджей, тонера, чернил и фотобарабанов.',
      },
    ],
  },
  // Uzbek (uz) Geo-SEO pages
  {
    slug: 'noutbuk-nukus',
    lang: 'uz',
    alternateSlug: 'noutbuki-nukus',
    category: 'laptop',
    city: 'Nukus',
    label: 'Noutbuklar Nukus',
    title: "Nukusda noutbuklar — TechnoLux | So'm va USD narxlari",
    metaDescription:
      "Nukus shahrida original noutbuklar: ASUS, Apple MacBook, Lenovo, HP. Bo'lib to'lash (Uzum Nasiya), kafolat va 24 soat ichida yetkazib berish.",
    h1: 'Nukusda noutbuklar — tekshirilgan va kafolatli modellar',
    subtitle:
      "O'qish, dasturlash, ofis yoki o'yin uchun: har bir noutbuk Nukus shourumida tekshirib beriladi.",
    deliverySummary:
      "1 000 000 so'm va undan yuqori buyurtmalarda Nukus shahri bo'ylab 24 soat ichida bepul yetkazib beramiz.",
    faqs: [
      {
        question: "Nukusda noutbukni bo'lib to'lashga (rassrochka) olsa bo'ladimi?",
        answer:
          "Ha. Uzum Nasiya va hamkor banklar orqali 6, 12 yoki 24 oygacha rasmiylashtirib beramiz. Pasport va Humo/Uzcard kartasi yetarli.",
      },
      {
        question: "Nukusdan tashqari tumanlarga yetkazib berish bormi?",
        answer:
          "Albatta: Xo'jayli, Qo'ng'irot, Beruniy, To'rtko'l va Qoraqalpog'istonning barcha tumanlariga 1–3 kun ichida yetkazamiz.",
      },
    ],
  },
  {
    slug: 'kompyuter-nukus',
    lang: 'uz',
    alternateSlug: 'kompyutery-nukus',
    category: 'gaming-pc',
    city: 'Nukus',
    label: 'Kompyuterlar Nukus',
    title: "Nukusda kompyuterlar va ish stansiyalari — TechnoLux",
    metaDescription:
      "Nukus shahrida ofis, dizayn va o'yin uchun tayyor kompyuterlar. Yangi qismlar, 6–12 oy kafolat va tezkor yetkazib berish.",
    h1: 'Nukusda kompyuterlar va ish stansiyalari',
    subtitle:
      "3D dizayn, montaj va ofis ishlari uchun sinovdan o'tgan tayyor tizimli bloklar.",
    deliverySummary:
      "Nukus ichida yetkazib berish va Windows / drayverlarni dastlabki tekshirish bepul.",
    faqs: [
      {
        question: "Kompyuterni o'z byudjetim bo'yicha yig'ib berasizmi?",
        answer:
          "Ha. CPU, videokarta, RAM va SSD ni Telegram orqali kelishib, 24 soat ichida stress-test bilan tayyorlab beramiz.",
      },
    ],
  },
  {
    slug: 'oyin-pc-nukus',
    lang: 'uz',
    alternateSlug: 'igrovye-pk-nukus',
    category: 'gaming-pc',
    city: 'Nukus',
    label: "O'yin PK Nukus",
    title: "Nukusda o'yin PK va RTX tizimlar — TechnoLux Nukus",
    metaDescription:
      "Nukusda RTX 4060 / 4070 / 4080 videokartali o'yin kompyuterlari. Sifatli sovitish, yangi qismlar va tez yetkazib berish.",
    h1: "Nukusda o'yin PK va RTX yig'malari",
    subtitle:
      "Ishonchli quvvat bloki, samarali sovitish va 1440p / 4K o'yinlarda yuqori FPS.",
    deliverySummary:
      "Nukus shourumidan olib ketish yoki kuryer orqali yetkazib berish. Harorat testi natijasi yuboriladi.",
    faqs: [
      {
        question: "O'yin PK ichida eski (b/u) qismlar bo'ladimi?",
        answer:
          "Yo'q. Barcha videokarta, protsessor va xotira modullari faqat yangi va kafolatli holatda o'rnatiladi.",
      },
    ],
  },
  {
    slug: 'aksessuarlar-nukus',
    lang: 'uz',
    alternateSlug: 'aksessuary-nukus',
    category: 'accessory',
    city: 'Nukus',
    label: 'Aksessuarlar Nukus',
    title: 'Nukusda monitorlar va aksessuarlar — TechnoLux Nukus',
    metaDescription:
      "Nukusda IPS/OLED monitorlar, mexanik klaviaturalar va simsiz sichqonchalar. Noutbuk va kompyuter uchun original aksessuarlar.",
    h1: 'Nukusda monitorlar, klaviatura va aksessuarlar',
    subtitle:
      "Ish va o'yin uchun 144–240Hz monitorlar, ergonomik sichqonchalar va USB-C qurilmalari.",
    deliverySummary:
      "Nukus bo'ylab tez yetkazib berish. Monitorlarni xarid qilishdan oldin bit-pikselga tekshirib beramiz.",
    faqs: [
      {
        question: 'Monitorlarni bit-pikselga tekshirib berasizmi?',
        answer:
          "Albatta, Nukus shourumida yoki yetkazib berganda maxsus rangli testlar bilan tekshirib topshiramiz.",
      },
    ],
  },
  {
    slug: 'printer-orgtehnika-nukus',
    lang: 'uz',
    alternateSlug: 'printery-orgtehnika-nukus',
    category: 'printers',
    city: 'Nukus',
    label: 'Printer va orgtexnika',
    title: 'Nukusda printer, MFO va orgtexnika — TechnoLux Nukus',
    metaDescription:
      "Nukus shahrida lazerli va siyohli printerlar, MFO va orgtexnika savdosi. HP, Canon, Epson modellari, kafolat va yetkazib berish.",
    h1: 'Nukusda printerlar, MFO va orgtexnika',
    subtitle:
      'Ofis va uy uchun lazerli va SNPCh printerlar, skanerlar hamda nusxalash texnikasi.',
    deliverySummary:
      "1 000 000 so'm va undan yuqori buyurtmalarda Nukus bo'ylab 24 soat ichida bepul yetkazib beramiz.",
    faqs: [
      {
        question: 'Ofis uchun qanday printer tanlagan maqul?',
        answer:
          "Ko'p hujjat chop etish uchun qora-oq lazerli MFO, rangli chop etish uchun esa SNPCh siyohli printerlarni tavsiya qilamiz.",
      },
      {
        question: "Printerni o'rnatib va sozlab berasizmi?",
        answer:
          "Ha, qurilmani tekshirib, drayverlarni o'rnatish va sinov nusxasini chiqarishda yordam beramiz.",
      },
    ],
  },
  {
    slug: 'kompyuter-onlaw-nukus',
    lang: 'uz',
    alternateSlug: 'remont-kompyuterov-nukus',
    category: 'components',
    city: 'Nukus',
    label: "Kompyuter ta'mirlash",
    title: "Nukusda kompyuter va printer ta'mirlash — TechnoLux",
    metaDescription:
      "Nukusda kompyuter, noutbuk va printer ta'mirlash servisi. Diagnostika, termopasta almashtirish, Windows o'rnatish va kafolatli xizmat.",
    h1: "Nukusda kompyuter, noutbuk va printer ta'mirlash",
    subtitle:
      "Tezkor diagnostika, chang tozalash, qism almashtirish va orgtexnika servisi. Barcha ishlarga kafolat beriladi.",
    deliverySummary:
      "Texnikani Nukus shourumida qabul qilamiz. Telegram orqali oldindan narx va muddatni bilishingiz mumkin.",
    faqs: [
      {
        question: "Kompyuter yoki printer ta'mirlash qancha vaqt oladi?",
        answer:
          "Ko'pchilik diagnostika, profilaktika va qism almashtirish ishlari 1 ish kuni ichida bajariladi.",
      },
      {
        question: "Noutbuk qizib ketsa yoki sekin ishlasa nima qilish kerak?",
        answer:
          "Chang tozalash, termopasta almashtirish va SSD/RAM yangilash orqali qurilma tezligini tiklab beramiz.",
      },
      {
        question: "Ta'mirlash ishlariga kafolat beriladimi?",
        answer:
          "Ha, almashtirilgan qismlar va bajarilgan servis ishlariga rasmiy kafolat beriladi.",
      },
    ],
  },
  {
    slug: 'toner-fotobaraban-nukus',
    lang: 'uz',
    alternateSlug: 'rashodnye-materialy-nukus',
    category: 'consumables',
    city: 'Nukus',
    label: 'Toner va fotobaraban',
    title: 'Nukusda toner, fotobaraban va kartridjlar — TechnoLux',
    metaDescription:
      'Nukus shahrida printer va MFO uchun sarf materiallari: toner, fotobaraban, kartridjlar va siyohlar. Original va sifatli analoglar.',
    h1: 'Nukusda toner, fotobaraban va sarf materiallari',
    subtitle:
      'HP, Canon, Epson, Samsung va Kyocera printerlari uchun kartridj, toner, fotobaraban va ehtiyot qismlar.',
    deliverySummary:
      "Ofislar uchun ulgurji va chakana savdo. Telegram orqali printer modelini yuborib mavjudligini bilib oling.",
    faqs: [
      {
        question: 'Printer modelimga mos toner yoki fotobarabanni qanday topaman?',
        answer:
          "Printer yoki kartridj modelini Telegram orqali yozing — mos original yoki sifatli analog variantni darhol tanlab beramiz.",
      },
      {
        question: "Chop etishda chiziqlar yoki dog'lar chiqsa nima almashtiriladi?",
        answer:
          "Odatda fotobaraban, rakel yoki toner kartridji eskirgan bo'ladi. Tekshirib aniq yechimni tavsiya qilamiz.",
      },
    ],
  },
];

export const STORE_DEFAULT_FAQS: Record<Lang, GeoFaqItem[]> = {
  kaa: [
    {
      question: 'Nókiste kompyuter, noutbuk hám printer ońlaw xızmeti bar ma?',
      answer:
        'Álbette. Diagnostika, tazalaw, termopasta almastırıw, Windows ornatıw hám printer/orgtexnika remont jumısların kepillik penen orınlaymız.',
    },
    {
      question: 'Toner, fotobaraban, kartridj hám sarp materialları satıla ma?',
      answer:
        'Awa. HP, Canon, Epson, Samsung hám Kyocera printerleri ushın toner, fotobaraban, kartridj hám basqa sarp materialları bar.',
    },
    {
      question: 'Printer modelime sáykes kartridj yamasa tonerdı qalay tańlayman?',
      answer:
        'Printer yamasa kartridj markasın Telegram arqalı jazıń — sáykes original yamasa sapa analoqtı dárhal tańlap beremiz.',
    },
    {
      question: 'Kompyuter yamasa noutbuk ońlaw qansha waqıt aladı?',
      answer:
        'Kópshilik diagnostika, profilaktika hám detal almastırıw jumısları 1 jumıs kúni ishinde orınlanadı.',
    },
    {
      question: 'USD → so’m baǵaları qalay jańalanadı?',
      answer:
        'Bazalıq baǵalar USD-da saqlanadı. Global kurs ózgergende sayttaǵı barlıq so’m baǵaları avtomat túrde 1 000 so’mǵa shekem dóńgeleklip jańalanadı.',
    },
    {
      question: 'Nókiste bólip tólew (rassrochka) bar ma?',
      answer:
        'Álbette. Uzum Nesiye hám Agrobank arqalı 6, 12, 24 yamasa 36 ayǵa deyin rásmiylestirip beremiz.',
    },
    {
      question: 'Nókis hám Qaraqalpaqstan boylap jetkerip beriw shártleri qanday?',
      answer:
        '1 000 000 so’m hám onnan joqarı buyırtpalarda Nókis qalası boylap 24 saat ishinde biypul jetkerip beremiz. 1 000 000 so’mǵa shekemgi tovarlardı showrumnan alıp ketiw múmkin.',
    },
  ],
  'kaa-cyrl': [
    {
      question: 'Нөкисте компьютер, ноутбук ҳәм принтер оңлаў хызмети бар ма?',
      answer:
        'Әлбетте. Компьютер оңлаў, диагностика, тазалаў, термопаста алмастырыў, Windows орнатыў ҳәм принтер/оргтехника ремонт жумысларын кепиллик пенен ислеймиз.',
    },
    {
      question: 'Тонер, фотобарабан, картридж ҳәм сарп материаллары сатыла ма?',
      answer:
        'Аўа. HP, Canon, Epson, Samsung ҳәм Kyocera принтерлери ушын тонер, фотобарабан, картридж ҳәм басқа сарп материаллары бар.',
    },
    {
      question: 'Принтер моделиме сәйкес картридж ямаса тонерди қалай таңлайман?',
      answer:
        'Принтер ямаса картридж маркасын Telegram арқалы жазың — сәйкес оригинал ямаса сапалы аналогты дәрҳал таңлап беремиз.',
    },
    {
      question: 'Компьютер ямаса ноутбук оңлаў қанша ўақыт алады?',
      answer:
        'Көпшилик диагностика, профилактика ҳәм детал алмастырыў жумыслары 1 жумыс күни ишинде таяр болады.',
    },
    {
      question: 'USD → сўм баҳалары қалай жаңаланады?',
      answer:
        'Базалық баҳалар USD-да сақланады. Глобал курс өзгергенде сайттағы барлық сўм баҳалары автомат түрде 1 000 сўмға шекем дөңгелеклип жаңаланады.',
    },
    {
      question: 'Нөкисте бөлип төлеў (рассрочка) бар ма?',
      answer:
        'Әлбетте. Uzum Nesiye ҳәм Agrobank арқалы 6, 12, 24 ямаса 36 айға дейин рәсмийлестирип беремиз.',
    },
    {
      question: 'Нөкис ҳәм Қарақалпақстан бойлап жеткерип бериў шәртлери қандай?',
      answer:
        '1 000 000 сўм ҳәм оннан жоқары буйыртпаларда Нөкис қаласы бойлап 24 саат ишинде бийпул жеткерип беремиз. 1 000 000 сўмға шекемги товарларды шоурумнан алып кетиў мүмкин.',
    },
  ],
  ru: [
    {
      question: 'Делаете ли вы ремонт компьютеров, ноутбуков и принтеров в Нукусе?',
      answer:
        'Да. Выполняем диагностику, ремонт компьютеров и ноутбуков, чистку, замену деталей, настройку Windows и обслуживание принтеров и оргтехники с гарантией.',
    },
    {
      question: 'Есть ли в продаже тонер, фотобарабан и расходные материалы?',
      answer:
        'Да. В наличии картриджи, тонер, фотобарабаны, чернила и расходные материалы для принтеров и МФУ HP, Canon, Epson, Samsung и Kyocera.',
    },
    {
      question: 'Как подобрать тонер или фотобарабан к модели моего принтера?',
      answer:
        'Напишите модель принтера или картриджа в Telegram — подберём совместимый оригинал или качественный аналог и подскажем, если проблема в фотобарабане или ракеле.',
    },
    {
      question: 'Сколько времени занимает ремонт и профилактика ноутбука?',
      answer:
        'Большинство диагностических работ, чистка от пыли, замена термопасты и установка типовых деталей выполняются в течение 1 рабочего дня.',
    },
    {
      question: 'Как работает динамический пересчёт цен USD → сум?',
      answer:
        'Базовые цены хранятся в USD. Магазин обновляет единый курс usd_to_uzs, и все цены на сайте пересчитываются автоматически с округлением до 1 000 сум.',
    },
    {
      question: 'Можно ли купить ноутбук или ПК в рассрочку в Нукусе?',
      answer:
        'Да. Оформляем Uzum Nesiye и банковскую рассрочку на 6, 12, 24 или 36 месяцев с быстрым подтверждением по паспорту и карте.',
    },
    {
      question: 'Сколько занимает доставка по Нукусу и Каракалпакстану?',
      answer:
        'Доставка по Нукусу работает при заказе от 1 000 000 сум — доставляем бесплатно до двери за 24 часа. Заказы до 1 000 000 сум доступны самовывозом из шоурума.',
    },
  ],
  uz: [
    {
      question: "Nukusda kompyuter, noutbuk va printer ta'mirlash xizmati bormi?",
      answer:
        "Albatta. Diagnostika, tozalash, termopasta almashtirish, Windows o'rnatish hamda printer va orgtexnika ta'mirlash xizmatlarini kafolat bilan bajaramiz.",
    },
    {
      question: 'Toner, fotobaraban, kartridj va sarf materiallari sotiladimi?',
      answer:
        'Ha. HP, Canon, Epson, Samsung va Kyocera printerlari uchun toner, fotobaraban, kartridj va boshqa sarf materiallari mavjud.',
    },
    {
      question: 'Printer modelimga mos toner yoki kartridjni qanday tanlayman?',
      answer:
        "Printer yoki kartridj modelini Telegram orqali yozing — mos original yoki sifatli analog variantni darhol tanlab beramiz.",
    },
    {
      question: "Kompyuter yoki noutbuk ta'mirlash qancha vaqt oladi?",
      answer:
        "Ko'pchilik diagnostika, profilaktika va qism almashtirish ishlari 1 ish kuni ichida bajariladi.",
    },
    {
      question: "USD → so'm narxlari qanday yangilanadi?",
      answer:
        "Bazaviy narxlar USD da saqlanadi. Umumiy kurs o'zgarganda saytdagi barcha so'm narxlari avtomatik ravishda 1 000 so'mgacha yaxlitlanib yangilanadi.",
    },
    {
      question: "Nukusda bo'lib to'lash (muddatli to'lov) bormi?",
      answer:
        "Albatta. Uzum Nasiya va Agrobank orqali 6, 12, 24 yoki 36 oygacha rasmiylashtirib beramiz.",
    },
    {
      question: "Nukus va Qoraqalpog'iston bo'ylab yetkazib berish shartlari qanday?",
      answer:
        "1 000 000 so'm va undan yuqori buyurtmalarda Nukus shahri bo'ylab 24 soat ichida bepul yetkazib beramiz. 1 000 000 so'mgacha bo'lgan buyurtmalarni shourumdan olib ketish mumkin.",
    },
  ],
};

export interface ParsedAppRoute {
  view: 'home' | 'geo' | 'admin';
  lang: Lang;
  geoConfig?: GeoSeoPageConfig;
}

export function parseRoute(pathname: string): ParsedAppRoute {
  const clean = pathname.replace(/\/+$/, '') || '/';
  const parts = clean.split('/').filter(Boolean);

  if (parts[0] === 'admin') {
    return { view: 'admin', lang: 'ru' };
  }

  const lang: Lang =
    parts[0] === 'ru'
      ? 'ru'
      : parts[0] === 'kaa-cyrl'
      ? 'kaa-cyrl'
      : parts[0] === 'uz'
      ? 'uz'
      : 'kaa';

  if (parts.length >= 2) {
    const slug = parts[1].toLowerCase();
    const matched = GEO_SEO_PAGES.find((p) => p.lang === lang && p.slug === slug);
    if (matched) {
      return { view: 'geo', lang, geoConfig: matched };
    }
    const crossMatched = GEO_SEO_PAGES.find((p) => p.slug === slug);
    if (crossMatched) {
      return { view: 'geo', lang: crossMatched.lang, geoConfig: crossMatched };
    }
  }

  return { view: 'home', lang };
}

export function getLocalizedGeoLinks(lang: Lang): GeoSeoPageConfig[] {
  return GEO_SEO_PAGES.filter((page) => page.lang === lang);
}

export function getAlternateLangPath(pathname: string, targetLang: Lang): string {
  const parsed = parseRoute(pathname);
  if (parsed.view === 'admin') {
    return `/${targetLang}/`;
  }
  if (parsed.view === 'geo' && parsed.geoConfig) {
    const targetIsRu = targetLang === 'ru';
    const geoIsRu = parsed.geoConfig.lang === 'ru';
    const slug = targetIsRu === geoIsRu ? parsed.geoConfig.slug : parsed.geoConfig.alternateSlug;
    return `/${targetLang}/${slug}/`;
  }
  return `/${targetLang}/`;
}

export function buildFaqJsonLd(faqs: GeoFaqItem[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((faq) => ({
      '@type': 'Question',
      name: faq.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: faq.answer,
      },
    })),
  };
}

export function buildWebSiteJsonLd(lang: Lang, origin: string) {
  const siteNameMap: Record<Lang, string> = {
    kaa: 'TechnoLux Nukus',
    'kaa-cyrl': 'TechnoLux Нөкис',
    ru: 'TechnoLux Нукус',
    uz: 'TechnoLux Nukus',
  };

  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': origin ? `${origin}/#website` : undefined,
    name: siteNameMap[lang],
    url: origin ? `${origin}/${lang}/` : undefined,
    inLanguage: lang === 'kaa-cyrl' ? 'kaa-Cyrl' : lang,
    publisher: origin ? { '@id': `${origin}/#store` } : undefined,
  };
}

export function buildBreadcrumbJsonLd(
  lang: Lang,
  geoConfig: GeoSeoPageConfig,
  origin: string
) {
  const homeLabelMap: Record<Lang, string> = {
    kaa: 'Bas bet',
    'kaa-cyrl': 'Бас бет',
    ru: 'Главная',
    uz: 'Bosh sahifa',
  };

  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      {
        '@type': 'ListItem',
        position: 1,
        name: homeLabelMap[lang],
        item: origin ? `${origin}/${lang}/` : `/${lang}/`,
      },
      {
        '@type': 'ListItem',
        position: 2,
        name: geoConfig.label,
        item: origin ? `${origin}/${lang}/${geoConfig.slug}/` : `/${lang}/${geoConfig.slug}/`,
      },
    ],
  };
}

export function buildStoreJsonLd(lang: Lang, showroomPhone: string) {
  const origin = typeof window !== 'undefined' ? window.location.origin : '';
  const descriptionMap: Record<Lang, string> = {
    kaa: 'Nókis (Nukus) qalasında kompyuter satıw, noutbuklar, printerler, orgtexnika, kompyuter ońlaw, toner, fotobaraban hám sarp materialları showrumı.',
    'kaa-cyrl': 'Нөкисте (Нукус) компьютер сатыў, ноутбуклар, принтерлер, оргтехника, компьютер оңлаў, тонер, фотобарабан ҳәм сарп материаллары шоурумы.',
    ru: 'Продажа компьютеров, ноутбуков, принтеров и оргтехники в Нукусе. Ремонт компьютеров и принтеров, тонер, фотобарабан, картриджи и расходные материалы.',
    uz: "Nukusda kompyuter va noutbuk savdosi, printerlar, orgtexnika, kompyuter ta'mirlash, toner, fotobaraban hamda sarf materiallari shourumi.",
  };

  const streetMap: Record<Lang, string> = {
    kaa: 'Qıyat kóshesi, 30',
    'kaa-cyrl': 'Қыят көшеси, 30',
    ru: 'ул. Кыят, 30',
    uz: "Qiyot ko'chasi, 30",
  };

  const cityMap: Record<Lang, string> = {
    kaa: 'Nókis',
    'kaa-cyrl': 'Нөкис',
    ru: 'Нукус',
    uz: 'Nukus',
  };

  const regionMap: Record<Lang, string> = {
    kaa: 'Qaraqalpaqstan',
    'kaa-cyrl': 'Қарақалпақстан',
    ru: 'Каракалпакстан',
    uz: "Qoraqalpog'iston",
  };

  const knowsAboutMap: Record<Lang, string[]> = {
    kaa: [
      'Kompyuter satıw',
      'Noutbuklar hám oyın PC',
      'Printerler hám MFO',
      'Orgtexnika',
      'Kompyuter ońlaw hám servis',
      'Sarp materialları',
      'Toner hám kartridjler',
      'Fotobaraban',
    ],
    'kaa-cyrl': [
      'Компьютер сатыў',
      'Ноутбуклар ҳәм ойын PC',
      'Принтерлер ҳәм МФУ',
      'Оргтехника',
      'Компьютер оңлаў ҳәм сервис',
      'Сарп материаллары',
      'Тонер ҳәм картриджлер',
      'Фотобарабан',
    ],
    ru: [
      'Продажа компьютеров в Нукусе',
      'Компьютеры и ноутбуки',
      'Игровые ПК',
      'Принтеры и МФУ',
      'Оргтехника',
      'Ремонт компьютеров в Нукусе',
      'Ремонт принтеров',
      'Расходные материалы',
      'Тонер и картриджи',
      'Фотобарабан',
    ],
    uz: [
      'Kompyuter savdosi',
      "Noutbuklar va o'yin PK",
      'Printerlar va MFO',
      'Orgtexnika',
      "Kompyuter ta'mirlash",
      'Sarf materiallari',
      'Toner va kartridjlar',
      'Fotobaraban',
    ],
  };

  const catalogNameMap: Record<Lang, string[]> = {
    kaa: [
      'Kompyuterler hám noutbuklar satıw',
      'Printerler, MFO hám orgtexnika',
      'Kompyuter hám printer ońlaw',
      'Toner, fotobaraban hám kartridjler',
    ],
    'kaa-cyrl': [
      'Компьютерлер ҳәм ноутбуклар сатыў',
      'Принтерлер, МФУ ҳәм оргтехника',
      'Компьютер ҳәм принтер оңлаў',
      'Тонер, фотобарабан ҳәм картриджлер',
    ],
    ru: [
      'Продажа компьютеров и ноутбуков',
      'Принтеры, МФУ и оргтехника',
      'Ремонт компьютеров и принтеров',
      'Расходные материалы: тонер, фотобарабан, картриджи',
    ],
    uz: [
      'Kompyuter va noutbuk savdosi',
      'Printerlar, MFO va orgtexnika',
      "Kompyuter va printer ta'mirlash",
      'Toner, fotobaraban va kartridjlar',
    ],
  };

  return {
    '@context': 'https://schema.org',
    '@type': 'ElectronicsStore',
    '@id': origin ? `${origin}/#store` : undefined,
    name: lang === 'ru' ? 'TechnoLux Нукус' : lang === 'kaa-cyrl' ? 'TechnoLux Нөкис' : 'TechnoLux Nukus',
    alternateName: ['TechnoLux Нукус', 'TechnoLux Нөкис', 'TechnoLux Nukus', 'TexnoLux Нукус'],
    description: descriptionMap[lang],
    ...(origin
      ? {
          url: origin,
          logo: `${origin}/assets/technolux-logo.jpg`,
          image: `${origin}/src/assets/images/boutique_hero_light_1798525898400.jpg`,
        }
      : {}),
    telephone: showroomPhone,
    hasMap: STORE_LOCATION_URL,
    priceRange: '$$$',
    areaServed: [
      { '@type': 'City', name: 'Нукус' },
      { '@type': 'City', name: 'Nukus' },
      { '@type': 'City', name: 'Нөкис' },
      { '@type': 'AdministrativeArea', name: 'Каракалпакстан' },
    ],
    knowsAbout: knowsAboutMap[lang],
    hasOfferCatalog: {
      '@type': 'OfferCatalog',
      name: catalogNameMap[lang][0],
      itemListElement: catalogNameMap[lang].map((name) => ({
        '@type': 'OfferCatalog',
        name,
      })),
    },
    address: {
      '@type': 'PostalAddress',
      streetAddress: streetMap[lang],
      addressLocality: cityMap[lang],
      addressRegion: regionMap[lang],
      addressCountry: 'UZ',
    },
    geo: {
      '@type': 'GeoCoordinates',
      latitude: STORE_COORDS.lat,
      longitude: STORE_COORDS.lon,
    },
  };
}
