// ============================================================
// questions-pattern.js – Find the Pattern
// Phan loai: easy, medium, hard, olympic (thi quoc te)
// ============================================================

window.PatternQuestions = (() => {

  // Fixed seed makes the generated bank and duplicate audit reproducible.
  let bankSeed = 0x54414B59;
  function bankRandom() {
    bankSeed = (bankSeed + 0x6D2B79F5) >>> 0;
    let t = bankSeed;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }

  function makeQ(seq, hint, type, opts = {}) {
    const blankIdx = typeof opts.blankIdx === 'number' ? opts.blankIdx : Math.floor(seq.length / 2);
    const answer = seq[blankIdx];
    const display = [...seq];
    display[blankIdx] = null;
    const skillVal = opts.skill || type;
    return {
      id: opts.id || `q1_${skillVal}_${seq.join('_')}_b${blankIdx}`,
      seq: display,
      fullSeq: seq,
      blankIdx,
      answer,
      hint,
      type,
      skill: skillVal,
      skillId: skillVal,
      levelBand: opts.levelBand || [1, 10],
      isExtended: Boolean(opts.isExtended)
    };
  }

  // ============================================================
  // EASY – 300 cau (lop 2-3)
  // ONLY Addition
  // ============================================================
  function buildEasy() {
    const numeric = [];
    for (let d = 1; d <= 15; d++) {
      for (let s = 1; s <= 15; s++) {
        const seq = [s, s+d, s+2*d, s+3*d, s+4*d];
        const band = d <= 5 ? [1, 3] : (d <= 10 ? [4, 6] : [7, 9]);
        const skill = d <= 5 ? 'add_small' : (d <= 10 ? 'add_medium' : 'add_large');
        numeric.push(makeQ(seq, '+'+d, 'arithmetic', { skill, levelBand: band }));
      }
    }
    while (numeric.length < 220) {
       let d = Math.floor(bankRandom() * 20) + 1;
       let s = Math.floor(bankRandom() * 50) + 1;
       const band = d <= 6 ? [1, 3] : (d <= 12 ? [4, 6] : [7, 9]);
       numeric.push(makeQ([s, s+d, s+2*d, s+3*d, s+4*d], '+'+d, 'arithmetic', { skill: 'add_mixed', levelBand: band }));
    }

    // Visual shape patterns – 6-7 items so hidden item is visible and cycle is unambiguous
    const visual = [];
    const shapes1 = ['shape_circle_red', 'shape_circle_blue', 'shape_circle_yellow', 'shape_circle_green', 'shape_tri_red', 'shape_square_blue', 'star_full'];
    const shapes2 = ['fruit_apple', 'fruit_banana', 'fruit_watermelon', 'fruit_strawberry', 'fruit_grape', 'fruit_cherry'];
    for (let i = 0; i < 60; i++) {
      let s1 = shapes1[Math.floor(bankRandom() * shapes1.length)];
      let s2 = shapes1[Math.floor(bankRandom() * shapes1.length)];
      if (s1 === s2) continue;
      visual.push(makeQ([s1, s2, s1, s2, s1, s2], 'visual_alt_2', 'visual_shape', { skill: 'visual_alt_2', levelBand: [1, 3], blankIdx: 4 }));
    }
    for (let i = 0; i < 60; i++) {
      let s1 = shapes2[Math.floor(bankRandom() * shapes2.length)];
      let s2 = shapes2[Math.floor(bankRandom() * shapes2.length)];
      if (s1 === s2) continue;
      visual.push(makeQ([s1, s1, s2, s1, s1, s2, s1], 'visual_pair_2', 'visual_color', { skill: 'visual_pair_2', levelBand: [4, 6], blankIdx: 5 }));
    }

    const q = [];
    let vi = 0;
    for (let ni = 0; ni < numeric.length && q.length < 350; ni++) {
      q.push(numeric[ni]);
      if ((ni+1) % 3 === 0 && vi < visual.length) {
        q.push(visual[vi++]);
      }
    }
    return q.slice(0, 350);
  }

  // ============================================================
  // MEDIUM – 333 cau (lop 4-5)
  // ONLY Subtraction and Multiplication
  // ============================================================
  function buildMedium() {
    const numeric = [];
    // Subtraction
    for (let d = 10; d <= 30; d += 5) {
      for (let s = 200; s >= 50; s -= 10) {
        const seq = [s, s-d, s-2*d, s-3*d, s-4*d];
        if (seq[4] >= 0) {
          const band = d <= 15 ? [1, 3] : [4, 6];
          numeric.push(makeQ(seq, '-'+d, 'arithmetic', { skill: 'sub_basic', levelBand: band }));
        }
      }
    }
    for (let d = 2; d <= 20; d++) {
      for (let s = 100; s >= 20; s -= 5) {
        const seq = [s, s-d, s-2*d, s-3*d, s-4*d];
        if (seq[4] >= 0 && numeric.length < 150) {
          const band = d <= 10 ? [1, 3] : [4, 6];
          numeric.push(makeQ(seq, '-'+d, 'arithmetic', { skill: 'sub_step', levelBand: band }));
        }
      }
    }
    // Multiplication
    [2, 3, 4, 5, 6].forEach(r => {
      for (let s = 1; s <= 10; s++) {
        if (numeric.length < 250) {
          const band = r <= 3 ? [4, 6] : [7, 9];
          numeric.push(makeQ([s, s*r, s*r*r, s*r*r*r, s*r*r*r*r], 'x'+r, 'geometric', { skill: 'mul_seq', levelBand: band }));
        }
      }
    });
    while (numeric.length < 250) {
       let r = Math.floor(bankRandom() * 4) + 2;
       let s = Math.floor(bankRandom() * 10) + 1;
       const band = r <= 3 ? [4, 6] : [7, 9];
       numeric.push(makeQ([s, s*r, s*r*r, s*r*r*r, s*r*r*r*r], 'x'+r, 'geometric', { skill: 'mul_seq', levelBand: band }));
    }

    // Visual: 6-item cycling (A B C A B C) & (A B B A B B)
    const visual = [];
    const shapes3 = ['shape_circle_red', 'shape_circle_blue', 'shape_circle_yellow', 'shape_circle_green', 'shape_tri_red', 'shape_square_blue', 'star_full'];
    for (let i = 0; i < 80; i++) {
      let s1 = shapes3[Math.floor(bankRandom() * shapes3.length)];
      let s2 = shapes3[Math.floor(bankRandom() * shapes3.length)];
      let s3 = shapes3[Math.floor(bankRandom() * shapes3.length)];
      if (s1 === s2 || s1 === s3 || s2 === s3) continue;
      visual.push(makeQ([s1, s2, s3, s1, s2, s3], 'visual_cycle_3', 'visual_shape', { skill: 'visual_cycle_3', levelBand: [1, 3], blankIdx: 4 }));
    }
    for (let i = 0; i < 80; i++) {
      let s1 = shapes3[Math.floor(bankRandom() * shapes3.length)];
      let s2 = shapes3[Math.floor(bankRandom() * shapes3.length)];
      if (s1 === s2) continue;
      visual.push(makeQ([s1, s2, s2, s1, s2, s2], 'visual_abb', 'visual_color', { skill: 'visual_abb', levelBand: [7, 9], blankIdx: 4 }));
    }

    const q = [];
    let vi = 0;
    for (let ni = 0; ni < numeric.length && q.length < 350; ni++) {
      q.push(numeric[ni]);
      if ((ni+1) % 3 === 0 && vi < visual.length) q.push(visual[vi++]);
    }
    return q.slice(0, 350);
  }

  // ============================================================
  // HARD – 300 cau (lop 6+)
  // ONLY n^2, n^3, Fibonacci
  // ============================================================
  function buildHard() {
    const q = [];
    // n^2
    for (let n = 1; n <= 30; n++) {
      const band = n <= 12 ? [1, 3] : [4, 6];
      q.push(makeQ([n*n, (n+1)*(n+1), (n+2)*(n+2), (n+3)*(n+3), (n+4)*(n+4)], 'n^2', 'special', { skill: 'squares', levelBand: band }));
    }
    // n^3
    for (let n = 1; n <= 20; n++) {
      const band = n <= 8 ? [4, 6] : [7, 9];
      q.push(makeQ([n*n*n, (n+1)**3, (n+2)**3, (n+3)**3, (n+4)**3], 'n^3', 'special', { skill: 'cubes', levelBand: band }));
    }
    // Two-step sequences (x2+1, x2-1) for [7, 9]
    for (let s = 1; s <= 15; s++) {
      let a = s, seq1 = [a];
      for (let i = 1; i < 5; i++) { a = a * 2 + 1; seq1.push(a); }
      q.push(makeQ(seq1, 'x2+1', 'geometric', { skill: 'two_step', levelBand: [7, 9] }));

      let b = s + 2, seq2 = [b];
      for (let i = 1; i < 5; i++) { b = b * 2 - 1; seq2.push(b); }
      q.push(makeQ(seq2, 'x2-1', 'geometric', { skill: 'two_step', levelBand: [7, 9] }));
    }
    // Fibonacci
    for (let a = 1; a <= 15; a++) {
      for (let b = a; b <= 20; b++) {
        if (q.length < 300) {
          const fib = [a, b]; for (let i = 2; i < 5; i++) fib.push(fib[i-1]+fib[i-2]);
          const band = (a <= 5 && b <= 8) ? [1, 3] : (a <= 10 ? [4, 6] : [7, 9]);
          q.push(makeQ(fib, 'Fibonacci', 'fib', { skill: 'fib', levelBand: band }));
        }
      }
    }
    while (q.length < 300) {
       let a = Math.floor(bankRandom() * 10) + 1;
       let b = Math.floor(bankRandom() * 10) + 1;
       const fib = [a, b]; for (let i = 2; i < 5; i++) fib.push(fib[i-1]+fib[i-2]);
       q.push(makeQ(fib, 'Fibonacci', 'fib', { skill: 'fib', levelBand: [4, 6] }));
    }
    return q.slice(0, 306);
  }

  // ============================================================
  // OLYMPIC – 300 cau tu cac ky thi quoc te
  // Alternating and Multi-level (Da Tang) + Kangaroo, AMC8, SASMO
  // ============================================================
  function buildOlympic() {
    const q = [];
    
    // === Real Olympiad Sequences (100% formula-verified) ===
    const kangaroo = [
      makeQ([1, 2, 4, 7, 12], 'rec_fib_plus_1', 'olympic', { skill: 'olympic_rec', levelBand: [7, 9] }),
      makeQ([1, 1, 3, 5, 9],  'rec_fib_plus_1', 'olympic', { skill: 'olympic_rec', levelBand: [7, 9] }),
      makeQ([2, 3, 7, 13, 27],'rec_plus_2prev', 'olympic', { skill: 'olympic_rec', levelBand: [7, 9] }),
      makeQ([1, 2, 5, 13, 34],'rec_3prev_minus_prev2', 'olympic', { skill: 'olympic_rec', levelBand: [7, 9] }),
      makeQ([3, 5, 11, 21, 43],'rec_plus_2prev', 'olympic', { skill: 'olympic_rec', levelBand: [7, 9] }),
      makeQ([2, 6, 12, 20, 30],  'n(n+1)', 'olympic', { skill: 'product_seq', levelBand: [1, 3] }),
      makeQ([1, 6, 15, 28, 45],  'n(2n-1)', 'olympic', { skill: 'poly_seq', levelBand: [4, 6] }),
      makeQ([1, 7, 19, 37, 61],  '3n^2-3n+1', 'olympic', { skill: 'poly_seq', levelBand: [7, 9] }),
      makeQ([0, 1, 4, 10, 20],   'tetrahedral', 'olympic', { skill: 'poly_seq', levelBand: [7, 9] }),
      makeQ([3, 7, 13, 21, 31],  'n^2+n+1', 'olympic', { skill: 'poly_seq', levelBand: [4, 6] }),
    ];
    kangaroo.forEach(x => q.push(x));

    const amc8 = [
      makeQ([2, 12, 36, 80, 150],'n^2*(n+1)', 'olympic', { skill: 'poly_seq', levelBand: [7, 9] }),
      makeQ([1, 5, 14, 30, 55],  'square_pyramidal', 'olympic', { skill: 'poly_seq', levelBand: [4, 6] }),
      makeQ([100, 91, 83, 76, 70],'diff_dec_1', 'olympic', { skill: 'multi_level', levelBand: [1, 3] }),
      makeQ([1, 11, 21, 1211, 111221], 'Look and Say', 'olympic', { skill: 'rote_memory', isExtended: true }),
      makeQ([6, 28, 496, 8128, 33550336], 'Perfect numbers', 'olympic', { skill: 'rote_memory', isExtended: true }),
      makeQ([3, 1, 4, 1, 5],     'Pi digits', 'olympic', { skill: 'rote_memory', isExtended: true }),
      makeQ([2, 3, 6, 7, 14],    'alt_plus1_x2', 'olympic', { skill: 'alternating', levelBand: [4, 6] }),
      makeQ([1, 2, 6, 24, 120],  'Factorials', 'olympic', { skill: 'rote_memory', isExtended: true }),
    ];
    amc8.forEach(x => q.push(x));

    const sasmo = [
      makeQ([3, 9, 19, 33, 51],  '2n^2+1', 'olympic', { skill: 'poly_seq', levelBand: [7, 9] }),
      makeQ([2, 5, 10, 17, 26],  'n^2+1', 'olympic', { skill: 'poly_seq', levelBand: [1, 3] }),
      makeQ([1, 4, 13, 40, 121], 'prev_x3_plus1', 'olympic', { skill: 'two_step', levelBand: [4, 6] }),
      makeQ([0, 3, 8, 15, 24],   'n^2-1', 'olympic', { skill: 'poly_seq', levelBand: [1, 3] }),
      makeQ([2, 9, 28, 65, 126], 'n^3+1', 'olympic', { skill: 'poly_seq', levelBand: [4, 6] }),
      makeQ([1, 5, 13, 25, 41],  '2n^2-2n+1', 'olympic', { skill: 'poly_seq', levelBand: [7, 9] }),
      makeQ([1, 7, 25, 79, 241], 'prev_x3_plus4', 'olympic', { skill: 'two_step', levelBand: [7, 9] }),
      makeQ([1, 3, 7, 15, 31],   'prev_x2_plus1', 'olympic', { skill: 'two_step', levelBand: [1, 3] }),
      makeQ([2, 5, 11, 23, 47],  'prev_x2_plus1_b', 'olympic', { skill: 'two_step', levelBand: [4, 6] }),
      makeQ([1, 2, 4, 7, 11],    'increasing_diff', 'olympic', { skill: 'multi_level', levelBand: [1, 3] }),
      makeQ([2, 3, 5, 8, 13],    'fib_2_3', 'olympic', { skill: 'olympic_rec', levelBand: [4, 6] }),
      makeQ([4, 7, 13, 25, 49],  'prev_x2_minus1', 'olympic', { skill: 'two_step', levelBand: [7, 9] }),
      makeQ([1, 4, 10, 22, 46],  'prev_x2_plus2', 'olympic', { skill: 'two_step', levelBand: [7, 9] }),
    ];
    sasmo.forEach(x => q.push(x));

    // Alternating sequences (luân phiên)
    for (let i = 0; i < 140; i++) {
        let s1 = Math.floor(bankRandom() * 10) + 1;
        let d1 = Math.floor(bankRandom() * 10) + 1;
        let s2 = Math.floor(bankRandom() * 20) + 5;
        let d2 = Math.floor(bankRandom() * 5) + 1;
        let seq = [];
        for (let k = 0; k < 5; k++) {
            if (k % 2 === 0) seq.push(s1 + (k/2)*d1);
            else seq.push(s2 - Math.floor(k/2)*d2);
        }
        const band = d1 <= 5 ? [1, 3] : [4, 6];
        q.push(makeQ(seq, 'alternating_diff', 'olympic', { skill: 'alternating', levelBand: band }));
    }
    // Multi-level sequences (đa tầng)
    for (let i = 0; i < 140; i++) {
        let s = Math.floor(bankRandom() * 10) + 1;
        let diff = Math.floor(bankRandom() * 5) + 1;
        let diff_step = Math.floor(bankRandom() * 3) + 1;
        let seq = [s];
        for (let k = 1; k < 5; k++) {
            s += diff;
            seq.push(s);
            diff += diff_step;
        }
        const band = diff_step === 1 ? [4, 6] : [7, 9];
        q.push(makeQ(seq, 'increasing_diff', 'olympic', { skill: 'multi_level', levelBand: band }));
    }
    return q.slice(0, 306);
  }

  // Keep the bank varied: identical visible sequences with the same blank
  // position should appear only once, including across difficulty tiers.
  const seenPatternQuestions = new Set();
  function uniquePatternQuestions(pool) {
    return pool.filter(q => {
      const signature = `${JSON.stringify(q.fullSeq)}|${q.blankIdx}`;
      if (seenPatternQuestions.has(signature)) return false;
      seenPatternQuestions.add(signature);
      return true;
    });
  }

  const easy   = uniquePatternQuestions(buildEasy());
  const medium = uniquePatternQuestions(buildMedium());
  const hard   = uniquePatternQuestions(buildHard());
  const olympic = uniquePatternQuestions(buildOlympic());

  function fisherYates(arr) {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  const _filterStats = { fallbacks: 0, thinPools: [] };

  function pickLevel10Pattern(activePool, grade, count) {
    if (grade === 'hard' && count <= 10) {
      const picked = [];
      const used = new Set();
      const take = (skill, maxN) => {
        const items = fisherYates(activePool.filter(q => (q.skill || q.type) === skill));
        let added = 0;
        for (const q of items) {
          if (!used.has(q) && added < maxN && picked.length < count) {
            used.add(q); picked.push(q); added++;
          }
        }
      };
      take('squares', 2);
      take('cubes', 2);
      take('two_step', 2);
      take('fib', 3);
      // Fill remaining slots with non-fib first
      for (const q of fisherYates(activePool.filter(q => (q.skill || q.type) !== 'fib'))) {
        if (!used.has(q) && picked.length < count) { used.add(q); picked.push(q); }
      }
      return fisherYates(picked);
    }
    return pickStratifiedBySkill(activePool, Math.min(count, activePool.length), q => q.skill || q.type || q.hint, 3);
  }

  function pickStratifiedBySkill(pool, count, keyFn, maxPerSkill = 2) {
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
          if ((usedCounts.get(k) || 0) < maxPerSkill || groups.length * maxPerSkill < count) {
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
    const rawPool = grade === 'easy' ? easy : grade === 'medium' ? medium : grade === 'hard' ? hard : olympic;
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
        if (pool.length < 10) _filterStats.thinPools.push({ mod: 'Q1', grade, level, count: pool.length });
      }
      return fisherYates(pool).slice(0, Math.min(count, pool.length));
    }
    return pickLevel10Pattern(activePool, grade, Math.min(count, activePool.length));
  }

  function getFilterStats() { return _filterStats; }

  function getAll() {
    return { easy, medium, hard, olympic, total: easy.length + medium.length + hard.length + olympic.length };
  }

  return { getRandom, getAll, getFilterStats, easy, medium, hard, olympic };
})();

console.log('[PatternQuestions] Loaded:', PatternQuestions.getAll().total, 'cau hoi (bao gom Olympic)');
