import type { CompositionItem, Material, MaterialCategory } from '../types/material';

export interface StageSubItem {
  id: string;
  name: string;
  usage: string;
  colorHex: string;
  shape: Material['shape'];
  linkedCategory: MaterialCategory;
    imageUrl?: string;
  composition: CompositionItem[];
}

export interface StageCategoryGroup {
  id: string;
  title: string;
  items: StageSubItem[];
}

export interface ConstructionStage {
  id: string;
  order: number;
  title: string;
  description: string;
  icon:
    | 'earth'
    | 'foundation'
    | 'walls'
    | 'stairs'
    | 'roof'
    | 'facade'
    | 'pipes'
    | 'plaster'
    | 'paint';
      imageUrl?: string;
  groups: StageCategoryGroup[];
}

function makeComp(
  main: string,
  mainPct: number,
  secondary: string,
  color: string,
): CompositionItem[] {
  return [
    {
      component: main,
      percentage: mainPct,
      role: 'Основний структуроутворювальний компонент',
      color,
    },
    {
      component: secondary,
      percentage: 100 - mainPct,
      role: 'Технологічні добавки та стабілізатори',
      color: '#9c9484',
    },
  ];
}

export const CONSTRUCTION_STAGES: ConstructionStage[] = [
  {
    id: 'earth',
    order: 1,
    title: 'Підготовка та земляні роботи (нульовий цикл)',
    description:
      'Формування надійної дренованої основи під майбутню споруду та захист від ґрунтових вод.',
    icon: 'earth',
    groups: [
      {
        id: 'earth-bulk',
        title: 'Сипучі матеріали для подушки та підсипки',
        items: [
          {
            id: 'sand',
            name: 'Пісок (річковий, кар’єрний)',
            usage: 'Вирівнювальна та дренажна подушка під фундамент і стяжки',
            imageUrl: 'sand.jpg',
            colorHex: '#d6be8a',
            shape: 'slab',
            linkedCategory: 'stone',
            composition: makeComp('Кварцовий діоксид кремнію (SiO₂)', 92, 'Польові шпати й глина', '#d6be8a'),
          },
          {
            id: 'crushed-stone',
            name: 'Щебінь, гравій, відсів',
            usage: 'Ущільнення основи, відведення води, заповнювач для бетону',
            colorHex: '#7c7a74',
            imageUrl: 'grad.jpg',
            shape: 'slab',
            linkedCategory: 'stone',
            composition: makeComp('Подрібнений граніт / вапняк', 96, 'Мінеральний пил', '#7c7a74'),
          },
        ],
      },
      {
        id: 'earth-drain',
        title: 'Дренаж та геосинтетика',
        items: [
          {
            id: 'geotextile',
            name: 'Геотекстиль та георешітки',
            usage: 'Розділення шарів ґрунту й щебеню, армування схилів і доріжок',
            colorHex: '#dedbd2',
            imageUrl: 'geo.jpg',
            shape: 'pane',
            linkedCategory: 'stone',
            composition: makeComp('Поліпропіленові / поліефірні волокна', 95, 'УФ-стабілізатори', '#c2beb2'),
          },
          {
            id: 'drain-pipes',
            name: 'Дренажні труби та мембрани',
            usage: 'Відведення ґрунтових і талих вод від фундаменту',
            colorHex: '#3f3d3a',
            imageUrl: 'tru.jpg',
            shape: 'beam',
            linkedCategory: 'concrete',
            composition: makeComp('Поліетилен високої щільності (HDPE)', 94, 'Пігмент і стабілізатори', '#3f3d3a'),
          },
        ],
      },
    ],
  },
  {
    id: 'foundation',
    order: 2,
    title: 'Фундамент і підземна частина',
    description:
      'Сприйняття всіх навантажень будівлі та передача їх на ґрунт із захистом від вологи й промерзання.',
    icon: 'foundation',
    groups: [
      {
        id: 'fnd-formwork',
        title: 'Опалубка',
        items: [
          {
            id: 'plywood',
            name: 'Ламінована фанера та обрізна дошка',
            usage: 'Створення форми для заливки монолітного фундаменту й стін',
            colorHex: '#8b5e3c',
            imageUrl: 'fan.jpg',
            shape: 'slab',
            linkedCategory: 'wood',
            composition: makeComp('Березовий / хвойний шпон', 85, 'Фенолформальдегідна смола і ламінат', '#8b5e3c'),
          },
          {
            id: 'metal-shields',
            name: 'Металеві або пластикові щити',
            usage: 'Інвентарна багаторазова опалубка для рівних бетонних поверхонь',
            colorHex: '#59656f',
            imageUrl: 'chut.jpg',
            shape: 'pane',
            linkedCategory: 'concrete',
            composition: makeComp('Конструкційна сталь / композит', 93, 'Порошкове покриття', '#59656f'),
          },
        ],
      },
      {
        id: 'fnd-rebar',
        title: 'Армування',
        items: [
          {
            id: 'steel-rebar',
            name: 'Сталева або композитна арматура',
            usage: 'Робота фундаменту на розтяг і згин, запобігання тріщинам',
            colorHex: '#525659',
            imageUrl: 'metaltrup.jpg',
            shape: 'beam',
            linkedCategory: 'concrete',
            composition: makeComp('Вуглецева сталь (A500C) / скловолокно', 96, 'Легуючі елементи', '#525659'),
          },
          {
            id: 'tie-wire',
            name: 'В’язальний дріт та фіксатори захисного шару',
            usage: 'Збирання арматурного каркаса та точне позиціонування в опалубці',
            colorHex: '#6c7075',
            imageUrl: 'tie-wire.jpg',
            shape: 'block',
            linkedCategory: 'concrete',
            composition: makeComp('Відпалена низьковуглецева сталь / ПП', 95, 'Антикорозійна обробка', '#6c7075'),
          },
        ],
      },
      {
        id: 'fnd-concrete',
        title: 'Бетон і мурування',
        items: [
          {
            id: 'ready-mix',
            name: 'Товарний бетон (цемент, пісок, щебінь, вода, пластифікатори)',
            usage: 'Монолітні стрічкові, плитні та пальові фундаменти',
            colorHex: '#94938e',
            imageUrl: 'ready-mix.jpg',
            shape: 'block',
            linkedCategory: 'concrete',
            composition: makeComp('Щебінь, пісок і портландцемент', 88, 'Вода та пластифікатори', '#94938e'),
          },
          {
            id: 'fbs-blocks',
            name: 'Фундаментні блоки (ФБС)',
            usage: 'Швидке зведення стін підвалів і збірних стрічкових фундаментів',
            colorHex: '#82817c',
            imageUrl: 'fbs-blocks.jpg',
            shape: 'block',
            linkedCategory: 'concrete',
            composition: makeComp('Важкий армований бетон (В15–В20)', 95, 'Сталеві монтажні петлі', '#82817c'),
          },
        ],
      },
      {
        id: 'fnd-hydro',
        title: 'Гідро- та теплоізоляція фундаменту',
        items: [
          {
            id: 'bitumen',
            name: 'Бітумні праймери, мастики та рулонна гідроізоляція',
            usage: 'Захист підземного бетону від капілярної та ґрунтової вологи',
            colorHex: '#2b2927',
            imageUrl: 'bitumen.jpg',
            shape: 'pane',
            linkedCategory: 'concrete',
            composition: makeComp('Модифікований нафтовий бітум', 82, 'Полімери СБС та скловолокно', '#2b2927'),
          },
          {
            id: 'xps',
            name: 'Екструдований пінополістирол (ЕППС)',
            usage: 'Утеплення цоколя та вимощення з мінімальним водопоглинанням',
            colorHex: '#d98a4e',
            imageUrl: 'xps.jpg',
            shape: 'slab',
            linkedCategory: 'concrete',
            composition: makeComp('Спінений полістирол із закритими порами', 96, 'Антипірени та барвник', '#d98a4e'),
          },
        ],
      },
    ],
  },
  {
    id: 'walls',
    order: 3,
    title: 'Несучі стіни, каркас і перегородки',
    description:
      'Вертикальні тримальні та огороджувальні конструкції, що формують просторову жорсткість будинку.',
    icon: 'walls',
    groups: [
      {
        id: 'walls-blocks',
        title: 'Стінові блоки та цегла',
        items: [
          {
            id: 'clay-brick',
            name: 'Рядова керамічна та силікатна цегла',
            usage: 'Тримальні стіни, колони, вентканали та звукоізоляційні перегородки',
            colorHex: '#b34b34',
            imageUrl: 'clay-brick.jpg',
            shape: 'brick',
            linkedCategory: 'masonry',
            composition: makeComp('Глина (каолініт) + кварцовий пісок', 88, 'Оксиди заліза та вапно', '#b34b34'),
          },
          {
            id: 'aerated-concrete',
            name: 'Газобетон та пінобетон',
            usage: 'Теплі огороджувальні стіни й легкі перегородки',
            colorHex: '#d6d3c9',
            imageUrl: 'aerated-concrete.jpg',
            shape: 'block',
            linkedCategory: 'concrete',
            composition: makeComp('Портландцемент, кварцовий пісок і вапно', 92, 'Алюмінієва пудра (пороутворювач)', '#d6d3c9'),
          },
          {
            id: 'ceramic-blocks',
            name: 'Керамоблоки та шлакоблоки',
            usage: 'Енергоефективна поризована кладка та господарські споруди',
            colorHex: '#c45d3e',
            imageUrl: 'ceramic-blocks.png',
            shape: 'block',
            linkedCategory: 'masonry',
            composition: makeComp('Поризована обпалена глина', 90, 'Тирса/мінеральні заповнювачі', '#c45d3e'),
          },
        ],
      },
      {
        id: 'walls-frame',
        title: 'Каркас і перемички',
        items: [
          {
            id: 'steel-beams',
            name: 'Металопрокат (двотаври, швелери)',
            usage: 'Каркаси великих прогонів, балки та підсилення прорізів',
            colorHex: '#4f5559',
            imageUrl: 'steel-beams.jpg',
            shape: 'beam',
            linkedCategory: 'concrete',
            composition: makeComp('Конструкційна сталь (Ст3 / S235)', 98, 'Вуглець і марганець', '#4f5559'),
          },
          {
            id: 'rc-columns',
            name: 'Залізобетонні колони, ригелі та перемички',
            usage: 'Перекриття віконно-дверних прорізів і каркасне будівництво',
            colorHex: '#8d8c86',
            imageUrl: 'rc-columns.jpg',
            shape: 'beam',
            linkedCategory: 'concrete',
            composition: makeComp('Важкий бетон + сталева арматура', 95, 'Фіксатори та закладні деталі', '#8d8c86'),
          },
          {
            id: 'structural-timber',
            name: 'Конструкційний брус',
            usage: 'Фахверкові каркаси, зруби та несучі дерев’яні стійки',
            colorHex: '#9c6b3f',
            imageUrl: 'structural-timber.jpg',
            shape: 'beam',
            linkedCategory: 'wood',
            composition: makeComp('Целюлоза та лігнін деревини', 97, 'Природні смоли', '#9c6b3f'),
          },
        ],
      },
      {
        id: 'walls-mortar',
        title: 'Мурувальні суміші',
        items: [
          {
            id: 'masonry-mortar',
            name: 'Цементно-піщаний розчин та клеї для блоків',
            usage: 'Зв’язування цегли, газобетону й керамоблоків у монолітну стіну',
            colorHex: '#a8a397',
            imageUrl: 'masonry-mortar.jpg',
            shape: 'slab',
            linkedCategory: 'concrete',
            composition: makeComp('Портландцемент і фракціонований пісок', 92, 'Полімерні водоутримувальні добавки', '#a8a397'),
          },
          {
            id: 'masonry-mesh',
            name: 'Кладочна сітка',
            usage: 'Армування горизонтальних швів кладки для запобігання тріщинам',
            colorHex: '#63666a',
            imageUrl: 'masonry-mesh.jpg',
            shape: 'pane',
            linkedCategory: 'masonry',
            composition: makeComp('Оцинкований сталевий дріт / базальт', 96, 'Захисне покриття', '#63666a'),
          },
        ],
      },
    ],
  },
  {
    id: 'stairs',
    order: 4,
    title: 'Перекриття та сходи',
    description:
      'Горизонтальні диски жорсткості між поверхами, сходові марші та акустична ізоляція.',
    icon: 'stairs',
    groups: [
      {
        id: 'stairs-slabs',
        title: 'Плити та балки',
        items: [
          {
            id: 'hollow-slabs',
            name: 'Пустотні залізобетонні плити та монолітний залізобетон',
            usage: 'Міжповерхові перекриття кам’яних і каркасних будівель',
            colorHex: '#96948c',
            imageUrl: 'hollow-slabs.jpg',
            shape: 'slab',
            linkedCategory: 'concrete',
            composition: makeComp('Попередньо напружений бетон + арматура', 95, 'Повітряні пустоти (легкість і звук)', '#96948c'),
          },
          {
            id: 'wood-joists',
            name: 'Дерев’яні балки перекриття',
            usage: 'Легкі перекриття приватних будинків, мансард і реконструкцій',
            colorHex: '#a87444',
            imageUrl: 'wood-joists.jpg',
            shape: 'beam',
            linkedCategory: 'wood',
            composition: makeComp('Суха стругана сосна / модрина', 96, 'Антисептичне просочення', '#a87444'),
          },
        ],
      },
      {
        id: 'stairs-layers',
        title: 'Додаткові шари',
        items: [
          {
            id: 'sound-underlay',
            name: 'Звукоізоляційні підкладки',
            usage: 'Гасіння ударного шуму між поверхами під стяжкою чи лагами',
            colorHex: '#4f5d52',
            imageUrl: 'sound-underlay.jpg',
            shape: 'pane',
            linkedCategory: 'wood',
            composition: makeComp('Хвойне волокно / спінений поліетилен / корок', 94, 'Сполучні смоли', '#4f5d52'),
          },
          {
            id: 'osb-subfloor',
            name: 'Чорнова підлога (фанера, ОСП-плити, суха стяжка)',
            usage: 'Вирівнювання основи по балках під фінішне покриття',
            colorHex: '#c99f67',
            imageUrl: 'osb-subfloor.jpg',
            shape: 'slab',
            linkedCategory: 'wood',
            composition: makeComp('Хвойна тріска / гіпсоволокно', 90, 'Вологостійкі смоли та віск', '#c99f67'),
          },
        ],
      },
    ],
  },
  {
    id: 'roof',
    order: 5,
    title: 'Дах і покрівля',
    description:
      'Захист будівлі від опадів, вітру та тепловтрат через верхнє перекриття.',
    icon: 'roof',
    groups: [
      {
        id: 'roof-truss',
        title: 'Кроквяна система',
        items: [
          {
            id: 'truss-wood',
            name: 'Брус, дошка та вогнебіозахист для деревини',
            usage: 'Несуча конструкція скатного даху, обрешітка й контробрешітка',
            colorHex: '#a36e3b',
            imageUrl: 'metaltrup.jpg',
            shape: 'beam',
            linkedCategory: 'wood',
            composition: makeComp('Сосна / ялина камерної сушки', 95, 'Антипірени та антисептики', '#a36e3b'),
          },
          {
            id: 'metal-connectors',
            name: 'Металеві кріплення (кутники, пластини, шпильки)',
            usage: 'Надійне вузлове з’єднання кроквяних ніг і мауерлату',
            colorHex: '#8b9094',
            imageUrl: 'tie-wires.jpg',
            shape: 'block',
            linkedCategory: 'concrete',
            composition: makeComp('Оцинкована вуглецева сталь', 98, 'Цинкове антикорозійне покриття', '#8b9094'),
          },
        ],
      },
      {
        id: 'roof-pie',
        title: 'Покрівельний «пиріг»',
        items: [
          {
            id: 'mineral-wool',
            name: 'Утеплювач (мінеральна / базальтова вата)',
            usage: 'Тепло- і звукоізоляція мансарди та перекриття',
            colorHex: '#9e8e56',
            imageUrl: 'mineral-wool.png',
            shape: 'block',
            linkedCategory: 'stone',
            composition: makeComp('Розплавлені базальтові гірські породи', 93, 'Синтетичне зв’язувальне й гідрофобізатор', '#9e8e56'),
          },
          {
            id: 'membranes',
            name: 'Пароізоляційні плівки та супердифузійні мембрани',
            usage: 'Відсікання пари зсередини та виведення конденсату назовні',
            colorHex: '#59748c',
            imageUrl: 'membranes.jpg',
            shape: 'pane',
            linkedCategory: 'glass',
            composition: makeComp('Багатошаровий мікропористий поліпропілен', 96, 'Функціональний дифузійний шар', '#59748c'),
          },
        ],
      },
      {
        id: 'roof-cover',
        title: 'Покрівельне покриття та водостік',
        items: [
          {
            id: 'metal-tile',
            name: 'Металочерепиця, профнастил, фальцевий метал',
            usage: 'Легке довговічне покриття скатних дахів',
            colorHex: '#5b3932',
            imageUrl: 'metal-tile.jpg',
            shape: 'pane',
            linkedCategory: 'masonry',
            composition: makeComp('Тонколистова сталь із цинком', 92, 'Полімерне покриття (поліестер/пурал)', '#5b3932'),
          },
          {
            id: 'ceramic-shingle',
            name: 'Керамічна та бітумна черепиця',
            usage: 'Класичні та складні архітектурні дахи з високою тишею в дощ',
            colorHex: '#a64b35',
            imageUrl: 'ceramic-shingle.jpg',
            shape: 'slab',
            linkedCategory: 'masonry',
            composition: makeComp('Обпалена глина / СБС-бітум із базальтом', 94, 'Глазур / мінеральна посипка', '#a64b35'),
          },
          {
            id: 'gutters',
            name: 'Водостічні жолоби, труби та софіти',
            usage: 'Організоване відведення дощової води й підшивка звисів',
            colorHex: '#4b4946',
            imageUrl: 'gutters.jpg',
            shape: 'beam',
            linkedCategory: 'masonry',
            composition: makeComp('Пластифікований ПВХ / фарбований метал', 95, 'УФ-стабілізатори', '#4b4946'),
          },
        ],
      },
    ],
  },
  {
    id: 'facade',
    order: 6,
    title: 'Вікна, двері та фасад',
    description:
      'Світлопрозорі конструкції, теплоізоляційна оболонка та архітектурне обличчя будівлі.',
    icon: 'facade',
    groups: [
      {
        id: 'facade-openings',
        title: 'Заповнення отворів',
        items: [
          {
            id: 'windows',
            name: 'Металопластикові, дерев’яні або алюмінієві вікна та двері',
            usage: 'Природне освітлення, герметичність і вхідні групи',
            colorHex: '#7da8ad',
            imageUrl: 'windows.png',
            shape: 'pane',
            linkedCategory: 'glass',
            composition: makeComp('Загартоване/Low-E скло + ПВХ/алюміній/брус', 88, 'Ущільнювачі EPDM і фурнітура', '#7da8ad'),
          },
          {
            id: 'foam-tapes',
            name: 'Монтажні піни, паро- та гідроізоляційні стрічки',
            usage: 'Теплий тришаровий монтаж віконних швів',
            colorHex: '#dfd3a9',
            imageUrl: 'foam-tapes.png',
            shape: 'block',
            linkedCategory: 'glass',
            composition: makeComp('Поліуретановий преполімер / бутилкаучук', 92, 'Пропеленти та каталізатори', '#dfd3a9'),
          },
        ],
      },
      {
        id: 'facade-insulation',
        title: 'Утеплення фасаду',
        items: [
          {
            id: 'facade-foam-wool',
            name: 'Фасадний пінопласт або мінеральна вата',
            usage: 'Зовнішня теплоізоляція стін (система «мокрий фасад» або вентфасад)',
            colorHex: '#e6e2d5',
            imageUrl: 'facade-foam-wool.jpg',
            shape: 'block',
            linkedCategory: 'stone',
            composition: makeComp('ПСБ-С / базальтове волокно', 95, 'Антипірени', '#e6e2d5'),
          },
          {
            id: 'facade-mesh-glue',
            name: 'Клейові суміші, армувальна склосітка та дюбелі-«парасольки»',
            usage: 'Надійне кріплення й армування утеплювача перед фінішем',
            colorHex: '#b3ae9e',
            imageUrl: 'facade-mesh-glue.jpg',
            shape: 'slab',
            linkedCategory: 'concrete',
            composition: makeComp('Цементно-полімерна суміш + скловолокно', 94, 'Лужностійке просочення', '#b3ae9e'),
          },
        ],
      },
      {
        id: 'facade-finish',
        title: 'Оздоблення фасаду',
        items: [
          {
            id: 'facade-clinker',
            name: 'Клінкерна цегла, плитка та вентильовані фасадні панелі',
            usage: 'Довговічне лицювання фасадів без потреби частого ремонту',
            colorHex: '#6e2c22',
            imageUrl: 'facade-clinker.png',
            shape: 'brick',
            linkedCategory: 'masonry',
            composition: makeComp('Тугоплавка клінкерна глина / фіброцемент', 94, 'Мінеральні пігменти', '#6e2c22'),
          },
          {
            id: 'facade-plaster',
            name: 'Декоративна штукатурка («короїд», «баранчик»), фарба, сайдинг',
            usage: 'Фактурний захисно-декоративний шар фасаду',
            colorHex: '#ddd6c2',
            imageUrl: 'facade-plaster.jpg',
            shape: 'slab',
            linkedCategory: 'stone',
            composition: makeComp('Силіконові / акрилові смоли + мармурова крихта', 91, 'Пігменти й біоциди', '#ddd6c2'),
          },
        ],
      },
    ],
  },
  {
    id: 'pipes',
    order: 7,
    title: 'Інженерні мережі',
    description:
      'Системи життєзабезпечення будівлі: вода, тепло, каналізація, електропостачання та повітря.',
    icon: 'pipes',
    groups: [
      {
        id: 'pipes-water',
        title: 'Водопостачання, опалення та каналізація',
        items: [
          {
            id: 'water-pipes',
            name: 'Поліпропіленові, металопластикові, мідні або ПВХ-труби й фітинги',
            usage: 'Розведення холодної/гарячої води, опалення, теплої підлоги та стоків',
            colorHex: '#7d8991',
            imageUrl: 'water-pipes.jpg',
            shape: 'beam',
            linkedCategory: 'concrete',
            composition: makeComp('PPR / PEX-a / мідь / непластифікований ПВХ', 95, 'Кисневий бар’єр EVOH', '#7d8991'),
          },
          {
            id: 'radiators',
            name: 'Запірна арматура та радіатори',
            usage: 'Регулювання потоків теплоносія й обігрів приміщень',
            colorHex: '#c8cac7',
            imageUrl: 'radiators.jpg',
            shape: 'slab',
            linkedCategory: 'concrete',
            composition: makeComp('Латунь / алюміній / сталь', 96, 'Порошкова емаль', '#c8cac7'),
          },
        ],
      },
      {
        id: 'pipes-electric',
        title: 'Електрика та вентиляція',
        items: [
          {
            id: 'cables',
            name: 'Мідні кабелі, гофротруби, підрозетники та щитки',
            usage: 'Безпечна електромережа, захист автоматикою (ПЗВ, автомати)',
            colorHex: '#b86b35',
            imageUrl: 'cables.jpg',
            shape: 'beam',
            linkedCategory: 'concrete',
            composition: makeComp('Електротехнічна мідь (99,9%)', 65, 'Негорюча ПВХ-ізоляція', '#b86b35'),
          },
          {
            id: 'ventilation',
            name: 'Вентиляційні канали та решітки',
            usage: 'Припливно-витяжний повітрообмін у житлових і вологих зонах',
            colorHex: '#a3a8ad',
            imageUrl: 'ventilation.jpg',
            shape: 'block',
            linkedCategory: 'concrete',
            composition: makeComp('Оцинкована сталь / ABS-пластик', 95, 'Шумопоглинальні ущільнювачі', '#a3a8ad'),
          },
        ],
      },
    ],
  },
  {
    id: 'plaster',
    order: 8,
    title: 'Чорнове внутрішнє оздоблення',
    description:
      'Виведення ідеальної геометрії підлоги, стін і стель та захист вологих приміщень.',
    icon: 'plaster',
    groups: [
      {
        id: 'plaster-floor',
        title: 'Вирівнювання підлоги',
        items: [
          {
            id: 'floor-screed',
            name: 'Цементно-піщана / напівсуха стяжка та самовирівнювальні суміші',
            usage: 'Формування рівної міцної основи під плитку, ламінат або паркет',
            colorHex: '#9c988e',
            imageUrl: 'floor-screed.jpg',
            shape: 'slab',
            linkedCategory: 'concrete',
            composition: makeComp('Портландцемент, митий пісок і фіброволокно', 92, 'Пластифікатори', '#9c988e'),
          },
          {
            id: 'damper-mesh',
            name: 'Армувальна сітка та демпферна стрічка',
            usage: 'Компенсація теплового розширення стяжки біля стін',
            colorHex: '#73828f',
            imageUrl: 'damper-mesh.jpg',
            shape: 'pane',
            linkedCategory: 'concrete',
            composition: makeComp('Сталева сітка / спінений поліетилен', 96, 'Клейовий шар', '#73828f'),
          },
        ],
      },
      {
        id: 'plaster-walls',
        title: 'Вирівнювання стін і стель',
        items: [
          {
            id: 'gypsum-plaster',
            name: 'Ґрунтовки, гіпсові/цементні штукатурки, шпаклівки, склохолст',
            usage: 'Підготовка стін під фарбування або шпалери',
            colorHex: '#e8e4d8',
            imageUrl: 'gypsum-plaster.jpg',
            shape: 'slab',
            linkedCategory: 'masonry',
            composition: makeComp('Натуральний гіпс / цемент + мармуровий наповнювач', 91, 'Полімерні модифікатори', '#e8e4d8'),
          },
          {
            id: 'drywall',
            name: 'Гіпсокартонні листи (ГКЛ) та металевий профіль',
            usage: 'Швидке облицювання стін, перегородки та підвісні стелі',
            colorHex: '#d4cfc2',
            imageUrl: 'drywall.jpg',
            shape: 'pane',
            linkedCategory: 'masonry',
            composition: makeComp('Гіпсове осердя + будівельний картон', 95, 'Оцинкований профіль CD/UD', '#d4cfc2'),
          },
        ],
      },
      {
        id: 'plaster-hydro',
        title: 'Гідроізоляція вологих зон',
        items: [
          {
            id: 'wet-hydro',
            name: 'Обмазувальна полімерна/цементна гідроізоляція та стрічки',
            usage: 'Суцільна водонепроникна мембрана у ванних кімнатах і душових',
            colorHex: '#658594',
            imageUrl: 'wet-hydro.jpg',
            shape: 'pane',
            linkedCategory: 'concrete',
            composition: makeComp('Акрилова / полімерцементна дисперсія', 88, 'Мінеральні наповнювачі', '#658594'),
          },
        ],
      },
    ],
  },
  {
    id: 'paint',
    order: 9,
    title: 'Чистове внутрішнє оздоблення',
    description:
      'Фінальні декоративні покриття, текстури інтер’єру, підлоги, двері, світло та сантехніка.',
    icon: 'paint',
    groups: [
      {
        id: 'paint-walls',
        title: 'Стіни та стелі',
        items: [
          {
            id: 'interior-paints',
            name: 'Інтер’єрні фарби, шпалери та декоративна штукатурка',
            usage: 'Фінішний колір, фактура та мийна стійкість кімнат',
            colorHex: '#d8ceb8',
            imageUrl: 'interior-paints.jpg',
            shape: 'pane',
            linkedCategory: 'stone',
            composition: makeComp('Латексні / акрилові полімери та діоксид титану', 87, 'Мінеральні пігменти', '#d8ceb8'),
          },
          {
            id: 'wall-panels',
            name: 'Стінові панелі та натяжні стелі',
            usage: 'Акустичне, дерев’яне або мінімалістичне оздоблення інтер’єрів',
            colorHex: '#9c7148',
            imageUrl: 'wall-panels.jpg',
            shape: 'slab',
            linkedCategory: 'wood',
            composition: makeComp('МДФ / шпон дерева / ПВХ-плівка', 93, 'Захисний лак', '#9c7148'),
          },
        ],
      },
      {
        id: 'paint-floor',
        title: 'Підлога',
        items: [
          {
            id: 'porcelain-tile',
            name: 'Керамічна плитка та керамограніт',
            usage: 'Кухні, санвузли, коридори й зони теплої підлоги',
            colorHex: '#b8afa0',
            imageUrl: 'porcelain-tile.png',
            shape: 'slab',
            linkedCategory: 'stone',
            composition: makeComp('Каолінова глина, польовий шпат і кварц', 96, 'Високотемпературний випал 1250 °C', '#b8afa0'),
          },
          {
            id: 'parquet-laminate',
            name: 'Паркетна дошка, ламінат, SPC/LVT та ковролін',
            usage: 'Теплі житлові підлоги спалень, віталень та кабінетів',
            colorHex: '#8f5d38',
            imageUrl: 'parquet-laminate.jpg',
            shape: 'slab',
            linkedCategory: 'wood',
            composition: makeComp('Натуральний дуб / HDF-плита / мінерально-вініловий композит', 92, 'Зносостійкий лак / меламін', '#8f5d38'),
          },
        ],
      },
      {
        id: 'paint-final',
        title: 'Фінальні елементи',
        items: [
          {
            id: 'tile-grout',
            name: 'Плитковий клей, затирка для швів та герметики',
            usage: 'Фіксація плитки й естетичне герметичне заповнення швів',
            colorHex: '#c7c2b6',
            imageUrl: 'tile-grout.jpg',
            shape: 'block',
            linkedCategory: 'concrete',
            composition: makeComp('Цемент/епоксид + дрібнофракційний кварц', 90, 'Латексні та протигрибкові добавки', '#c7c2b6'),
          },
          {
            id: 'interior-doors',
            name: 'Міжкімнатні двері, розетки, світильники та сантехніка',
            usage: 'Завершення інтер’єру та повна готовність приміщення до життя',
            colorHex: '#78563a',
            imageUrl: 'interior-doors.jpg',
            shape: 'pane',
            linkedCategory: 'wood',
            composition: makeComp('Масив / санітарна порцеляна / електротехніка', 95, 'Фурнітура та латунь', '#78563a'),
          },
        ],
      },
    ],
  },
];