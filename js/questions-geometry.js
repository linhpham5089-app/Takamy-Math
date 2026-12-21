// ============================================================
// questions-geometry.js – Geometry Question Bank
// Cấp độ theo chương trình học sinh Việt Nam:
//   EASY   : Lớp 2-3 – Chu vi và diện tích HCN, hình vuông (số nguyên nhỏ)
//   MEDIUM : Lớp 4-5 – Tam giác, hình tròn, góc, trục đối xứng, đếm hình
//   HARD   : Lớp 6-7 – Số thập phân, tìm chiều thiếu, hình phức hợp
//   OLYMPIC: Lớp 8+ / HSG – Vành khăn, hình hỗn hợp nâng cao, bài toán ngược
// ============================================================

window.GeoQuestions = (() => {
  // Fixed seed keeps generated geometry configurations and audit counts stable.
  let bankSeed = 0x54414B51;
  function bankRandom() {
    bankSeed = (bankSeed + 0x6D2B79F5) >>> 0;
    let t = bankSeed;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  function rnd(min, max) { return Math.floor(bankRandom() * (max - min + 1)) + min; }
  function rndDec(min, max, dec = 1) {
    if (max <= min) return min;
    const factor = Math.pow(10, dec);
    return Math.round((bankRandom() * (max - min) + min) * factor) / factor;
  }

  // Số hình vuông trong lưới n×n (tính đúng: 1²+2²+...+n²)
  function countSquaresInGrid(n) {
    let total = 0;
    for (let k = 1; k <= n; k++) total += k * k;
    return total;
  }

  // ─────────────────────────────────────────────────────────
  // EASY – Lớp 2-3
  // ─────────────────────────────────────────────────────────
  function buildEasy() {
    const q = [];

    // 1. HCN – Chu vi (h !== w để không trùng với hình vuông)
    for (let i = 0; i < 30; i++) {
      const w = rnd(2, 18);
      let h = rnd(2, 18);
      if (h === w) h = w < 18 ? w + 1 : w - 1;
      const p = 2 * (w + h);
      const band = (w <= 8 && h <= 8) ? [1, 3] : [4, 6];
      q.push({
        shape: 'rect', metaShape: 'rect', w, h,
        questionType: 'perimeter', answer: p,
        skill: 'rect_perimeter', levelBand: band,
        formulaEn: `P = (L + W) × 2  |  L = ${w} cm, W = ${h} cm`,
        formulaVi: `Chu vi = (Dài + Rộng) × 2  |  dài = ${w} cm, rộng = ${h} cm`,
        formulaExpr: `= (${w} + ${h}) × 2 = ${p}`, unit: 'cm',
        inputs: [{ id: 'g-ans', labelKey: 'yourAnswer', value: '' }]
      });
    }

    // 2. HCN – Diện tích (h !== w để không trùng với hình vuông)
    for (let i = 0; i < 30; i++) {
      const w = rnd(2, 15);
      let h = rnd(2, 15);
      if (h === w) h = w < 15 ? w + 1 : w - 1;
      const a = w * h;
      const band = (w <= 6 && h <= 6) ? [1, 3] : (w <= 10 ? [4, 6] : [7, 9]);
      q.push({
        shape: 'rect', metaShape: 'rect', w, h,
        questionType: 'area', answer: a,
        skill: 'rect_area', levelBand: band,
        formulaEn: `S = L × W  |  L = ${w} cm, W = ${h} cm`,
        formulaVi: `S = Dài × Rộng  |  dài = ${w} cm, rộng = ${h} cm`,
        formulaExpr: `= ${w} × ${h} = ${a}`, unit: 'cm²',
        inputs: [{ id: 'g-ans', labelKey: 'yourAnswer', value: '' }]
      });
    }

    // 3. Hình vuông – Chu vi
    for (let i = 0; i < 15; i++) {
      const s = rnd(3, 15);
      const p = 4 * s;
      const band = s <= 7 ? [1, 3] : [4, 6];
      q.push({
        shape: 'rect', metaShape: 'rect', w: s, h: s, isSquare: true,
        questionType: 'perimeter', answer: p,
        skill: 'square_perimeter', levelBand: band,
        formulaEn: `P = 4 × side  |  side = ${s} cm`,
        formulaVi: `Chu vi = 4 × Cạnh  |  cạnh = ${s} cm`,
        formulaExpr: `= 4 × ${s} = ${p}`, unit: 'cm',
        inputs: [{ id: 'g-ans', labelKey: 'yourAnswer', value: '' }]
      });
    }

    // 4. Hình vuông – Diện tích
    for (let i = 0; i < 15; i++) {
      const s = rnd(2, 12);
      const a = s * s;
      const band = s <= 6 ? [4, 6] : [7, 9];
      q.push({
        shape: 'rect', metaShape: 'rect', w: s, h: s, isSquare: true,
        questionType: 'area', answer: a,
        skill: 'square_area', levelBand: band,
        formulaEn: `S = side²  |  side = ${s} cm`,
        formulaVi: `S = Cạnh × Cạnh  |  cạnh = ${s} cm`,
        formulaExpr: `= ${s} × ${s} = ${a}`, unit: 'cm²',
        inputs: [{ id: 'g-ans', labelKey: 'yourAnswer', value: '' }]
      });
    }

    // 5. Đếm hình vuông lưới nhỏ (2×2); 3×3 is assigned to medium.
    for (let gSize = 2; gSize <= 2; gSize++) {
      const ans = countSquaresInGrid(gSize);
      const wrong = [ans - 1, ans + 1, ans + 2].filter(v => v > 0 && v !== ans);
      const choices = [ans, ...wrong.slice(0, 3)].sort(() => Math.random() - 0.5);
      q.push({
        shape: 'count_squares', metaShape: 'rect', gridSize: gSize,
        questionType: 'multiple_choice', answer: ans,
        skill: 'count_squares', levelBand: gSize === 2 ? [1, 3] : [7, 9],
        choices,
        formulaEn: `Step 1: Count small 1×1 squares. Step 2: Count larger combined 2×2, 3×3... squares up to ${gSize}×${gSize}.`,
        formulaVi: `Bước 1: Đếm các ô vuông nhỏ 1×1. Bước 2: Đếm thêm các hình vuông ghép 2×2, 3×3... đến ${gSize}×${gSize}.`,
        formulaExpr: `1²+2²+...+${gSize}² = ${ans}`,
        unit: 'hình vuông', unitVi: 'hình vuông', unitEn: 'squares', inputs: []
      });
    }

    return q;
  }

  // ─────────────────────────────────────────────────────────
  // MEDIUM – Lớp 4-5
  // ─────────────────────────────────────────────────────────
  function buildMedium() {
    const q = [];

    // 1. Diện tích tam giác
    for (let i = 0; i < 25; i++) {
      const b = rnd(2, 20) * 2;
      const h = rnd(3, 30);
      const a = (b * h) / 2;
      q.push({
        shape: 'tri', metaShape: 'tri', b, h,
        questionType: 'area', answer: a,
        skill: 'tri_area', levelBand: b <= 16 ? [1, 3] : [4, 6],
        formulaEn: `S = (base × height) ÷ 2  |  base = ${b} cm, height = ${h} cm`,
        formulaVi: `S = (Đáy × Cao) ÷ 2  |  đáy = ${b} cm, cao = ${h} cm`,
        formulaExpr: `= (${b} × ${h}) ÷ 2 = ${a}`, unit: 'cm²',
        inputs: [{ id: 'g-ans', labelKey: 'yourAnswer', value: '' }]
      });
    }

    // 2. Hình tròn – Diện tích (Mở rộng lớp 5-6+ -> isExtended).
    // Keep a deterministic, non-duplicated candidate set outside the playable pool.
    const extendedCircleRadii = [3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13];
    extendedCircleRadii.forEach(r => {
      const a = parseFloat((3.14 * r * r).toFixed(2));
      q.push({
        shape: 'circle', metaShape: 'circle', r,
        questionType: 'area', answer: a,
        skill: 'circle_area', levelBand: [7, 9], isExtended: true,
        formulaEn: `S = π × r²  |  r = ${r} cm, π ≈ 3.14`,
        formulaVi: `S = π × r²  |  r = ${r} cm, π ≈ 3,14`,
        formulaExpr: `= 3.14 × ${r}² = ${a}`, unit: 'cm²',
        inputs: [{ id: 'g-ans', labelKey: 'yourAnswer', value: '' }]
      });
    });

    // 3. Hình tròn – Chu vi (Mở rộng -> isExtended), using the same unique radii.
    extendedCircleRadii.forEach(r => {
      const p = parseFloat((2 * 3.14 * r).toFixed(2));
      q.push({
        shape: 'circle', metaShape: 'circle', r,
        questionType: 'perimeter', answer: p,
        skill: 'circle_perimeter', levelBand: [7, 9], isExtended: true,
        formulaEn: `C = 2 × π × r  |  r = ${r} cm, π ≈ 3.14`,
        formulaVi: `C = 2 × π × r  |  r = ${r} cm, π ≈ 3,14`,
        formulaExpr: `= 2 × 3.14 × ${r} = ${p}`, unit: 'cm',
        inputs: [{ id: 'g-ans', labelKey: 'yourAnswer', value: '' }]
      });
    });

    // 4. Tổng 3 góc tam giác = 180°
    for (let i = 0; i < 20; i++) {
      const a1 = rnd(30, 80);
      const maxA2 = 180 - a1 - 10;
      const a2 = rnd(20, Math.min(80, maxA2));
      const a3 = 180 - a1 - a2;
      if (a3 < 10 || a3 > 160) { i--; continue; }
      q.push({
        shape: 'angle', metaShape: 'tri', a1, a2,
        questionType: 'angle', answer: a3,
        skill: 'tri_angle', levelBand: [4, 6],
        formulaEn: `Sum of angles = 180°  |  ∠A = ${a1}°, ∠B = ${a2}°`,
        formulaVi: `Tổng 3 góc = 180°  |  góc A = ${a1}°, góc B = ${a2}°`,
        formulaExpr: `= 180° − ${a1}° − ${a2}° = ${a3}°`, unit: '°',
        inputs: [{ id: 'g-ans', labelKey: 'yourAnswer', value: '' }]
      });
    }

    // 5. Trục đối xứng
    const symShapes = [
      { type: 'square',  ans: 4, name: 'Hình vuông',     en: 'Square',              metaShape: 'rect' },
      { type: 'rect',    ans: 2, name: 'Hình chữ nhật',  en: 'Rectangle',           metaShape: 'rect' },
      { type: 'eq_tri', ans: 3, name: 'Tam giác đều',    en: 'Equilateral Triangle', metaShape: 'tri'  },
      { type: 'iso_tri',ans: 1, name: 'Tam giác cân',    en: 'Isosceles Triangle',  metaShape: 'tri'  }
    ];
    symShapes.forEach(s => {
      for (let i = 0; i < 4; i++) {
        q.push({
          shape: 'symmetry', symType: s.type, metaShape: s.metaShape,
          symName: s.name, symNameEn: s.en,
          questionType: 'symmetry', answer: s.ans,
          skill: 'symmetry', levelBand: [1, 3],
          formulaEn: 'Step 1: Imagine folding the shape in half (vertically, horizontally, or diagonally). Step 2: Count how many fold lines make both halves match.',
          formulaVi: 'Bước 1: Tưởng tượng gấp đôi hình (theo chiều dọc, ngang hoặc đường chéo). Bước 2: Đếm số nếp gấp mà hai nửa khớp khít lên nhau.',
          formulaExpr: `${s.name} có ${s.ans} trục đối xứng`, unit: '',
          inputs: [{ id: 'g-ans', labelKey: 'yourAnswer', value: '' }]
        });
      }
    });

    // 6. Đếm hình vuông lưới 3×3; 2×2 is easy and 4×4+ is hard.
    for (let gSize = 3; gSize <= 3; gSize++) {
      const ans = countSquaresInGrid(gSize);
      const choices = [ans - 3, ans - 1, ans, ans + 2].sort(() => Math.random() - 0.5);
      q.push({
        shape: 'count_squares', metaShape: 'rect', gridSize: gSize,
        questionType: 'multiple_choice', answer: ans,
        skill: 'count_squares', levelBand: [7, 9],
        choices,
        formulaEn: `Step 1: Count 1×1 squares (${gSize}×${gSize}). Step 2: Add larger squares: 1² + 2² + ... + ${gSize}².`,
        formulaVi: `Bước 1: Đếm hình vuông 1×1 (${gSize}×${gSize}). Bước 2: Cộng thêm các hình ghép theo công thức 1² + 2² + ... + ${gSize}².`,
        formulaExpr: `= ${ans}`,
        unit: 'hình vuông', unitVi: 'hình vuông', unitEn: 'squares', inputs: []
      });
    }

    return q;
  }


  // ─────────────────────────────────────────────────────────
  // HARD – Lớp 6-7
  // ─────────────────────────────────────────────────────────
  function buildHard() {
    const q = [];

    // 1. HCN số thập phân – Diện tích
    for (let i = 0; i < 20; i++) {
      const w = rndDec(5, 25), h = rndDec(2, 12);
      const a = parseFloat((w * h).toFixed(2));
      q.push({
        shape: 'rect', metaShape: 'rect', w, h,
        questionType: 'area', answer: a,
        skill: 'rect_area_dec', levelBand: [1, 3],
        formulaEn: `S = L × W  |  L = ${w} cm, W = ${h} cm`,
        formulaVi: `S = Dài × Rộng  |  dài = ${w} cm, rộng = ${h} cm`,
        formulaExpr: `= ${w} × ${h} = ${a}`, unit: 'cm²',
        inputs: [{ id: 'g-ans', labelKey: 'yourAnswer', value: '' }]
      });
    }

    // 2. Tam giác số thập phân – Diện tích
    for (let i = 0; i < 20; i++) {
      const b = rndDec(4, 20), h = rndDec(3, 15);
      const a = parseFloat(((b * h) / 2).toFixed(3));
      q.push({
        shape: 'tri', metaShape: 'tri', b, h,
        questionType: 'area', answer: a,
        skill: 'tri_area_dec', levelBand: [4, 6],
        formulaEn: `S = (base × height) ÷ 2  |  base = ${b} cm, height = ${h} cm`,
        formulaVi: `S = (Đáy × Cao) ÷ 2  |  đáy = ${b} cm, cao = ${h} cm`,
        formulaExpr: `= (${b} × ${h}) ÷ 2 = ${a}`, unit: 'cm²',
        inputs: [{ id: 'g-ans', labelKey: 'yourAnswer', value: '' }]
      });
    }

    // 3. Hình tròn số thập phân – Diện tích (đã duyệt lớp 5-6)
    for (let i = 0; i < 15; i++) {
      const r = rndDec(2, 12);
      const a = parseFloat((3.14 * r * r).toFixed(2));
      q.push({
        shape: 'circle', metaShape: 'circle', r,
        questionType: 'area', answer: a,
        skill: 'circle_area_dec', levelBand: [7, 9],
        formulaEn: `S = π × r²  |  r = ${r} cm, π ≈ 3.14`,
        formulaVi: `S = π × r²  |  r = ${r} cm, π ≈ 3,14`,
        formulaExpr: `= 3.14 × ${r}² = ${a}`, unit: 'cm²',
        inputs: [{ id: 'g-ans', labelKey: 'yourAnswer', value: '' }]
      });
    }

    // 4. Tìm cạnh thiếu – biết chu vi HCN (W = P÷2 - L) & chu vi hình vuông (s = P÷4)
    for (let i = 0; i < 15; i++) {
      const w = rnd(6, 20), h = rnd(3, w - 1);
      const p = 2 * (w + h);
      q.push({
        shape: 'rect', metaShape: 'rect', w, h, perimeter: p,
        questionType: 'find_side', targetSide: 'g-h', answer: h,
        skill: 'rect_find_side_perim', levelBand: [1, 3],
        formulaEn: `W = (P ÷ 2) − L  |  P = ${p} cm, L = ${w} cm`,
        formulaVi: `Rộng = (Chu vi ÷ 2) − Dài  |  P = ${p} cm, dài = ${w} cm`,
        formulaExpr: `= (${p} ÷ 2) − ${w} = ${h}`, unit: 'cm',
        inputs: [{ id: 'g-ans', labelKey: 'yourAnswer', value: '' }]
      });
    }
    for (let i = 0; i < 10; i++) {
      const s = rnd(4, 25);
      const p = 4 * s;
      q.push({
        shape: 'rect', metaShape: 'rect', w: s, h: s, isSquare: true, perimeter: p,
        questionType: 'find_side', targetSide: 'g-h', answer: s,
        skill: 'square_find_side_perim', levelBand: [1, 3],
        formulaEn: `side = P ÷ 4  |  P = ${p} cm`,
        formulaVi: `Cạnh = Chu vi ÷ 4  |  P = ${p} cm`,
        formulaExpr: `= ${p} ÷ 4 = ${s}`, unit: 'cm',
        inputs: [{ id: 'g-ans', labelKey: 'yourAnswer', value: '' }]
      });
    }

    // 5. Tìm chiều rộng thiếu – biết diện tích HCN (S = L × W → W = S ÷ L)
    for (let i = 0; i < 20; i++) {
      const w = rndDec(5, 20), h = rndDec(3, 15);
      const area = parseFloat((w * h).toFixed(2));
      q.push({
        shape: 'rect', metaShape: 'rect', w, h, area,
        questionType: 'find_side', targetSide: 'g-h', answer: h,
        skill: 'rect_find_side_area', levelBand: [4, 6],
        formulaEn: `W = S ÷ L  |  S = ${area} cm², L = ${w} cm`,
        formulaVi: `Rộng = S ÷ Dài  |  S = ${area} cm², dài = ${w} cm`,
        formulaExpr: `= ${area} ÷ ${w} = ${h}`, unit: 'cm',
        inputs: [{ id: 'g-ans', labelKey: 'yourAnswer', value: '' }]
      });
    }

    // 6. Tìm chiều cao thiếu – biết diện tích tam giác (h = S×2÷b)
    for (let i = 0; i < 15; i++) {
      const b = rndDec(4, 20), h = rndDec(3, 15);
      const area = parseFloat(((b * h) / 2).toFixed(3));
      q.push({
        shape: 'tri', metaShape: 'tri', b, h, area,
        questionType: 'find_side', targetSide: 'g-h', answer: h,
        skill: 'tri_find_side', levelBand: [4, 6],
        formulaEn: `h = (S×2) ÷ base  |  S = ${area} cm², base = ${b} cm`,
        formulaVi: `Cao = (S×2) ÷ Đáy  |  S = ${area} cm², đáy = ${b} cm`,
        formulaExpr: `= (${area}×2) ÷ ${b} = ${h}`, unit: 'cm',
        inputs: [{ id: 'g-ans', labelKey: 'yourAnswer', value: '' }]
      });
    }

    // 7. Trục đối xứng (Bậc 3)
    [
      { type: 'square', ans: 4, name: 'Hình vuông', en: 'Square', metaShape: 'rect' },
      { type: 'rect',   ans: 2, name: 'Hình chữ nhật', en: 'Rectangle', metaShape: 'rect' },
      { type: 'eq_tri', ans: 3, name: 'Tam giác đều', en: 'Equilateral Triangle', metaShape: 'tri' }
    ].forEach(s => {
      for (let i = 0; i < 3; i++) {
        q.push({
          shape: 'symmetry', symType: s.type, metaShape: s.metaShape,
          symName: s.name, symNameEn: s.en,
          questionType: 'symmetry', answer: s.ans,
          skill: 'symmetry', levelBand: [1, 3],
          formulaEn: 'Count how many fold lines make both halves match.',
          formulaVi: 'Đếm số nếp gấp sao cho hai nửa hình khớp khít lên nhau.',
          formulaExpr: `${s.name} có ${s.ans} trục đối xứng`, unit: '',
          inputs: [{ id: 'g-ans', labelKey: 'yourAnswer', value: '' }]
        });
      }
    });

    // 8. Hình ghép chữ L & chữ T (chia nhỏ hình chữ nhật - Bậc 3)
    for (let i = 0; i < 15; i++) {
      const w1 = rnd(10, 20), h1 = rnd(8, 16);
      const w2 = rnd(3, Math.floor(w1 / 2)), h2 = rnd(3, Math.floor(h1 / 2));
      const area = w1 * h1 - w2 * h2;
      const perim = 2 * (w1 + h1);
      const askPerim = i % 2 === 1;
      q.push({
        shape: 'composite_l_shape', metaShape: 'rect', w1, h1, w2, h2,
        questionType: askPerim ? 'perimeter' : 'composite_area',
        answer: askPerim ? perim : area,
        skill: askPerim ? 'l_shape_perim' : 'l_shape_area', levelBand: [7, 9],
        formulaEn: askPerim
          ? `L-shape Perimeter = 2×(${w1} + ${h1})`
          : `Split into 2 rectangles or subtract corner: (${w1}×${h1}) − (${w2}×${h2})`,
        formulaVi: askPerim
          ? `Chu vi hình chữ L = 2×(${w1} + ${h1})`
          : `Chia 2 hình chữ nhật hoặc lấy tổng trừ góc khuyết: (${w1}×${h1}) − (${w2}×${h2})`,
        formulaExpr: askPerim ? `= 2×(${w1}+${h1}) = ${perim}` : `= ${w1*h1} − ${w2*h2} = ${area}`,
        unit: askPerim ? 'cm' : 'cm²',
        inputs: [{ id: 'g-ans', labelKey: 'yourAnswer', value: '' }]
      });
    }
    for (let i = 0; i < 15; i++) {
      const w1 = rnd(10, 18), h1 = rnd(3, 6);
      const w2 = rnd(3, Math.floor(w1 / 2)), h2 = rnd(5, 10);
      const area = w1 * h1 + w2 * h2;
      const perim = 2 * (w1 + h1 + h2);
      const askPerim = i % 2 === 1;
      q.push({
        shape: 'composite_t_shape', metaShape: 'rect', w1, h1, w2, h2,
        questionType: askPerim ? 'perimeter' : 'composite_area',
        answer: askPerim ? perim : area,
        skill: askPerim ? 't_shape_perim' : 't_shape_area', levelBand: [7, 9],
        formulaEn: askPerim
          ? `T-shape Perimeter = 2×(${w1} + ${h1} + ${h2})`
          : `Split into top bar + stem: (${w1}×${h1}) + (${w2}×${h2})`,
        formulaVi: askPerim
          ? `Chu vi hình chữ T = 2×(${w1} + ${h1} + ${h2})`
          : `Chia thành thanh ngang + thân dọc: (${w1}×${h1}) + (${w2}×${h2})`,
        formulaExpr: askPerim ? `= 2×(${w1}+${h1}+${h2}) = ${perim}` : `= ${w1*h1} + ${w2*h2} = ${area}`,
        unit: askPerim ? 'cm' : 'cm²',
        inputs: [{ id: 'g-ans', labelKey: 'yourAnswer', value: '' }]
      });
    }

    // 9. Đếm hình vuông lưới 4×4, 5×5
    for (let gSize = 4; gSize <= 5; gSize++) {
      const ans = countSquaresInGrid(gSize);
      const choices = [ans - 5, ans - 2, ans, ans + 3].sort(() => Math.random() - 0.5);
      q.push({
        shape: 'count_squares', metaShape: 'rect', gridSize: gSize,
        questionType: 'multiple_choice', answer: ans,
        skill: 'count_squares', levelBand: [7, 9],
        choices,
        formulaEn: `Step 1: Count squares of each size from 1×1 to ${gSize}×${gSize}. Step 2: Sum 1² + 2² + ... + ${gSize}².`,
        formulaVi: `Bước 1: Chia theo kích thước từ 1×1 đến ${gSize}×${gSize}. Bước 2: Tính tổng 1² + 2² + ... + ${gSize}².`,
        formulaExpr: `= ${ans}`,
        unit: 'hình vuông', unitVi: 'hình vuông', unitEn: 'squares', inputs: []
      });
    }

    // 10. Đếm tam giác – ngôi sao 5 cánh (10 tam giác) hoặc ngôi sao 6 cánh (8 tam giác)
    q.push({
      shape: 'count_triangles', metaShape: 'tri', type: 'star',
      questionType: 'multiple_choice', answer: 10,
      skill: 'count_triangles', levelBand: [7, 9],
      choices: [8, 9, 10, 12].sort(() => Math.random() - 0.5),
      formulaEn: 'Step 1: Count the 5 outer pointed triangles. Step 2: Count the larger triangles formed across two star points.',
      formulaVi: 'Bước 1: Đếm 5 tam giác nhọn ở 5 cánh. Bước 2: Đếm thêm các tam giác lớn tạo bởi 2 cánh đối diện.',
      formulaExpr: '5 + 5 = 10',
      unit: 'tam giác', unitVi: 'tam giác', unitEn: 'triangles', inputs: []
    });
    q.push({
      shape: 'count_triangles', metaShape: 'tri', type: 'star6',
      questionType: 'multiple_choice', answer: 8,
      skill: 'count_triangles', levelBand: [7, 9],
      choices: [6, 8, 10, 12].sort(() => Math.random() - 0.5),
      formulaEn: 'Step 1: Count the 6 small outer corner triangles. Step 2: Count the 2 large overlapping equilateral triangles (6 + 2 = 8).',
      formulaVi: 'Bước 1: Đếm 6 tam giác nhỏ ở 6 cánh ngoài. Bước 2: Đếm 2 tam giác đều lớn chồng lên nhau (6 + 2 = 8).',
      formulaExpr: '6 + 2 = 8',
      unit: 'tam giác', unitVi: 'tam giác', unitEn: 'triangles', inputs: []
    });

    // 11. Đếm tam giác trong hình vuông có 2 đường chéo (8 tam giác)
    q.push({
      shape: 'count_triangles', metaShape: 'tri', type: 'square_diag',
      questionType: 'multiple_choice', answer: 8,
      skill: 'count_triangles', levelBand: [4, 6],
      choices: [4, 6, 8, 10].sort(() => Math.random() - 0.5),
      formulaEn: 'Step 1: Count the 4 small single triangles. Step 2: Pair two adjacent small triangles to count the larger ones.',
      formulaVi: 'Bước 1: Đếm 4 tam giác nhỏ đơn lẻ. Bước 2: Ghép 2 tam giác nhỏ liền kề để đếm thêm các tam giác lớn.',
      formulaExpr: '4 + 4 = 8',
      unit: 'tam giác', unitVi: 'tam giác', unitEn: 'triangles', inputs: []
    });

    // 12. Khoảng trống góc giữa hình vuông và hình tròn nội tiếp (đã duyệt lớp 5-6)
    for (let i = 0; i < 15; i++) {
      const s = rnd(3, 10) * 2;
      const r = s / 2;
      const sArea = s * s;
      const cArea = parseFloat((3.14 * r * r).toFixed(2));
      const ans = parseFloat((sArea - cArea).toFixed(2));
      q.push({
        shape: 'square_corner_gaps', metaShape: 'rect', s,
        questionType: 'composite_area_olympiad', answer: ans,
        skill: 'circle_in_square', levelBand: [7, 9],
        formulaEn: 'S_shaded = s² − π·r²  (r = s/2)', formulaVi: 'S_tô đậm = Cạnh² − π·r²  (r = cạnh/2)',
        formulaExpr: `= ${sArea} − ${cArea} = ${ans}`, unit: 'cm²',
        inputs: []
      });
    }

    // 13. Hai hình vuông bằng nhau, góc hình 2 trùng tâm hình 1 → phần giao = s²/4
    for (let i = 0; i < 15; i++) {
      const s = rnd(2, 10) * 2;
      const ans = (s * s) / 4;
      q.push({
        shape: 'overlapping_squares', metaShape: 'rect', s,
        questionType: 'composite_area_olympiad', answer: ans,
        skill: 'overlapping_squares', levelBand: [7, 9],
        formulaEn: 'Two equal squares, corner of 2nd at center of 1st → overlap = s²/4',
        formulaVi: 'Hai hình vuông bằng nhau, 1 góc hình 2 trùng tâm hình 1 → diện tích giao = s²/4',
        formulaExpr: `= ${s}² ÷ 4 = ${ans}`, unit: 'cm²',
        inputs: []
      });
    }

    // 0E. Đếm khối lập phương 3D xếp chồng (Bậc 4 · Thử thách)
    // Mỗi cấu hình là ma trận chiều cao cột [row][col]
    const cubeConfigs = [
      { grid: [[2,1],[1,1]], band: [1,3] },
      { grid: [[2,2],[1,1]], band: [1,3] },
      { grid: [[3,2],[1,1]], band: [1,3] },
      { grid: [[2,2],[2,1]], band: [1,3] },
      { grid: [[2,2],[2,2]], band: [1,3] },
      { grid: [[3,2,1],[2,1,1]], band: [4,6] },
      { grid: [[3,3],[2,1]], band: [4,6] },
      { grid: [[3,2,1],[1,1,0]], band: [4,6] },
      { grid: [[2,2,2],[1,1,1]], band: [4,6] },
      { grid: [[3,2,1],[2,2,1],[1,1,0]], band: [7,9] },
      { grid: [[3,3,1],[2,2,1],[1,0,0]], band: [7,9] },
      { grid: [[4,3,2],[2,2,1],[1,1,0]], band: [7,9] },
      { grid: [[3,3,2],[2,2,1],[1,1,1]], band: [7,9] },
      { grid: [[4,2,1],[3,2,1],[1,1,1]], band: [7,9] },
      { grid: [[3,2,2],[2,2,1],[2,1,1]], band: [7,9] }
    ];
    cubeConfigs.forEach((cfg) => {
      const totalCubes = cfg.grid.reduce((sum, row) => sum + row.reduce((a, b) => a + b, 0), 0);
      const cSet = new Set([totalCubes]);
      [totalCubes - 2, totalCubes - 1, totalCubes + 1, totalCubes + 2, totalCubes + 3].forEach(v => {
        if (v > 0 && cSet.size < 4) cSet.add(v);
      });
      q.push({
        shape: 'count_cubes_3d', metaShape: 'rect', cubeGrid: cfg.grid,
        questionType: 'multiple_choice', answer: totalCubes,
        skill: 'count_cubes_3d', levelBand: cfg.band,
        choices: Array.from(cSet).sort(() => Math.random() - 0.5),
        formulaEn: 'Count cubes column by column (back to front, bottom to top) so hidden cubes under taller stacks are included.',
        formulaVi: 'Đếm từng cột từ sau ra trước, cộng số khối ở mỗi tầng để không bỏ sót khối bị che khuất.',
        formulaExpr: `= ${totalCubes}`, unit: 'khối lập phương', unitVi: 'khối lập phương', unitEn: 'cubes', inputs: []
      });
    });

    return q;
  }

  // ─────────────────────────────────────────────────────────
  // OLYMPIC – Lớp 8+ / HSG
  // ─────────────────────────────────────────────────────────
  function buildOlympic() {
    const q = [];

    // 0A. Tiểu học nâng cao (Bậc 4 · Thử thách): Hình ghép chữ L & chữ T, Tìm cạnh thiếu, Hình chữ nhật lồng nhau
    for (let i = 0; i < 20; i++) {
      const w1 = rnd(12, 24), h1 = rnd(10, 18);
      const w2 = rnd(4, Math.floor(w1 / 2)), h2 = rnd(4, Math.floor(h1 / 2));
      const area = w1 * h1 - w2 * h2;
      const perim = 2 * (w1 + h1);
      const askPerim = i % 2 === 1;
      q.push({
        shape: 'composite_l_shape', metaShape: 'rect', w1, h1, w2, h2,
        questionType: askPerim ? 'perimeter' : 'composite_area',
        answer: askPerim ? perim : area,
        skill: askPerim ? 'l_shape_perim' : 'l_shape_area', levelBand: [1, 3],
        formulaEn: askPerim
          ? `L-shape Perimeter = 2×(${w1} + ${h1})`
          : `L-shape Area = (${w1}×${h1}) − (${w2}×${h2})`,
        formulaVi: askPerim
          ? `Chu vi hình chữ L = 2×(${w1} + ${h1})`
          : `Diện tích hình chữ L = (${w1}×${h1}) − (${w2}×${h2})`,
        formulaExpr: askPerim ? `= 2×(${w1}+${h1}) = ${perim}` : `= ${w1*h1} − ${w2*h2} = ${area}`,
        unit: askPerim ? 'cm' : 'cm²',
        inputs: [{ id: 'g-ans', labelKey: 'yourAnswer', value: '' }]
      });
    }
    for (let i = 0; i < 20; i++) {
      const w1 = rnd(12, 22), h1 = rnd(4, 7);
      const w2 = rnd(4, Math.floor(w1 / 2)), h2 = rnd(6, 12);
      const area = w1 * h1 + w2 * h2;
      const perim = 2 * (w1 + h1 + h2);
      const askPerim = i % 2 === 1;
      q.push({
        shape: 'composite_t_shape', metaShape: 'rect', w1, h1, w2, h2,
        questionType: askPerim ? 'perimeter' : 'composite_area',
        answer: askPerim ? perim : area,
        skill: askPerim ? 't_shape_perim' : 't_shape_area', levelBand: [4, 6],
        formulaEn: askPerim
          ? `T-shape Perimeter = 2×(${w1} + ${h1} + ${h2})`
          : `T-shape Area = (${w1}×${h1}) + (${w2}×${h2})`,
        formulaVi: askPerim
          ? `Chu vi hình chữ T = 2×(${w1} + ${h1} + ${h2})`
          : `Diện tích hình chữ T = (${w1}×${h1}) + (${w2}×${h2})`,
        formulaExpr: askPerim ? `= 2×(${w1}+${h1}+${h2}) = ${perim}` : `= ${w1*h1} + ${w2*h2} = ${area}`,
        unit: askPerim ? 'cm' : 'cm²',
        inputs: [{ id: 'g-ans', labelKey: 'yourAnswer', value: '' }]
      });
    }
    for (let i = 0; i < 15; i++) {
      const w = rnd(8, 25), h = rnd(4, w - 1);
      const p = 2 * (w + h);
      q.push({
        shape: 'rect', metaShape: 'rect', w, h, perimeter: p,
        questionType: 'find_side', targetSide: 'g-h', answer: h,
        skill: 'rect_find_side_perim', levelBand: [1, 3],
        formulaEn: `W = (P ÷ 2) − L  |  P = ${p} cm, L = ${w} cm`,
        formulaVi: `Rộng = (Chu vi ÷ 2) − Dài  |  P = ${p} cm, dài = ${w} cm`,
        formulaExpr: `= (${p} ÷ 2) − ${w} = ${h}`, unit: 'cm',
        inputs: [{ id: 'g-ans', labelKey: 'yourAnswer', value: '' }]
      });
    }
    for (let i = 0; i < 15; i++) {
      const s = rnd(2, 10) * 2;
      const ans = (s * s) / 4;
      q.push({
        shape: 'overlapping_squares', metaShape: 'rect', s,
        questionType: 'composite_area_olympiad', answer: ans,
        skill: 'overlapping_squares', levelBand: [7, 9],
        formulaEn: 'Two equal squares, corner of 2nd at center of 1st → overlap = s²/4',
        formulaVi: 'Hai hình vuông bằng nhau, 1 góc hình 2 trùng tâm hình 1 → diện tích giao = s²/4',
        formulaExpr: `= ${s}² ÷ 4 = ${ans}`, unit: 'cm²',
        inputs: []
      });
    }

    // 0E. Đếm khối lập phương 3D xếp chồng (Bậc 4 · Thử thách)
    // Mỗi cấu hình là ma trận chiều cao cột [row][col]
    const cubeConfigs = [
      { grid: [[2,1],[1,1]], band: [1,3] },
      { grid: [[2,2],[1,1]], band: [1,3] },
      { grid: [[3,2],[1,1]], band: [1,3] },
      { grid: [[2,2],[2,1]], band: [1,3] },
      { grid: [[2,2],[2,2]], band: [1,3] },
      { grid: [[3,2,1],[2,1,1]], band: [4,6] },
      { grid: [[3,3],[2,1]], band: [4,6] },
      { grid: [[3,2,1],[1,1,0]], band: [4,6] },
      { grid: [[2,2,2],[1,1,1]], band: [4,6] },
      { grid: [[3,2,1],[2,2,1],[1,1,0]], band: [7,9] },
      { grid: [[3,3,1],[2,2,1],[1,0,0]], band: [7,9] },
      { grid: [[4,3,2],[2,2,1],[1,1,0]], band: [7,9] },
      { grid: [[3,3,2],[2,2,1],[1,1,1]], band: [7,9] },
      { grid: [[4,2,1],[3,2,1],[1,1,1]], band: [7,9] },
      { grid: [[3,2,2],[2,2,1],[2,1,1]], band: [7,9] }
    ];
    cubeConfigs.forEach((cfg) => {
      const totalCubes = cfg.grid.reduce((sum, row) => sum + row.reduce((a, b) => a + b, 0), 0);
      const cSet = new Set([totalCubes]);
      [totalCubes - 2, totalCubes - 1, totalCubes + 1, totalCubes + 2, totalCubes + 3].forEach(v => {
        if (v > 0 && cSet.size < 4) cSet.add(v);
      });
      q.push({
        shape: 'count_cubes_3d', metaShape: 'rect', cubeGrid: cfg.grid,
        questionType: 'multiple_choice', answer: totalCubes,
        skill: 'count_cubes_3d', levelBand: cfg.band,
        choices: Array.from(cSet).sort(() => Math.random() - 0.5),
        formulaEn: 'Count cubes column by column (back to front, bottom to top) so hidden cubes under taller stacks are included.',
        formulaVi: 'Đếm từng cột từ sau ra trước, cộng số khối ở mỗi tầng để không bỏ sót khối bị che khuất.',
        formulaExpr: `= ${totalCubes}`, unit: 'khối lập phương', unitVi: 'khối lập phương', unitEn: 'cubes', inputs: []
      });
    });

    // 1. Vành khăn (đã duyệt Bậc 4)
    for (let i = 0; i < 25; i++) {
      const r1 = rnd(8, 20);
      const r2 = rnd(2, r1 - 3);
      const a1 = parseFloat((3.14 * r1 * r1).toFixed(2));
      const a2 = parseFloat((3.14 * r2 * r2).toFixed(2));
      const ans = parseFloat((a1 - a2).toFixed(2));
      q.push({
        shape: 'composite_annulus', metaShape: 'circle', r1, r2,
        questionType: 'composite_area', answer: ans,
        skill: 'annulus', levelBand: [7, 9],
        formulaEn: `S_ring = π·R² − π·r²  |  R = ${r1} cm, r = ${r2} cm`,
        formulaVi: `S_vành khăn = π·R² − π·r²  |  R = ${r1} cm, r = ${r2} cm`,
        formulaExpr: `= ${a1} − ${a2} = ${ans}`, unit: 'cm²',
        inputs: [{ id: 'g-ans', labelKey: 'yourAnswer', value: '' }]
      });
    }

    // 2. Hình vuông chứa hình tròn nội tiếp (đã duyệt Bậc 4)
    for (let i = 0; i < 25; i++) {
      const r = rnd(4, 12);
      const side = 2 * r;
      const sArea = side * side;
      const cArea = parseFloat((3.14 * r * r).toFixed(2));
      const ans = parseFloat((sArea - cArea).toFixed(2));
      q.push({
        shape: 'composite_circle_square', metaShape: 'circle', r,
        questionType: 'composite_area', answer: ans,
        skill: 'circle_in_square', levelBand: [7, 9],
        formulaEn: 'S_shaded = side² − π·r²  (side = 2r)', formulaVi: 'S_tô đậm = Cạnh² − π·r²  (cạnh = 2r)',
        formulaExpr: `= ${sArea} − ${cArea} = ${ans}`, unit: 'cm²',
        inputs: [{ id: 'g-r', labelKey: 'radius', value: r }]
      });
    }

    // 3. HCN lớn trừ HCN nhỏ bên trong (Tiểu học Bậc 4)
    for (let i = 0; i < 25; i++) {
      const w1 = rnd(15, 40), h1 = rnd(10, 30);
      const w2 = rnd(3, Math.floor(w1 / 2));
      const h2 = rnd(3, Math.floor(h1 / 2));
      const ans = parseFloat(((w1 * h1) - (w2 * h2)).toFixed(2));
      q.push({
        shape: 'composite_rect_rect', metaShape: 'rect', w1, h1, w2, h2,
        questionType: 'composite_area', answer: ans,
        skill: 'rect_minus_rect', levelBand: [7, 9],
        formulaEn: `S = S_outer − S_inner  |  outer: ${w1}×${h1}, inner: ${w2}×${h2}`,
        formulaVi: `S = S_ngoài − S_trong  |  ngoài: ${w1}×${h1}, trong: ${w2}×${h2}`,
        formulaExpr: `= (${w1}×${h1}) − (${w2}×${h2}) = ${ans}`, unit: 'cm²',
        inputs: [{ id: 'g-ans', labelKey: 'yourAnswer', value: '' }]
      });
    }

    // 4. Bài toán ngược tròn (audited for Grade 5-6 Olympic)
    const radii = [3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17];
    for (let i = 0; i < 15; i++) {
      const r = radii[i % radii.length];
      const area = parseFloat((3.14 * r * r).toFixed(2));
      q.push({
        shape: 'circle', metaShape: 'circle', r,
        questionType: 'find_radius', answer: r,
        skill: 'circle_inverse', levelBand: [7, 9],
        formulaEn: `S = ${area} cm² → r = √(S ÷ π)`, formulaVi: `S = ${area} cm² → r = √(S ÷ π)`,
        formulaExpr: `= √(${area} ÷ 3.14) = ${r}`, unit: 'cm',
        inputs: [{ id: 'g-ans', labelKey: 'yourAnswer', value: '' }]
      });
    }

    // 5-8: Hình chiếc lá, Trăng khuyết, Pythagoras nội tiếp (Lớp 8+ -> isExtended)
    for (let i = 0; i < 15; i++) {
      const s = rnd(1, 5) * 10;
      const exactCoeff = 0.57; // pi/2 - 1 with pi = 3.14
      const ans = parseFloat((s * s * exactCoeff).toFixed(2));
      q.push({
        shape: 'leaf_in_square', metaShape: 'rect', s,
        questionType: 'composite_area_olympiad', answer: ans,
        skill: 'leaf_in_square', levelBand: [7, 9], isExtended: true,
        formulaEn: `S_shaded = s² × (π/2 − 1) = s² × 0.57 (π = 3.14)`, formulaVi: `S_chiếc lá = Cạnh² × (π/2 − 1) = cạnh² × 0,57 (π = 3,14)`,
        formulaExpr: `= ${s}² × 0.57 = ${ans}`, unit: 'cm²',
        inputs: [{ id: 'g-ans', labelKey: 'yourAnswer', value: '' }]
      });
    }
    for (let i = 0; i < 15; i++) {
      const a = rnd(3, 10) * 2;
      const ans = (a * a) / 2;
      q.push({
        shape: 'lunes_of_hippocrates', metaShape: 'tri', a,
        questionType: 'composite_area_olympiad', answer: ans,
        skill: 'lunes', levelBand: [7, 9], isExtended: true,
        formulaEn: 'S_shaded = a² ÷ 2 (equals area of right triangle)', formulaVi: 'S_tô đậm = Cạnh góc vuông² ÷ 2 (bằng diện tích tam giác)',
        formulaExpr: `= ${a}² ÷ 2 = ${ans}`, unit: 'cm²',
        inputs: []
      });
    }
    for (let i = 0; i < 15; i++) {
      const s = rnd(1, 5) * 10;
      const ans = parseFloat((3.14 * s * s / 8).toFixed(2));
      q.push({
        shape: 'quarter_minus_semicircle', metaShape: 'rect', s,
        questionType: 'composite_area_olympiad', answer: ans,
        skill: 'quarter_semicircle', levelBand: [7, 9], isExtended: true,
        formulaEn: 'S_shaded = π·s² ÷ 8', formulaVi: 'S_tô đậm = π·cạnh² ÷ 8',
        formulaExpr: `= (3.14 × ${s}²) ÷ 8 = ${ans}`, unit: 'cm²',
        inputs: []
      });
    }
    const triples = [
      { a: 6,  b: 8,  c: 10, r: 2 },
      { a: 9,  b: 12, c: 15, r: 3 },
      { a: 12, b: 16, c: 20, r: 4 },
      { a: 5,  b: 12, c: 13, r: 2 },
      { a: 8,  b: 15, c: 17, r: 3 },
      { a: 7,  b: 24, c: 25, r: 3 },
      { a: 20, b: 21, c: 29, r: 6 }
    ];
    for (let i = 0; i < 20; i++) {
      const trip = triples[i % triples.length];
      const scale = rnd(1, 2);
      const a = trip.a * scale, b = trip.b * scale, c = trip.c * scale, r = trip.r * scale;
      const sTri = (a * b) / 2;
      const sCircle = parseFloat((3.14 * r * r).toFixed(2));
      const ans = parseFloat((sTri - sCircle).toFixed(2));
      q.push({
        shape: 'right_triangle_inscribed_circle', metaShape: 'tri', a, b, c, r,
        questionType: 'composite_area_olympiad', answer: ans,
        skill: 'pythagoras_circle', levelBand: [7, 9], isExtended: true,
        formulaEn: 'S_shaded = S_triangle − π·r²  (r = (a+b−c)÷2)', formulaVi: 'S_tô đậm = S_tam giác − π·r²  (r = (a+b−c)÷2)',
        formulaExpr: `= ${sTri} − ${sCircle} = ${ans}`, unit: 'cm²',
        inputs: []
      });
    }

    return q;
  }

  function geoSig(item) {
    return [
      item.shape, item.questionType, item.w, item.h, item.b, item.r, item.r1, item.r2,
      item.s, item.w1, item.h1, item.w2, item.h2, item.a1, item.a2, item.a, item.c,
      item.symType, item.gridSize, item.type, item.isSquare ? 1 : 0,
      item.cubeGrid ? JSON.stringify(item.cubeGrid) : '', item.answer
    ].map(v => v === undefined ? '' : String(v)).join('|');
  }

  function pushUniqueGeo(arr, seen, item) {
    const sig = geoSig(item);
    if (seen.has(sig)) return false;
    seen.add(sig);
    arr.push(item);
    return true;
  }

  function expandAndFinalizeGeo(rawArr, tier) {
    const seen = new Set();
    const out = [];
    rawArr.forEach(item => {
      if (item.isExtended) { out.push(item); return; }
      pushUniqueGeo(out, seen, item);
    });
    const playableCount = () => out.filter(x => !x.isExtended).length;

    if (tier === 'easy') {
      // Unique rectangles (area & perimeter)
      for (let w = 3; w <= 26 && playableCount() < 185; w++) {
        for (let h = 2; h < w && playableCount() < 185; h++) {
          pushUniqueGeo(out, seen, {
            shape: 'rect', metaShape: 'rect', w, h, questionType: 'area', answer: w * h,
            skill: 'rect_area', levelBand: [1, 3],
            formulaEn: `S = length × width  |  ${w} × ${h}`, formulaVi: `S = dài × rộng  |  ${w} × ${h}`,
            formulaExpr: `= ${w} × ${h} = ${w * h}`, unit: 'cm²',
            inputs: [{ id: 'g-w', labelKey: 'length', value: w }, { id: 'g-h', labelKey: 'width', value: h }]
          });
        }
      }
      for (let w = 4; w <= 26 && playableCount() < 245; w++) {
        for (let h = 2; h < w && playableCount() < 245; h++) {
          const p = 2 * (w + h);
          pushUniqueGeo(out, seen, {
            shape: 'rect', metaShape: 'rect', w, h, questionType: 'perimeter', answer: p,
            skill: 'rect_perimeter', levelBand: [4, 6],
            formulaEn: `P = (length + width) × 2  |  (${w} + ${h}) × 2`, formulaVi: `P = (dài + rộng) × 2  |  (${w} + ${h}) × 2`,
            formulaExpr: `= (${w} + ${h}) × 2 = ${p}`, unit: 'cm',
            inputs: [{ id: 'g-w', labelKey: 'length', value: w }, { id: 'g-h', labelKey: 'width', value: h }]
          });
        }
      }
      for (let s = 2; s <= 30 && playableCount() < 275; s++) {
        pushUniqueGeo(out, seen, {
          shape: 'rect', metaShape: 'rect', w: s, h: s, isSquare: true, questionType: 'area', answer: s * s,
          skill: 'square_area', levelBand: [1, 3],
          formulaEn: `S = side × side  |  ${s} × ${s}`, formulaVi: `S = cạnh × cạnh  |  ${s} × ${s}`,
          formulaExpr: `= ${s} × ${s} = ${s * s}`, unit: 'cm²',
          inputs: [{ id: 'g-s', labelKey: 'side', value: s }]
        });
        if (playableCount() < 285) {
          pushUniqueGeo(out, seen, {
            shape: 'rect', metaShape: 'rect', w: s, h: s, isSquare: true, questionType: 'perimeter', answer: 4 * s,
            skill: 'square_perimeter', levelBand: [4, 6],
            formulaEn: `P = side × 4  |  ${s} × 4`, formulaVi: `P = cạnh × 4  |  ${s} × 4`,
            formulaExpr: `= ${s} × 4 = ${4 * s}`, unit: 'cm',
            inputs: [{ id: 'g-s', labelKey: 'side', value: s }]
          });
        }
      }
      for (let b = 4; b <= 20 && playableCount() < 310; b += 2) {
        for (let h = 3; h <= 15 && playableCount() < 310; h++) {
          const area = (b * h) / 2;
          pushUniqueGeo(out, seen, {
            shape: 'tri', metaShape: 'tri', b, h, questionType: 'area', answer: area,
            skill: 'tri_area', levelBand: [7, 9],
            formulaEn: `S = (base × height) ÷ 2  |  (${b} × ${h}) ÷ 2`, formulaVi: `S = (đáy × cao) ÷ 2  |  (${b} × ${h}) ÷ 2`,
            formulaExpr: `= (${b} × ${h}) ÷ 2 = ${area}`, unit: 'cm²',
            inputs: [{ id: 'g-b', labelKey: 'base', value: b }, { id: 'g-h', labelKey: 'height', value: h }]
          });
        }
      }
    } else if (tier === 'medium') {
      for (let w = 10; w <= 36 && playableCount() < 155; w++) {
        for (let h = 4; h < w && playableCount() < 155; h += 2) {
          pushUniqueGeo(out, seen, {
            shape: 'rect', metaShape: 'rect', w, h, questionType: 'area', answer: w * h,
            skill: 'rect_area', levelBand: [1, 3],
            formulaEn: `S = length × width  |  ${w} × ${h}`, formulaVi: `S = dài × rộng  |  ${w} × ${h}`,
            formulaExpr: `= ${w} × ${h} = ${w * h}`, unit: 'cm²',
            inputs: [{ id: 'g-w', labelKey: 'length', value: w }, { id: 'g-h', labelKey: 'width', value: h }]
          });
        }
      }
      for (let w = 12; w <= 38 && playableCount() < 215; w++) {
        for (let h = 5; h < w && playableCount() < 215; h += 2) {
          const p = 2 * (w + h);
          pushUniqueGeo(out, seen, {
            shape: 'rect', metaShape: 'rect', w, h, questionType: 'perimeter', answer: p,
            skill: 'rect_perimeter', levelBand: [1, 3],
            formulaEn: `P = (length + width) × 2  |  (${w} + ${h}) × 2`, formulaVi: `P = (dài + rộng) × 2  |  (${w} + ${h}) × 2`,
            formulaExpr: `= (${w} + ${h}) × 2 = ${p}`, unit: 'cm',
            inputs: [{ id: 'g-w', labelKey: 'length', value: w }, { id: 'g-h', labelKey: 'width', value: h }]
          });
        }
      }
      for (let b = 6; b <= 28 && playableCount() < 265; b += 2) {
        for (let h = 4; h <= 20 && playableCount() < 265; h++) {
          const area = (b * h) / 2;
          pushUniqueGeo(out, seen, {
            shape: 'tri', metaShape: 'tri', b, h, questionType: 'area', answer: area,
            skill: 'tri_area', levelBand: [4, 6],
            formulaEn: `S = (base × height) ÷ 2  |  (${b} × ${h}) ÷ 2`, formulaVi: `S = (đáy × cao) ÷ 2  |  (${b} × ${h}) ÷ 2`,
            formulaExpr: `= (${b} × ${h}) ÷ 2 = ${area}`, unit: 'cm²',
            inputs: [{ id: 'g-b', labelKey: 'base', value: b }, { id: 'g-h', labelKey: 'height', value: h }]
          });
        }
      }
      for (let a1 = 25; a1 <= 95 && playableCount() < 295; a1 += 5) {
        for (let a2 = 20; a2 <= 115 && playableCount() < 295; a2 += 5) {
          const a3 = 180 - a1 - a2;
          if (a3 >= 15) {
            pushUniqueGeo(out, seen, {
              shape: 'angle', metaShape: 'tri', a1, a2, questionType: 'angle', answer: a3,
              skill: 'triangle_angles', levelBand: [4, 6],
              formulaEn: `∠C = 180° − (${a1}° + ${a2}°) = ${a3}°`, formulaVi: `Góc C = 180° − (${a1}° + ${a2}°) = ${a3}°`,
              formulaExpr: `= 180 − ${a1 + a2} = ${a3}`, unit: '°',
              inputs: [{ id: 'g-ans', labelKey: 'yourAnswer', value: '' }]
            });
          }
        }
      }
      for (let w = 6; w <= 22 && playableCount() < 315; w++) {
        for (let h = 3; h < w && playableCount() < 315; h++) {
          const area = w * h;
          pushUniqueGeo(out, seen, {
            shape: 'rect', metaShape: 'rect', w, h, area, questionType: 'find_side', targetSide: 'g-h', answer: h,
            skill: 'missing_side_area', levelBand: [7, 9],
            formulaEn: `width = Area ÷ length  |  ${area} ÷ ${w}`, formulaVi: `Rộng = Diện tích ÷ dài  |  ${area} ÷ ${w}`,
            formulaExpr: `= ${area} ÷ ${w} = ${h}`, unit: 'cm',
            inputs: [{ id: 'g-ans', labelKey: 'yourAnswer', value: '' }]
          });
        }
      }
    } else if (tier === 'hard') {
      for (let w1 = 10; w1 <= 24 && playableCount() < 260; w1 += 2) {
        for (let h1 = 8; h1 <= 16 && playableCount() < 260; h1 += 2) {
          for (let w2 = 3; w2 <= Math.floor(w1 / 2) && playableCount() < 260; w2++) {
            const h2 = Math.max(3, Math.floor(h1 / 2) - 1);
            const ans = w1 * h1 - w2 * h2;
            pushUniqueGeo(out, seen, {
              shape: 'composite_l_shape', metaShape: 'rect', w1, h1, w2, h2,
              questionType: 'composite_area', answer: ans,
              skill: 'l_shape_area', levelBand: [1, 3],
              formulaEn: `Split or subtract corner: (${w1}×${h1}) − (${w2}×${h2}) = ${ans}`,
              formulaVi: `Lấy tổng trừ góc khuyết: (${w1}×${h1}) − (${w2}×${h2}) = ${ans}`,
              formulaExpr: `= ${w1 * h1} − ${w2 * h2} = ${ans}`, unit: 'cm²',
              inputs: [{ id: 'g-ans', labelKey: 'yourAnswer', value: '' }]
            });
          }
        }
      }
      for (let w1 = 10; w1 <= 24 && playableCount() < 295; w1 += 2) {
        for (let h1 = 3; h1 <= 7 && playableCount() < 295; h1++) {
          for (let w2 = 4; w2 <= 8 && playableCount() < 295; w2 += 2) {
            const h2 = h1 + 4;
            const ans = w1 * h1 + w2 * h2;
            pushUniqueGeo(out, seen, {
              shape: 'composite_t_shape', metaShape: 'rect', w1, h1, w2, h2,
              questionType: 'composite_area', answer: ans,
              skill: 't_shape', levelBand: [4, 6],
              formulaEn: `S = (${w1}×${h1}) + (${w2}×${h2}) = ${ans}`, formulaVi: `S = (${w1}×${h1}) + (${w2}×${h2}) = ${ans}`,
              formulaExpr: `= ${w1 * h1} + ${w2 * h2} = ${ans}`, unit: 'cm²',
              inputs: [{ id: 'g-ans', labelKey: 'yourAnswer', value: '' }]
            });
          }
        }
      }
      for (let w = 12; w <= 40 && playableCount() < 320; w++) {
        for (let h = 6; h < w && playableCount() < 320; h += 3) {
          const p = 2 * (w + h);
          pushUniqueGeo(out, seen, {
            shape: 'rect', metaShape: 'rect', w, h, perimeter: p, questionType: 'find_side', targetSide: 'g-h', answer: h,
            skill: 'missing_side_perim', levelBand: [1, 6],
            formulaEn: `width = P÷2 − length  |  ${p}÷2 − ${w}`, formulaVi: `Rộng = Chu vi÷2 − dài  |  ${p}÷2 − ${w}`,
            formulaExpr: `= ${p / 2} − ${w} = ${h}`, unit: 'cm',
            inputs: [{ id: 'g-ans', labelKey: 'yourAnswer', value: '' }]
          });
        }
      }
    } else if (tier === 'olympic') {
      for (let w1 = 18; w1 <= 44 && playableCount() < 235; w1 += 2) {
        for (let h1 = 12; h1 < w1 && playableCount() < 235; h1 += 2) {
          const w2 = Math.floor(w1 / 3) + 2;
          const h2 = Math.floor(h1 / 3) + 1;
          const ans = w1 * h1 - w2 * h2;
          pushUniqueGeo(out, seen, {
            shape: 'composite_rect_rect', metaShape: 'rect', w1, h1, w2, h2,
            questionType: 'composite_area', answer: ans,
            skill: 'rect_minus_rect', levelBand: [1, 3],
            formulaEn: `S = (${w1}×${h1}) − (${w2}×${h2}) = ${ans}`, formulaVi: `S = (${w1}×${h1}) − (${w2}×${h2}) = ${ans}`,
            formulaExpr: `= ${w1 * h1} − ${w2 * h2} = ${ans}`, unit: 'cm²',
            inputs: [{ id: 'g-ans', labelKey: 'yourAnswer', value: '' }]
          });
        }
      }
      for (let w1 = 14; w1 <= 30 && playableCount() < 275; w1 += 2) {
        for (let h1 = 10; h1 <= 18 && playableCount() < 275; h1 += 2) {
          for (let w2 = 4; w2 <= Math.floor(w1 / 2) && playableCount() < 275; w2 += 2) {
            const h2 = Math.max(3, Math.floor(h1 / 2) - 1);
            const ans = w1 * h1 - w2 * h2;
            pushUniqueGeo(out, seen, {
              shape: 'composite_l_shape', metaShape: 'rect', w1, h1, w2, h2,
              questionType: 'composite_area', answer: ans,
              skill: 'l_shape_area', levelBand: [4, 6],
              formulaEn: `Subtract corner: (${w1}×${h1}) − (${w2}×${h2}) = ${ans}`,
              formulaVi: `Lấy tổng trừ góc khuyết: (${w1}×${h1}) − (${w2}×${h2}) = ${ans}`,
              formulaExpr: `= ${w1 * h1} − ${w2 * h2} = ${ans}`, unit: 'cm²',
              inputs: [{ id: 'g-ans', labelKey: 'yourAnswer', value: '' }]
            });
          }
        }
      }
      for (let w1 = 16; w1 <= 32 && playableCount() < 310; w1 += 2) {
        for (let h1 = 4; h1 <= 10 && playableCount() < 310; h1 += 2) {
          for (let w2 = 4; w2 <= 8 && playableCount() < 310; w2 += 2) {
            const h2 = h1 + 5;
            const ans = w1 * h1 + w2 * h2;
            pushUniqueGeo(out, seen, {
              shape: 'composite_t_shape', metaShape: 'rect', w1, h1, w2, h2,
              questionType: 'composite_area', answer: ans,
              skill: 't_shape', levelBand: [4, 6],
              formulaEn: `S = (${w1}×${h1}) + (${w2}×${h2}) = ${ans}`, formulaVi: `S = (${w1}×${h1}) + (${w2}×${h2}) = ${ans}`,
              formulaExpr: `= ${w1 * h1} + ${w2 * h2} = ${ans}`, unit: 'cm²',
              inputs: [{ id: 'g-ans', labelKey: 'yourAnswer', value: '' }]
            });
          }
        }
      }
      for (let s = 4; s <= 44 && playableCount() < 325; s += 2) {
        const ans = (s * s) / 4;
        pushUniqueGeo(out, seen, {
          shape: 'overlapping_squares', metaShape: 'rect', s,
          questionType: 'composite_area_olympiad', answer: ans,
          skill: 'overlapping_squares', levelBand: [7, 9],
          formulaEn: 'Two equal squares, corner of 2nd at center of 1st → overlap = s²/4',
          formulaVi: 'Hai hình vuông bằng nhau, 1 góc hình 2 trùng tâm hình 1 → diện tích giao = s²/4',
          formulaExpr: `= ${s}² ÷ 4 = ${ans}`, unit: 'cm²', inputs: []
        });
      }
    }

    return out.map((qItem, idx) => {
      const skillVal = qItem.skill || qItem.questionType || qItem.shape;
      const normalizedInputs = qItem.questionType === 'multiple_choice'
        ? []
        : [{ id: 'g-ans', labelKey: 'yourAnswer', value: '' }];
      return {
        ...qItem,
        id: qItem.id || `q3_${tier}_${idx + 1}`,
        skill: skillVal,
        skillId: skillVal,
        inputs: normalizedInputs
      };
    });
  }

  const keepUniqueCountConfigs = (pool, tier) => pool.filter(q => {
    if (q.shape === 'count_squares') {
      const allowed = { easy: [2], medium: [3], hard: [4, 5], olympic: [] };
      return allowed[tier].includes(q.gridSize);
    }
    if (q.shape === 'count_cubes_3d') {
      // Split the same eight stack configurations between Hard and Olympic.
      if (tier === 'hard') return q.answer <= 8;
      if (tier === 'olympic') return q.answer > 8;
    }
    return true;
  });

  const easy    = keepUniqueCountConfigs(expandAndFinalizeGeo(buildEasy(), 'easy'), 'easy');
  const medium  = keepUniqueCountConfigs(expandAndFinalizeGeo(buildMedium(), 'medium'), 'medium');
  const hard    = keepUniqueCountConfigs(expandAndFinalizeGeo(buildHard(), 'hard'), 'hard');
  const olympic = keepUniqueCountConfigs(expandAndFinalizeGeo(buildOlympic(), 'olympic'), 'olympic');

  function fisherYates(arr) {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  const _filterStats = { fallbacks: 0, thinPools: [] };

  function pickStratifiedBySkill(pool, count, keyFn) {
    const buckets = new Map();
    for (const q of pool) {
      const k = keyFn(q) || 'general';
      if (!buckets.has(k)) buckets.set(k, []);
      buckets.get(k).push(q);
    }
    const groups = fisherYates(Array.from(buckets.values()).map(g => fisherYates(g)));
    const usedCounts = new Map();
    const result = [];
    let round = 0;
    while (result.length < count) {
      let added = false;
      for (const g of groups) {
        if (round < g.length) {
          const cand = g[round];
          const k = keyFn(cand) || 'general';
          if ((usedCounts.get(k) || 0) < 2 || groups.length * 2 < count) {
            result.push(cand);
            usedCounts.set(k, (usedCounts.get(k) || 0) + 1);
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

  function getRandom(grade, count, level = 1) {
    const rawPool = grade === 'easy'   ? easy
                  : grade === 'medium' ? medium
                  : grade === 'hard'   ? hard
                  : olympic;
    const activePool = rawPool.filter(q => !q.isExtended);
    if (level >= 1 && level <= 9) {
      let pool = activePool.filter(q => Array.isArray(q.levelBand) && level >= q.levelBand[0] && level <= q.levelBand[1]);
      if (pool.length < Math.min(count, 10)) {
        _filterStats.fallbacks++;
        const lo = Math.max(1, level - 1);
        const hi = Math.min(9, level + 1);
        const adj = activePool.filter(q => Array.isArray(q.levelBand) && ((lo >= q.levelBand[0] && lo <= q.levelBand[1]) || (hi >= q.levelBand[0] && hi <= q.levelBand[1])));
        const seen = new Set(pool);
        for (const q of fisherYates(adj)) {
          if (!seen.has(q)) { seen.add(q); pool.push(q); }
          if (pool.length >= Math.min(count, 10)) break;
        }
        if (pool.length < 10) _filterStats.thinPools.push({ mod: 'Q3', grade, level, count: pool.length });
      }
      return fisherYates(pool).slice(0, Math.min(count, pool.length));
    }
    // Level 10: max 2 per shape:questionType pair
    return pickStratifiedBySkill(activePool, Math.min(count, activePool.length), q => `${q.shape}:${q.questionType}`);
  }

  function getFilterStats() { return _filterStats; }

  function getAll(grade) {
    if (grade === 'easy') return easy;
    if (grade === 'medium') return medium;
    if (grade === 'hard') return hard;
    if (grade === 'olympic') return olympic;
    return { easy, medium, hard, olympic };
  }

  function getStats() {
    const map = { easy, medium, hard, olympic };
    const tiers = {};
    let totalPlayable = 0, totalExtended = 0;
    Object.keys(map).forEach(t => {
      const play = map[t].filter(q => !q.isExtended);
      const ext = map[t].filter(q => q.isExtended);
      tiers[t] = { playable: play.length, extendedExcluded: ext.length, skills: new Set(play.map(q => q.skillId)).size };
      totalPlayable += play.length;
      totalExtended += ext.length;
    });
    return { totalPlayable, totalExtended, tiers };
  }

  return { getRandom, getAll, getStats, getFilterStats };
})();

console.log('[GeoQuestions] Loaded ✓', GeoQuestions.getStats().totalPlayable, 'playable');
