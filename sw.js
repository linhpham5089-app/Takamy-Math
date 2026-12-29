const CACHE_NAME = 'tykamy-math-v136';
const ASSETS = [
  './',
  './index.html',
  './takamy_icons/Q1-Q2-Q3-Q4-3D/Q1-Q3-Q4-3D/03_sprites_webp_256/q4_subtopics/rw_money.webp',
  './takamy_icons/Q1-Q2-Q3-Q4-3D/Q1-Q3-Q4-3D/03_sprites_webp_256/q4_subtopics/rw_time.webp',
  './takamy_icons/Q1-Q2-Q3-Q4-3D/Q1-Q3-Q4-3D/03_sprites_webp_256/q4_subtopics/rw_calendar.webp',
  './takamy_icons/Q1-Q2-Q3-Q4-3D/Q1-Q3-Q4-3D/03_sprites_webp_256/q4_subtopics/rw_measurement.webp',
  './takamy_icons/Q1-Q2-Q3-Q4-3D/Q1-Q3-Q4-3D/03_sprites_webp_256/q4_subtopics/rw_age.webp',
  './takamy_icons/Q1-Q2-Q3-Q4-3D/Q1-Q3-Q4-3D/03_sprites_webp_256/q4_subtopics/rw_motion.webp',
  './assets/icons-3d/q4-bg6/icon-money.png',
  './assets/icons-3d/q4-bg6/icon-time.png',
  './assets/icons-3d/q4-bg6/icon-calendar.png',
  './assets/icons-3d/q4-bg6/icon-measurement.png',
  './assets/icons-3d/q4-bg6/icon-age.png',
  './assets/icons-3d/q4-bg6/icon-motion.png',
  './assets/icons-3d/q4-bg6/icon-mixed.png',
  './assets/icons-3d/result-bg8/mascot-celebrate.png',
  './assets/icons-3d/result-bg8/stars-3.png',
  './assets/icons-3d/result-bg8/treasure-stars.png',
  './assets/icons-3d/result-bg8/board-result.png',
  './assets/icons-3d/game-bg7/board-exercise.png',
  './assets/icons-3d/game-bg7/board-topic-header.png',
  './assets/icons-3d/game-bg7/banner-tykamy-math.png',
  './assets/icons-3d/map-bg4/bach_tuoc_hoan_thanh.png',
  './assets/icons-3d/map-bg4/diem_khoa_xam.png',
  './assets/icons-3d/map-bg4/diem_sao_xanh_duong.png',
  './assets/icons-3d/map-bg4/ruong_bau_level10.png',
  './assets/icons-3d/map-bg4/sua_nho_hoan_thanh.png',
  './assets/icons-3d/map-bg4/sua_vuong_mien_level4.png',
  './assets/icons-3d/map-bg4/bong_bong_nuoc.png',
  './assets/icons-3d/map-bg4/cau_go_day_thung.png',
  './assets/icons-3d/map-bg4/cum_san_ho_vo_so.png',
  './assets/icons-3d/map-bg4/dao_dua.png',
  './assets/icons-3d/map-bg4/nut_back.png',
  './assets/icons-3d/map-bg4/nut_sao_xp.png',
  './assets/icons-3d/map-bg4/nut_toc_do.png',
  './assets/icons-3d/map-bg4/nut_tu_duy.png',
  './assets/icons-3d/map-bg4/sua_huong_dan.png',
  './assets/icons-3d/map-bg4/nut_bac_1_khong_chu.png',
  './assets/icons-3d/map-bg4/nut_bac_2_khong_chu.png',
  './assets/icons-3d/map-bg4/nut_bac_3_khong_chu.png',
  './assets/icons-3d/map-bg4/nut_bac_4_khong_chu.png',
  './assets/icons-3d/language-screen/mascot-sailor-jellyfish.png',
  './assets/icons-3d/language-screen/language-title-plank.png',
  './assets/icons-3d/language-screen/language-button-vi-base.png',
  './assets/icons-3d/language-screen/language-button-en-base.png',
  './assets/icons-3d/language-screen/flag-vietnam.png',
  './assets/icons-3d/language-screen/flag-uk.png',
  './assets/icons-3d/language-screen/back-button.png',
  './assets/icons-3d/language-screen/sound-button-base.png',
  './assets/icons-3d/language-screen/sound-icon.png',
  './assets/icons-3d/language-screen/bubble.png',
  './assets/icons-3d/language-screen/starfish.png',
  './assets/bg2/board-wood.png',
  './assets/bg2/banner-wood.png',
  './assets/bg2/btn-back-circle.png',
  './assets/bg2/btn-pill-yellow.png',
  './assets/bg2/btn-pill-green.png',
  './assets/bg2/avatar-jelly.png',
  './assets/bg2/avatar-octopus.png',
  './assets/bg2/avatar-starfish.png',
  './assets/bg2/avatar-turtle.png',
  './assets/icons-3d/takamy-language-screen.png',
  './assets/icons-3d/logo-tykamy-hero.png',
  './assets/icons-3d/tier-1.png',
  './assets/icons-3d/tier-2.png',
  './assets/icons-3d/tier-3.png',
  './assets/icons-3d/tier-4.png',
  './assets/icons-3d/hud-iq.png',
  './assets/icons-3d/hud-speed.png',
  './assets/icons-3d/hud-score.png',
  './assets/icons-3d/hud-reminder.png',
  './assets/icons-3d/hud-back.png',
  './takamy_icons/backgrounds/bg-ocean-mobile.png',
  './takamy_icons/backgrounds/bg-ocean-desktop.png',
  './assets/takamy-sprite.svg',
  './assets/icons-3d/logo-takamy.png',
  './assets/icons-3d/mascot-jellyfish.png',
  './assets/icons-3d/topic-q1.png',
  './assets/icons-3d/topic-q2.png',
  './assets/icons-3d/topic-q3.png',
  './assets/icons-3d/topic-q4.png',
  './assets/icons-3d/island-complete.png',
  './assets/icons-3d/island-current.png',
  './assets/icons-3d/island-locked.png',
  './assets/icons-3d/island-treasure.png',
  './assets/icons/jellyfish.svg',
  './css/style.css',
  './js/icons.js',
  './js/app.js',
  './js/audio.js',
  './js/i18n.js',
  './js/module-pattern.js',
  './js/module-sort.js',
  './js/module-geometry.js',
  './js/module-realworld.js',
  './js/questions-pattern.js',
  './js/questions-sort.js',
  './js/questions-geometry.js',
  './js/questions-realworld.js',
  './assets/audio/manifest.json',
  './assets/audio/vi/welcome_01.mp3',
  './assets/audio/vi/correct_01.mp3',
  './assets/audio/vi/wrong_01.mp3',
  './assets/audio/vi/level_complete_01.mp3',
  './takamy_icons/Q1-Q2-Q3-Q4-3D/02_sprites/ocean_companions/01_coral_octopus.webp',
  './takamy_icons/Q1-Q2-Q3-Q4-3D/02_sprites/ocean_companions/02_sea_turtle.webp',
  './takamy_icons/Q1-Q2-Q3-Q4-3D/02_sprites/ocean_companions/03_mint_crab.webp',
  './takamy_icons/Q1-Q2-Q3-Q4-3D/02_sprites/ocean_companions/04_golden_pufferfish.webp',
  './takamy_icons/Q1-Q2-Q3-Q4-3D/02_sprites/ocean_companions/05_teal_dolphin.webp',
  './takamy_icons/Q1-Q2-Q3-Q4-3D/02_sprites/ocean_companions/06_lavender_jellyfish.webp',
  './takamy_icons/Q1-Q2-Q3-Q4-3D/02_sprites/sea_creatures/01_shrimp.webp',
  './takamy_icons/Q1-Q2-Q3-Q4-3D/02_sprites/sea_creatures/02_salmon.webp',
  './takamy_icons/Q1-Q2-Q3-Q4-3D/02_sprites/sea_creatures/03_bottlenose_dolphin.webp',
  './takamy_icons/Q1-Q2-Q3-Q4-3D/02_sprites/sea_creatures/04_whale_shark.webp',
  './takamy_icons/Q1-Q2-Q3-Q4-3D/02_sprites/sea_creatures/05_blue_whale.webp',
  './takamy_icons/Q1-Q2-Q3-Q4-3D/02_sprites/dinosaurs/01_velociraptor.webp',
  './takamy_icons/Q1-Q2-Q3-Q4-3D/02_sprites/dinosaurs/02_protoceratops.webp',
  './takamy_icons/Q1-Q2-Q3-Q4-3D/02_sprites/dinosaurs/03_stegosaurus.webp',
  './takamy_icons/Q1-Q2-Q3-Q4-3D/02_sprites/dinosaurs/04_brachiosaurus.webp',
  './manifest.json'
];

self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(CACHE_NAME).then(cache => cache.addAll(ASSETS))
  );
  self.skipWaiting();
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', e => {
  if (e.request.url.includes('/api/')) {
    return;
  }
  if (e.request.method === 'GET' && e.request.url.includes('/assets/audio/')) {
    e.respondWith(
      caches.match(e.request).then(cached => {
        if (cached) return cached;
        return fetch(e.request).then(res => {
          if (res && res.status === 200 && res.type === 'basic') {
            const clone = res.clone();
            caches.open(CACHE_NAME).then(cache => cache.put(e.request, clone)).catch(() => {});
          }
          return res;
        });
      })
    );
    return;
  }
  e.respondWith(
    fetch(e.request, { cache: 'no-cache' })
      .then(res => {
        if (res && res.status === 200 && res.type === 'basic') {
          const clone = res.clone();
          caches.open(CACHE_NAME).then(cache => cache.put(e.request, clone)).catch(() => {});
        }
        return res;
      })
      .catch(() => caches.match(e.request))
  );
});
