// ============================================================
// icons.js – Kid-friendly rounded SVG icon system (viewBox 0 0 64 64)
// ============================================================
window.AppIcons = (() => {
  const RC = 'stroke-linecap="round" stroke-linejoin="round"';
  const OL = '#2B2D42';
  const SW = '2.75';

  const SIZE_TOKENS = {
    data: 'icon-data',
    answer: 'icon-answer',
    badge: 'icon-badge',
    nav: 'icon-nav',
    deco: 'icon-deco',
    lang: 'icon-lang',
    bg: 'icon-bg-svg',
    sm: 'icon-sm',
    md: 'icon-md',
    lg: 'icon-lg',
    xl: 'icon-xl'
  };

  const LABELS = {
    shape_circle_red: { vi: 'Hình tròn đỏ 1 chấm', en: 'Red circle with 1 dot' },
    shape_circle_blue: { vi: 'Hình tròn xanh sọc ngang', en: 'Blue striped circle' },
    shape_circle_yellow: { vi: 'Hình tròn vàng ngôi sao', en: 'Yellow star circle' },
    shape_circle_green: { vi: 'Hình tròn xanh lá dấu cộng', en: 'Green plus circle' },
    shape_tri_red: { vi: 'Hình tam giác hồng', en: 'Pink triangle' },
    shape_square_blue: { vi: 'Hình vuông xanh dương', en: 'Blue square' },
    star_full: { vi: 'Ngôi sao vàng', en: 'Gold star' },
    fruit_apple: { vi: 'Quả táo', en: 'Apple' },
    fruit_banana: { vi: 'Quả chuối', en: 'Banana' },
    fruit_watermelon: { vi: 'Dưa hấu', en: 'Watermelon' },
    fruit_strawberry: { vi: 'Quả dâu', en: 'Strawberry' },
    fruit_grape: { vi: 'Chùm nho', en: 'Grapes' },
    fruit_cherry: { vi: 'Quả anh đào', en: 'Cherry' },
    fruit_orange: { vi: 'Quả cam', en: 'Orange' },
    fruit_pineapple: { vi: 'Quả dứa', en: 'Pineapple' },
    speaker: { vi: 'Âm thanh', en: 'Audio' },
    back: { vi: 'Quay lại', en: 'Go back' },
    bulb: { vi: 'Gợi ý', en: 'Hint' },
    flag_vi: { vi: 'Tiếng Việt', en: 'Vietnamese' },
    flag_en: { vi: 'Tiếng Anh', en: 'English' },
    jellyfish: { vi: 'Linh vật sứa Tykamy Math', en: 'Tykamy Math jellyfish mascot' },
    avatar_elephant: { vi: 'Voi', en: 'Elephant' },
    avatar_panda: { vi: 'Gấu trúc', en: 'Panda' },
    sea_giant_squid: { vi: 'Mực khổng lồ', en: 'Giant squid' },
    dino_trex: { vi: 'T-Rex', en: 'T-Rex' },
    dino_triceratops: { vi: 'Triceratops', en: 'Triceratops' },
    dino_microraptor: { vi: 'Microraptor', en: 'Microraptor' },
    dino_iguanodon: { vi: 'Iguanodon', en: 'Iguanodon' }
  };

  function shadow(cx = 32, cy = 56, rx = 16) {
    return `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="3.2" fill="#000000" fill-opacity="0.16"/>`;
  }

  function highlight(d) {
    return `<path d="${d}" stroke="#FFFFFF" stroke-opacity="0.45" stroke-width="2.5" ${RC}/>`;
  }

  function chibiEyes(y = 33, dx = 7) {
    return `
      <circle cx="${32 - dx}" cy="${y}" r="2.7" fill="${OL}"/>
      <circle cx="${32 + dx}" cy="${y}" r="2.7" fill="${OL}"/>
      <circle cx="${31.1 - dx}" cy="${y - 0.9}" r="0.9" fill="#FFFFFF"/>
      <circle cx="${31.1 + dx}" cy="${y - 0.9}" r="0.9" fill="#FFFFFF"/>
      <ellipse cx="${22 - dx * 0.2}" cy="${y + 4.5}" rx="3.2" ry="1.8" fill="var(--c-pink,#FF6B9D)" fill-opacity="0.55"/>
      <ellipse cx="${42 + dx * 0.2}" cy="${y + 4.5}" rx="3.2" ry="1.8" fill="var(--c-pink,#FF6B9D)" fill-opacity="0.55"/>
    `;
  }

  const ICONS = {
    // ── 1. Language Illustrations (Clean Speech Bubble + EN / VI) ──
    lang_vi: () => `
      <path d="M12 12C12 7.6 15.6 4 20 4H60C64.4 4 68 7.6 68 12V34C68 38.4 64.4 42 60 42H34L22 52V42H20C15.6 42 12 38.4 12 34V12Z" fill="#FEF2F2" stroke="#EF4444" stroke-width="2.8" ${RC}/>
      <text x="40" y="29" text-anchor="middle" fill="#B91C1C" font-family="Plus Jakarta Sans,sans-serif" font-weight="800" font-size="18">VI</text>
    `,
    lang_en: () => `
      <path d="M12 12C12 7.6 15.6 4 20 4H60C64.4 4 68 7.6 68 12V34C68 38.4 64.4 42 60 42H34L22 52V42H20C15.6 42 12 38.4 12 34V12Z" fill="#EFF6FF" stroke="#2563EB" stroke-width="2.8" ${RC}/>
      <text x="40" y="29" text-anchor="middle" fill="#1D4ED8" font-family="Plus Jakarta Sans,sans-serif" font-weight="800" font-size="18">EN</text>
    `,

    // ── 2. Brand & Welcome (Jellyfish Mascot, viewBox 0 0 80 80) ──
    jellyfish: () => {
      const uid = Math.random().toString(36).slice(2, 8);
      const domeId = `jf-dome-${uid}`;
      const tentId = `jf-tent-${uid}`;
      const armId = `jf-arm-${uid}`;
      return `
      <defs>
        <linearGradient id="${domeId}" x1="40" y1="10" x2="40" y2="50" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.92"/>
          <stop offset="55%" stop-color="#D0EBFF" stop-opacity="0.7"/>
          <stop offset="100%" stop-color="#A5D8FF" stop-opacity="0.65"/>
        </linearGradient>
        <linearGradient id="${tentId}" x1="40" y1="46" x2="40" y2="76" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#3BC9DB" stop-opacity="0.95"/>
          <stop offset="100%" stop-color="#74C0FC" stop-opacity="0.15"/>
        </linearGradient>
        <linearGradient id="${armId}" x1="40" y1="46" x2="40" y2="70" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#A5D8FF" stop-opacity="0.9"/>
          <stop offset="100%" stop-color="#E7F5FF" stop-opacity="0.25"/>
        </linearGradient>
      </defs>
      <g stroke="url(#${tentId})" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
        <path d="M22 47 C19 55, 24 62, 20 71"/>
        <path d="M29 48 C27 57, 31 64, 29 74"/>
        <path d="M35 48 C34 57, 38 63, 36 71"/>
        <path d="M45 48 C46 57, 42 63, 44 71"/>
        <path d="M51 48 C53 57, 49 64, 51 74"/>
        <path d="M58 47 C61 55, 56 62, 60 71"/>
      </g>
      <g stroke="url(#${armId})" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M37 48 C35 53, 39 56, 36 62 C35 65, 37 67, 36 70"/>
        <path d="M40 48 C41 54, 38 57, 40 63 C41 66, 39 68, 40 71"/>
        <path d="M43 48 C45 53, 41 56, 44 62 C45 65, 43 67, 44 70"/>
      </g>
      <path d="M14 40 C14 21, 25 10, 40 10 C55 10, 66 21, 66 40 C66 45.5, 61.5 48.5, 56 47.5 C52.5 46.8, 49.5 49, 45.5 49 C42 49, 41.5 47.5, 40 47.5 C38.5 47.5, 38 49, 34.5 49 C30.5 49, 27.5 46.8, 24 47.5 C18.5 48.5, 14 45.5, 14 40 Z" fill="url(#${domeId})" stroke="#1C7ED6" stroke-width="1.8" stroke-opacity="0.85" stroke-linejoin="round"/>
      <path d="M17.2 39.5 C17.2 23, 27 13.2, 40 13.2 C53 13.2, 62.8 23, 62.8 39.5" stroke="#3BC9DB" stroke-width="1.6" stroke-linecap="round" opacity="0.6"/>
      <path d="M23 27 C25 20, 31 16.5, 38 16" stroke="#FFFFFF" stroke-width="2.8" stroke-linecap="round" opacity="0.95"/>
      <circle cx="44" cy="16.5" r="1.4" fill="#FFFFFF" opacity="0.95"/>
      <circle cx="34" cy="33" r="2.2" fill="#1864AB"/>
      <circle cx="33.4" cy="32.3" r="0.8" fill="#FFFFFF"/>
      <circle cx="46" cy="33" r="2.2" fill="#1864AB"/>
      <circle cx="45.4" cy="32.3" r="0.8" fill="#FFFFFF"/>
      <ellipse cx="28" cy="36.5" rx="2.4" ry="1.4" fill="#FF8787" opacity="0.3"/>
      <ellipse cx="52" cy="36.5" rx="2.4" ry="1.4" fill="#FF8787" opacity="0.3"/>
      <path d="M37.5 36.5 Q40 38.8 42.5 36.5" stroke="#1864AB" stroke-width="1.8" stroke-linecap="round"/>
    `;
    },
    wave: () => `
      ${shadow(32, 55, 16)}
      <circle cx="32" cy="31" r="21" fill="var(--c-yellow,#FFD43B)" stroke="${OL}" stroke-width="${SW}"/>
      <ellipse cx="26" cy="20" rx="8" ry="3.5" transform="rotate(-18 26 20)" fill="#FFFFFF" fill-opacity="0.35"/>
      ${chibiEyes(29, 7)}
      <path d="M25 38C27.5 42 36.5 42 39 38" stroke="${OL}" stroke-width="2.8" ${RC}/>
    `,
    abacus: () => `
      ${shadow(32, 55, 18)}
      <rect x="11" y="13" width="42" height="38" rx="10" fill="var(--c-purple,#6C63FF)" stroke="${OL}" stroke-width="${SW}"/>
      <rect x="16" y="18" width="32" height="28" rx="6" fill="#1E1B4B" fill-opacity="0.35"/>
      <path d="M16 25H48M16 34H48M16 42H48" stroke="#E0E7FF" stroke-width="2.5" ${RC}/>
      <circle cx="24" cy="25" r="4" fill="var(--c-pink,#FF6B9D)" stroke="${OL}" stroke-width="2"/>
      <circle cx="34" cy="25" r="4" fill="var(--c-yellow,#FFD43B)" stroke="${OL}" stroke-width="2"/>
      <circle cx="28" cy="34" r="4" fill="var(--c-green,#51CF66)" stroke="${OL}" stroke-width="2"/>
      <circle cx="40" cy="34" r="4" fill="var(--c-blue,#4DABF7)" stroke="${OL}" stroke-width="2"/>
      <circle cx="23" cy="42" r="4" fill="var(--c-orange,#FFA94D)" stroke="${OL}" stroke-width="2"/>
    `,

    // ── 3. 7 Chibi Avatars ────────────────────────────────────
    avatar_cat: () => `
      ${shadow(32, 56, 17)}
      <circle cx="32" cy="32" r="24" fill="#FFF3E0" stroke="${OL}" stroke-width="${SW}"/>
      <path d="M17 26L19 13L28 20H36L45 13L47 26C49 29 49.5 33 48 37.5C46 44 39.5 48 32 48C24.5 48 18 44 16 37.5C14.5 33 15 29 17 26Z" fill="var(--c-orange,#FFA94D)" stroke="${OL}" stroke-width="${SW}" ${RC}/>
      <path d="M20.5 22L21.5 16.5L26 20M43.5 22L42.5 16.5L38 20" fill="#FFD8A8"/>
      ${highlight('M22 25C25 22.5 30 22 35 22.5')}
      ${chibiEyes(32, 6.5)}
      <path d="M30 37L32 39L34 37" stroke="${OL}" stroke-width="2.4" ${RC}/>
      <path d="M15 34H20M15 38H20M44 34H49M44 38H49" stroke="${OL}" stroke-width="2" ${RC}/>
    `,
    avatar_dog: () => `
      ${shadow(32, 56, 17)}
      <circle cx="32" cy="32" r="24" fill="#FEF9C3" stroke="${OL}" stroke-width="${SW}"/>
      <ellipse cx="16" cy="31" rx="5.5" ry="11.5" transform="rotate(14 16 31)" fill="#B45309" stroke="${OL}" stroke-width="${SW}"/>
      <ellipse cx="48" cy="31" rx="5.5" ry="11.5" transform="rotate(-14 48 31)" fill="#B45309" stroke="${OL}" stroke-width="${SW}"/>
      <circle cx="32" cy="33" r="15.5" fill="var(--c-yellow,#FFD43B)" stroke="${OL}" stroke-width="${SW}"/>
      <ellipse cx="32" cy="39" rx="8.5" ry="6" fill="#FFFBEB"/>
      ${chibiEyes(30, 6.5)}
      <ellipse cx="32" cy="36.2" rx="3" ry="2.2" fill="${OL}"/>
      <path d="M28.5 40.5C30 42.5 34 42.5 35.5 40.5" stroke="${OL}" stroke-width="2.4" ${RC}/>
    `,
    avatar_rabbit: () => `
      ${shadow(32, 56, 17)}
      <circle cx="32" cy="32" r="24" fill="#FFE4EE" stroke="${OL}" stroke-width="${SW}"/>
      <ellipse cx="24" cy="19" rx="4.8" ry="11" transform="rotate(-8 24 19)" fill="#FFFFFF" stroke="${OL}" stroke-width="${SW}"/>
      <ellipse cx="40" cy="19" rx="4.8" ry="11" transform="rotate(8 40 19)" fill="#FFFFFF" stroke="${OL}" stroke-width="${SW}"/>
      <ellipse cx="24" cy="19.5" rx="2.2" ry="6.8" transform="rotate(-8 24 19.5)" fill="var(--c-pink,#FF6B9D)" fill-opacity="0.55"/>
      <ellipse cx="40" cy="19.5" rx="2.2" ry="6.8" transform="rotate(8 40 19.5)" fill="var(--c-pink,#FF6B9D)" fill-opacity="0.55"/>
      <circle cx="32" cy="36.5" r="14" fill="#FFFFFF" stroke="${OL}" stroke-width="${SW}"/>
      ${chibiEyes(34.5, 6)}
      <path d="M30 39.5L32 41.5L34 39.5" stroke="var(--c-pink,#FF6B9D)" stroke-width="2.5" ${RC}/>
    `,
    avatar_fox: () => `
      ${shadow(32, 56, 17)}
      <circle cx="32" cy="32" r="24" fill="#FFEDD5" stroke="${OL}" stroke-width="${SW}"/>
      <path d="M16 28L18 14L27 21H37L46 14L48 28L32 49L16 28Z" fill="#FF7A33" stroke="${OL}" stroke-width="${SW}" ${RC}/>
      <path d="M17.5 30C22 30 26 34 32 46.5C38 34 42 30 46.5 30L32 49L17.5 30Z" fill="#FFFFFF"/>
      ${chibiEyes(30.5, 6.5)}
      <circle cx="32" cy="43.5" r="2.8" fill="${OL}"/>
    `,
    avatar_tiger: () => `
      ${shadow(32, 56, 17)}
      <circle cx="32" cy="32" r="24" fill="#FEF3C7" stroke="${OL}" stroke-width="${SW}"/>
      <circle cx="19" cy="19" r="5" fill="var(--c-orange,#FFA94D)" stroke="${OL}" stroke-width="${SW}"/>
      <circle cx="45" cy="19" r="5" fill="var(--c-orange,#FFA94D)" stroke="${OL}" stroke-width="${SW}"/>
      <circle cx="32" cy="34" r="16" fill="var(--c-yellow,#FFD43B)" stroke="${OL}" stroke-width="${SW}"/>
      <path d="M32 19V23.5M26.5 20.5L28 24M37.5 20.5L36 24M17 33H21.5M42.5 33H47" stroke="${OL}" stroke-width="2.5" ${RC}/>
      <ellipse cx="32" cy="40" rx="7.5" ry="5.5" fill="#FFFBEB"/>
      ${chibiEyes(31.5, 6.5)}
      <path d="M30 37.5L32 39.5L34 37.5" stroke="${OL}" stroke-width="2.4" ${RC}/>
    `,
    avatar_elephant: () => `
      ${shadow(32, 56, 17)}
      <circle cx="32" cy="32" r="24" fill="#E0F2FE" stroke="${OL}" stroke-width="${SW}"/>
      <ellipse cx="16" cy="31" rx="7.5" ry="11.5" fill="#94A3B8" stroke="${OL}" stroke-width="${SW}"/>
      <ellipse cx="48" cy="31" rx="7.5" ry="11.5" fill="#94A3B8" stroke="${OL}" stroke-width="${SW}"/>
      <ellipse cx="16.5" cy="31.5" rx="4" ry="7" fill="#FBCFE8"/>
      <ellipse cx="47.5" cy="31.5" rx="4" ry="7" fill="#FBCFE8"/>
      <circle cx="32" cy="31" r="14.5" fill="#CBD5E1" stroke="${OL}" stroke-width="${SW}"/>
      ${chibiEyes(28.5, 6.5)}
      <path d="M23.5 36C21.5 38 22 41 24.5 41.5" stroke="#FEF9C3" stroke-width="3" ${RC}/>
      <path d="M40.5 36C42.5 38 42 41 39.5 41.5" stroke="#FEF9C3" stroke-width="3" ${RC}/>
      <path d="M29 33C29 40 31 46.5 36.5 46.5C39.5 46.5 41 44.5 40 42.5" fill="none" stroke="${OL}" stroke-width="5.5" ${RC}/>
      <path d="M29 33C29 40 31 46.5 36.5 46.5C39.5 46.5 41 44.5 40 42.5" fill="none" stroke="#CBD5E1" stroke-width="3" ${RC}/>
    `,
    avatar_panda: () => `
      ${shadow(32, 56, 17)}
      <circle cx="32" cy="32" r="24" fill="#DCFCE7" stroke="${OL}" stroke-width="${SW}"/>
      <circle cx="19" cy="18.5" r="5.5" fill="#1E293B" stroke="${OL}" stroke-width="${SW}"/>
      <circle cx="45" cy="18.5" r="5.5" fill="#1E293B" stroke="${OL}" stroke-width="${SW}"/>
      <circle cx="32" cy="34" r="16" fill="#FFFFFF" stroke="${OL}" stroke-width="${SW}"/>
      <ellipse cx="25" cy="32" rx="4.6" ry="5.5" transform="rotate(-14 25 32)" fill="#1E293B"/>
      <ellipse cx="39" cy="32" rx="4.6" ry="5.5" transform="rotate(14 39 32)" fill="#1E293B"/>
      <circle cx="25.2" cy="31.3" r="1.7" fill="#FFFFFF"/>
      <circle cx="38.8" cy="31.3" r="1.7" fill="#FFFFFF"/>
      <ellipse cx="20.5" cy="38" rx="3" ry="1.8" fill="var(--c-pink,#FF6B9D)" fill-opacity="0.6"/>
      <ellipse cx="43.5" cy="38" rx="3" ry="1.8" fill="var(--c-pink,#FF6B9D)" fill-opacity="0.6"/>
      <ellipse cx="32" cy="37.5" rx="2.8" ry="2" fill="#1E293B"/>
      <path d="M29.2 41C30.8 42.8 33.2 42.8 34.8 41" stroke="${OL}" stroke-width="2.2" ${RC}/>
    `,
    avatar_boy: () => `
      ${shadow(32, 56, 17)}
      <circle cx="32" cy="32" r="24" fill="#DBEAFE" stroke="${OL}" stroke-width="${SW}"/>
      <circle cx="32" cy="34" r="15" fill="#FDE68A" stroke="${OL}" stroke-width="${SW}"/>
      <path d="M17 31C17 21 23.5 16 32 16C40.5 16 47 21 47 31C43.5 27 38.5 25 32 25C25.5 25 20.5 27 17 31Z" fill="var(--c-blue,#4DABF7)" stroke="${OL}" stroke-width="${SW}" ${RC}/>
      ${highlight('M24 20.5C27 18.5 33 18.5 37 20')}
      ${chibiEyes(34, 6)}
      <path d="M27.5 41C29.5 43.2 34.5 43.2 36.5 41" stroke="${OL}" stroke-width="2.5" ${RC}/>
    `,
    avatar_girl: () => `
      ${shadow(32, 56, 17)}
      <circle cx="32" cy="32" r="24" fill="#FCE7F3" stroke="${OL}" stroke-width="${SW}"/>
      <circle cx="15.5" cy="28" r="5.5" fill="var(--c-pink,#FF6B9D)" stroke="${OL}" stroke-width="${SW}"/>
      <circle cx="48.5" cy="28" r="5.5" fill="var(--c-pink,#FF6B9D)" stroke="${OL}" stroke-width="${SW}"/>
      <circle cx="32" cy="34" r="15" fill="#FDE68A" stroke="${OL}" stroke-width="${SW}"/>
      <path d="M17 31.5C17 21.5 23.5 16.5 32 16.5C40.5 16.5 47 21.5 47 31.5C43 26.5 37 25 32 27C27 25 21 26.5 17 31.5Z" fill="var(--c-pink,#FF6B9D)" stroke="${OL}" stroke-width="${SW}" ${RC}/>
      ${chibiEyes(34, 6)}
      <path d="M27.5 41C29.5 43.2 34.5 43.2 36.5 41" stroke="${OL}" stroke-width="2.5" ${RC}/>
    `,

    // ── 4. 4 Math Modules ─────────────────────────────────────
    mod_pattern: () => `
      ${shadow(32, 56, 19)}
      <rect x="9" y="13" width="15" height="15" rx="5" fill="var(--c-purple,#6C63FF)" stroke="${OL}" stroke-width="${SW}"/>
      <rect x="27" y="13" width="15" height="15" rx="5" fill="var(--c-green,#51CF66)" stroke="${OL}" stroke-width="${SW}"/>
      <circle cx="36" cy="35" r="13.5" fill="var(--c-yellow,#FFD43B)" stroke="${OL}" stroke-width="${SW}"/>
      <circle cx="36" cy="35" r="8.5" fill="#FFFBEB"/>
      <path d="M46 45L54 53" stroke="var(--c-orange,#FFA94D)" stroke-width="5.5" ${RC}/>
      <path d="M46 45L54 53" stroke="${OL}" stroke-width="2.4" ${RC}/>
      <path d="M32.5 32.5C32.5 30.6 34.1 29.5 36 29.5C37.9 29.5 39.5 30.6 39.5 32.3C39.5 34.1 36 35 36 37M36 40.5H36.04" stroke="${OL}" stroke-width="2.5" ${RC}/>
    `,
    mod_sort: () => `
      ${shadow(32, 56, 19)}
      <rect x="10" y="34" width="12" height="17" rx="4.5" fill="var(--c-pink,#FF6B9D)" stroke="${OL}" stroke-width="${SW}"/>
      <rect x="26" y="23" width="12" height="28" rx="4.5" fill="var(--c-yellow,#FFD43B)" stroke="${OL}" stroke-width="${SW}"/>
      <rect x="42" y="12" width="12" height="39" rx="4.5" fill="var(--c-green,#51CF66)" stroke="${OL}" stroke-width="${SW}"/>
      <path d="M13 24L31 11L31 18" stroke="var(--c-blue,#4DABF7)" stroke-width="3.2" ${RC}/>
      ${highlight('M45 16V24')}
    `,
    mod_geometry: () => `
      ${shadow(32, 56, 19)}
      <path d="M11 49L25 14L39 49H11Z" fill="var(--c-blue,#4DABF7)" stroke="${OL}" stroke-width="${SW}" ${RC}/>
      <rect x="34" y="11" width="18" height="18" rx="5.5" fill="var(--c-yellow,#FFD43B)" stroke="${OL}" stroke-width="${SW}"/>
      <circle cx="43" cy="39" r="11" fill="var(--c-pink,#FF6B9D)" stroke="${OL}" stroke-width="${SW}"/>
      ${highlight('M39 34C40.5 32 43 31.5 45.5 32')}
    `,
    mod_realworld: () => `
      ${shadow(32, 56, 19)}
      <circle cx="27" cy="34" r="16" fill="var(--c-yellow,#FFD43B)" stroke="${OL}" stroke-width="${SW}"/>
      <circle cx="27" cy="34" r="11" stroke="#FFFFFF" stroke-opacity="0.5" stroke-width="2" stroke-dasharray="4 3"/>
      <path d="M27 26V42M23 30C23 28 31 28 31 30.8C31 33.5 23 33.5 23 36.2C23 39 31 39 31 37" stroke="${OL}" stroke-width="2.6" ${RC}/>
      <circle cx="44" cy="20" r="11" fill="var(--c-blue,#4DABF7)" stroke="${OL}" stroke-width="${SW}"/>
      <path d="M44 14.5V20L48 22.5" stroke="#FFFFFF" stroke-width="2.6" ${RC}/>
    `,

    // ── 5. Difficulty Levels (distinct shapes, not color-only) ──
    diff_easy: () => `
      ${shadow(32, 55, 16)}
      <circle cx="32" cy="31" r="20" fill="var(--c-green,#51CF66)" stroke="${OL}" stroke-width="${SW}"/>
      <path d="M32 43V26M32 33C26 33 22 28 22 22C28 22 32 26 32 33ZM32 29C38 29 42 24 42 18C36 18 32 22 32 29Z" fill="#FFFFFF" stroke="${OL}" stroke-width="2.2" ${RC}/>
    `,
    diff_medium: () => `
      ${shadow(32, 55, 17)}
      <rect x="12" y="32" width="16" height="19" rx="5" fill="var(--c-blue,#4DABF7)" stroke="${OL}" stroke-width="${SW}"/>
      <rect x="34" y="16" width="18" height="35" rx="5" fill="var(--c-yellow,#FFD43B)" stroke="${OL}" stroke-width="${SW}"/>
      <path d="M20 24L31 14M31 14H24M31 14V21" stroke="var(--c-orange,#FFA94D)" stroke-width="3.2" ${RC}/>
    `,
    diff_hard: () => `
      ${shadow(32, 55, 18)}
      <path d="M12 45L17 21L27 31L32 16L37 31L47 21L52 45H12Z" fill="var(--c-orange,#FFA94D)" stroke="${OL}" stroke-width="${SW}" ${RC}/>
      <rect x="12" y="45" width="40" height="7" rx="3.5" fill="var(--c-yellow,#FFD43B)" stroke="${OL}" stroke-width="2.4"/>
      <circle cx="32" cy="14" r="3.2" fill="var(--c-pink,#FF6B9D)" stroke="${OL}" stroke-width="2"/>
    `,
    diff_olympic: () => ICONS.globe(),

    // ── 6. UI & Rewards ───────────────────────────────────────
    star_full: () => `
      ${shadow(32, 55, 16)}
      <path d="M32 10L38.6 23.4L53.4 25.5L42.7 35.9L45.2 50.6L32 43.7L18.8 50.6L21.3 35.9L10.6 25.5L25.4 23.4L32 10Z" fill="var(--c-yellow,#FFD43B)" stroke="${OL}" stroke-width="${SW}" ${RC}/>
      ${highlight('M32 16L35.5 23.5')}
    `,
    star_empty: () => `
      <path d="M32 10L38.6 23.4L53.4 25.5L42.7 35.9L45.2 50.6L32 43.7L18.8 50.6L21.3 35.9L10.6 25.5L25.4 23.4L32 10Z" fill="#FFFFFF" fill-opacity="0.1" stroke="#94A3B8" stroke-opacity="0.55" stroke-width="${SW}" ${RC}/>
    `,
    trophy: () => `
      ${shadow(32, 56, 17)}
      <path d="M18 14H46V27C46 34.7 39.7 41 32 41C24.3 41 18 34.7 18 27V14Z" fill="var(--c-yellow,#FFD43B)" stroke="${OL}" stroke-width="${SW}" ${RC}/>
      <path d="M18 18H11.5C10 18 9.5 19.5 9.5 21.5C9.5 26.8 13.5 30 18 30M46 18H52.5C54 18 54.5 19.5 54.5 21.5C54.5 26.8 50.5 30 46 30" stroke="${OL}" stroke-width="${SW}" ${RC}/>
      <path d="M32 41V48M22 48H42L44.5 53H19.5L22 48Z" fill="var(--c-orange,#FFA94D)" stroke="${OL}" stroke-width="${SW}" ${RC}/>
      ${highlight('M23 19V28')}
      <circle cx="50" cy="11" r="2.8" fill="#FFFFFF"/>
    `,
    medal: () => `
      ${shadow(32, 56, 15)}
      <path d="M21 10L28 26H36L43 10" fill="var(--c-pink,#FF6B9D)" stroke="${OL}" stroke-width="${SW}" ${RC}/>
      <circle cx="32" cy="38" r="14.5" fill="var(--c-yellow,#FFD43B)" stroke="${OL}" stroke-width="${SW}"/>
      <path d="M32 29L34.7 34.5L40.8 35.4L36.4 39.7L37.4 45.7L32 42.9L26.6 45.7L27.6 39.7L23.2 35.4L29.3 34.5L32 29Z" fill="#FFFBEB" stroke="${OL}" stroke-width="2" ${RC}/>
    `,
    bulb: () => `
      ${shadow(32, 56, 13)}
      <path d="M32 10C23.2 10 16 17.2 16 26C16 31.8 19.2 36.8 24 39.6V44.5H40V39.6C44.8 36.8 48 31.8 48 26C48 17.2 40.8 10 32 10Z" fill="var(--c-yellow,#FFD43B)" stroke="${OL}" stroke-width="${SW}" ${RC}/>
      <rect x="24" y="44.5" width="16" height="6.5" rx="3" fill="#CBD5E1" stroke="${OL}" stroke-width="2.4"/>
      <path d="M27 51H37" stroke="${OL}" stroke-width="2.8" ${RC}/>
      ${highlight('M22 22C22 17.5 25.5 15 29 14.5')}
    `,
    back: () => `
      <path d="M40 16L22 32L40 48" stroke="currentColor" stroke-width="5" ${RC}/>
    `,
    shuffle: () => `
      <path d="M12 22H23L39 42H52M52 42L45 35M52 42L45 49" stroke="currentColor" stroke-width="4" ${RC}/>
      <path d="M12 42H23L29 34M35 27L39 22H52M52 22L45 15M52 22L45 29" stroke="currentColor" stroke-width="4" ${RC}/>
    `,
    replay: () => `
      <path d="M48 32C48 40.8 40.8 48 32 48C23.2 48 16 40.8 16 32C16 23.2 23.2 16 32 16C37.5 16 42.3 18.8 45.2 23" stroke="currentColor" stroke-width="4.4" ${RC}/>
      <path d="M47 13V24H36" stroke="currentColor" stroke-width="4.4" ${RC}/>
    `,
    globe: () => `
      ${shadow(32, 55, 16)}
      <circle cx="32" cy="31" r="21" fill="var(--c-blue,#4DABF7)" stroke="${OL}" stroke-width="${SW}"/>
      <path d="M18 24C22 21 27 24 25.5 29C24 33 29 36 28 41C27 44 23 45 20 44" fill="var(--c-green,#51CF66)" stroke="${OL}" stroke-width="2.2" ${RC}/>
      <path d="M36 16C41 19 46 24 44.5 30C43 34 38 36 38 41C38 44 41 46 43 46" fill="var(--c-green,#51CF66)" stroke="${OL}" stroke-width="2.2" ${RC}/>
      ${highlight('M22 16C25 14 29 13 33 13')}
    `,
    edit: () => `
      ${shadow(32, 55, 14)}
      <path d="M14 50L18 37L41 14L50 23L27 46L14 50Z" fill="var(--c-yellow,#FFD43B)" stroke="${OL}" stroke-width="${SW}" ${RC}/>
      <path d="M36 19L45 28" stroke="${OL}" stroke-width="2.5" ${RC}/>
    `,
    profile_add: () => `
      ${shadow(32, 56, 16)}
      <circle cx="32" cy="32" r="21" fill="var(--c-purple,#6C63FF)" stroke="${OL}" stroke-width="${SW}"/>
      <path d="M32 21V43M21 32H43" stroke="#FFFFFF" stroke-width="4.5" ${RC}/>
    `,
    target: () => `
      ${shadow(32, 55, 16)}
      <circle cx="32" cy="31" r="21" fill="var(--c-pink,#FF6B9D)" stroke="${OL}" stroke-width="${SW}"/>
      <circle cx="32" cy="31" r="13.5" fill="#FFFFFF" stroke="${OL}" stroke-width="2.4"/>
      <circle cx="32" cy="31" r="6" fill="var(--c-pink,#FF6B9D)" stroke="${OL}" stroke-width="2.2"/>
    `,
    cards_box: () => `
      ${shadow(32, 55, 17)}
      <rect x="12" y="18" width="40" height="32" rx="8" fill="var(--c-orange,#FFA94D)" stroke="${OL}" stroke-width="${SW}"/>
      <path d="M12 28H52M27 18V28M37 18V28" stroke="${OL}" stroke-width="2.5" ${RC}/>
      ${highlight('M16 22H24')}
    `,
    formula_board: () => `
      ${shadow(32, 56, 16)}
      <rect x="14" y="14" width="36" height="40" rx="8" fill="#E0E7FF" stroke="${OL}" stroke-width="${SW}"/>
      <rect x="23" y="9" width="18" height="9" rx="4" fill="var(--c-purple,#6C63FF)" stroke="${OL}" stroke-width="2.4"/>
      <path d="M22 28H42M22 36H38M22 44H32" stroke="${OL}" stroke-width="2.8" ${RC}/>
    `,
    finish_flag: () => `
      <path d="M16 52V13" stroke="${OL}" stroke-width="3.6" ${RC}/>
      <path d="M16 13H48L42 23L48 33H16V13Z" fill="var(--c-green,#51CF66)" stroke="${OL}" stroke-width="${SW}" ${RC}/>
      ${highlight('M20 17H34')}
    `,
    warning: () => `
      ${shadow(32, 55, 17)}
      <path d="M32 11L53 49H11L32 11Z" fill="var(--c-yellow,#FFD43B)" stroke="${OL}" stroke-width="${SW}" ${RC}/>
      <path d="M32 25V35M32 42H32.04" stroke="${OL}" stroke-width="3.4" ${RC}/>
    `,
    encourage: () => `
      ${shadow(32, 55, 16)}
      <circle cx="32" cy="31" r="21" fill="var(--c-green,#51CF66)" stroke="${OL}" stroke-width="${SW}"/>
      <path d="M21 32L28 39L43 23" stroke="#FFFFFF" stroke-width="4.5" ${RC}/>
    `,
    party: () => `
      <path d="M14 49L25 21L43 39L14 49Z" fill="var(--c-pink,#FF6B9D)" stroke="${OL}" stroke-width="${SW}" ${RC}/>
      <circle cx="39" cy="15" r="3.5" fill="var(--c-yellow,#FFD43B)" stroke="${OL}" stroke-width="2"/>
      <circle cx="50" cy="26" r="3.5" fill="var(--c-blue,#4DABF7)" stroke="${OL}" stroke-width="2"/>
      <circle cx="32" cy="23" r="2.8" fill="var(--c-green,#51CF66)"/>
    `,
    thinking: () => `
      ${shadow(32, 55, 16)}
      <circle cx="32" cy="31" r="21" fill="var(--c-yellow,#FFD43B)" stroke="${OL}" stroke-width="${SW}"/>
      <circle cx="24.5" cy="27" r="2.6" fill="${OL}"/>
      <circle cx="39.5" cy="27" r="2.6" fill="${OL}"/>
      <path d="M25 39C28 36.5 36 36.5 39 39" stroke="${OL}" stroke-width="2.8" ${RC}/>
    `,
    palette: () => `
      ${shadow(32, 55, 17)}
      <path d="M32 11C19.5 11 10 20 10 31.5C10 41.5 18 49 28 49C31.5 49 33.5 47 33.5 44.5C33.5 42 35.5 40 38 40H44C49.5 40 54 35.5 54 29.5C54 19 44.5 11 32 11Z" fill="#FEF3C7" stroke="${OL}" stroke-width="${SW}"/>
      <circle cx="21" cy="27" r="3.4" fill="#EF4444" stroke="${OL}" stroke-width="1.8"/>
      <circle cx="31" cy="20" r="3.4" fill="var(--c-blue,#4DABF7)" stroke="${OL}" stroke-width="1.8"/>
      <circle cx="42" cy="23" r="3.4" fill="var(--c-green,#51CF66)" stroke="${OL}" stroke-width="1.8"/>
      <circle cx="23" cy="38" r="3.4" fill="var(--c-purple,#6C63FF)" stroke="${OL}" stroke-width="1.8"/>
    `,
    numbers: () => `
      ${shadow(32, 55, 17)}
      <rect x="10" y="13" width="44" height="38" rx="10" fill="var(--c-purple,#6C63FF)" stroke="${OL}" stroke-width="${SW}"/>
      <text x="32" y="38" text-anchor="middle" fill="#FFFFFF" font-family="Plus Jakarta Sans,sans-serif" font-weight="800" font-size="18">123</text>
    `,
    chart: () => ICONS.mod_sort(),
    close: () => `
      <path d="M18 18L46 46M46 18L18 46" stroke="currentColor" stroke-width="4.5" ${RC}/>
    `,

    // ── 7. Real-World Topic Icons ─────────────────────────────
    topic_money: () => `
      ${shadow(32, 55, 16)}
      <circle cx="32" cy="31" r="21" fill="var(--c-yellow,#FFD43B)" stroke="${OL}" stroke-width="${SW}"/>
      <circle cx="32" cy="31" r="14.5" stroke="#FFFFFF" stroke-opacity="0.55" stroke-width="2.2" stroke-dasharray="4 3"/>
      <path d="M32 20V42M27 26C27 23.2 37 23.2 37 26.8C37 30.2 27 30.2 27 34C27 37.5 37 37.5 37 34.5" stroke="${OL}" stroke-width="2.8" ${RC}/>
    `,
    topic_time: () => `
      ${shadow(32, 56, 16)}
      <circle cx="32" cy="34" r="19.5" fill="var(--c-blue,#4DABF7)" stroke="${OL}" stroke-width="${SW}"/>
      <circle cx="32" cy="34" r="14" fill="#FFFFFF" stroke="${OL}" stroke-width="2.2"/>
      <path d="M32 25V34L38.5 38" stroke="${OL}" stroke-width="3" ${RC}/>
      <path d="M16 15L21 11M48 15L43 11" stroke="${OL}" stroke-width="3.5" ${RC}/>
    `,
    topic_calendar: () => `
      ${shadow(32, 56, 17)}
      <rect x="11" y="15" width="42" height="37" rx="9" fill="#FFFFFF" stroke="${OL}" stroke-width="${SW}"/>
      <path d="M11 23C11 18.6 14.6 15 19 15H45C49.4 15 53 18.6 53 23V28H11V23Z" fill="var(--c-pink,#FF6B9D)" stroke="${OL}" stroke-width="${SW}"/>
      <path d="M22 10V18M42 10V18" stroke="${OL}" stroke-width="3.4" ${RC}/>
      <circle cx="23" cy="37" r="2.8" fill="var(--c-blue,#4DABF7)"/>
      <circle cx="32" cy="37" r="2.8" fill="var(--c-purple,#6C63FF)"/>
      <circle cx="41" cy="37" r="2.8" fill="var(--c-pink,#FF6B9D)"/>
    `,
    topic_measure: () => `
      ${shadow(32, 53, 19)}
      <rect x="9" y="21" width="46" height="21" rx="6" fill="var(--c-yellow,#FFD43B)" stroke="${OL}" stroke-width="${SW}"/>
      <path d="M19 21V29M27 21V26M35 21V29M43 21V26" stroke="${OL}" stroke-width="2.6" ${RC}/>
      ${highlight('M14 25H48')}
    `,
    topic_age: () => `
      ${shadow(32, 56, 17)}
      <rect x="13" y="30" width="38" height="22" rx="7" fill="var(--c-pink,#FF6B9D)" stroke="${OL}" stroke-width="${SW}"/>
      <path d="M13 38C17 41 21 36 25 38C29 41 33 36 37 38C41 41 47 36 51 38" stroke="#FFFBEB" stroke-width="3" ${RC}/>
      <rect x="29" y="18" width="6" height="12" rx="2.5" fill="var(--c-blue,#4DABF7)" stroke="${OL}" stroke-width="2.2"/>
      <path d="M32 9C35 12.5 35 15.5 32 17C29 15.5 29 12.5 32 9Z" fill="var(--c-yellow,#FFD43B)" stroke="${OL}" stroke-width="2"/>
    `,
    topic_motion: () => `
      ${shadow(32, 55, 19)}
      <path d="M12 37L17 23H44L52 37V45H12V37Z" fill="var(--c-pink,#FF6B9D)" stroke="${OL}" stroke-width="${SW}" ${RC}/>
      <rect x="20" y="26" width="21" height="8" rx="3" fill="#BAE6FD" stroke="${OL}" stroke-width="2"/>
      <circle cx="21" cy="45" r="6" fill="#334155" stroke="${OL}" stroke-width="2.5"/>
      <circle cx="43" cy="45" r="6" fill="#334155" stroke="${OL}" stroke-width="2.5"/>
    `,

    // ── 8. Pattern & Sort Question Visuals (Shape + Symbol + Color) ──
    shape_circle_red: () => `
      ${shadow(32,55,15)}
      <circle cx="32" cy="31" r="20" fill="#EF4444" stroke="${OL}" stroke-width="${SW}"/>
      ${highlight('M22 21C25 18 30 17 35 18')}
      <circle cx="32" cy="31" r="6" fill="#FFFFFF" stroke="${OL}" stroke-width="2.2"/>
    `,
    shape_circle_blue: () => `
      ${shadow(32,55,15)}
      <circle cx="32" cy="31" r="20" fill="var(--c-blue,#4DABF7)" stroke="${OL}" stroke-width="${SW}"/>
      <path d="M18 27H46M18 35H46" stroke="#FFFFFF" stroke-width="3.2" ${RC}/>
    `,
    shape_circle_yellow: () => `
      ${shadow(32,55,15)}
      <circle cx="32" cy="31" r="20" fill="var(--c-yellow,#FFD43B)" stroke="${OL}" stroke-width="${SW}"/>
      <path d="M32 21L34.8 27L41.2 27.9L36.5 32.3L37.6 38.7L32 35.6L26.4 38.7L27.5 32.3L22.8 27.9L29.2 27L32 21Z" fill="#FFFFFF" stroke="${OL}" stroke-width="2" ${RC}/>
    `,
    shape_circle_green: () => `
      ${shadow(32,55,15)}
      <circle cx="32" cy="31" r="20" fill="var(--c-green,#51CF66)" stroke="${OL}" stroke-width="${SW}"/>
      <path d="M32 22V40M23 31H41" stroke="#FFFFFF" stroke-width="4.2" ${RC}/>
    `,
    shape_tri_red: () => `
      ${shadow(32,55,17)}
      <path d="M32 11L52 49H12L32 11Z" fill="var(--c-pink,#FF6B9D)" stroke="${OL}" stroke-width="${SW}" ${RC}/>
      <path d="M32 26L39 40H25L32 26Z" fill="#FFFFFF" stroke="${OL}" stroke-width="2" ${RC}/>
    `,
    shape_square_blue: () => `
      ${shadow(32,55,17)}
      <rect x="13" y="13" width="38" height="38" rx="10" fill="var(--c-purple,#6C63FF)" stroke="${OL}" stroke-width="${SW}"/>
      <rect x="24" y="24" width="16" height="16" rx="4" fill="#FFFFFF" stroke="${OL}" stroke-width="2"/>
    `,
    home: () => `
      <path d="M12 31L32 13L52 31" stroke="currentColor" stroke-width="4" ${RC}/>
      <path d="M18 27V50H46V27" fill="#E0F2FE" stroke="currentColor" stroke-width="3.6" ${RC}/>
      <rect x="27" y="36" width="10" height="14" rx="3" fill="#2563EB"/>
    `,
    lock: () => `
      <rect x="16" y="28" width="32" height="24" rx="7" fill="#E2E8F0" stroke="#475569" stroke-width="3"/>
      <path d="M22 28V21C22 15.5 26.5 11 32 11C37.5 11 42 15.5 42 21V28" stroke="#475569" stroke-width="3.2" ${RC}/>
      <circle cx="32" cy="40" r="3" fill="#475569"/>
    `,
    check_badge: () => `
      <circle cx="32" cy="32" r="20" fill="#22C55E" stroke="#15803D" stroke-width="2.8"/>
      <path d="M22 32.5L28.5 39L42 25.5" stroke="#FFFFFF" stroke-width="4" ${RC}/>
    `,
    check_sheet: () => `
      <rect x="13" y="10" width="38" height="44" rx="8" fill="#FFFFFF" stroke="${OL}" stroke-width="${SW}"/>
      <path d="M21 22H43M21 30H36" stroke="#64748B" stroke-width="2.8" ${RC}/>
      <circle cx="43" cy="43" r="11" fill="var(--c-green,#51CF66)" stroke="${OL}" stroke-width="2.6"/>
      <path d="M38 43L41.5 46.5L48.5 39.5" stroke="#FFFFFF" stroke-width="3" ${RC}/>
    `,
    shuffle_cards: () => `
      <rect x="10" y="16" width="22" height="28" rx="6" fill="#DBEAFE" stroke="${OL}" stroke-width="2.6"/>
      <rect x="32" y="20" width="22" height="28" rx="6" fill="#FEF3C7" stroke="${OL}" stroke-width="2.6"/>
      <path d="M19 11H45M45 11L40 6M45 11L40 16M45 53H19M19 53L24 48M19 53L24 58" stroke="#1D4ED8" stroke-width="2.8" ${RC}/>
    `,
    speaker: () => `
      <path d="M14 26H22L34 16V48L22 38H14C12 38 11 36.8 11 35V29C11 27.2 12 26 14 26Z" fill="var(--c-blue,#4DABF7)" stroke="${OL}" stroke-width="${SW}" ${RC}/>
      <path d="M41 24C44.5 27.5 44.5 36.5 41 40M47 18C53 24.5 53 39.5 47 46" stroke="currentColor" stroke-width="3.2" ${RC}/>
    `,

    fruit_apple: () => `
      ${shadow(32,55,15)}
      <path d="M32 17C24 14 15 21 15 32C15 43 22 50 32 49C42 50 49 43 49 32C49 21 40 14 32 17Z" fill="#EF4444" stroke="${OL}" stroke-width="${SW}" ${RC}/>
      <path d="M32 17C33 12 36 10 40 11" stroke="#78350F" stroke-width="3" ${RC}/>
      <ellipse cx="38" cy="14" rx="5" ry="3" transform="rotate(-25 38 14)" fill="var(--c-green,#51CF66)" stroke="${OL}" stroke-width="2"/>
      ${highlight('M22 24C21 27 21 31 22 34')}
    `,
    fruit_banana: () => `
      ${shadow(32,55,17)}
      <path d="M16 42C24 48 42 44 48 22C49 18 46 15 43 17C39 30 28 36 17 36C14 36 13 40 16 42Z" fill="var(--c-yellow,#FFD43B)" stroke="${OL}" stroke-width="${SW}" ${RC}/>
    `,
    fruit_watermelon: () => `
      ${shadow(32,55,17)}
      <path d="M12 24C12 40 21 49 32 49C43 49 52 40 52 24H12Z" fill="var(--c-green,#51CF66)" stroke="${OL}" stroke-width="${SW}" ${RC}/>
      <path d="M16 24C16 36 23 44 32 44C41 44 48 36 48 24H16Z" fill="var(--c-pink,#FF6B9D)" stroke="${OL}" stroke-width="2.2"/>
      <circle cx="26" cy="31" r="1.8" fill="${OL}"/><circle cx="32" cy="34" r="1.8" fill="${OL}"/><circle cx="38" cy="31" r="1.8" fill="${OL}"/>
    `,
    fruit_strawberry: () => `
      ${shadow(32,55,14)}
      <path d="M32 50C21 44 16 33 17 24C18 19 25 18 32 18C39 18 46 19 47 24C48 33 43 44 32 50Z" fill="#EF4444" stroke="${OL}" stroke-width="${SW}" ${RC}/>
      <path d="M23 18L32 12L41 18L35 21H29L23 18Z" fill="var(--c-green,#51CF66)" stroke="${OL}" stroke-width="2.2" ${RC}/>
      <circle cx="27" cy="29" r="1.6" fill="var(--c-yellow,#FFD43B)"/><circle cx="37" cy="29" r="1.6" fill="var(--c-yellow,#FFD43B)"/><circle cx="32" cy="37" r="1.6" fill="var(--c-yellow,#FFD43B)"/>
    `,
    fruit_grape: () => `
      ${shadow(32,55,14)}
      <path d="M32 11V18" stroke="#78350F" stroke-width="3" ${RC}/>
      <circle cx="25" cy="24" r="6.5" fill="var(--c-purple,#6C63FF)" stroke="${OL}" stroke-width="2.4"/>
      <circle cx="39" cy="24" r="6.5" fill="var(--c-purple,#6C63FF)" stroke="${OL}" stroke-width="2.4"/>
      <circle cx="21" cy="34" r="6.5" fill="#8B5CF6" stroke="${OL}" stroke-width="2.4"/>
      <circle cx="32" cy="34" r="6.5" fill="#8B5CF6" stroke="${OL}" stroke-width="2.4"/>
      <circle cx="43" cy="34" r="6.5" fill="#8B5CF6" stroke="${OL}" stroke-width="2.4"/>
      <circle cx="32" cy="44" r="6.5" fill="var(--c-purple,#6C63FF)" stroke="${OL}" stroke-width="2.4"/>
    `,
    fruit_cherry: () => `
      ${shadow(32,55,15)}
      <path d="M22 36C24 24 30 16 34 12M42 38C40 25 36 17 34 12" stroke="var(--c-green,#51CF66)" stroke-width="3" ${RC}/>
      <circle cx="21" cy="41" r="8.5" fill="#EF4444" stroke="${OL}" stroke-width="${SW}"/>
      <circle cx="42" cy="42" r="8.5" fill="#EF4444" stroke="${OL}" stroke-width="${SW}"/>
    `,
    fruit_orange: () => `${shadow(32,55,15)}<circle cx="32" cy="33" r="18" fill="var(--c-orange,#FFA94D)" stroke="${OL}" stroke-width="${SW}"/><ellipse cx="36" cy="14" rx="5" ry="3" fill="var(--c-green,#51CF66)" stroke="${OL}" stroke-width="2"/>${highlight('M22 25C21 28 21 32 22 35')}`,
    fruit_pineapple: () => `
      ${shadow(32,56,14)}
      <path d="M24 20L27 10L32 17L37 10L40 20" fill="var(--c-green,#51CF66)" stroke="${OL}" stroke-width="2.4" ${RC}/>
      <rect x="20" y="20" width="24" height="30" rx="11" fill="var(--c-yellow,#FFD43B)" stroke="${OL}" stroke-width="${SW}"/>
      <path d="M24 28L40 42M40 28L24 42" stroke="#D97706" stroke-width="2" ${RC}/>
    `,

    // Generic rounded badge icon for Sort items by category
    item_animal: () => ICONS.avatar_elephant(),
    item_toy: () => `
      ${shadow(32,55,16)}
      <rect x="14" y="14" width="36" height="36" rx="10" fill="var(--c-purple,#6C63FF)" stroke="${OL}" stroke-width="${SW}"/>
      <circle cx="25" cy="25" r="3" fill="#FFFFFF"/><circle cx="39" cy="25" r="3" fill="#FFFFFF"/><circle cx="32" cy="32" r="3" fill="#FFFFFF"/><circle cx="25" cy="39" r="3" fill="#FFFFFF"/><circle cx="39" cy="39" r="3" fill="#FFFFFF"/>
    `,
    item_vehicle: () => ICONS.topic_motion(),
    item_planet: () => `
      ${shadow(32,55,17)}
      <circle cx="32" cy="31" r="16" fill="var(--c-orange,#FFA94D)" stroke="${OL}" stroke-width="${SW}"/>
      <ellipse cx="32" cy="31" rx="25" ry="6.5" transform="rotate(-18 32 31)" stroke="var(--c-yellow,#FFD43B)" stroke-width="3.5"/>
    `,
    item_dino: () => `
      ${shadow(32,55,16)}
      <path d="M18 46V30C18 20 26 14 35 14C42 14 47 18 47 24C47 28 43 30 39 30H35V46H29V39H24V46H18Z" fill="var(--c-green,#51CF66)" stroke="${OL}" stroke-width="${SW}" ${RC}/>
      <circle cx="39" cy="21" r="2.2" fill="${OL}"/>
    `,
    item_sea: () => `
      ${shadow(32,55,16)}
      <ellipse cx="34" cy="32" rx="16" ry="12" fill="var(--c-blue,#4DABF7)" stroke="${OL}" stroke-width="${SW}"/>
      <path d="M18 32L10 23V41L18 32Z" fill="var(--c-yellow,#FFD43B)" stroke="${OL}" stroke-width="${SW}" ${RC}/>
      <circle cx="41" cy="29" r="2.3" fill="${OL}"/>
    `,
    sea_giant_squid: () => `
      ${shadow(32,57,15)}
      <path d="M22 25L32 9L42 25L38 35H26L22 25Z" fill="#EF4444" stroke="${OL}" stroke-width="${SW}" ${RC}/>
      <path d="M26 14L20 19L25 22M38 14L44 19L39 22" fill="#FCA5A5" stroke="${OL}" stroke-width="2.2" ${RC}/>
      <circle cx="28.5" cy="28" r="2.4" fill="#FFFFFF" stroke="${OL}" stroke-width="1.6"/>
      <circle cx="35.5" cy="28" r="2.4" fill="#FFFFFF" stroke="${OL}" stroke-width="1.6"/>
      <path d="M26 35C22 41 19 46 21 51M30 35C28 42 27 48 29 53M34 35C36 42 37 48 35 53M38 35C42 41 45 46 43 51" stroke="#DC2626" stroke-width="3.2" ${RC}/>
    `,
    dino_trex: () => `
      ${shadow(32,56,16)}
      <path d="M14 42C17 42 21 39 24 35L25 22C25 15 31 11 40 11C47 11 51 15 51 20C51 23 48 24 42 24H37L38 28H46C48 28 48 31 45 32H37V47H31V39H26V47H20V38C18 41 16 42 14 42Z" fill="#65A30D" stroke="${OL}" stroke-width="${SW}" ${RC}/>
      <path d="M39 24L41 26.5L43 24L45 26.5L47 24" fill="#FFFFFF"/>
      <circle cx="40" cy="17" r="2.3" fill="${OL}"/>
    `,
    dino_triceratops: () => `
      ${shadow(32,56,17)}
      <path d="M15 44V31C15 24 21 20 29 20L34 12C39 14 42 18 42 24C46 25 49 28 49 33C49 36 46 37 42 37H39V46H33V39H25V46H19V39H15Z" fill="#0D9488" stroke="${OL}" stroke-width="${SW}" ${RC}/>
      <path d="M39 21L47 15M42 25L49 22M47 30L52 27" stroke="#FEF08A" stroke-width="3" ${RC}/>
      <circle cx="38" cy="27" r="2.1" fill="${OL}"/>
    `,
    dino_microraptor: () => `
      ${shadow(32,56,14)}
      <path d="M14 28L25 26C28 20 34 16 40 16C45 16 48 19 48 23C48 25 45 27 41 27H37L34 38L40 46H34L30 39L24 46H19L24 34L12 31L14 28Z" fill="#6366F1" stroke="${OL}" stroke-width="${SW}" ${RC}/>
      <path d="M23 29L15 23M24 31L16 27" stroke="#38BDF8" stroke-width="2.4" ${RC}/>
      <circle cx="42" cy="21" r="2.1" fill="${OL}"/>
    `,
    dino_iguanodon: () => `
      ${shadow(32,56,16)}
      <path d="M15 43C18 42 22 38 24 34L27 21C29 16 35 14 41 15C46 16 49 20 48 24C47 27 43 28 39 27L37 33L43 31L41 36L36 37V47H30V39H25V47H19V38Z" fill="#22C55E" stroke="${OL}" stroke-width="${SW}" ${RC}/>
      <circle cx="41" cy="20" r="2.1" fill="${OL}"/>
    `,
    item_food: () => ICONS.topic_age(),
    item_sport: () => ICONS.trophy(),
    item_plant: () => `
      ${shadow(32,56,14)}
      <path d="M32 50V30" stroke="#78350F" stroke-width="4" ${RC}/>
      <circle cx="32" cy="24" r="14" fill="var(--c-green,#51CF66)" stroke="${OL}" stroke-width="${SW}"/>
      <circle cx="22" cy="29" r="8" fill="var(--c-green,#51CF66)" stroke="${OL}" stroke-width="${SW}"/>
      <circle cx="42" cy="29" r="8" fill="var(--c-green,#51CF66)" stroke="${OL}" stroke-width="${SW}"/>
    `,
    item_building: () => `
      ${shadow(32,55,18)}
      <rect x="14" y="24" width="36" height="26" rx="5" fill="#E2E8F0" stroke="${OL}" stroke-width="${SW}"/>
      <path d="M10 26L32 11L54 26H10Z" fill="var(--c-purple,#6C63FF)" stroke="${OL}" stroke-width="${SW}" ${RC}/>
      <rect x="27" y="36" width="10" height="14" rx="4" fill="var(--c-orange,#FFA94D)" stroke="${OL}" stroke-width="2.4"/>
    `,

    // ── 9. Card Illustrations (viewBox 0 0 200 120, crisp, low-clutter) ──
    bg_diff_easy: () => `
      <g transform="translate(36,4) scale(0.68)">
        <path d="M14 40 C14 21, 25 10, 40 10 C55 10, 66 21, 66 40 C66 45.5, 61.5 48.5, 56 47.5 C52.5 46.8, 49.5 49, 45.5 49 C42 49, 41.5 47.5, 40 47.5 C38.5 47.5, 38 49, 34.5 49 C30.5 49, 27.5 46.8, 24 47.5 C18.5 48.5, 14 45.5, 14 40 Z" fill="#D0EBFF" stroke="#1C7ED6" stroke-width="2.6"/>
        <path d="M26 48C25 56 27 61 25 67M40 48C40 56 41 61 40 68M54 48C55 56 53 61 55 67" stroke="#3BC9DB" stroke-width="3" ${RC}/>
        <circle cx="34" cy="32" r="2.6" fill="#1864AB"/><circle cx="46" cy="32" r="2.6" fill="#1864AB"/>
      </g>
      <rect x="112" y="34" width="14" height="18" rx="5" fill="#22C55E" stroke="#15803D" stroke-width="2.4"/>
      <rect x="134" y="24" width="14" height="28" rx="5" fill="#E2E8F0"/>
      <rect x="156" y="14" width="14" height="38" rx="5" fill="#E2E8F0"/>
    `,
    bg_diff_medium: () => `
      <g transform="translate(36,4) scale(0.68)">
        <path d="M14 40 C14 21, 25 10, 40 10 C55 10, 66 21, 66 40 C66 45.5, 61.5 48.5, 56 47.5 C52.5 46.8, 49.5 49, 45.5 49 C42 49, 41.5 47.5, 40 47.5 C38.5 47.5, 38 49, 34.5 49 C30.5 49, 27.5 46.8, 24 47.5 C18.5 48.5, 14 45.5, 14 40 Z" fill="#D0EBFF" stroke="#1C7ED6" stroke-width="2.6"/>
        <path d="M26 48C25 56 27 61 25 67M40 48C40 56 41 61 40 68M54 48C55 56 53 61 55 67" stroke="#3BC9DB" stroke-width="3" ${RC}/>
        <circle cx="34" cy="32" r="2.6" fill="#1864AB"/><circle cx="46" cy="32" r="2.6" fill="#1864AB"/>
      </g>
      <rect x="112" y="34" width="14" height="18" rx="5" fill="#3B82F6" stroke="#1D4ED8" stroke-width="2.4"/>
      <rect x="134" y="24" width="14" height="28" rx="5" fill="#3B82F6" stroke="#1D4ED8" stroke-width="2.4"/>
      <rect x="156" y="14" width="14" height="38" rx="5" fill="#E2E8F0"/>
    `,
    bg_diff_hard: () => `
      <g transform="translate(36,4) scale(0.68)">
        <path d="M14 40 C14 21, 25 10, 40 10 C55 10, 66 21, 66 40 C66 45.5, 61.5 48.5, 56 47.5 C52.5 46.8, 49.5 49, 45.5 49 C42 49, 41.5 47.5, 40 47.5 C38.5 47.5, 38 49, 34.5 49 C30.5 49, 27.5 46.8, 24 47.5 C18.5 48.5, 14 45.5, 14 40 Z" fill="#D0EBFF" stroke="#1C7ED6" stroke-width="2.6"/>
        <path d="M26 48C25 56 27 61 25 67M40 48C40 56 41 61 40 68M54 48C55 56 53 61 55 67" stroke="#3BC9DB" stroke-width="3" ${RC}/>
        <circle cx="34" cy="32" r="2.6" fill="#1864AB"/><circle cx="46" cy="32" r="2.6" fill="#1864AB"/>
      </g>
      <rect x="112" y="34" width="14" height="18" rx="5" fill="#F97316" stroke="#C2410C" stroke-width="2.4"/>
      <rect x="134" y="24" width="14" height="28" rx="5" fill="#F97316" stroke="#C2410C" stroke-width="2.4"/>
      <rect x="156" y="14" width="14" height="38" rx="5" fill="#F97316" stroke="#C2410C" stroke-width="2.4"/>
    `,
    bg_diff_olympic: () => `
      <g transform="translate(36,4) scale(0.68)">
        <path d="M14 40 C14 21, 25 10, 40 10 C55 10, 66 21, 66 40 C66 45.5, 61.5 48.5, 56 47.5 C52.5 46.8, 49.5 49, 45.5 49 C42 49, 41.5 47.5, 40 47.5 C38.5 47.5, 38 49, 34.5 49 C30.5 49, 27.5 46.8, 24 47.5 C18.5 48.5, 14 45.5, 14 40 Z" fill="#D0EBFF" stroke="#1C7ED6" stroke-width="2.6"/>
        <path d="M26 48C25 56 27 61 25 67M40 48C40 56 41 61 40 68M54 48C55 56 53 61 55 67" stroke="#3BC9DB" stroke-width="3" ${RC}/>
        <circle cx="34" cy="32" r="2.6" fill="#1864AB"/><circle cx="46" cy="32" r="2.6" fill="#1864AB"/>
      </g>
      <circle cx="140" cy="32" r="22" fill="#BAE6FD" stroke="#0284C7" stroke-width="2.8"/>
      <ellipse cx="140" cy="32" rx="10" ry="22" stroke="#0369A1" stroke-width="2.2"/>
      <path d="M118 32H162" stroke="#0369A1" stroke-width="2.2" ${RC}/>
    `,
    bg_mod_pattern: () => `
      <rect x="10" y="6" width="180" height="100" rx="14" fill="#6D28D9" fill-opacity="0.45" stroke="#A78BFA" stroke-width="2"/>
      <!-- Row 1: 3D Triangle, Sphere, Rounded Cube -->
      <path d="M30 47L48 16L66 47H30Z" fill="#38BDF8" stroke="#0369A1" stroke-width="2.4" ${RC}/>
      <path d="M36 44L48 23L55 36" stroke="#BAE6FD" stroke-width="2" ${RC}/>
      <circle cx="100" cy="32" r="16" fill="#FB923C" stroke="#C2410C" stroke-width="2.4"/>
      <circle cx="94" cy="25" r="5" fill="#FED7AA" fill-opacity="0.75"/>
      <rect x="134" y="16" width="32" height="32" rx="7" fill="#FACC15" stroke="#A16207" stroke-width="2.4"/>
      <rect x="138" y="20" width="24" height="6" rx="3" fill="#FEF08A" fill-opacity="0.7"/>
      <!-- Row 2: Triangle, Sphere -> Glowing ? Tile -->
      <path d="M30 92L48 61L66 92H30Z" fill="#38BDF8" stroke="#0369A1" stroke-width="2.4" ${RC}/>
      <circle cx="100" cy="77" r="16" fill="#FB923C" stroke="#C2410C" stroke-width="2.4"/>
      <circle cx="150" cy="77" r="24" fill="#FDE047" fill-opacity="0.38"/>
      <rect x="132" y="59" width="36" height="36" rx="10" fill="#7C3AED" stroke="#FDE047" stroke-width="2.8"/>
      <text x="150" y="85" text-anchor="middle" fill="#FFFFFF" font-family="Plus Jakarta Sans,sans-serif" font-weight="800" font-size="22">?</text>
    `,
    bg_mod_sort: () => `
      <rect x="10" y="6" width="180" height="100" rx="14" fill="#059669" fill-opacity="0.45" stroke="#6EE7B7" stroke-width="2"/>
      <!-- Curved arrows above ascending blocks -->
      <path d="M46 15C56 9 66 9 74 15M88 14C99 8 110 8 119 14M132 13C144 7 156 7 166 13" stroke="#ECFDF5" stroke-width="2" ${RC}/>
      <!-- Top wooden shelf: 3, 7, 12, 19 -->
      <rect x="20" y="47" width="160" height="7" rx="3" fill="#B45309" stroke="#78350F" stroke-width="1.8"/>
      <rect x="26" y="25" width="28" height="22" rx="5" fill="#FDE68A" stroke="#92400E" stroke-width="2"/>
      <text x="40" y="41" text-anchor="middle" fill="#78350F" font-family="Plus Jakarta Sans,sans-serif" font-weight="800" font-size="13">3</text>
      <rect x="62" y="22" width="30" height="25" rx="5" fill="#FCD34D" stroke="#92400E" stroke-width="2"/>
      <text x="77" y="40" text-anchor="middle" fill="#78350F" font-family="Plus Jakarta Sans,sans-serif" font-weight="800" font-size="13">7</text>
      <rect x="100" y="18" width="32" height="29" rx="5" fill="#FBBF24" stroke="#92400E" stroke-width="2"/>
      <text x="116" y="38" text-anchor="middle" fill="#78350F" font-family="Plus Jakarta Sans,sans-serif" font-weight="800" font-size="13">12</text>
      <rect x="140" y="14" width="34" height="33" rx="5" fill="#F59E0B" stroke="#78350F" stroke-width="2"/>
      <text x="157" y="37" text-anchor="middle" fill="#78350F" font-family="Plus Jakarta Sans,sans-serif" font-weight="800" font-size="14">19</text>
      <!-- Bottom wooden shelf: 4 animal cards by size -->
      <rect x="20" y="94" width="160" height="7" rx="3" fill="#B45309" stroke="#78350F" stroke-width="1.8"/>
      <rect x="26" y="72" width="26" height="22" rx="4" fill="#FEF3C7" stroke="#065F46" stroke-width="1.8"/>
      <circle cx="39" cy="83" r="6" fill="#94A3B8"/>
      <rect x="60" y="68" width="30" height="26" rx="4" fill="#DCFCE7" stroke="#065F46" stroke-width="1.8"/>
      <circle cx="75" cy="81" r="7.5" fill="#64748B"/>
      <rect x="98" y="62" width="34" height="32" rx="4" fill="#FEF9C3" stroke="#065F46" stroke-width="1.8"/>
      <circle cx="115" cy="78" r="9.5" fill="#F59E0B"/>
      <rect x="140" y="57" width="36" height="37" rx="5" fill="#FFEDD5" stroke="#065F46" stroke-width="1.8"/>
      <circle cx="158" cy="75" r="11" fill="#D97706"/>
    `,
    bg_mod_geometry: () => `
      <rect x="10" y="6" width="180" height="100" rx="14" fill="#D97706" fill-opacity="0.45" stroke="#FDE68A" stroke-width="2"/>
      <!-- Tilted grid paper -->
      <rect x="34" y="14" width="122" height="82" rx="8" fill="#FFFBEB" stroke="#92400E" stroke-width="2.2" transform="rotate(-4 95 55)"/>
      <path d="M58 14V96M84 14V96M110 14V96M136 14V96M34 36H156M34 58H156M34 80H156" stroke="#FDE68A" stroke-width="1.4" transform="rotate(-4 95 55)"/>
      <!-- Shapes on paper -->
      <path d="M58 58L74 28L94 54Z" fill="#60A5FA" stroke="#1D4ED8" stroke-width="2" ${RC}/>
      <path d="M96 54L110 30L128 50Z" fill="#FDE047" stroke="#CA8A04" stroke-width="2" ${RC}/>
      <rect x="68" y="62" width="22" height="22" rx="2" fill="#4ADE80" stroke="#15803D" stroke-width="2"/>
      <!-- Set square + ruler -->
      <path d="M24 88L24 54L56 88H24Z" fill="#FDBA74" stroke="#78350F" stroke-width="2" ${RC}/>
      <rect x="20" y="28" width="46" height="11" rx="2" fill="#FDE68A" stroke="#78350F" stroke-width="1.8" transform="rotate(-38 43 33)"/>
      <!-- 3D Cube & blocks -->
      <path d="M138 30L154 21L170 30L154 39Z" fill="#FEF08A" stroke="#92400E" stroke-width="1.8"/>
      <path d="M138 30V48L154 57V39Z" fill="#FACC15" stroke="#92400E" stroke-width="1.8"/>
      <path d="M170 30V48L154 57V39Z" fill="#EA580C" stroke="#92400E" stroke-width="1.8"/>
      <rect x="148" y="64" width="20" height="26" rx="3" fill="#EF4444" stroke="#7F1D1D" stroke-width="1.8"/>
      <rect x="124" y="74" width="18" height="18" rx="3" fill="#22C55E" stroke="#14532D" stroke-width="1.8"/>
    `,
    bg_mod_realworld: () => `
      <rect x="10" y="6" width="180" height="100" rx="14" fill="#E11D48" fill-opacity="0.45" stroke="#FDA4AF" stroke-width="2"/>
      <!-- Paper bag & Banknotes -->
      <rect x="52" y="14" width="32" height="34" rx="4" fill="#D97706" stroke="#78350F" stroke-width="2"/>
      <rect x="114" y="16" width="46" height="26" rx="4" fill="#86EFAC" stroke="#15803D" stroke-width="2" transform="rotate(-12 137 29)"/>
      <rect x="122" y="24" width="44" height="24" rx="4" fill="#DDD6FE" stroke="#5B21B6" stroke-width="2" transform="rotate(8 144 36)"/>
      <!-- Analog Clock -->
      <circle cx="96" cy="52" r="24" fill="#FFFFFF" stroke="#1E3A8A" stroke-width="2.6"/>
      <circle cx="96" cy="52" r="19" fill="#F8FAFC" stroke="#CBD5E1" stroke-width="1.5"/>
      <path d="M96 38V52L107 58" stroke="#DC2626" stroke-width="2.6" ${RC}/>
      <circle cx="96" cy="52" r="2.5" fill="#1E3A8A"/>
      <!-- Apple -->
      <circle cx="42" cy="58" r="14" fill="#EF4444" stroke="#7F1D1D" stroke-width="2.2"/>
      <path d="M42 44C43 39 47 38 49 40" stroke="#15803D" stroke-width="2.4" ${RC}/>
      <!-- Measuring Tape -->
      <circle cx="46" cy="86" r="12" fill="#FDE047" stroke="#A16207" stroke-width="2"/>
      <path d="M56 92H100" stroke="#FDE047" stroke-width="8" ${RC}/>
      <path d="M56 92H100" stroke="#A16207" stroke-width="2" stroke-dasharray="4 4"/>
      <!-- Bananas -->
      <path d="M122 86C138 84 152 74 156 58C146 68 134 74 118 76Z" fill="#FDE047" stroke="#A16207" stroke-width="2.2" ${RC}/>
      <path d="M128 92C146 90 160 80 164 64C154 74 142 80 124 82Z" fill="#FACC15" stroke="#A16207" stroke-width="2.2" ${RC}/>
    `,
    island_done: () => `
      <ellipse cx="48" cy="58" rx="40" ry="15" fill="#FDE047" stroke="#A16207" stroke-width="2.2"/>
      <ellipse cx="48" cy="50" rx="31" ry="12" fill="#22C55E" stroke="#15803D" stroke-width="2.2"/>
      <path d="M48 48V18" stroke="#78350F" stroke-width="3" ${RC}/>
      <path d="M48 18L72 25L48 33Z" fill="#2563EB" stroke="#1E3A8A" stroke-width="2" ${RC}/>
      <path d="M53 25L56 28L62 22" stroke="#FFFFFF" stroke-width="2.4" ${RC}/>
    `,
    island_current: () => `
      <ellipse cx="48" cy="58" rx="42" ry="16" fill="#FDE047" stroke="#A16207" stroke-width="2.4"/>
      <ellipse cx="48" cy="48" rx="34" ry="13" fill="#4ADE80" stroke="#15803D" stroke-width="2.4"/>
      <circle cx="32" cy="46" r="3.5" fill="#F472B6"/><circle cx="62" cy="45" r="3.5" fill="#FEF08A"/>
      <circle cx="48" cy="42" r="3.5" fill="#FFFFFF"/>
    `,
    island_locked: () => `
      <ellipse cx="48" cy="58" rx="38" ry="14" fill="#94A3B8" stroke="#475569" stroke-width="2.2"/>
      <path d="M22 54C26 42 36 38 48 38C60 38 70 42 74 54Z" fill="#CBD5E1" stroke="#475569" stroke-width="2.2"/>
      <path d="M40 38V31C40 26.5 43.5 23 48 23C52.5 23 56 26.5 56 31V38" stroke="#B45309" stroke-width="3.2" ${RC}/>
      <rect x="36" y="37" width="24" height="19" rx="5" fill="#FACC15" stroke="#92400E" stroke-width="2.4"/>
      <circle cx="48" cy="46" r="2.5" fill="#78350F"/>
    `,
    island_treasure_locked: () => `
      <ellipse cx="56" cy="70" rx="46" ry="16" fill="#94A3B8" stroke="#475569" stroke-width="2.4"/>
      <path d="M24 65C30 48 44 43 56 43C68 43 82 48 88 65Z" fill="#CBD5E1" stroke="#475569" stroke-width="2.4"/>
      <path d="M46 43V34C46 28.5 50.5 24 56 24C61.5 24 66 28.5 66 34V43" stroke="#B45309" stroke-width="3.6" ${RC}/>
      <rect x="41" y="42" width="30" height="23" rx="6" fill="#FACC15" stroke="#92400E" stroke-width="2.5"/>
      <circle cx="56" cy="53" r="3" fill="#78350F"/>
    `,
    island_treasure_open: () => `
      <ellipse cx="56" cy="70" rx="48" ry="17" fill="#FDE047" stroke="#A16207" stroke-width="2.4"/>
      <ellipse cx="56" cy="60" rx="38" ry="14" fill="#4ADE80" stroke="#15803D" stroke-width="2.4"/>
      <path d="M26 56C25 42 29 32 34 26" stroke="#78350F" stroke-width="3.4" ${RC}/>
      <path d="M34 26C26 23 20 26 18 32M34 26C32 19 38 16 44 20M34 26C41 24 46 29 45 35" stroke="#16A34A" stroke-width="3.2" ${RC}/>
      <rect x="42" y="42" width="36" height="22" rx="5" fill="#D97706" stroke="#78350F" stroke-width="2.4"/>
      <path d="M40 42L45 30H75L80 42Z" fill="#FACC15" stroke="#92400E" stroke-width="2.4"/>
      <circle cx="60" cy="40" r="4" fill="#FEF08A"/>
    `,
    island_treasure_done: () => `
      <ellipse cx="56" cy="70" rx="48" ry="17" fill="#FDE047" stroke="#A16207" stroke-width="2.4"/>
      <ellipse cx="56" cy="60" rx="38" ry="14" fill="#4ADE80" stroke="#15803D" stroke-width="2.4"/>
      <circle cx="56" cy="34" r="24" fill="#FDE047" fill-opacity="0.4"/>
      <path d="M46 21L49 14L56 19L63 14L66 21Z" fill="#FACC15" stroke="#78350F" stroke-width="2" ${RC}/>
      <path d="M39 39C39 27 46 20 56 20C66 20 73 27 73 39C73 42 68 44 56 44C44 44 39 42 39 39Z" fill="#A855F7" stroke="#4C1D95" stroke-width="2.4"/>
      <circle cx="50" cy="33" r="2.3" fill="#FFFFFF"/><circle cx="62" cy="33" r="2.3" fill="#FFFFFF"/>
      <path d="M48 44V56M56 44V58M64 44V56" stroke="#F59E0B" stroke-width="2.6" ${RC}/>
      <circle cx="82" cy="24" r="10" fill="#16A34A" stroke="#FFFFFF" stroke-width="2"/>
      <path d="M77 24L80.5 27.5L87 21" stroke="#FFFFFF" stroke-width="2.4" ${RC}/>
    `,
  };

  // Distinct icons for familiar Vietnamese children's items
  Object.assign(ICONS, {
    veh_bike: () => `
      ${shadow(32,54,18)}
      <circle cx="19" cy="40" r="9" stroke="${OL}" stroke-width="3" fill="#E0F2FE"/>
      <circle cx="45" cy="40" r="9" stroke="${OL}" stroke-width="3" fill="#E0F2FE"/>
      <path d="M19 40L29 26H40L45 40M29 26L33 40H19M38 22H44" stroke="var(--c-blue,#4DABF7)" stroke-width="3.2" ${RC}/>
    `,
    veh_plane: () => `
      ${shadow(32,55,18)}
      <path d="M10 34L26 30L34 14L40 16L36 30L50 28L54 32L50 36L36 36L40 48L34 50L26 36L10 34Z" fill="var(--c-blue,#4DABF7)" stroke="${OL}" stroke-width="${SW}" ${RC}/>
    `,
    veh_rocket: () => `
      ${shadow(32,56,14)}
      <path d="M32 10C40 18 42 30 39 42H25C22 30 24 18 32 10Z" fill="#FFFFFF" stroke="${OL}" stroke-width="${SW}" ${RC}/>
      <path d="M25 34L17 42L24 44M39 34L47 42L40 44" fill="var(--c-pink,#FF6B9D)" stroke="${OL}" stroke-width="2.4" ${RC}/>
      <circle cx="32" cy="25" r="4.5" fill="var(--c-blue,#4DABF7)" stroke="${OL}" stroke-width="2"/>
      <path d="M28 46L32 54L36 46" fill="var(--c-orange,#FFA94D)" stroke="${OL}" stroke-width="2" ${RC}/>
    `,
    food_pizza: () => `
      ${shadow(32,55,16)}
      <path d="M14 18C26 11 38 11 50 18L32 51L14 18Z" fill="var(--c-yellow,#FFD43B)" stroke="${OL}" stroke-width="${SW}" ${RC}/>
      <path d="M14 18C26 11 38 11 50 18" stroke="var(--c-orange,#FFA94D)" stroke-width="5" ${RC}/>
      <circle cx="29" cy="27" r="3" fill="#EF4444"/><circle cx="37" cy="25" r="2.8" fill="#EF4444"/><circle cx="32" cy="36" r="3" fill="#EF4444"/>
    `,
    food_candy: () => `
      ${shadow(32,54,16)}
      <path d="M12 24L22 32L12 40V24ZM52 24L42 32L52 40V24Z" fill="var(--c-pink,#FF6B9D)" stroke="${OL}" stroke-width="2.4" ${RC}/>
      <rect x="20" y="21" width="24" height="22" rx="10" fill="var(--c-yellow,#FFD43B)" stroke="${OL}" stroke-width="${SW}"/>
      <path d="M28 22V42M36 22V42" stroke="var(--c-pink,#FF6B9D)" stroke-width="2.6" ${RC}/>
    `,
    bld_house: () => `
      ${shadow(32,55,18)}
      <rect x="16" y="27" width="32" height="23" rx="4" fill="#FEF3C7" stroke="${OL}" stroke-width="${SW}"/>
      <path d="M11 29L32 13L53 29H11Z" fill="#EF4444" stroke="${OL}" stroke-width="${SW}" ${RC}/>
      <rect x="27" y="37" width="10" height="13" rx="3" fill="var(--c-orange,#FFA94D)" stroke="${OL}" stroke-width="2.2"/>
    `,
    jelly_1: () => `
      <path d="M16 32C16 20 23 13 32 13C41 13 48 20 48 32C48 35 44 37 32 37C20 37 16 35 16 32Z" fill="#7DD3FC" stroke="${OL}" stroke-width="2.5"/>
      <circle cx="26" cy="26" r="2.4" fill="${OL}"/><circle cx="38" cy="26" r="2.4" fill="${OL}"/>
      <path d="M29 30C31 32 33 32 35 30" stroke="${OL}" stroke-width="2" ${RC}/>
      <path d="M24 37C23 44 25 48 23 53M32 37C32 45 33 49 32 54M40 37C41 44 39 48 41 53" stroke="#0284C7" stroke-width="2.6" ${RC}/>
    `,
    jelly_2: () => `
      <circle cx="32" cy="28" r="20" fill="#FEF08A" fill-opacity="0.45"/>
      <path d="M16 32C16 20 23 13 32 13C41 13 48 20 48 32C48 35 44 37 32 37C20 37 16 35 16 32Z" fill="#FDE047" stroke="${OL}" stroke-width="2.5"/>
      <circle cx="26" cy="26" r="2.4" fill="${OL}"/><circle cx="38" cy="26" r="2.4" fill="${OL}"/>
      <path d="M29 30C31 32 33 32 35 30" stroke="${OL}" stroke-width="2" ${RC}/>
      <path d="M24 37C22 44 26 48 24 53M32 37C31 45 34 49 32 54M40 37C42 44 38 48 40 53" stroke="#CA8A04" stroke-width="2.6" ${RC}/>
    `,
    jelly_3: () => `
      <circle cx="14" cy="18" r="4" fill="#BAE6FD" stroke="${OL}" stroke-width="1.8"/>
      <circle cx="50" cy="20" r="3" fill="#BAE6FD" stroke="${OL}" stroke-width="1.8"/>
      <path d="M16 32C16 20 23 13 32 13C41 13 48 20 48 32C48 35 44 37 32 37C20 37 16 35 16 32Z" fill="#38BDF8" stroke="${OL}" stroke-width="2.5"/>
      <circle cx="25" cy="23" r="3" fill="#FFFFFF" fill-opacity="0.6"/>
      <circle cx="26" cy="27" r="2.3" fill="${OL}"/><circle cx="38" cy="27" r="2.3" fill="${OL}"/>
      <path d="M24 37C23 44 25 48 23 53M32 37C32 45 33 49 32 54M40 37C41 44 39 48 41 53" stroke="#0369A1" stroke-width="2.6" ${RC}/>
    `,
    jelly_4: () => `
      <path d="M16 32C16 20 23 13 32 13C41 13 48 20 48 32C48 35 44 37 32 37C20 37 16 35 16 32Z" fill="#FB7185" stroke="${OL}" stroke-width="2.5"/>
      <circle cx="26" cy="26" r="2.3" fill="${OL}"/><circle cx="38" cy="26" r="2.3" fill="${OL}"/>
      <path d="M29 30C31 32 33 32 35 30" stroke="${OL}" stroke-width="2" ${RC}/>
      <path d="M23 37C21 44 25 48 22 53M32 37C32 45 33 49 32 54M41 37C43 44 39 48 42 53" stroke="#E11D48" stroke-width="2.6" ${RC}/>
    `,
    jelly_5: () => `
      <path d="M16 32C16 20 23 13 32 13C41 13 48 20 48 32C48 35 44 37 32 37C20 37 16 35 16 32Z" fill="#FDBA74" stroke="${OL}" stroke-width="2.5"/>
      <path d="M32 15L34 19L38 19.5L35 22L36 26L32 24L28 26L29 22L26 19.5L30 19Z" fill="#F59E0B" stroke="${OL}" stroke-width="1.4"/>
      <circle cx="25" cy="29" r="2.2" fill="${OL}"/><circle cx="39" cy="29" r="2.2" fill="${OL}"/>
      <path d="M24 37C23 44 25 48 23 53M32 37C32 45 33 49 32 54M40 37C41 44 39 48 41 53" stroke="#EA580C" stroke-width="2.6" ${RC}/>
    `,
    jelly_6: () => `
      <path d="M16 32C16 20 23 13 32 13C41 13 48 20 48 32C48 35 44 37 32 37C20 37 16 35 16 32Z" fill="#2DD4BF" stroke="${OL}" stroke-width="2.5"/>
      <path d="M20 24C25 21 39 21 44 24" stroke="#CCFBF1" stroke-width="2.4" ${RC}/>
      <circle cx="26" cy="28" r="2.3" fill="${OL}"/><circle cx="38" cy="28" r="2.3" fill="${OL}"/>
      <path d="M22 37C19 43 26 48 21 53M32 37C30 44 35 49 31 54M42 37C39 43 45 48 40 53" stroke="#0D9488" stroke-width="2.6" ${RC}/>
    `,
    jelly_7: () => `
      <path d="M16 32C16 20 23 13 32 13C41 13 48 20 48 32Z" fill="#F472B6" stroke="${OL}" stroke-width="2.5"/>
      <path d="M17 32C20 23 26 18 32 18C38 18 44 23 47 32Z" fill="#FACC15"/>
      <path d="M19 32C22 26 27 23 32 23C37 23 42 26 45 32Z" fill="#60A5FA"/>
      <path d="M16 32C16 35 20 37 32 37C44 37 48 35 48 32" fill="#A78BFA" stroke="${OL}" stroke-width="2.5"/>
      <circle cx="26" cy="28" r="2.2" fill="${OL}"/><circle cx="38" cy="28" r="2.2" fill="${OL}"/>
      <path d="M24 37V52M32 37V54M40 37V52" stroke="#7C3AED" stroke-width="2.6" ${RC}/>
    `,
    jelly_8: () => `
      <path d="M16 32C16 20 23 13 32 13C41 13 48 20 48 32C48 35 44 37 32 37C20 37 16 35 16 32Z" fill="#E0E7FF" stroke="${OL}" stroke-width="2.5"/>
      <circle cx="32" cy="20" r="4.2" fill="#FFFFFF" stroke="#6366F1" stroke-width="1.8"/>
      <circle cx="26" cy="28" r="2.3" fill="${OL}"/><circle cx="38" cy="28" r="2.3" fill="${OL}"/>
      <path d="M24 37C23 44 25 48 23 53M32 37C32 45 33 49 32 54M40 37C41 44 39 48 41 53" stroke="#6366F1" stroke-width="2.6" ${RC}/>
    `,
    jelly_9: () => `
      <path d="M16 32C16 20 23 13 32 13C41 13 48 20 48 32C48 35 44 37 32 37C20 37 16 35 16 32Z" fill="#818CF8" stroke="${OL}" stroke-width="2.5"/>
      <path d="M34 17A5 5 0 1 0 38 24A4 4 0 1 1 34 17Z" fill="#FEF08A"/>
      <circle cx="26" cy="28" r="2.3" fill="${OL}"/><circle cx="38" cy="28" r="2.3" fill="${OL}"/>
      <path d="M24 37C23 44 25 48 23 53M32 37C32 45 33 49 32 54M40 37C41 44 39 48 41 53" stroke="#4338CA" stroke-width="2.6" ${RC}/>
    `,
    jelly_10: () => `
      <circle cx="32" cy="30" r="24" fill="#FDE047" fill-opacity="0.35"/>
      <path d="M22 15L25 8L32 13L39 8L42 15Z" fill="#FACC15" stroke="${OL}" stroke-width="2.2" ${RC}/>
      <path d="M15 33C15 21 22 14 32 14C42 14 49 21 49 33C49 36 44 38 32 38C20 38 15 36 15 33Z" fill="#A855F7" stroke="${OL}" stroke-width="2.5"/>
      <circle cx="26" cy="27" r="2.4" fill="#FFFFFF"/><circle cx="38" cy="27" r="2.4" fill="#FFFFFF"/>
      <path d="M28 31C31 33 33 33 36 31" stroke="#FFFFFF" stroke-width="2" ${RC}/>
      <path d="M23 38C22 45 25 49 23 54M32 38C32 46 33 50 32 55M41 38C42 45 39 49 41 54" stroke="#F59E0B" stroke-width="2.8" ${RC}/>
    `,
    jelly_10_silhouette: () => `
      <path d="M22 15L25 8L32 13L39 8L42 15Z" fill="#94A3B8" stroke="#64748B" stroke-width="2" ${RC}/>
      <path d="M15 33C15 21 22 14 32 14C42 14 49 21 49 33C49 36 44 38 32 38C20 38 15 36 15 33Z" fill="#CBD5E1" stroke="#64748B" stroke-width="2.2"/>
      <path d="M23 38V52M32 38V54M41 38V52" stroke="#94A3B8" stroke-width="2.6" ${RC}/>
    `,
    treasure_chest: () => `
      <rect x="13" y="25" width="38" height="24" rx="5" fill="#D97706" stroke="${OL}" stroke-width="2.6"/>
      <path d="M13 28C13 18 20 14 32 14C44 14 51 18 51 28H13Z" fill="#F59E0B" stroke="${OL}" stroke-width="2.6"/>
      <rect x="27" y="24" width="10" height="10" rx="2" fill="#FEF08A" stroke="${OL}" stroke-width="2.2"/>
      <circle cx="32" cy="29" r="1.8" fill="${OL}"/>
      <path d="M15 35H49" stroke="${OL}" stroke-width="2.2"/>
    `
  });

  // Legacy codepoint lookup without literal emoji characters
  const LEGACY_CP = {
    0x1F431: 'avatar_cat', 0x1F436: 'avatar_dog', 0x1F430: 'avatar_rabbit',
    0x1F98A: 'avatar_fox', 0x1F42F: 'avatar_tiger', 0x1F466: 'avatar_boy', 0x1F467: 'avatar_girl'
  };

  const Q_BASE = 'takamy_icons/Q1-Q2-Q3-Q4-3D/Q1-Q3-Q4-3D/03_sprites_webp_256';
  const Q2_BASE = 'takamy_icons/Q1-Q2-Q3-Q4-3D/02_sprites';
  const LV_BASE = 'takamy_icons/level/03_sprites_webp';
  const IMAGE_ICONS = {
    // Tier 1-4 buttons (WebP)
    btn_tier_1_easy:    `${LV_BASE}/btn_tier_1_easy.webp`,
    btn_tier_2_medium:  `${LV_BASE}/btn_tier_2_medium.webp`,
    btn_tier_3_hard:    `${LV_BASE}/btn_tier_3_hard.webp`,
    btn_tier_4_olympic: `${LV_BASE}/btn_tier_4_olympic.webp`,
    // Topic badges (WebP)
    topic_pattern:   'assets/icons-3d/topic-q1.png',
    topic_sort:      'assets/icons-3d/topic-q2.png',
    topic_geometry:  'assets/icons-3d/topic-q3.png',
    topic_realworld: 'assets/icons-3d/topic-q4.png',
    // Q1 pattern sprites (WebP)
    pat_amber_bubble: `${Q_BASE}/q1_ocean/pat_amber_bubble.webp`,
    pat_conch:        `${Q_BASE}/q1_ocean/pat_conch.webp`,
    pat_pearl_clam:   `${Q_BASE}/q1_ocean/pat_pearl_clam.webp`,
    pat_sapphire_gem: `${Q_BASE}/q1_ocean/pat_sapphire_gem.webp`,
    pat_scallop:      `${Q_BASE}/q1_ocean/pat_scallop.webp`,
    pat_starfish:     `${Q_BASE}/q1_ocean/pat_starfish.webp`,
    pat_clover:       `${Q_BASE}/q1_shapes/pat_clover.webp`,
    pat_crescent:     `${Q_BASE}/q1_shapes/pat_crescent.webp`,
    pat_heart_gem:    `${Q_BASE}/q1_shapes/pat_heart_gem.webp`,
    pat_raindrop:     `${Q_BASE}/q1_shapes/pat_raindrop.webp`,
    pat_star:         `${Q_BASE}/q1_shapes/pat_star.webp`,
    pat_strawberry:   `${Q_BASE}/q1_shapes/pat_strawberry.webp`,
    // Q2 ocean companions (PNG, <=81 KB)
    avatar_octopus:    `${Q2_BASE}/ocean_companions/01_coral_octopus.png`,
    avatar_turtle:     `${Q2_BASE}/ocean_companions/02_sea_turtle.png`,
    avatar_crab:       `${Q2_BASE}/ocean_companions/03_mint_crab.png`,
    avatar_pufferfish: `${Q2_BASE}/ocean_companions/04_golden_pufferfish.png`,
    avatar_dolphin:    `${Q2_BASE}/ocean_companions/05_teal_dolphin.png`,
    avatar_jellyfish:  `${Q2_BASE}/ocean_companions/06_lavender_jellyfish.png`,
    // Q2 sea creatures (PNG, <=103 KB; sea_dolphin separated from avatar_dolphin)
    sea_shrimp:      `${Q2_BASE}/sea_creatures/01_shrimp.png`,
    sea_salmon:      `${Q2_BASE}/sea_creatures/02_salmon.png`,
    sea_dolphin:     `${Q2_BASE}/sea_creatures/03_bottlenose_dolphin.png`,
    sea_whale_shark: `${Q2_BASE}/sea_creatures/04_whale_shark.png`,
    sea_blue_whale:  `${Q2_BASE}/sea_creatures/05_blue_whale.png`,
    // Q2 dinosaurs (PNG; stegosaurus & brachiosaurus >150 KB, lazy-load only)
    dino_velociraptor:  `${Q2_BASE}/dinosaurs/01_velociraptor.png`,
    dino_protoceratops: `${Q2_BASE}/dinosaurs/02_protoceratops.png`,
    dino_stegosaurus:   `${Q2_BASE}/dinosaurs/03_stegosaurus.webp`,
    dino_brachiosaurus: `${Q2_BASE}/dinosaurs/04_brachiosaurus.webp`,
    // Q2 castles (PNG; iron_stronghold & sun_crystal >150 KB, lazy-load only)
    castle_watchtower:      `${Q2_BASE}/castles_power/01_wooden_watchtower.png`,
    castle_stone_tower:     `${Q2_BASE}/castles_power/02_stone_tower.png`,
    castle_wind_fortress:   `${Q2_BASE}/castles_power/03_wind_fortress.png`,
    castle_bronze:          `${Q2_BASE}/castles_power/04_bronze_castle.png`,
    castle_iron_stronghold: `${Q2_BASE}/castles_power/05_iron_stronghold.webp`,
    castle_sun_crystal:     `${Q2_BASE}/castles_power/06_sun_crystal_citadel.webp`,
    // Q2 ocean depth diorama (873 KB — illustration/hint ONLY, never drag card)
    scene_ocean_depth: `${Q2_BASE}/ocean_depth/01_ocean_depth_diorama.png`,
    // Q3 2D/3D/Tools (WebP — icon/hint only, NEVER replace math SVG/Canvas)
    geo2d_circle:       `${Q_BASE}/q3_2d/geo2d_circle.webp`,
    geo2d_hexagon:      `${Q_BASE}/q3_2d/geo2d_hexagon.webp`,
    geo2d_rect:         `${Q_BASE}/q3_2d/geo2d_rect.webp`,
    geo2d_rhombus:      `${Q_BASE}/q3_2d/geo2d_rhombus.webp`,
    geo2d_square:       `${Q_BASE}/q3_2d/geo2d_square.webp`,
    geo2d_triangle:     `${Q_BASE}/q3_2d/geo2d_triangle.webp`,
    geo3d_cone:         `${Q_BASE}/q3_3d/geo3d_cone.webp`,
    geo3d_cube:         `${Q_BASE}/q3_3d/geo3d_cube.webp`,
    geo3d_cuboid:       `${Q_BASE}/q3_3d/geo3d_cuboid.webp`,
    geo3d_cylinder:     `${Q_BASE}/q3_3d/geo3d_cylinder.webp`,
    geo3d_pyramid:      `${Q_BASE}/q3_3d/geo3d_pyramid.webp`,
    geo3d_sphere:       `${Q_BASE}/q3_3d/geo3d_sphere.webp`,
    geotool_compass:    `${Q_BASE}/q3_tools/geotool_compass.webp`,
    geotool_protractor: `${Q_BASE}/q3_tools/geotool_protractor.webp`,
    geotool_ruler:      `${Q_BASE}/q3_tools/geotool_ruler.webp`,
    geotool_set_square: `${Q_BASE}/q3_tools/geotool_set_square.webp`,
    geotool_tape:       `${Q_BASE}/q3_tools/geotool_tape.webp`,
    geotool_unit_cubes: `${Q_BASE}/q3_tools/geotool_unit_cubes.webp`,
    // Q4 subtopics & props (WebP)
    rw_age:               `${Q_BASE}/q4_subtopics/rw_age.webp`,
    rw_calendar:          `${Q_BASE}/q4_subtopics/rw_calendar.webp`,
    rw_measurement:       `${Q_BASE}/q4_subtopics/rw_measurement.webp`,
    rw_money:             `${Q_BASE}/q4_subtopics/rw_money.webp`,
    rw_motion:            `${Q_BASE}/q4_subtopics/rw_motion.webp`,
    rw_time:              `${Q_BASE}/q4_subtopics/rw_time.webp`,
    prop_backpack:        `${Q_BASE}/q4_props/prop_backpack.webp`,
    prop_bus:             `${Q_BASE}/q4_props/prop_bus.webp`,
    prop_notebook_pencil: `${Q_BASE}/q4_props/prop_notebook_pencil.webp`,
    prop_pitcher:         `${Q_BASE}/q4_props/prop_pitcher.webp`,
    prop_stopwatch:       `${Q_BASE}/q4_props/prop_stopwatch.webp`,
    prop_tote_bag:        `${Q_BASE}/q4_props/prop_tote_bag.webp`
  };

  function resolveKey(name) {
    if (!name) return null;
    if (IMAGE_ICONS[name]) return name;
    if (ICONS[name]) return name;
    const cp = typeof name === 'string' ? name.codePointAt(0) : 0;
    return LEGACY_CP[cp] || null;
  }

  function render(name, size = 'md', className = '', title = '') {
    const resolved = resolveKey(name);
    if (!resolved) return '';
    const sizeCls = SIZE_TOKENS[size] || 'icon-md';
    const lang = window.currentLang || 'vi';
    const autoLabel = title || (LABELS[resolved] ? LABELS[resolved][lang] : '');
    if (IMAGE_ICONS[resolved]) {
      const a11yImg = title ? ` alt="${title}"` : ' alt=""';
      return `<img src="${IMAGE_ICONS[resolved]}"${a11yImg} class="q-icon-img app-icon ${sizeCls} ${className}" decoding="async" loading="lazy" draggable="false"${title ? ` title="${title}"` : ''}>`;
    }
    const fn = ICONS[resolved];
    if (!fn) return '';
    const titleTag = autoLabel ? `<title>${autoLabel}</title>` : '';
    const a11y = autoLabel ? `role="img" aria-label="${autoLabel}"` : 'aria-hidden="true"';
    const vb = resolved === 'jellyfish'
      ? '0 0 80 80'
      : resolved.startsWith('island_treasure_')
      ? '0 0 112 92'
      : resolved.startsWith('island_')
      ? '0 0 96 80'
      : resolved.startsWith('lang_')
      ? '0 0 80 56'
      : resolved.startsWith('bg_')
      ? '0 0 200 112'
      : '0 0 64 64';
    const par = resolved.startsWith('bg_') ? ' preserveAspectRatio="xMidYMin meet"' : '';
    return `<svg class="app-icon ${sizeCls} ${className}" viewBox="${vb}"${par} fill="none" xmlns="http://www.w3.org/2000/svg" ${a11y}>${titleTag}${fn()}</svg>`;
  }

  // Uniform-size VND Banknote SVG (distinguished by color + bold denomination text)
  function vndNote(amount, lang = 'vi') {
    const palette = {
      5000:   { bg: '#60A5FA', acc: '#1D4ED8', txt: '5.000' },
      10000:  { bg: '#FBBF24', acc: '#B45309', txt: '10.000' },
      20000:  { bg: '#38BDF8', acc: '#0369A1', txt: '20.000' },
      50000:  { bg: '#F472B6', acc: '#BE185D', txt: '50.000' },
      100000: { bg: '#4ADE80', acc: '#15803D', txt: '100.000' },
      200000: { bg: '#FB923C', acc: '#C2410C', txt: '200.000' },
      500000: { bg: '#22D3EE', acc: '#0E7490', txt: '500.000' }
  };
    const num = Math.round(Number(amount) || 0);
    const cfg = palette[num] || {
      bg: '#A78BFA',
      acc: '#5B21B6',
      txt: num.toLocaleString(lang === 'vi' ? 'vi-VN' : 'en-US')
  };
    const label = lang === 'vi' ? `Tờ ${cfg.txt} đồng` : `${cfg.txt} VND note`;
    return `<svg class="app-icon vnd-note-svg" viewBox="0 0 112 64" fill="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${label}">
      <rect x="4" y="6" width="104" height="52" rx="10" fill="${cfg.bg}" stroke="${OL}" stroke-width="2.75"/>
      <rect x="10" y="12" width="92" height="40" rx="6" fill="#FFFFFF" fill-opacity="0.22" stroke="${cfg.acc}" stroke-width="1.6"/>
      <text x="15" y="23" fill="${OL}" font-family="Plus Jakarta Sans,sans-serif" font-weight="800" font-size="9">${cfg.txt}</text>
      <text x="97" y="48" text-anchor="end" fill="${OL}" font-family="Plus Jakarta Sans,sans-serif" font-weight="800" font-size="9">${cfg.txt}</text>
      <text x="56" y="37" text-anchor="middle" fill="#FFFFFF" stroke="${OL}" stroke-width="2.4" paint-order="stroke" font-family="Plus Jakarta Sans,sans-serif" font-weight="800" font-size="16">${cfg.txt}</text>
    </svg>`;
  }

  function avatar(keyOrEmoji, size = 'md', className = '', title = '') {
    const bg2Avatars = {
      bg2_jelly: 'assets/bg2/avatar-jelly.png',
      bg2_octopus: 'assets/bg2/avatar-octopus.png',
      bg2_starfish: 'assets/bg2/avatar-starfish.png',
      bg2_turtle: 'assets/bg2/avatar-turtle.png'
    };
    const avatarPx = { sm: 28, md: 36, lg: 48, xl: 64 }[size] || (typeof size === 'number' ? size : 28);
    const imgSrc = bg2Avatars[keyOrEmoji] || (typeof keyOrEmoji === 'string' && keyOrEmoji.startsWith('data:image/') ? keyOrEmoji : '');
    if (imgSrc) {
      return `<img src="${imgSrc}" alt="" class="custom-avatar-img ${className}" style="width:${avatarPx}px;height:${avatarPx}px;border-radius:50%;object-fit:cover;display:inline-block;vertical-align:middle;"${title ? ` title="${title}"` : ''}>`;
    }
    const map = { cat: 'avatar_cat', dog: 'avatar_dog', rabbit: 'avatar_rabbit', fox: 'avatar_fox', tiger: 'avatar_tiger', boy: 'avatar_boy', girl: 'avatar_girl' };
    const name = map[keyOrEmoji] || resolveKey(keyOrEmoji) || 'avatar_cat';
    return render(name, size, className, title);
  }

  function stars(count, max = 3, size = 'sm') {
    let html = '';
    for (let i = 0; i < max; i++) {
      html += render(i < count ? 'star_full' : 'star_empty', size, i < count ? 'icon-star-earned' : 'icon-star-empty');
    }
    return `<span class="icon-inline-row">${html}</span>`;
  }

  function diffIcon(diff, size = 'sm') {
    const map = { easy: 'diff_easy', medium: 'diff_medium', hard: 'diff_hard', olympic: 'diff_olympic' };
    return render(map[diff] || 'diff_easy', size);
  }

  return {
    render,
    vndNote,
    avatar,
    stars,
    diffIcon,
    IMAGE_ICONS,
    has: (name) => Boolean(resolveKey(name)),
    AVATAR_KEYS: ['cat', 'dog', 'rabbit', 'fox', 'tiger', 'boy', 'girl']
  };
})();
