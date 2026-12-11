// ============================================================
// questions-sort.js – Themed Sort Questions (Game 2)
// 4 tiers: easy (3-4 items, size/weight), medium (5 items, 2 criteria),
//          hard (6-7 items, indirect clues), olympic (logic ordering)
// Each question: { items, direction, theme, missionVi, missionEn, criterion }
// ============================================================

window.SortQuestions = (() => {
  function shuffle(arr) { return [...arr].sort(() => Math.random() - 0.5); }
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
        { emoji: 'item_animal', nameVi: 'Voi',    nameEn: 'Elephant',  size: 320, weight: 5000000 },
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
        { emoji: 'item_vehicle', nameVi: 'Tàu hỏa', nameEn: 'Train',   size: 40, weight: 8 },
        { emoji: 'item_toy', nameVi: 'Bắn cung', nameEn: 'Bow',        size: 65, weight: 12 },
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
        { emoji: 'item_vehicle', nameVi: 'Tàu cao tốc','nameEn': 'Train',  speed: 300 },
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
        { emoji: '♆',  nameVi: 'Sao Hải Vương','nameEn':'Neptune',dist:30.1,size:3.88},
      ],
      criteriaVi: 'khoảng cách Mặt Trời (AU)', criteriaEn: 'distance from Sun (AU)',
      missionVi: 'Đưa các hành tinh về đúng vị trí theo khoảng cách {dir}!',
      missionEn: 'Put planets in their correct orbit by distance {dir}!'
    },
    dinosaurs: {
      icon: 'item_dino',
      items: [
        { emoji: 'item_dino', nameVi: 'Microraptor', nameEn: 'Microraptor', height: 0.3, weight: 1  },
        { emoji: 'item_dino', nameVi: 'Velociraptor', nameEn: 'Velociraptor', height: 0.5, weight: 15 },
        { emoji: 'item_dino', nameVi: 'Iguanodon',   nameEn: 'Iguanodon',   height: 2.7, weight: 3500 },
        { emoji: 'item_dino', nameVi: 'Stegosaurus', nameEn: 'Stegosaurus', height: 4,   weight: 5000 },
        { emoji: 'item_dino', nameVi: 'Triceratops', nameEn: 'Triceratops', height: 3,   weight: 9000 },
        { emoji: 'item_dino', nameVi: 'T-Rex',       nameEn: 'T-Rex',       height: 5.6, weight: 8000 },
        { emoji: 'item_dino', nameVi: 'Brachiosaurus','nameEn':'Brachiosaurus',height:13, weight:60000},
      ],
      criteriaVi: 'chiều cao (m)', criteriaEn: 'height (m)',
      missionVi: 'Xếp các khủng long từ thấp đến cao để chụp ảnh {dir}!',
      missionEn: 'Line up dinosaurs from {dir} for a photo!'
    },
    ocean: {
      icon: 'item_sea',
      items: [
        { emoji: 'item_sea', nameVi: 'Tôm',       nameEn: 'Shrimp',    depth: 5,    size: 5   },
        { emoji: 'item_sea', nameVi: 'Cá nóc',    nameEn: 'Pufferfish', depth: 10,  size: 30  },
        { emoji: 'item_sea', nameVi: 'Cá nhiệt đới','nameEn':'Tropical fish',depth:30,size:10 },
        { emoji: 'item_sea', nameVi: 'Bạch tuộc', nameEn: 'Octopus',   depth: 100,  size: 60  },
        { emoji: 'item_sea', nameVi: 'Cá mập',    nameEn: 'Shark',      depth: 375,  size: 600 },
        { emoji: 'item_sea', nameVi: 'Cá voi',    nameEn: 'Whale',      depth: 500,  size: 3000},
        { emoji: 'item_sea', nameVi: 'Mực khổng lồ','nameEn':'Giant squid',depth:600,size:1000},
      ],
      criteriaVi: 'độ sâu (m)', criteriaEn: 'depth (m)',
      missionVi: 'Đặt các sinh vật biển về đúng tầng nước {dir}!',
      missionEn: 'Place sea creatures at the correct water depth {dir}!'
    },
    food: {
      icon: 'topic_age',
      items: [
        { emoji: 'food_candy', nameVi: 'Kẹo',     nameEn: 'Candy',   price: 2000,  layers: 1 },
        { emoji: 'item_food', nameVi: 'Bánh quy', nameEn: 'Cookie',  price: 5000,  layers: 1 },
        { emoji: 'topic_age', nameVi: 'Cupcake',  nameEn: 'Cupcake', price: 15000, layers: 2 },
        { emoji: 'topic_age', nameVi: 'Bánh sinh nhật','nameEn':'Birthday cake',price:150000,layers:3},
        { emoji: 'topic_age', nameVi: 'Bánh kem', nameEn: 'Cake',    price: 200000,layers: 4 },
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
        { emoji: 'item_plant', nameVi: 'Cây nhỏ',   nameEn: 'Young tree',stage: 4 },
        { emoji: 'item_plant', nameVi: 'Cây lớn',   nameEn: 'Full tree', stage: 5 },
        { emoji: 'fruit_apple', nameVi: 'Cây ra hoa kết quả', nameEn: 'Flowering & fruiting tree', stage: 6 },
      ],
      criteriaVi: 'giai đoạn sinh trưởng', criteriaEn: 'growth stage',
      missionVi: 'Sắp xếp vòng đời của cây từ {dir}!',
      missionEn: 'Arrange the tree lifecycle from {dir}!'
    },
    // ── HARD/OLYMPIC: numeric but with theme wrapper ──────────────
    castles: {
      icon: 'item_building',
      items: [
        { emoji: 'item_building', nameVi: 'Nhà tranh',  nameEn: 'Hut',      power: 1  },
        { emoji: 'bld_house',  nameVi: 'Ngôi nhà',   nameEn: 'House',    power: 5  },
        { emoji: 'item_building',  nameVi: 'Lâu đài nhỏ','nameEn':'Small castle',power:20},
        { emoji: 'item_building', nameVi: 'Đền thờ',    nameEn: 'Temple',   power: 45 },
        { emoji: 'item_building',  nameVi: 'Thành lũy',  nameEn: 'Fortress', power: 78 },
        { emoji: 'trophy',  nameVi: 'Lâu đài Vua','nameEn':'Royal castle',power:99},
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
    { emoji: 'avatar_panda',  nameVi: 'Gấu',   nameEn: 'Bear' }
  ];

  const TRANSITIVE_AXES = [
    { key: 'height', adjMoreVi: 'cao hơn', adjLessVi: 'thấp hơn', adjMoreEn: 'taller than', adjLessEn: 'shorter than', dirAscVi: 'thấp nhất → cao nhất', dirAscEn: 'shortest → tallest', dirDescVi: 'cao nhất → thấp nhất', dirDescEn: 'tallest → shortest', icon: 'topic_measure' },
    { key: 'weight', adjMoreVi: 'nặng hơn', adjLessVi: 'nhẹ hơn', adjMoreEn: 'heavier than', adjLessEn: 'lighter than', dirAscVi: 'nhẹ nhất → nặng nhất', dirAscEn: 'lightest → heaviest', dirDescVi: 'nặng nhất → nhẹ nhất', dirDescEn: 'heaviest → lightest', icon: 'topic_measure' },
    { key: 'time',   adjMoreVi: 'mất nhiều thời gian hơn', adjLessVi: 'nhanh hơn', adjMoreEn: 'slower (takes longer) than', adjLessEn: 'faster (takes less time) than', dirAscVi: 'nhanh nhất → lâu nhất', dirAscEn: 'fastest → longest time', dirDescVi: 'lâu nhất → nhanh nhất', dirDescEn: 'longest time → fastest', icon: 'topic_time' },
    { key: 'speed',  adjMoreVi: 'chạy nhanh hơn', adjLessVi: 'chạy chậm hơn', adjMoreEn: 'faster than', adjLessEn: 'slower than', dirAscVi: 'chậm nhất → nhanh nhất', dirAscEn: 'slowest → fastest', dirDescVi: 'nhanh nhất → chậm nhất', dirDescEn: 'fastest → slowest', icon: 'topic_motion' }
  ];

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
      missionVi: `Suy luận (${dirTextVi}): ${cluesVi.join('; ')}.`,
      missionEn: `Deduce (${dirTextEn}): ${cluesEn.join('; ')}.`,
      type: 'logic_transitive',
      skill: count === 3 ? 'transitive_3' : 'transitive_4',
      levelBand: band,
      sig: `tr_${axis.key}_${direction}_${cast.map(c => c.nameEn).join('-')}`
    };
  }

  // ── MULTI-CONSTRAINT & PAIRING LOGIC PUZZLES (Bậc 4 · Thử thách)
  const PAIR_ATTRS = [
    { vi: 'Áo đỏ', en: 'Red shirt' },
    { vi: 'Áo xanh', en: 'Blue shirt' },
    { vi: 'Áo vàng', en: 'Yellow shirt' },
    { vi: 'Áo tím', en: 'Purple shirt' }
  ];

  function buildConstraintPuzzle(level = 1) {
    const cast = shuffle(LOGIC_CAST).slice(0, 4); // P1, P2, P3, P4 in exact order 1..4
    const [p1, p2, p3, p4] = cast;
    const patternType = level <= 3 ? 0 : (level <= 6 ? rnd(0, 2) : rnd(0, 3));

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
    } else {
      const attrs = shuffle(PAIR_ATTRS);
      missionVi = `Ghép cặp & xếp chỗ (1→4): ${p1.nameVi} mặc ${attrs[0].vi}, ${p3.nameVi} mặc ${attrs[2].vi}; bạn mặc ${attrs[0].vi} ngồi đầu tiên; ${p4.nameVi} ngồi cuối; ${p2.nameVi} ngồi ngay trước bạn mặc ${attrs[2].vi}.`;
      missionEn = `Pair & seat (1→4): ${p1.nameEn} wears ${attrs[0].en}, ${p3.nameEn} wears ${attrs[2].en}; the ${attrs[0].en} sits first; ${p4.nameEn} sits last; ${p2.nameEn} sits right before ${attrs[2].en}.`;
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

    return {
      items: shuffle(items),
      direction: 'asc',
      theme: 'logic',
      themeIcon: 'trophy',
      criteriaVi: 'Thứ tự 1 → 4',
      criteriaEn: 'Order 1 → 4',
      missionVi,
      missionEn,
      type: 'logic_constraint',
      skill: `constraint_p${patternType}`,
      levelBand: patternType === 0 ? [1, 3] : (patternType === 1 ? [4, 6] : [7, 9]),
      sig: `cn_${patternType}_${cast.map(c => c.nameEn).join('-')}`
    };
  }

  // ── BUILD ONE QUESTION ────────────────────────────────────────
  function buildMath(grade, level = 1) {
    const diff = DIFF[grade] || DIFF.easy;
    const direction = Math.random() < 0.5 ? 'asc' : 'desc';
    const [minC, maxC] = diff.count;
    const count = level <= 3 ? minC : (level >= 7 ? maxC : rnd(minC, maxC));
    const items = [];
    
    const usedVals = new Set();
    while (items.length < count) {
      let a, b, op, val, expr;
      if (grade === 'easy') {
        op = Math.random() < 0.5 ? '+' : '-';
        const cap = level <= 3 ? 15 : (level <= 6 ? 25 : 40);
        if (op === '+') { a = rnd(1, cap); b = rnd(1, cap); val = a + b; }
        else { a = rnd(8, cap); b = rnd(1, a); val = a - b; }
        expr = `${a} ${op} ${b}`;
      } else if (grade === 'medium') {
        op = level <= 3 ? (Math.random() < 0.5 ? '+' : '-') : ['+', '-', '*'][rnd(0, 2)];
        if (op === '+') { a = rnd(20, 100); b = rnd(10, 50); val = a + b; }
        else if (op === '-') { a = rnd(50, 150); b = rnd(10, a); val = a - b; }
        else { a = rnd(2, 10); b = rnd(2, 10); val = a * b; }
        expr = `${a} ${op === '*' ? '×' : op} ${b}`;
      } else { 
        op = ['+', '-', '*', '/'][rnd(0, 3)];
        if (op === '+') { a = rnd(100, 500); b = rnd(50, 200); val = a + b; }
        else if (op === '-') { a = rnd(200, 500); b = rnd(50, a); val = a - b; }
        else if (op === '*') { a = rnd(5, 20); b = rnd(5, 15); val = a * b; }
        else { b = rnd(2, 12); val = rnd(5, 20); a = b * val; }
        expr = `${a} ${op === '*' ? '×' : (op === '/' ? '÷' : op)} ${b}`;
      }
      if (!usedVals.has(val)) {
        usedVals.add(val);
        items.push({
          emoji: 'abacus',
          nameVi: expr,
          nameEn: expr,
          value: val,
          num: val,
          display: expr,
          criterionValue: val,
          theme: 'math'
        });
      }
    }

    const dirVi = direction === 'asc' ? 'nhỏ đến lớn' : 'lớn đến nhỏ';
    const dirEn = direction === 'asc' ? 'smallest to largest' : 'largest to smallest';
    
    return {
      items: shuffle(items),
      direction,
      theme: 'math',
      themeIcon: 'numbers',
      criteriaVi: 'giá trị',
      criteriaEn: 'value',
      missionVi: `Sắp xếp các phép tính theo kết quả từ ${dirVi}!`,
      missionEn: `Sort the expressions by result from ${dirEn}!`,
      type: 'math',
      skill: `math_${grade}`,
      levelBand: level <= 3 ? [1, 3] : (level <= 6 ? [4, 6] : [7, 9]),
      sig: `math_${direction}_${items.map(it => it.num).sort((x,y)=>x-y).join(',')}`
    };
  }

  function buildOne(grade, level = 1) {
    if (grade === 'hard') {
      return Math.random() < 0.75 ? buildTransitivePuzzle(level) : buildMath(grade, level);
    }
    if (grade === 'olympic') {
      return Math.random() < 0.75 ? buildConstraintPuzzle(level) : buildTransitivePuzzle(Math.max(4, level));
    }
    if (Math.random() < 0.5) return buildMath(grade, level);
    const diff = DIFF[grade] || DIFF.easy;
    const themeName = diff.themes[rnd(0, diff.themes.length - 1)];
    const theme = THEMES[themeName];
    const direction = Math.random() < 0.5 ? 'asc' : 'desc';
    const [minC, maxC] = diff.count;
    const count = level <= 3 ? minC : (level >= 7 ? maxC : rnd(minC, maxC));

    const criterionKey = diff.criterionKey(themeName);

    // Pick items
    const selected = shuffle([...theme.items]).slice(0, Math.min(count, theme.items.length));

    // Build sort items with numeric value from the criterion
    const items = selected.map(obj => ({
      emoji: obj.emoji,
      nameVi: obj.nameVi,
      nameEn: obj.nameEn,
      value: obj[criterionKey] ?? obj.size ?? obj.stage ?? 1,
      num: obj[criterionKey] ?? obj.size ?? obj.stage ?? 1,
      display: obj.emoji,
      criterionValue: obj[criterionKey] ?? 1,
      theme: themeName
    }));

    const dirVi = direction === 'asc' ? 'nhỏ đến lớn' : 'lớn đến nhỏ';
    const dirEn = direction === 'asc' ? 'smallest to largest' : 'largest to smallest';

    return {
      items: shuffle(items),
      direction,
      theme: themeName,
      themeIcon: theme.icon,
      criteriaVi: theme.criteriaVi,
      criteriaEn: theme.criteriaEn,
      missionVi: theme.missionVi.replace('{dir}', dirVi),
      missionEn: theme.missionEn.replace('{dir}', dirEn),
      type: 'themed',
      skill: `themed_${themeName}`,
      levelBand: level <= 3 ? [1, 3] : (level <= 6 ? [4, 6] : [7, 9]),
      sig: `th_${themeName}_${direction}_${items.map(it => it.num).sort((x,y)=>x-y).join(',')}`
    };
  }

  // ── PUBLIC API ────────────────────────────────────────────────
  function getRandom(grade, count, level = 1) {
    const g = grade === 'olympic' ? 'olympic' : grade;
    const pool = [];
    const seen = new Set();
    let guard = 0;
    while (pool.length < count && guard < count * 8) {
      guard++;
      const lv = level === 10 ? rnd(1, 9) : level;
      const q = buildOne(g, lv);
      if (!seen.has(q.sig)) {
        seen.add(q.sig);
        pool.push(q);
      }
    }
    return pool;
  }

  function getAll() {
    return { total: '∞ (procedural)' };
  }

  return { getRandom, getAll };
})();

console.log('[SortQuestions] Themed sort loaded ✓');
