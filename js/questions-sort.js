// ============================================================
// questions-sort.js – Themed Sort Questions (Game 2)
// 4 tiers: easy (3-4 items, size/weight), medium (5 items, 2 criteria),
//          hard (6-7 items, indirect clues), olympic (logic ordering)
// Each question: { items, direction, theme, missionVi, missionEn, criterion }
// ============================================================

window.SortQuestions = (() => {
  function shuffle(arr) {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }
  function rnd(a, b)    { return Math.floor(Math.random() * (b - a + 1)) + a; }

  // ── THEME REGISTRY ────────────────────────────────────────────
  const THEMES = {
    // ── EASY THEMES ──────────────────────────────────────────────
    fruits: {
      icon: 'fruit_apple',
      items: [
        { emoji: 'fruit_grape', nameVi: 'Nho',    nameEn: 'Grape',       size: 2, weight: 8  },
        { emoji: 'fruit_strawberry', nameVi: 'Dâu',    nameEn: 'Strawberry',  size: 4, weight: 15 },
        { emoji: 'fruit_orange', nameVi: 'Cam',    nameEn: 'Orange',      size: 8, weight: 130 },
        { emoji: 'fruit_apple', nameVi: 'Táo',    nameEn: 'Apple',       size: 10, weight: 182 },
        { emoji: 'fruit_banana', nameVi: 'Chuối',  nameEn: 'Banana',      size: 18, weight: 118 },
        { emoji: 'fruit_pineapple', nameVi: 'Dứa',    nameEn: 'Pineapple',   size: 25, weight: 900 },
        { emoji: 'fruit_watermelon', nameVi: 'Dưa hấu', nameEn: 'Watermelon', size: 35, weight: 8000 },
      ],
      criteriaVi: 'kích cỡ (cm)', criteriaEn: 'size (cm)',
      missionVi: 'Giúp bé gấu xếp trái cây vào giỏ từ {dir}!',
      missionEn: 'Help bear arrange fruits in the basket from {dir}!'
    },
    animals: {
      icon: 'avatar_tiger',
      items: [
        { emoji: 'avatar_rabbit', nameVi: 'Thỏ',    nameEn: 'Rabbit',    size: 25, weight: 1500 },
        { emoji: 'avatar_cat', nameVi: 'Mèo',    nameEn: 'Cat',       size: 35, weight: 4000 },
        { emoji: 'avatar_fox', nameVi: 'Cáo',    nameEn: 'Fox',       size: 55, weight: 6000 },
        { emoji: 'avatar_dog', nameVi: 'Chó',    nameEn: 'Dog',       size: 70, weight: 15000 },
        { emoji: 'avatar_tiger', nameVi: 'Hổ',    nameEn: 'Tiger',     size: 180, weight: 180000 },
        { emoji: 'avatar_elephant', nameVi: 'Voi',    nameEn: 'Elephant',  size: 320, weight: 5000000 },
      ],
      criteriaVi: 'cân nặng', criteriaEn: 'weight',
      missionVi: 'Xếp hàng các con vật để chụp ảnh theo thứ tự {dir}!',
      missionEn: 'Line up animals for a photo from {dir}!'
    },
    toys: {
      icon: 'item_toy',
      items: [
        { emoji: 'item_toy', nameVi: 'Xúc xắc', nameEn: 'Dice',        size: 2, weight: 1 },
        { emoji: 'item_toy', nameVi: 'Yo-yo',   nameEn: 'Yo-yo',       size: 6, weight: 3 },
        { emoji: 'item_toy', nameVi: 'Gấu bông', nameEn: 'Teddy bear', size: 22, weight: 5 },
        { emoji: 'item_planet', nameVi: 'Đĩa bay', nameEn: 'Frisbee',  size: 28, weight: 15 },
        { emoji: 'item_vehicle', nameVi: 'Tàu hỏa', nameEn: 'Steam train',   size: 40, weight: 8 },
        { emoji: 'item_toy', nameVi: 'Cung tên', nameEn: 'Bow',        size: 65, weight: 12 },
      ],
      criteriaVi: 'kích cỡ (cm)', criteriaEn: 'size (cm)',
      missionVi: 'Giúp xếp đồ chơi vào tủ theo thứ tự {dir}!',
      missionEn: 'Arrange toys into the shelf from {dir}!'
    },
    vehicles: {
      icon: 'topic_motion',
      items: [
        { emoji: 'item_vehicle', nameVi: 'Xe trượt', nameEn: 'Scooter',    speed: 20  },
        { emoji: 'veh_bike', nameVi: 'Xe đạp',   nameEn: 'Bicycle',    speed: 30  },
        { emoji: 'item_vehicle', nameVi: 'Xe máy',   nameEn: 'Motorbike',  speed: 80  },
        { emoji: 'topic_motion', nameVi: 'Ô tô',     nameEn: 'Car',        speed: 120 },
        { emoji: 'item_vehicle', nameVi: 'Tàu cao tốc','nameEn': 'High-speed train',  speed: 300 },
        { emoji: 'veh_plane', nameVi: 'Máy bay',  nameEn: 'Airplane',   speed: 900 },
        { emoji: 'veh_rocket', nameVi: 'Tên lửa',  nameEn: 'Rocket',     speed: 28000 },
      ],
      criteriaVi: 'tốc độ (km/h)', criteriaEn: 'speed (km/h)',
      missionVi: 'Đưa các phương tiện về đúng làn đường theo tốc độ {dir}!',
      missionEn: 'Sort vehicles into the correct lane by speed {dir}!'
    },
    // ── MEDIUM THEMES ─────────────────────────────────────────────
    planets: {
      icon: 'star_full',
      items: [
        { emoji: 'item_planet',  nameVi: 'Sao Thủy',  nameEn: 'Mercury', dist: 0.39, size: 0.38 },
        { emoji: 'item_planet', nameVi: 'Sao Kim',   nameEn: 'Venus',   dist: 0.72, size: 0.95 },
        { emoji: 'globe', nameVi: 'Trái Đất',  nameEn: 'Earth',   dist: 1.00, size: 1.00 },
        { emoji: 'item_planet', nameVi: 'Sao Hỏa',   nameEn: 'Mars',    dist: 1.52, size: 0.53 },
        { emoji: 'item_planet',  nameVi: 'Sao Mộc',  nameEn: 'Jupiter', dist: 5.20, size: 11.2 },
        { emoji: 'item_planet',  nameVi: 'Sao Thổ',  nameEn: 'Saturn',  dist: 9.58, size: 9.45 },
        { emoji: 'item_planet',  nameVi: 'Sao Thiên Vương','nameEn':'Uranus', dist:19.2,size:4.0},
        { emoji: 'item_planet',  nameVi: 'Sao Hải Vương','nameEn':'Neptune',dist:30.1,size:3.88},
      ],
      criteriaVi: 'khoảng cách Mặt Trời (AU)', criteriaEn: 'distance from Sun (AU)',
      missionVi: 'Đưa các hành tinh về đúng vị trí theo khoảng cách {dir}!',
      missionEn: 'Put planets in their correct orbit by distance {dir}!'
    },
    dinosaurs: {
      icon: 'dino_velociraptor',
      items: [
        { emoji: 'dino_microraptor', nameVi: 'Microraptor', nameEn: 'Microraptor', height: 0.3, weight: 1  },
        { emoji: 'dino_velociraptor', nameVi: 'Velociraptor', nameEn: 'Velociraptor', height: 0.5, weight: 15 },
        { emoji: 'dino_iguanodon', nameVi: 'Iguanodon',   nameEn: 'Iguanodon',   height: 2.7, weight: 3500 },
        { emoji: 'dino_stegosaurus', nameVi: 'Stegosaurus', nameEn: 'Stegosaurus', height: 4,   weight: 5000 },
        { emoji: 'dino_triceratops', nameVi: 'Triceratops', nameEn: 'Triceratops', height: 3,   weight: 6500 },
        { emoji: 'dino_trex', nameVi: 'T-Rex',       nameEn: 'T-Rex',       height: 5.6, weight: 8500 },
        { emoji: 'dino_brachiosaurus', nameVi: 'Brachiosaurus','nameEn':'Brachiosaurus',height:13, weight:60000},
      ],
      criteriaVi: 'chiều cao (m)', criteriaEn: 'height (m)',
      missionVi: 'Xếp các khủng long theo chiều cao {dir} để chụp ảnh!',
      missionEn: 'Line up dinosaurs by height from {dir} for a photo!'
    },
    ocean: {
      icon: 'sea_dolphin',
      items: [
        { emoji: 'sea_shrimp', nameVi: 'Tôm',       nameEn: 'Shrimp',    depth: 5,    size: 5   },
        { emoji: 'avatar_pufferfish', nameVi: 'Cá nóc',    nameEn: 'Pufferfish', depth: 10,  size: 30  },
        { emoji: 'item_sea', nameVi: 'Cá nhiệt đới','nameEn':'Tropical fish',depth:30,size:10 },
        { emoji: 'avatar_octopus', nameVi: 'Bạch tuộc', nameEn: 'Octopus',   depth: 100,  size: 60  },
        { emoji: 'sea_whale_shark', nameVi: 'Cá mập',    nameEn: 'Shark',      depth: 375,  size: 600 },
        { emoji: 'sea_blue_whale', nameVi: 'Cá voi',    nameEn: 'Whale',      depth: 500,  size: 3000},
        { emoji: 'sea_giant_squid', nameVi: 'Mực khổng lồ','nameEn':'Giant squid',depth:600,size:1000},
      ],
      criteriaVi: 'độ sâu (m)', criteriaEn: 'depth (m)',
      missionVi: 'Theo số liệu minh họa trên thẻ, đặt các sinh vật biển về đúng tầng nước {dir}!',
      missionEn: 'Using the card values, place sea creatures at the correct water depth {dir}!'
    },
    food: {
      icon: 'topic_age',
      items: [
        { emoji: 'food_candy', nameVi: 'Kẹo',     nameEn: 'Candy',   price: 2000,  layers: 1 },
        { emoji: 'item_food', nameVi: 'Bánh quy', nameEn: 'Cookie',  price: 5000,  layers: 1 },
        { emoji: 'topic_age', nameVi: 'Cupcake',  nameEn: 'Cupcake', price: 15000, layers: 2 },
        { emoji: 'topic_age', nameVi: 'Bánh sinh nhật','nameEn':'Birthday cake',price:150000,layers:3},
        { emoji: 'item_food', nameVi: 'Bánh cupcake', nameEn: 'Cupcake',    price: 200000,layers: 4 },
        { emoji: 'food_pizza', nameVi: 'Pizza',    nameEn: 'Pizza',   price: 80000, layers: 2 },
      ],
      criteriaVi: 'giá tiền', criteriaEn: 'price',
      missionVi: 'Giúp đầu bếp xếp bánh theo giá tiền {dir}!',
      missionEn: 'Help the chef sort food by price {dir}!'
    },
    sports: {
      icon: 'trophy',
      items: [
        { emoji: 'item_sport', nameVi: 'VĐV B',    nameEn: 'Athlete B', score: 45 },
        { emoji: 'item_sport', nameVi: 'VĐV C',    nameEn: 'Athlete C', score: 62 },
        { emoji: 'item_sport', nameVi: 'VĐV D',    nameEn: 'Athlete D', score: 78 },
        { emoji: 'item_sport', nameVi: 'VĐV A',    nameEn: 'Athlete A', score: 91 },
        { emoji: 'item_sport', nameVi: 'VĐV E',    nameEn: 'Athlete E', score: 55 },
        { emoji: 'item_sport', nameVi: 'VĐV F',    nameEn: 'Athlete F', score: 83 },
      ],
      criteriaVi: 'thành tích', criteriaEn: 'score',
      missionVi: 'Xếp hạng các vận động viên theo thành tích {dir}!',
      missionEn: 'Rank athletes by their score {dir}!'
    },
    nature: {
      icon: 'item_plant',
      items: [
        { emoji: 'item_plant', nameVi: 'Hạt giống', nameEn: 'Seed',      stage: 1 },
        { emoji: 'item_plant', nameVi: 'Mầm cây',   nameEn: 'Sprout',    stage: 2 },
        { emoji: 'item_plant', nameVi: 'Cây non',   nameEn: 'Sapling',   stage: 3 },
        { emoji: 'item_plant', nameVi: 'Cây vừa',   nameEn: 'Young tree',stage: 4 },
        { emoji: 'item_plant', nameVi: 'Cây lớn',   nameEn: 'Mature tree', stage: 5 },
        { emoji: 'fruit_apple', nameVi: 'Cây ra hoa kết quả', nameEn: 'Flowering & fruiting tree', stage: 6 },
      ],
      criteriaVi: 'giai đoạn sinh trưởng', criteriaEn: 'growth stage',
      missionVi: 'Sắp xếp vòng đời của cây từ {dir}!',
      missionEn: 'Arrange the tree lifecycle from {dir}!'
    },
    // ── HARD/OLYMPIC: numeric but with theme wrapper ──────────────
    castles: {
      icon: 'castle_sun_crystal',
      items: [
        { emoji: 'castle_watchtower', nameVi: 'Nhà tranh',  nameEn: 'Hut',      power: 1  },
        { emoji: 'castle_stone_tower',  nameVi: 'Ngôi nhà',   nameEn: 'House',    power: 5  },
        { emoji: 'castle_wind_fortress',  nameVi: 'Lâu đài nhỏ','nameEn':'Small castle',power:20},
        { emoji: 'castle_bronze', nameVi: 'Đền thờ',    nameEn: 'Temple',   power: 45 },
        { emoji: 'castle_iron_stronghold',  nameVi: 'Thành lũy',  nameEn: 'Fortress', power: 78 },
        { emoji: 'castle_sun_crystal',  nameVi: 'Lâu đài Vua','nameEn':'Royal castle',power:99},
      ],
      criteriaVi: 'sức mạnh', criteriaEn: 'power',
      missionVi: 'Xếp các công trình theo sức mạnh {dir} để xây thành!',
      missionEn: 'Sort buildings by power {dir} to build the kingdom!'
    }
  };

  // ── DIFFICULTY CONFIGS ────────────────────────────────────────
  const DIFF = {
    easy: {
      themes: ['fruits', 'animals', 'toys', 'vehicles'],
      count: [3, 4],
      criterionKey: (theme) => {
        const m = { fruits: 'size', animals: 'weight', toys: 'size', vehicles: 'speed' };
        return m[theme] || 'size';
      }
    },
    medium: {
      themes: ['planets', 'dinosaurs', 'ocean', 'food', 'sports', 'nature'],
      count: [5, 5],
      criterionKey: (theme) => {
        const m = { planets:'dist', dinosaurs:'height', ocean:'depth', food:'price', sports:'score', nature:'stage' };
        return m[theme] || 'size';
      }
    },
    hard: {
      themes: ['vehicles', 'animals', 'castles', 'dinosaurs', 'planets'],
      count: [6, 7],
      criterionKey: (theme) => {
        const m = { vehicles:'speed', animals:'weight', castles:'power', dinosaurs:'weight', planets:'size' };
        return m[theme] || 'size';
      }
    },
    olympic: {
      themes: ['vehicles', 'animals', 'ocean', 'planets', 'dinosaurs'],
      count: [7, 8],
      criterionKey: (theme) => {
        const m = { vehicles:'speed', animals:'weight', ocean:'size', planets:'dist', dinosaurs:'weight' };
        return m[theme] || 'size';
      }
    }
  };

  // ── TRANSITIVE LOGIC PUZZLES (Bậc 3 · Nâng cao) ─────────────────
  const LOGIC_CAST = [
    { emoji: 'avatar_cat',    nameVi: 'Mèo',   nameEn: 'Cat' },
    { emoji: 'avatar_dog',    nameVi: 'Chó',   nameEn: 'Dog' },
    { emoji: 'avatar_rabbit', nameVi: 'Thỏ',   nameEn: 'Rabbit' },
    { emoji: 'avatar_fox',    nameVi: 'Cáo',   nameEn: 'Fox' },
    { emoji: 'avatar_tiger',  nameVi: 'Hổ',    nameEn: 'Tiger' },
    { emoji: 'avatar_panda',  nameVi: 'Gấu trúc', nameEn: 'Panda' }
  ];

  const TRANSITIVE_AXES = [
    { key: 'height', adjMoreVi: 'cao hơn', adjLessVi: 'thấp hơn', adjMoreEn: 'taller than', adjLessEn: 'shorter than', dirAscVi: 'thấp nhất → cao nhất', dirAscEn: 'shortest → tallest', dirDescVi: 'cao nhất → thấp nhất', dirDescEn: 'tallest → shortest', icon: 'topic_measure' },
    { key: 'weight', adjMoreVi: 'nặng hơn', adjLessVi: 'nhẹ hơn', adjMoreEn: 'heavier than', adjLessEn: 'lighter than', dirAscVi: 'nhẹ nhất → nặng nhất', dirAscEn: 'lightest → heaviest', dirDescVi: 'nặng nhất → nhẹ nhất', dirDescEn: 'heaviest → lightest', icon: 'topic_measure' },
    { key: 'time',   adjMoreVi: 'mất nhiều thời gian hơn', adjLessVi: 'nhanh hơn', adjMoreEn: 'slower (takes longer) than', adjLessEn: 'faster (takes less time) than', dirAscVi: 'nhanh nhất → lâu nhất', dirAscEn: 'fastest → longest time', dirDescVi: 'lâu nhất → nhanh nhất', dirDescEn: 'longest time → fastest', icon: 'topic_time' },
    { key: 'speed',  adjMoreVi: 'chạy nhanh hơn', adjLessVi: 'chạy chậm hơn', adjMoreEn: 'faster than', adjLessEn: 'slower than', dirAscVi: 'chậm nhất → nhanh nhất', dirAscEn: 'slowest → fastest', dirDescVi: 'nhanh nhất → chậm nhất', dirDescEn: 'fastest → slowest', icon: 'topic_motion' }
  ];

  // Legacy helper kept for reference (not called by buildTierBank; superseded by makeTransitiveScenario)
  function buildTransitivePuzzle(level = 1) {
    const count = level <= 3 ? 3 : 4;
    const cast = shuffle(LOGIC_CAST).slice(0, count); // ordered ascending: cast[0] < cast[1] < cast[2] (< cast[3])
    const axis = TRANSITIVE_AXES[rnd(0, TRANSITIVE_AXES.length - 1)];
    const direction = Math.random() < 0.5 ? 'asc' : 'desc';

    let cluesVi = [];
    let cluesEn = [];
    if (count === 3) {
      // Unique order: cast[0] < cast[1] < cast[2]
      cluesVi = [
        `${cast[0].nameVi} ${axis.adjLessVi} ${cast[1].nameVi}`,
        `${cast[2].nameVi} ${axis.adjMoreVi} ${cast[1].nameVi}`
      ];
      cluesEn = [
        `${cast[0].nameEn} is ${axis.adjLessEn} ${cast[1].nameEn}`,
        `${cast[2].nameEn} is ${axis.adjMoreEn} ${cast[1].nameEn}`
      ];
    } else {
      // Unique order: cast[0] < cast[1] < cast[2] < cast[3]
      cluesVi = [
        `${cast[1].nameVi} ${axis.adjMoreVi} ${cast[0].nameVi}`,
        `${cast[2].nameVi} ${axis.adjMoreVi} ${cast[1].nameVi}`,
        `${cast[3].nameVi} ${axis.adjMoreVi} ${cast[2].nameVi}`
      ];
      cluesEn = [
        `${cast[1].nameEn} is ${axis.adjMoreEn} ${cast[0].nameEn}`,
        `${cast[2].nameEn} is ${axis.adjMoreEn} ${cast[1].nameEn}`,
        `${cast[3].nameEn} is ${axis.adjMoreEn} ${cast[2].nameEn}`
      ];
      // Shuffle clue order so child must chain them
      const orderIdx = shuffle([0, 1, 2]);
      cluesVi = orderIdx.map(i => cluesVi[i]);
      cluesEn = orderIdx.map(i => cluesEn[i]);
    }

    const items = cast.map((c, idx) => ({
      emoji: c.emoji,
      nameVi: c.nameVi,
      nameEn: c.nameEn,
      value: idx + 1,
      num: idx + 1,
      display: c.emoji,
      criterionValue: idx + 1,
      theme: 'logic'
    }));

    const dirTextVi = direction === 'asc' ? axis.dirAscVi : axis.dirDescVi;
    const dirTextEn = direction === 'asc' ? axis.dirAscEn : axis.dirDescEn;
    const band = count === 3 ? [1, 3] : [4, 9];

    return {
      items: shuffle(items),
      direction,
      theme: 'logic',
      themeIcon: axis.icon,
      criteriaVi: dirTextVi,
      criteriaEn: dirTextEn,
      missionVi: `Trong trò chơi giả định (${dirTextVi}): ${cluesVi.join('; ')}.`,
      missionEn: `In this pretend puzzle (${dirTextEn}): ${cluesEn.join('; ')}.`,
      type: 'logic_transitive',
      skill: count === 3 ? 'transitive_3' : 'transitive_4',
      levelBand: band,
      sig: `tr_${axis.key}_${direction}_${cast.map(c => c.nameEn).join('-')}`
    };
  }

  // ── DETERMINISTIC PRNG FOR REPRODUCIBLE FINITE BANK ───────────
  function createRng(seed) {
    let a = seed >>> 0;
    return function() {
      a = (a + 0x6D2B79F5) >>> 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function seededRnd(rng, a, b) { return Math.floor(rng() * (b - a + 1)) + a; }
  function seededShuffle(rng, arr) {
    const out = [...arr];
    for (let i = out.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      [out[i], out[j]] = [out[j], out[i]];
    }
    return out;
  }

  function makeTransitiveScenario(rng, count, axis, direction, mixedClues, band) {
    const cast = seededShuffle(rng, LOGIC_CAST).slice(0, count);
    let cluesVi = [], cluesEn = [];
    if (count === 3) {
      if (mixedClues) {
        cluesVi = [
          `${cast[1].nameVi} ${axis.adjMoreVi} ${cast[0].nameVi}`,
          `${cast[1].nameVi} ${axis.adjLessVi} ${cast[2].nameVi}`
        ];
        cluesEn = [
          `${cast[1].nameEn} is ${axis.adjMoreEn} ${cast[0].nameEn}`,
          `${cast[1].nameEn} is ${axis.adjLessEn} ${cast[2].nameEn}`
        ];
      } else {
        cluesVi = [
          `${cast[0].nameVi} ${axis.adjLessVi} ${cast[1].nameVi}`,
          `${cast[2].nameVi} ${axis.adjMoreVi} ${cast[1].nameVi}`
        ];
        cluesEn = [
          `${cast[0].nameEn} is ${axis.adjLessEn} ${cast[1].nameEn}`,
          `${cast[2].nameEn} is ${axis.adjMoreEn} ${cast[1].nameEn}`
        ];
      }
    } else {
      const rawVi = mixedClues ? [
        `${cast[0].nameVi} ${axis.adjLessVi} ${cast[1].nameVi}`,
        `${cast[2].nameVi} ${axis.adjMoreVi} ${cast[1].nameVi}`,
        `${cast[2].nameVi} ${axis.adjLessVi} ${cast[3].nameVi}`
      ] : [
        `${cast[1].nameVi} ${axis.adjMoreVi} ${cast[0].nameVi}`,
        `${cast[2].nameVi} ${axis.adjMoreVi} ${cast[1].nameVi}`,
        `${cast[3].nameVi} ${axis.adjMoreVi} ${cast[2].nameVi}`
      ];
      const rawEn = mixedClues ? [
        `${cast[0].nameEn} is ${axis.adjLessEn} ${cast[1].nameEn}`,
        `${cast[2].nameEn} is ${axis.adjMoreEn} ${cast[1].nameEn}`,
        `${cast[2].nameEn} is ${axis.adjLessEn} ${cast[3].nameEn}`
      ] : [
        `${cast[1].nameEn} is ${axis.adjMoreEn} ${cast[0].nameEn}`,
        `${cast[2].nameEn} is ${axis.adjMoreEn} ${cast[1].nameEn}`,
        `${cast[3].nameEn} is ${axis.adjMoreEn} ${cast[2].nameEn}`
      ];
      const orderIdx = seededShuffle(rng, [0, 1, 2]);
      cluesVi = orderIdx.map(i => rawVi[i]);
      cluesEn = orderIdx.map(i => rawEn[i]);
    }
    const items = cast.map((c, idx) => ({
      emoji: c.emoji, nameVi: c.nameVi, nameEn: c.nameEn,
      value: idx + 1, num: idx + 1, display: c.emoji, criterionValue: idx + 1, theme: 'logic'
    }));
    const dirTextVi = direction === 'asc' ? axis.dirAscVi : axis.dirDescVi;
    const dirTextEn = direction === 'asc' ? axis.dirAscEn : axis.dirDescEn;
    const skill = mixedClues ? 'transitive_mixed' : (count === 3 ? 'transitive_3' : 'transitive_4');
    return {
      items, direction, theme: 'logic', themeIcon: axis.icon,
      criteriaVi: dirTextVi, criteriaEn: dirTextEn,
      missionVi: `Trong trò chơi giả định (${dirTextVi}): ${cluesVi.join('; ')}.`,
      missionEn: `In this pretend puzzle (${dirTextEn}): ${cluesEn.join('; ')}.`,
      type: 'logic_transitive', skill, skillId: skill, levelBand: band,
      sig: `tr_${skill}_${axis.key}_${direction}_${cast.map(c => c.nameEn).join('-')}`
    };
  }

  const PAIR_ATTRS = [
    { vi: 'áo đỏ', en: 'red shirt' },
    { vi: 'Áo xanh', en: 'Blue shirt' },
    { vi: 'Áo vàng', en: 'Yellow shirt' },
    { vi: 'Áo tím', en: 'Purple shirt' }
  ];

  function makeConstraintScenario(rng, patternType, band) {
    const cast = seededShuffle(rng, LOGIC_CAST).slice(0, 4);
    const [p1, p2, p3, p4] = cast;
    const attrs = seededShuffle(rng, PAIR_ATTRS);
    let missionVi = '', missionEn = '';
    if (patternType === 0) {
      missionVi = `Xếp hàng từ trái sang phải (1→4): ${p2.nameVi} đứng ngay sau ${p1.nameVi}; ${p4.nameVi} đứng cuối hàng; ${p3.nameVi} đứng giữa ${p2.nameVi} và ${p4.nameVi}.`;
      missionEn = `Line up left to right (1→4): ${p2.nameEn} is right after ${p1.nameEn}; ${p4.nameEn} is last; ${p3.nameEn} is between ${p2.nameEn} and ${p4.nameEn}.`;
    } else if (patternType === 1) {
      missionVi = `Xếp hàng (1→4): ${p1.nameVi} đứng đầu tiên; ${p4.nameVi} đứng sau ${p3.nameVi} nhưng ${p2.nameVi} không đứng cạnh ${p4.nameVi}.`;
      missionEn = `Line up (1→4): ${p1.nameEn} is first; ${p4.nameEn} is after ${p3.nameEn}, and ${p2.nameEn} is not next to ${p4.nameEn}.`;
    } else if (patternType === 2) {
      missionVi = `Lịch trực nhật (1→4): ${p4.nameVi} trực sau cùng; ${p2.nameVi} không trực đầu tiên nhưng trực trước ${p3.nameVi}.`;
      missionEn = `Duty schedule (1→4): ${p4.nameEn} is last; ${p2.nameEn} is not first but goes before ${p3.nameEn}.`;
    } else if (patternType === 3) {
      missionVi = `Ghép cặp & xếp chỗ (1→4): ${p1.nameVi} mặc ${attrs[0].vi}, ${p3.nameVi} mặc ${attrs[2].vi}; bạn mặc ${attrs[0].vi} ngồi đầu tiên; ${p4.nameVi} ngồi cuối; ${p2.nameVi} ngồi ngay trước bạn mặc ${attrs[2].vi}.`;
      missionEn = `Pair & seat (1→4): ${p1.nameEn} wears ${attrs[0].en}, ${p3.nameEn} wears ${attrs[2].en}; the friend in ${attrs[0].en} sits first; ${p4.nameEn} sits last; ${p2.nameEn} sits right before the friend in ${attrs[2].en}.`;
    } else if (patternType === 4) {
      missionVi = `Xếp chỗ (1→4): ${p4.nameVi} ngồi cuối cùng; ${p3.nameVi} ngồi ngay trước ${p4.nameVi}; ${p1.nameVi} ngồi đầu tiên trước ${p2.nameVi}.`;
      missionEn = `Seat order (1→4): ${p4.nameEn} sits last; ${p3.nameEn} sits right before ${p4.nameEn}; ${p1.nameEn} sits first before ${p2.nameEn}.`;
    } else if (patternType === 5) {
      missionVi = `Xếp hàng thi đấu (1→4): ${p1.nameVi} không ở vị trí 2, 3 hay 4; ${p2.nameVi} đứng ngay sau ${p1.nameVi}; ${p4.nameVi} đứng sau ${p3.nameVi}.`;
      missionEn = `Race lineup (1→4): ${p1.nameEn} is not in spot 2, 3, or 4; ${p2.nameEn} is right after ${p1.nameEn}; ${p4.nameEn} is after ${p3.nameEn}.`;
    } else if (patternType === 6) {
      missionVi = `Ghép màu áo & xếp hàng (1→4): ${p1.nameVi} mặc ${attrs[0].vi}, ${p2.nameVi} mặc ${attrs[1].vi}; bạn mặc ${attrs[0].vi} đứng đầu; ${p4.nameVi} đứng cuối; ${p3.nameVi} đứng giữa ${p2.nameVi} và ${p4.nameVi}.`;
      missionEn = `Shirt pairing (1→4): ${p1.nameEn} wears ${attrs[0].en}, ${p2.nameEn} wears ${attrs[1].en}; the friend in ${attrs[0].en} is first; ${p4.nameEn} is last; ${p3.nameEn} is between ${p2.nameEn} and ${p4.nameEn}.`;
    } else {
      missionVi = `Xếp bàn học (1→4): ${p1.nameVi} ngồi đầu bàn; ${p2.nameVi} ngồi cạnh ${p1.nameVi}; ${p3.nameVi} ngồi trước ${p4.nameVi}.`;
      missionEn = `Desk order (1→4): ${p1.nameEn} sits first; ${p2.nameEn} sits next to ${p1.nameEn}; ${p3.nameEn} sits before ${p4.nameEn}.`;
    }
    const items = cast.map((c, idx) => ({
      emoji: c.emoji, nameVi: c.nameVi, nameEn: c.nameEn,
      value: idx + 1, num: idx + 1, display: c.emoji, criterionValue: idx + 1, theme: 'logic'
    }));
    const skill = `constraint_p${patternType}`;
    return {
      items, direction: 'asc', theme: 'logic', themeIcon: 'trophy',
      criteriaVi: 'Thứ tự 1 → 4', criteriaEn: 'Order 1 → 4',
      missionVi, missionEn, type: 'logic_constraint', skill, skillId: skill, levelBand: band,
      sig: `cn_p${patternType}_${cast.map(c => c.nameEn).join('-')}_${patternType === 3 || patternType === 6 ? attrs[0].en : 'base'}`
    };
  }

  function makeMathScenario(rng, grade, band, direction, opMode) {
    const diff = DIFF[grade] || DIFF.easy;
    const [minC, maxC] = diff.count;
    const count = band[0] === 1 ? minC : (band[0] === 7 ? maxC : seededRnd(rng, minC, maxC));
    const items = [];
    const usedVals = new Set();
    let guard = 0;
    while (items.length < count && guard < 120) {
      guard++;
      let a, b, c, op, val, expr;
      if (grade === 'easy') {
        op = opMode === 'add' ? '+' : (opMode === 'sub' ? '-' : (rng() < 0.5 ? '+' : '-'));
        const cap = band[0] === 1 ? 15 : (band[0] === 4 ? 25 : 45);
        if (op === '+') { a = seededRnd(rng, 1, cap); b = seededRnd(rng, 1, cap); val = a + b; }
        else { a = seededRnd(rng, 8, cap); b = seededRnd(rng, 1, a - 1); val = a - b; }
        expr = `${a} ${op} ${b}`;
      } else if (grade === 'medium') {
        op = opMode === 'mul' ? '*' : (opMode === 'addsub' ? (rng() < 0.5 ? '+' : '-') : ['+', '-', '*'][seededRnd(rng, 0, 2)]);
        if (op === '+') { a = seededRnd(rng, 20, 120); b = seededRnd(rng, 10, 60); val = a + b; }
        else if (op === '-') { a = seededRnd(rng, 50, 160); b = seededRnd(rng, 10, a - 1); val = a - b; }
        else { a = seededRnd(rng, 2, 11); b = seededRnd(rng, 2, 10); val = a * b; }
        expr = `${a} ${op === '*' ? '×' : op} ${b}`;
      } else if (grade === 'hard') {
        op = opMode === 'div' ? '/' : ['+', '-', '*', '/'][seededRnd(rng, 0, 3)];
        if (op === '+') { a = seededRnd(rng, 100, 450); b = seededRnd(rng, 40, 220); val = a + b; }
        else if (op === '-') { a = seededRnd(rng, 200, 500); b = seededRnd(rng, 40, a - 1); val = a - b; }
        else if (op === '*') { a = seededRnd(rng, 6, 22); b = seededRnd(rng, 4, 15); val = a * b; }
        else { b = seededRnd(rng, 2, 12); val = seededRnd(rng, 6, 25); a = b * val; }
        expr = `${a} ${op === '*' ? '×' : (op === '/' ? '÷' : op)} ${b}`;
      } else {
        // olympic two-step expressions
        const kind = seededRnd(rng, 0, 1);
        a = seededRnd(rng, 3, 12); b = seededRnd(rng, 2, 10); c = seededRnd(rng, 1, 15);
        if (kind === 0) { val = a * b + c; expr = `${a} × ${b} + ${c}`; }
        else { val = a * b - Math.min(c, a * b - 1); expr = `${a} × ${b} − ${Math.min(c, a * b - 1)}`; }
      }
      if (!usedVals.has(val)) {
        usedVals.add(val);
        items.push({ emoji: 'abacus', nameVi: expr, nameEn: expr, value: val, num: val, display: expr, criterionValue: val, theme: 'math' });
      }
    }
    const dirVi = direction === 'asc' ? 'nhỏ đến lớn' : 'lớn đến nhỏ';
    const dirEn = direction === 'asc' ? 'smallest to largest' : 'largest to smallest';
    const skill = `math_${grade}_${opMode}`;
    return {
      items, direction, theme: 'math', themeIcon: 'numbers',
      criteriaVi: 'giá trị', criteriaEn: 'value',
      missionVi: `Sắp xếp các phép tính theo kết quả từ ${dirVi}!`,
      missionEn: `Sort the expressions by result from ${dirEn}!`,
      type: 'math', skill, skillId: skill, levelBand: band,
      sig: `math_${grade}_${opMode}_${direction}_${items.map(it => it.num).sort((x, y) => x - y).join(',')}`
    };
  }

  const CRITERIA_META = {
    'dinosaurs:weight': {
      criteriaVi: 'cân nặng (kg)', criteriaEn: 'weight (kg)',
      missionVi: 'Xếp các khủng long theo cân nặng từ {dir}!',
      missionEn: 'Line up dinosaurs by weight from {dir}!'
    },
    'planets:size': {
      criteriaVi: 'kích thước (so với Trái Đất)', criteriaEn: 'relative size (Earth = 1)',
      missionVi: 'Xếp các hành tinh theo kích thước từ {dir}!',
      missionEn: 'Sort planets by size from {dir}!'
    },
    'ocean:size': {
      criteriaVi: 'kích thước (cm)', criteriaEn: 'size (cm)',
      missionVi: 'Xếp các sinh vật biển theo kích thước từ {dir}!',
      missionEn: 'Sort sea creatures by size from {dir}!'
    }
  };

  function makeThemedScenario(rng, grade, themeName, direction, band) {
    const diff = DIFF[grade] || DIFF.easy;
    const theme = THEMES[themeName];
    const [minC, maxC] = diff.count;
    const count = Math.min(theme.items.length, band[0] === 1 ? minC : (band[0] === 7 ? maxC : seededRnd(rng, minC, maxC)));
    const criterionKey = diff.criterionKey(themeName);
    const meta = CRITERIA_META[`${themeName}:${criterionKey}`] || theme;
    const selected = seededShuffle(rng, theme.items).slice(0, count);
    const items = selected.map(obj => ({
      emoji: obj.emoji, nameVi: obj.nameVi, nameEn: obj.nameEn,
      value: obj[criterionKey] ?? obj.size ?? obj.stage ?? 1,
      num: obj[criterionKey] ?? obj.size ?? obj.stage ?? 1,
      display: obj.emoji, criterionValue: obj[criterionKey] ?? 1, theme: themeName
    }));
    const dirVi = direction === 'asc' ? 'nhỏ đến lớn' : 'lớn đến nhỏ';
    const dirEn = direction === 'asc' ? 'smallest to largest' : 'largest to smallest';
    const skill = `themed_${themeName}_${criterionKey}`;
    return {
      items, direction, theme: themeName, themeIcon: theme.icon,
      criteriaVi: meta.criteriaVi, criteriaEn: meta.criteriaEn,
      missionVi: meta.missionVi.replace('{dir}', dirVi),
      missionEn: meta.missionEn.replace('{dir}', dirEn),
      type: 'themed', skill, skillId: skill, levelBand: band,
      sig: `th_${grade}_${themeName}_${criterionKey}_${direction}_${items.map(it => it.num).sort((x, y) => x - y).join(',')}`
    };
  }

  function buildTierBank(grade) {
    const seeds = { easy: 202601, medium: 202602, hard: 202603, olympic: 202604 };
    const rng = createRng(seeds[grade] || 202601);
    const bank = [];
    const seen = new Set();
    const bands = [[1, 3], [4, 6], [7, 9]];
    const pushUnique = (q) => {
      if (!q || !q.items || q.items.length < 3 || seen.has(q.sig)) return false;
      seen.add(q.sig);
      q.id = `q2_${grade}_${bank.length + 1}`;
      bank.push(q);
      return true;
    };

    if (grade === 'easy') {
      const themes = DIFF.easy.themes;
      let tries = 0;
      while (bank.filter(q => q.type === 'themed').length < 160 && tries < 2500) {
        tries++;
        const band = bands[tries % 3];
        pushUnique(makeThemedScenario(rng, 'easy', themes[tries % themes.length], tries % 2 === 0 ? 'asc' : 'desc', band));
      }
      const ops = ['add', 'sub', 'mix'];
      tries = 0;
      while (bank.length < 300 && tries < 2500) {
        tries++;
        const band = bands[tries % 3];
        pushUnique(makeMathScenario(rng, 'easy', band, tries % 2 === 0 ? 'asc' : 'desc', ops[tries % ops.length]));
      }
    } else if (grade === 'medium') {
      const themes = DIFF.medium.themes;
      let tries = 0;
      while (bank.filter(q => q.type === 'themed').length < 150 && tries < 2500) {
        tries++;
        const band = bands[tries % 3];
        pushUnique(makeThemedScenario(rng, 'medium', themes[tries % themes.length], tries % 2 === 0 ? 'asc' : 'desc', band));
      }
      const ops = ['addsub', 'mul', 'mix'];
      tries = 0;
      while (bank.length < 300 && tries < 2500) {
        tries++;
        const band = bands[tries % 3];
        pushUnique(makeMathScenario(rng, 'medium', band, tries % 2 === 0 ? 'asc' : 'desc', ops[tries % ops.length]));
      }
    } else if (grade === 'hard') {
      let tries = 0;
      while (bank.filter(q => q.type === 'logic_transitive').length < 160 && tries < 3000) {
        tries++;
        const band = bands[tries % 3];
        const count = band[0] === 1 ? 3 : 4;
        const axis = TRANSITIVE_AXES[tries % TRANSITIVE_AXES.length];
        const mixed = tries % 3 === 0;
        pushUnique(makeTransitiveScenario(rng, count, axis, tries % 2 === 0 ? 'asc' : 'desc', mixed, band));
      }
      const themes = DIFF.hard.themes;
      tries = 0;
      while (bank.filter(q => q.type === 'themed').length < 60 && tries < 2000) {
        tries++;
        const band = bands[tries % 3];
        pushUnique(makeThemedScenario(rng, 'hard', themes[tries % themes.length], tries % 2 === 0 ? 'asc' : 'desc', band));
      }
      const ops = ['div', '4ops'];
      tries = 0;
      while (bank.length < 300 && tries < 2500) {
        tries++;
        const band = bands[tries % 3];
        pushUnique(makeMathScenario(rng, 'hard', band, tries % 2 === 0 ? 'asc' : 'desc', ops[tries % ops.length]));
      }
    } else {
      let tries = 0;
      while (bank.filter(q => q.type === 'logic_constraint').length < 180 && tries < 4000) {
        tries++;
        const pType = tries % 8;
        // Re-calibrated bands: simpler direct anchors (P0, P5, P7) in L1-3; paired/chained (P2, P3, P4) in L4-6; complex (P1, P6) in L7-9
        const band = (pType === 0 || pType === 5 || pType === 7)
          ? [1, 3]
          : (pType === 2 || pType === 3 || pType === 4)
            ? [4, 6]
            : [7, 9];
        pushUnique(makeConstraintScenario(rng, pType, band));
      }
      tries = 0;
      while (bank.filter(q => q.type === 'logic_transitive').length < 60 && tries < 2000) {
        tries++;
        const band = bands[tries % 3];
        const axis = TRANSITIVE_AXES[tries % TRANSITIVE_AXES.length];
        pushUnique(makeTransitiveScenario(rng, 4, axis, tries % 2 === 0 ? 'asc' : 'desc', true, band));
      }
      tries = 0;
      while (bank.length < 300 && tries < 2500) {
        tries++;
        const band = bands[tries % 3];
        pushUnique(makeMathScenario(rng, 'olympic', band, tries % 2 === 0 ? 'asc' : 'desc', 'twostep'));
      }
    }
    return bank;
  }

  const BANK = {
    easy: buildTierBank('easy'),
    medium: buildTierBank('medium'),
    hard: buildTierBank('hard'),
    olympic: buildTierBank('olympic')
  };

  const _filterStats = { fallbacks: 0, thinPools: [] };

  function pickStratifiedBySkill(pool, count, keyFn) {
    const buckets = new Map();
    for (const q of pool) {
      const k = keyFn(q) || 'general';
      if (!buckets.has(k)) buckets.set(k, []);
      buckets.get(k).push(q);
    }
    const groups = shuffle(Array.from(buckets.values()).map(g => shuffle(g)));
    const usedCounts = new Map();
    const usedItemSets = new Set();
    const result = [];
    let round = 0;
    while (result.length < count) {
      let added = false;
      for (const g of groups) {
        if (round < g.length) {
          const cand = g[round];
          const k = keyFn(cand) || 'general';
          const invSet = (cand.items || []).map(i => `${i.nameEn}:${i.num}`).sort().join(',');
          if ((usedCounts.get(k) || 0) < 2 && !usedItemSets.has(invSet)) {
            result.push(cand);
            usedCounts.set(k, (usedCounts.get(k) || 0) + 1);
            usedItemSets.add(invSet);
            added = true;
            if (result.length >= count) break;
          }
        }
      }
      if (!added) break;
      round++;
    }
    return result;
  }

  // ── PUBLIC API ────────────────────────────────────────────────
  function getRandom(grade, count, level = 1) {
    const g = grade === 'olympic' ? 'olympic' : (BANK[grade] ? grade : 'easy');
    const rawPool = BANK[g];
    let selected;
    if (level >= 1 && level <= 9) {
      let pool = rawPool.filter(q => Array.isArray(q.levelBand) && level >= q.levelBand[0] && level <= q.levelBand[1]);
      if (pool.length < Math.min(count, 10)) {
        _filterStats.fallbacks++;
        const lo = Math.max(1, level - 1);
        const hi = Math.min(9, level + 1);
        const adj = rawPool.filter(q => Array.isArray(q.levelBand) && ((lo >= q.levelBand[0] && lo <= q.levelBand[1]) || (hi >= q.levelBand[0] && hi <= q.levelBand[1])));
        const seen = new Set(pool);
        for (const q of shuffle(adj)) {
          if (!seen.has(q)) { seen.add(q); pool.push(q); }
          if (pool.length >= Math.min(count, 10)) break;
        }
        if (pool.length < 10) _filterStats.thinPools.push({ mod: 'Q2', grade: g, level, count: pool.length });
      }
      selected = shuffle(pool).slice(0, Math.min(count, pool.length));
    } else {
      selected = pickStratifiedBySkill(rawPool, Math.min(count, rawPool.length), q => q.skillId || q.theme || q.type);
    }
    return selected.map(q => ({
      ...q,
      items: shuffle(q.items)
    }));
  }

  function getFilterStats() { return _filterStats; }

  function getAll(grade) {
    if (grade && BANK[grade]) return BANK[grade];
    return {
      easy: BANK.easy,
      medium: BANK.medium,
      hard: BANK.hard,
      olympic: BANK.olympic,
      total: BANK.easy.length + BANK.medium.length + BANK.hard.length + BANK.olympic.length
    };
  }

  function getStats() {
    const stats = { total: 0, tiers: {} };
    Object.keys(BANK).forEach(t => {
      const skills = new Set(BANK[t].map(q => q.skillId));
      stats.tiers[t] = { count: BANK[t].length, distinctSkills: skills.size };
      stats.total += BANK[t].length;
    });
    return stats;
  }

  return { getRandom, getAll, getStats, getFilterStats };
})();

console.log('[SortQuestions] Themed sort loaded ✓', SortQuestions.getStats().total, 'scenarios');
