// ============================================================
// module-pattern.js – Find the Pattern
// ============================================================

window.PatternModule = (() => {

  // --- Question generators ---
  const generators = {
    // EASY: Only Addition
    easy_add(grade) {
      const start = rnd(1, 20);
      const step = rnd(2, 9);
      const seq = Array.from({length: 5}, (_, i) => start + i * step);
      return { seq, type: 'arithmetic', hint: `+${step}` };
    },
    // MEDIUM: Subtraction
    medium_sub(grade) {
      const start = rnd(50, 200);
      const step = rnd(5, 20);
      const seq = Array.from({length: 5}, (_, i) => start - i * step);
      return { seq, type: 'arithmetic', hint: `−${step}` };
    },
    // MEDIUM: Multiplication
    medium_mul(grade) {
      const start = rnd(2, 6);
      const ratio = rnd(2, 4);
      const seq = Array.from({length: 5}, (_, i) => start * Math.pow(ratio, i));
      return { seq, type: 'geometric', hint: `×${ratio}` };
    },
    // HARD: Perfect Squares
    hard_squares(grade) {
      const start = rnd(2, 10);
      const seq = Array.from({length: 5}, (_, i) => Math.pow(start + i, 2));
      return { seq, type: 'geometric', hint: `n²` };
    },
    // HARD: Perfect Cubes
    hard_cubes(grade) {
      const start = rnd(1, 5);
      const seq = Array.from({length: 5}, (_, i) => Math.pow(start + i, 3));
      return { seq, type: 'geometric', hint: `n³` };
    },
    // HARD: Fibonacci
    hard_fib(grade) {
      const a = rnd(1, 5);
      const b = rnd(1, 8);
      const seq = [a, b];
      for (let i = 2; i < 6; i++) seq.push(seq[i-1] + seq[i-2]);
      return { seq: seq.slice(0, 5), type: 'fib', hint: `Fibonacci` };
    },
    // OLYMPIC: Alternating (Luân phiên)
    oly_alternating(grade) {
      const start1 = rnd(5, 20);
      const step1 = rnd(5, 10);
      const start2 = rnd(2, 10);
      const ratio2 = rnd(2, 3);
      const seq = [];
      for (let i = 0; i < 6; i++) {
        if (i % 2 === 0) seq.push(start1 + (i/2) * step1); // 0, 2, 4
        else seq.push(start2 * Math.pow(ratio2, Math.floor(i/2))); // 1, 3, 5
      }
      return { seq, type: 'alternating', hint: 'alternating_2' };
    },
    // OLYMPIC: Quadratic (Tầng 2)
    oly_quadratic(grade) {
      // d1, d1+step, d1+2step...
      let start = rnd(5, 20);
      let diff = rnd(2, 5);
      const diff_step = rnd(1, 3);
      const seq = [start];
      for(let i = 1; i < 5; i++) {
        start += diff;
        seq.push(start);
        diff += diff_step;
      }
      return { seq, type: 'quadratic', hint: `quad_${diff_step}` };
    }
  };

  function rnd(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  function getGenerators(grade) {
    if (grade === 'easy')   return ['easy_add']; // ONLY Addition
    if (grade === 'medium') return ['medium_sub', 'medium_mul']; // ONLY Sub/Mul
    if (grade === 'hard')   return ['hard_squares', 'hard_cubes', 'hard_fib']; // ONLY Special Series
    return ['oly_alternating', 'oly_quadratic']; // ONLY Olympiad mechanics
  }

  function generate(grade) {
    const pool = getGenerators(grade);
    const genKey = pool[Math.floor(Math.random() * pool.length)];
    const { seq, type, hint } = generators[genKey](grade);

    // Pick blank position (not first or last)
    const blankIdx = rnd(1, seq.length - 2);
    const answer = seq[blankIdx];

    // Generate wrong choices
    const wrongChoices = new Set();
    while (wrongChoices.size < 3) {
      const offset = rnd(1, Math.max(3, Math.abs(answer) * 0.3 + 2));
      const sign = Math.random() < 0.5 ? 1 : -1;
      const w = answer + sign * offset;
      if (w !== answer && w >= 0) wrongChoices.add(w);
    }
    const choices = shuffle([answer, ...wrongChoices]);

    return { seq, blankIdx, answer, choices, type, hint };
  }

  function shuffle(arr) {
    return [...arr].sort(() => Math.random() - 0.5);
  }

  function formatNum(n) {
    if (typeof n === 'string') return n;
    return Number.isInteger(n) ? n : n.toFixed(1);
  }

  function formatHint(hintStr) {
    const lang = window.currentLang || 'vi';
    const h = String(hintStr).trim();

    if (lang === 'vi') {
      if (/^\+\d+$/.test(h)) return `Mỗi số cộng thêm ${h.replace('+', '')} để được số tiếp theo.`;
      if (/^−\d+$/.test(h) || /^-\d+$/.test(h)) return `Mỗi số trừ đi ${h.replace(/[−-]/, '')} để được số tiếp theo.`;
      if (/^[x×]\d+$/.test(h)) return `Mỗi số nhân với ${h.replace(/[x×]/, '')} để được số tiếp theo.`;
      if (/^div\d+$/.test(h)) return `Mỗi số chia cho ${h.replace('div', '')} để được số tiếp theo.`;
      if (h.includes('table')) return `Các số là bội số của ${h.replace(/[x×\sA-Za-z]/g, '')}.`;
      if (h === 'rec_fib_plus_1') return `Bước 1: Cộng hai số liền trước lại. Bước 2: Cộng thêm 1 để được số tiếp theo.`;
      if (h === 'fib_2_3' || h.toLowerCase().includes('fib') || h.includes('Fibonacci')) return `Số tiếp theo bằng tổng hai số liền trước (Quy luật Fibonacci).`;
      if (h.toLowerCase().includes('binh phuong') || h === 'n^2' || h === 'Perfect squares') return `Dãy các số chính phương (1x1, 2x2, 3x3...).`;
      if (h === 'n^3' || h === 'Perfect cubes') return `Dãy các số lập phương (1x1x1, 2x2x2...).`;
      if (h.includes('tam giac') || h.includes('Triangular')) return `Dãy số tam giác (cộng thêm 2, 3, 4, 5...).`;
      if (h.includes('nguyen to') || h.includes('Primes')) return `Dãy các số nguyên tố (chỉ chia hết cho 1 và chính nó).`;
      if (h === 'prev_x2_plus1' || h === 'prev_x2_plus1_b' || h === 'x2+1') return `Lấy số liền trước nhân 2 rồi cộng thêm 1.`;
      if (h === 'prev_x2_minus1' || h === 'x2-1') return `Lấy số liền trước nhân 2 rồi trừ đi 1.`;
      if (h === 'prev_x2_plus2') return `Lấy số liền trước nhân 2 rồi cộng thêm 2.`;
      if (h.startsWith('x3')) return `Lấy số liền trước nhân 3 rồi cộng/trừ một số.`;
      if (h === '2^n') return `Mỗi số bằng lũy thừa của 2 (hoặc số trước nhân 2).`;
      if (h === 'n!') return `Dãy giai thừa (nhân liên tiếp 1x2x3...).`;
      if (h === 'n(n+1)') return `Tích của hai số tự nhiên liên tiếp.`;
      if (h === '3^n') return `Mỗi số bằng lũy thừa của 3 (hoặc số trước nhân 3).`;
      if (h === 'alternating_2' || h === 'alternating_diff') return `Tách dãy số thành 2 nhóm xen kẽ (vị trí lẻ và vị trí chẵn) để tìm quy luật riêng của từng nhóm.`;
      if (h === 'increasing_diff') return `Tính hiệu giữa hai số liền kề nhau, bạn sẽ thấy khoảng cách tăng đều qua từng bước.`;
      if (h.startsWith('quad_')) return `Bước 1: Tính hiệu giữa 2 số liên tiếp. Bước 2: Hiệu này tăng thêm +${h.replace('quad_', '')} ở mỗi bước.`;
      if (h === 'visual_alt_2') return `Bước 1: Quan sát 2 hình xen kẽ (A → B → A → B). Bước 2: Chọn hình đúng với vị trí dấu ? trong cặp lặp.`;
      if (h === 'visual_pair_2') return `Bước 1: Nhóm theo cụm 3 hình (A – A – B). Bước 2: Kiểm tra hình nào còn thiếu trong cụm.`;
      if (h === 'visual_cycle_3') return `Bước 1: Tìm chu kỳ lặp 3 hình (A → B → C). Bước 2: Lặp lại đúng thứ tự đó cho dấu ?.`;
      if (h === 'visual_abb') return `Bước 1: Quan sát cụm 3 hình (A – B – B). Bước 2: Điền hình còn thiếu theo đúng vị trí.`;
      if (h === 'rec_plus_2prev') return `Bước 1: Nhân số đứng trước nữa với 2. Bước 2: Cộng với số liền trước để ra số mới.`;
      if (h === 'rec_3prev_minus_prev2') return `Bước 1: Lấy số liền trước nhân 3. Bước 2: Trừ đi số đứng trước đó nữa.`;
      if (h === 'n(2n-1)') return `Bước 1: Thử nhân vị trí n với số lẻ (2n − 1). Bước 2: Kiểm tra 1×1, 2×3, 3×5, 4×7...`;
      if (h === '3n^2-3n+1' || h === 'tetrahedral' || h === 'n^2+n+1' || h === 'n^2*(n+1)' || h === 'square_pyramidal' || h === '2n^2+n' || h === '2n^2+1' || h === '2n^2-2n+1') return `Bước 1: Tính hiệu giữa hai số liên tiếp. Bước 2: Quan sát quy luật tăng của các hiệu để suy ra số còn thiếu.`;
      if (h === 'diff_dec_1') return `Bước 1: Tính hiệu giảm giữa các số liên tiếp. Bước 2: Mức giảm bớt đi 1 ở mỗi bước (−9, −8, −7...).`;
      if (h === 'alt_plus1_x2') return `Bước 1: Quan sát hai phép tính xen kẽ (+1 rồi ×2). Bước 2: Áp dụng đúng phép tính tại vị trí dấu ?.`;
      if (h === 'prev_x3_plus1') return `Bước 1: Lấy số liền trước nhân 3. Bước 2: Cộng thêm 1 để được số tiếp theo.`;
      if (h === 'prev_x3_plus4') return `Bước 1: Lấy số liền trước nhân 3. Bước 2: Cộng thêm 4 để được số tiếp theo.`;
      if (h === 'n^2+1') return `Bước 1: Tính bình phương vị trí n². Bước 2: Cộng thêm 1 vào kết quả.`;
      if (h === 'n^2-1') return `Bước 1: Tính bình phương vị trí n². Bước 2: Trừ đi 1 để được số trong dãy.`;
      if (h === 'n^3+1') return `Bước 1: Tính lập phương vị trí n³. Bước 2: Cộng thêm 1 vào kết quả.`;
    } else {
      if (/^\+\d+$/.test(h)) return `Add ${h.replace('+', '')} to get the next number.`;
      if (/^−\d+$/.test(h) || /^-\d+$/.test(h)) return `Subtract ${h.replace(/[−-]/, '')} to get the next number.`;
      if (/^[x×]\d+$/.test(h)) return `Multiply by ${h.replace(/[x×]/, '')} to get the next number.`;
      if (/^div\d+$/.test(h)) return `Divide by ${h.replace('div', '')} to get the next number.`;
      if (h.includes('table')) return `Multiples of ${h.replace(/[x×\sA-Za-z]/g, '')}.`;
      if (h === 'rec_fib_plus_1') return `Step 1: Add the two preceding numbers. Step 2: Add 1 to get the next term.`;
      if (h === 'fib_2_3' || h.toLowerCase().includes('fib') || h.includes('Fibonacci')) return `Each number is the sum of the two preceding ones (Fibonacci).`;
      if (h.toLowerCase().includes('binh phuong') || h === 'n^2' || h === 'Perfect squares') return `Sequence of perfect squares (1x1, 2x2, 3x3...).`;
      if (h === 'n^3' || h === 'Perfect cubes') return `Sequence of perfect cubes (1x1x1, 2x2x2...).`;
      if (h.includes('tam giac') || h.includes('Triangular')) return `Triangular numbers (add 2, 3, 4, 5...).`;
      if (h.includes('nguyen to') || h.includes('Primes')) return `Sequence of prime numbers.`;
      if (h === 'prev_x2_plus1' || h === 'prev_x2_plus1_b' || h === 'x2+1') return `Multiply the previous number by 2, then add 1.`;
      if (h === 'prev_x2_minus1' || h === 'x2-1') return `Multiply the previous number by 2, then subtract 1.`;
      if (h === 'prev_x2_plus2') return `Multiply the previous number by 2, then add 2.`;
      if (h.startsWith('x3')) return `Multiply the previous number by 3, then add or subtract.`;
      if (h === '2^n') return `Powers of 2 (multiply previous by 2).`;
      if (h === 'n!') return `Factorials (multiply 1x2x3...).`;
      if (h === 'n(n+1)') return `Product of two consecutive integers.`;
      if (h === '3^n') return `Powers of 3 (multiply previous by 3).`;
      if (h === 'alternating_2' || h === 'alternating_diff') return `Split the sequence into two alternating groups (odd and even positions) to find each group's rule.`;
      if (h === 'increasing_diff') return `Find the difference between consecutive numbers; the step size increases steadily.`;
      if (h.startsWith('quad_')) return `Step 1: Find differences between adjacent numbers. Step 2: Each difference grows by +${h.replace('quad_', '')}.`;
      if (h === 'visual_alt_2') return `Step 1: Notice two alternating shapes (A → B → A → B). Step 2: Pick the shape matching the ? position.`;
      if (h === 'visual_pair_2') return `Step 1: Group into triplets (A – A – B). Step 2: Find which shape is missing in the group.`;
      if (h === 'visual_cycle_3') return `Step 1: Find the 3-item cycle (A → B → C). Step 2: Repeat that exact order for ?.`;
      if (h === 'visual_abb') return `Step 1: Look at the 3-item pattern (A – B – B). Step 2: Fill in the missing shape.`;
      if (h === 'rec_plus_2prev') return `Step 1: Double the term two steps back. Step 2: Add the immediately preceding term.`;
      if (h === 'rec_3prev_minus_prev2') return `Step 1: Multiply the previous term by 3. Step 2: Subtract the term before it.`;
      if (h === 'n(2n-1)') return `Step 1: Multiply position n by odd numbers (2n − 1). Step 2: Check 1×1, 2×3, 3×5, 4×7...`;
      if (h === '3n^2-3n+1' || h === 'tetrahedral' || h === 'n^2+n+1' || h === 'n^2*(n+1)' || h === 'square_pyramidal' || h === '2n^2+n' || h === '2n^2+1' || h === '2n^2-2n+1') return `Step 1: Find differences between adjacent terms. Step 2: Track how those differences grow to find ?.`;
      if (h === 'diff_dec_1') return `Step 1: Find how much each step decreases. Step 2: The drop shrinks by 1 each step (−9, −8, −7...).`;
      if (h === 'alt_plus1_x2') return `Step 1: Spot the alternating operations (+1, then ×2). Step 2: Apply the matching operation at ?.`;
      if (h === 'prev_x3_plus1') return `Step 1: Multiply the previous number by 3. Step 2: Add 1.`;
      if (h === 'prev_x3_plus4') return `Step 1: Multiply the previous number by 3. Step 2: Add 4.`;
      if (h === 'n^2+1') return `Step 1: Square the position n². Step 2: Add 1.`;
      if (h === 'n^2-1') return `Step 1: Square the position n². Step 2: Subtract 1.`;
      if (h === 'n^3+1') return `Step 1: Cube the position n³. Step 2: Add 1.`;
    }
    
    // Fallback: Just return the hint if no matching rule is found
    return h;
  }

  // --- State ---
  let state = {};

  function persistPatternResume() {
    if (!window.saveLevelResume || !state.currentQuestion) return;
    const p1Inp = document.getElementById('p1-input');
    window.saveLevelResume('m1', state.grade, state.level || 1, {
      currentQ: state.currentQ,
      score: state.score,
      correctCount: state.correctCount,
      firstTryCorrect: state.firstTryCorrect || 0,
      afterHintCorrect: state.afterHintCorrect || 0,
      streak: state.streak,
      attempts: state.attempts || 0,
      answered: Boolean(state.answered),
      lastCorrect: Boolean(state.lastCorrect),
      usedSigs: state.usedSigs ? Array.from(state.usedSigs) : [],
      draftValue: p1Inp ? p1Inp.value : '',
      currentQuestion: state.currentQuestion
    });
  }

  function start(grade, onComplete, level = 1) {
    const totalQ = 10;
    const saved = window.loadLevelResume ? window.loadLevelResume('m1', grade, level) : null;
    if (saved && saved.currentQ >= 1 && saved.currentQ <= totalQ && saved.currentQuestion) {
      state = {
        grade, internalGrade: grade, level, totalQ,
        currentQ: saved.currentQ, score: saved.score || 0,
        correctCount: saved.correctCount || 0,
        firstTryCorrect: saved.firstTryCorrect || 0,
        afterHintCorrect: saved.afterHintCorrect || 0,
        streak: saved.streak || 0,
        performanceStreak: 0, onComplete, hintLevel: 0,
        usedSigs: new Set(Array.isArray(saved.usedSigs) ? saved.usedSigs : []),
        attempts: saved.attempts || 0,
        answered: Boolean(saved.answered),
        lastCorrect: Boolean(saved.lastCorrect),
        currentQuestion: saved.currentQuestion
      };
      renderQuestion(state.currentQuestion, {
        attempts: state.attempts,
        answered: state.answered,
        draftValue: saved.draftValue || ''
      });
      return;
    }
    state = { grade, internalGrade: grade, level, totalQ, currentQ: 0, score: 0, correctCount: 0, firstTryCorrect: 0, afterHintCorrect: 0, streak: 0, performanceStreak: 0, onComplete, hintLevel: 0, usedSigs: new Set(), attempts: 0 };
    nextQuestion();
  }

  function nextQuestion() {
    if (window.takamyAudio) window.takamyAudio.stop();
    if (state.currentQ >= state.totalQ) {
      state.onComplete(state.score, state.totalQ, state.correctCount, {
        firstTryCorrect: state.firstTryCorrect || 0,
        afterHintCorrect: state.afterHintCorrect || 0
      });
      return;
    }
    state.currentQ++;
    state.hintLevel = 0;
    state.lastCorrect = false; 
    const _hb = document.getElementById('p1-hint-btn');
    if (_hb) { _hb.disabled = false; }
    if (!state.usedSigs) state.usedSigs = new Set();

    let q;
    if (window.PatternQuestions) {
      const qList = window.PatternQuestions.getRandom(state.internalGrade, 20, state.level || 1);
      const raw = qList.find(item => !state.usedSigs.has(JSON.stringify(item.fullSeq || item.seq) + '_' + item.answer)) || qList[0];
      if (raw) {
        state.usedSigs.add(JSON.stringify(raw.fullSeq || raw.seq) + '_' + raw.answer);
        const answer = raw.answer;
        const wrongChoices = new Set();
        if (typeof answer === 'string') {
          const iconPool = [
            'shape_circle_red', 'shape_circle_blue', 'shape_circle_yellow', 'shape_circle_green',
            'shape_tri_red', 'shape_square_blue', 'star_full',
            'fruit_apple', 'fruit_banana', 'fruit_watermelon', 'fruit_strawberry', 'fruit_grape', 'fruit_cherry'
          ];
          while (wrongChoices.size < 3) {
            let w = iconPool[Math.floor(Math.random() * iconPool.length)];
            if (w !== answer) wrongChoices.add(w);
          }
        } else {
          while (wrongChoices.size < 3) {
            const offset = Math.floor(Math.random() * Math.max(3, Math.abs(answer) * 0.3 + 2)) + 1;
            const sign = Math.random() < 0.5 ? 1 : -1;
            const w = answer + sign * offset;
            if (w !== answer && w >= 0) wrongChoices.add(w);
          }
        }
        const choices = shuffle([answer, ...wrongChoices]);
        q = { seq: raw.seq, blankIdx: raw.blankIdx, answer: raw.answer, choices, type: raw.type, hint: raw.hint };
      }
    }
    
    if (!q) {
      q = generate(state.internalGrade);
    }
    if (!q) {
      const fb = document.getElementById('p1-feedback');
      const nb = document.getElementById('p1-next');
      if (fb) {
        fb.className = 'feedback-bar wrong-fb';
        fb.textContent = window.currentLang === 'en' ? 'Questions are being updated. Please go back.' : 'Nội dung đang được bổ sung. Con hãy quay lại nhé!';
        fb.style.display = 'flex';
      }
      if (nb) {
        nb.className = 'next-btn show';
        nb.textContent = t('backToMap');
        nb.onclick = () => { if (typeof window.goMap === 'function') window.goMap(); };
      }
      return;
    }

    state.currentQuestion = q;
    state.attempts = 0;
    state.answered = false;
    persistPatternResume();
    renderQuestion(q);
  }

  function renderQuestion(q, restore = null) {
    state.attempts = restore ? (restore.attempts || 0) : 0;
    state.answered = restore ? Boolean(restore.answered) : false;
    // Progress
    const pct = ((state.currentQ - 1) / state.totalQ) * 100;
    document.getElementById('p1-progress').style.width = pct + '%';
    document.getElementById('p1-qcount').textContent = t('questionOf', state.currentQ, state.totalQ);
    document.getElementById('p1-score').textContent = state.score;

    // Sequence (park #p1-input before clearing seqBox so element & listeners survive)
    const isVisual = typeof q.answer === 'string';
    const p1Inp = document.getElementById('p1-input');
    const p1Park = document.getElementById('p1-input-park');
    if (p1Inp && p1Park && p1Inp.parentNode !== p1Park) p1Park.appendChild(p1Inp);

    const seqBox = document.getElementById('p1-sequence');
    seqBox.innerHTML = '';
    q.seq.forEach((val, i) => {
      if (i > 0) {
        const arr = document.createElement('span');
        arr.className = 'seq-arrow';
        arr.textContent = '→';
        seqBox.appendChild(arr);
      }
      const el = document.createElement('div');
      el.className = 'seq-item' + (i === q.blankIdx ? ' blank' : '');
      if (i === q.blankIdx) {
        if (!isVisual && p1Inp) {
          el.classList.add('seq-item-inline');
          el.appendChild(p1Inp);
        } else {
          el.textContent = '?';
        }
      } else if (typeof val === 'string' && window.AppIcons && AppIcons.has(val)) {
        el.innerHTML = AppIcons.render(val, 'data');
      } else {
        el.textContent = formatNum(val);
      }
      seqBox.appendChild(el);
    });

    // Type badge
    document.getElementById('p1-type').textContent = t('patternTypes.' + q.type) || q.type;

    // Choices – hidden initially, revealed via Hint Lv1
    const grid = document.getElementById('p1-choices');
    grid.innerHTML = '';
    q.choices.forEach(val => {
      const btn = document.createElement('button');
      btn.className = 'choice-btn';
      btn.dataset.val = val;
      if (typeof val === 'string' && window.AppIcons && AppIcons.has(val)) {
        btn.innerHTML = AppIcons.render(val, 'answer');
      } else {
        btn.textContent = formatNum(val);
      }
      btn.addEventListener('click', () => checkAnswer(val, btn));
      grid.appendChild(btn);
    });

    // Choices wrapper
    const choicesWrap = document.getElementById('p1-choices-wrap');
    const inputArea = document.getElementById('p1-input-area');

    if (isVisual) {
      if (inputArea) inputArea.style.display = 'none';
      if (choicesWrap) {
        choicesWrap.style.display = '';
        choicesWrap.style.opacity = '1';
      }
    } else {
      if (inputArea) inputArea.style.display = 'flex';
      if (choicesWrap) {
        choicesWrap.style.display = 'none';
        choicesWrap.style.opacity = '0';
      }
    }

    // Hint button – reset to level 0
    const hintBtn = document.getElementById('p1-hint-btn');
    if (hintBtn) {
      hintBtn.classList.remove('hint-lv1', 'hint-lv2', 'hint-done');
      hintBtn.title = t('hint');
    }

    // Reset input
    const p1Sub = document.getElementById('p1-submit');
    if (p1Inp) {
      p1Inp.value = restore ? (restore.draftValue || '') : '';
      p1Inp.disabled = state.answered;
      p1Inp.classList.remove('correct', 'wrong');
      p1Inp.inputMode = (!isVisual && String(q.answer).includes('.')) ? 'decimal' : 'numeric';
      p1Inp.setAttribute('aria-label', t('yourAnswer'));
      p1Inp.oninput = persistPatternResume;
      p1Inp.onkeydown = e => {
        if (e.key === 'Enter' || e.keyCode === 13) {
          e.preventDefault();
          checkInputAnswer();
        }
      };
    }
    if (p1Sub) { p1Sub.disabled = state.answered; }

    const fb = document.getElementById('p1-feedback');
    const nb = document.getElementById('p1-next');
    const ht = document.getElementById('p1-hint');
    ht.className = 'hint-text';
    if (window.resetProgressiveHint) window.resetProgressiveHint('p1');
    if (state.answered) {
      if (state.lastCorrect) {
        if (p1Inp) {
          p1Inp.disabled = true;
          p1Inp.classList.remove('wrong');
          p1Inp.classList.add('correct');
          if (!isVisual) p1Inp.value = formatNum(q.answer);
        }
        if (p1Sub) p1Sub.disabled = true;
        document.querySelectorAll('#p1-choices .choice-btn').forEach(b => {
          b.disabled = true;
          b.classList.add('disabled');
          const tVal = typeof q.answer === 'string' ? b.dataset.val : parseFloat(b.dataset.val);
          if (tVal === q.answer) b.classList.add('correct');
        });
        if (fb) {
          fb.className = 'feedback-bar correct-fb';
          fb.innerHTML = `<span>${t('correct')}</span>`;
          fb.style.display = 'flex';
        }
        if (nb) {
          nb.className = 'next-btn show';
          nb.innerHTML = state.currentQ >= state.totalQ
            ? `<span class="inline-icon-label">${AppIcons.render('finish_flag', 'sm')}<span>${t('levelComplete')}</span></span>`
            : t('next') + ' →';
          nb.onclick = nextQuestion;
        }
      } else {
        revealSolution({ silent: true });
      }
    } else if (state.attempts === 1 && fb) {
      fb.className = 'feedback-bar wrong-fb';
      const tryAgainHint = isVisual
        ? (window.currentLang === 'en' ? 'Take another look at how the shapes repeat.' : 'Con thử quan sát lại quy luật lặp lại của các hình nhé.')
        : (window.currentLang === 'en' ? 'Take another look at how the numbers change.' : 'Con thử quan sát lại cách các số thay đổi nhé.');
      fb.innerHTML = `<span class="inline-icon-label">${AppIcons.render('thinking', 'sm')}<span>${t('wrong')}</span></span><span style="font-size:0.85rem;opacity:0.95">${tryAgainHint}</span>`;
      fb.style.display = 'flex';
      nb.className = 'next-btn';
    } else {
      fb.className = 'feedback-bar';
      fb.style.display = 'none';
      nb.className = 'next-btn';
    }
  }

  function revealSolution(opts = {}) {
    state.answered = true;
    if (!opts.silent) {
      state.lastCorrect = false;
      if (window.playVoiceClip) window.playVoiceClip(opts.voiceGroup || 'solution');
    }
    const p1Inp = document.getElementById('p1-input');
    const p1Sub = document.getElementById('p1-submit');
    const q = state.currentQuestion;
    const allBtns = document.querySelectorAll('#p1-choices .choice-btn');
    const fb = document.getElementById('p1-feedback');
    const nb = document.getElementById('p1-next');

    if (p1Inp) {
      p1Inp.disabled = true;
      if (typeof q.answer !== 'string') {
        p1Inp.value = formatNum(q.answer);
        p1Inp.classList.remove('wrong');
        p1Inp.classList.add('correct');
      }
    }
    if (p1Sub) p1Sub.disabled = true;
    persistPatternResume();
    allBtns.forEach(b => {
      b.disabled = true;
      b.classList.add('disabled');
      const tVal = typeof q.answer === 'string' ? b.dataset.val : parseFloat(b.dataset.val);
      if (tVal === q.answer) b.classList.add('correct');
    });
    const ansHtml = (typeof q.answer === 'string' && window.AppIcons && AppIcons.has(q.answer))
      ? AppIcons.render(q.answer, 'sm')
      : formatNum(q.answer);
    const ruleExplain = formatHint(q.hint);
    fb.className = 'feedback-bar wrong-fb solution-fb';
    fb.innerHTML = `<span class="inline-icon-label">${AppIcons.render('bulb', 'sm')}<span><b>${t('solutionLabel')}</b> ${ansHtml}</span></span><span style="font-size:0.85rem;opacity:0.95">${ruleExplain}</span>`;
    fb.style.display = 'flex';

    nb.className = 'next-btn show';
    nb.innerHTML = state.currentQ >= state.totalQ
      ? `<span class="inline-icon-label">${AppIcons.render('finish_flag', 'sm')}<span>${t('levelComplete')}</span></span>`
      : t('continueBtn') + ' →';
    nb.onclick = nextQuestion;
  }

  function checkAnswer(val, btn) {
    if (state.answered) return;
    const p1Inp = document.getElementById('p1-input');
    const p1Sub = document.getElementById('p1-submit');
    const q = state.currentQuestion;
    const allBtns = document.querySelectorAll('#p1-choices .choice-btn');
    const fb = document.getElementById('p1-feedback');
    const nb = document.getElementById('p1-next');

    if (val === q.answer) {
      state.answered = true;
      state.lastCorrect = true;
      if (p1Inp) {
      p1Inp.disabled = true;
      if (typeof q.answer !== 'string') {
        p1Inp.value = formatNum(q.answer);
        p1Inp.classList.remove('wrong');
        p1Inp.classList.add('correct');
      }
    }
      if (p1Sub) p1Sub.disabled = true;
      allBtns.forEach(b => { b.disabled = true; b.classList.add('disabled'); });
      if (btn) btn.classList.add('correct'); else if (p1Inp) { p1Inp.classList.remove('wrong'); p1Inp.classList.add('correct'); }
      state.streak++;
      if (window.playVoiceClip) {
        const isStreak = state.streak === 3 || state.streak === 5 || (state.streak > 5 && state.streak % 2 === 1);
        window.playVoiceClip(isStreak ? 'streak' : 'correct');
      }
      state.correctCount = (state.correctCount || 0) + 1;
      if ((state.attempts || 0) === 0) state.firstTryCorrect = (state.firstTryCorrect || 0) + 1;
      else if (state.attempts === 1) state.afterHintCorrect = (state.afterHintCorrect || 0) + 1;
      if (state.performanceStreak < 0) state.performanceStreak = 0;
      state.performanceStreak++;
      const pts = state.streak >= 3 ? 15 : 10;
      state.score += pts;
      document.getElementById('p1-score').textContent = state.score;
      persistPatternResume();
      fb.className = 'feedback-bar correct-fb';
      fb.innerHTML = `<span>${t('correct')}</span><span style="font-size:0.85rem;opacity:0.8">+${pts} ${window.currentLang === 'en' ? 'pts' : 'điểm'}</span>`;
      fb.style.display = 'flex';
      if (state.streak >= 3) showConfetti();

      nb.className = 'next-btn show';
      nb.innerHTML = state.currentQ >= state.totalQ
        ? `<span class="inline-icon-label">${AppIcons.render('finish_flag', 'sm')}<span>${t('levelComplete')}</span></span>`
        : t('next') + ' →';
      nb.onclick = nextQuestion;
    } else {
      state.attempts = (state.attempts || 0) + 1;
      state.streak = 0;
      if (state.performanceStreak > 0) state.performanceStreak = 0;
      state.performanceStreak--;
      if (btn) {
        btn.classList.add('wrong', 'disabled');
        btn.disabled = true;
      } else if (p1Inp) {
        p1Inp.classList.add('wrong');
      }

      if (state.attempts === 1) {
        if (window.playVoiceClip) window.playVoiceClip('wrong');
        if (p1Inp) { p1Inp.disabled = false; if (p1Sub) p1Sub.disabled = false; if (!window.shouldAutoFocusInput || window.shouldAutoFocusInput()) p1Inp.focus(); }
        persistPatternResume();
        fb.className = 'feedback-bar wrong-fb';
        const isVisualQ = typeof q.answer === 'string';
        const tryAgainHint = isVisualQ
          ? (window.currentLang === 'en' ? 'Take another look at how the shapes repeat.' : 'Con thử quan sát lại quy luật lặp lại của các hình nhé.')
          : (window.currentLang === 'en' ? 'Take another look at how the numbers change.' : 'Con thử quan sát lại cách các số thay đổi nhé.');
        fb.innerHTML = `<span class="inline-icon-label">${AppIcons.render('thinking', 'sm')}<span>${t('wrong')}</span></span><span style="font-size:0.85rem;opacity:0.95">${tryAgainHint}</span>`;
        fb.style.display = 'flex';
        nb.className = 'next-btn';
      } else {
        revealSolution({ voiceGroup: 'second_wrong' });
      }
    }
  }

  function useHint() {
    const q = state.currentQuestion;
    if (!q) return;
    const en = window.currentLang === 'en';
    const rule = String(q.hint || '').toLowerCase();
    let approach, apply;
    if (/^[+−-]\d+$/.test(rule)) {
      approach = en ? 'Check whether the same amount is added or taken away each time.' : 'Kiểm tra xem mỗi lần dãy cộng thêm hay bớt đi cùng một lượng.';
      const vals = q.seq.filter((v, i) => i !== q.blankIdx && typeof v === 'number');
      const a = vals[0], b = vals[1];
      apply = (a !== undefined && b !== undefined)
        ? (en ? `Compare ${a} and ${b} to find the step. Apply that same step to the number beside the question mark.` : `So sánh ${a} với ${b} để tìm bước thay đổi. Dùng lại bước ấy với số cạnh dấu hỏi.`)
        : (en ? 'Compare two visible neighboring numbers, then repeat their change at the missing place.' : 'So sánh hai số liền nhau đang nhìn thấy, rồi lặp lại cách thay đổi ở chỗ trống.');
    } else if (/alternat|visual_alt/i.test(rule)) {
      approach = en ? 'Look for two patterns taking turns, rather than one pattern across the whole row.' : 'Tìm hai quy luật thay phiên nhau thay vì đọc cả dãy như một quy luật.';
      apply = en ? 'Read the odd and even positions separately, then continue the pattern for the missing position.' : 'Đọc riêng các vị trí lẻ và chẵn, rồi tiếp tục nhóm có chứa vị trí dấu hỏi.';
    } else if (/visual|cycle|pair|abb/i.test(rule)) {
      approach = en ? 'Look for a small group of shapes that repeats in the same order.' : 'Tìm một nhóm hình nhỏ đang lặp lại theo cùng thứ tự.';
      apply = en ? 'Compare the visible shapes with the start of the group and choose what belongs at the blank.' : 'Đối chiếu các hình đang thấy với đầu nhóm lặp, rồi xác định loại hình cần điền.';
    } else if (/fib|rec_|increasing_diff|quad_|diff_|n\^|square|cube|prime|factorial|table/i.test(rule)) {
      approach = en ? 'Check whether the sequence follows a number family or changes by growing gaps.' : 'Xem dãy thuộc một nhóm số quen thuộc hay có khoảng cách thay đổi dần.';
      apply = en ? 'Compare neighboring terms or their gaps, then use the same relationship at the blank.' : 'So sánh các số liền nhau hoặc khoảng cách giữa chúng, rồi dùng quan hệ ấy ở chỗ trống.';
    } else {
      approach = en ? 'Compare neighboring terms and look for a repeated change.' : 'So sánh các số liền nhau để tìm cách thay đổi được lặp lại.';
      apply = en ? 'Test the relationship on the visible terms, then continue it to the question mark.' : 'Thử mối liên hệ trên các số đã biết, rồi tiếp tục quy luật đến dấu hỏi.';
    }
    state.hintLevel = Math.min(2, (state.hintLevel || 0) + 1);
    if (window.showProgressiveHint) window.showProgressiveHint('p1', [approach, apply], revealSolution);
  }

  
  let _submitting = false;
  function checkInputAnswer() {
    if (state.answered || _submitting) return;
    _submitting = true;
    setTimeout(() => { _submitting = false; }, 180);
    const p1Inp = document.getElementById('p1-input');
    if (!p1Inp) return;
    const q = state.currentQuestion;
    const parsed = window.parseTakamyNumber
      ? window.parseTakamyNumber(p1Inp.value, q ? q.answer : undefined)
      : { ok: p1Inp.value.trim() !== '' && !isNaN(parseFloat(p1Inp.value)), value: parseFloat(p1Inp.value), reason: p1Inp.value.trim() === '' ? 'empty' : 'invalid' };
    if (!parsed.ok) {
      const fb = document.getElementById('p1-feedback');
      const en = window.currentLang === 'en';
      if (fb) {
        fb.className = 'feedback-bar wrong-fb';
        fb.innerHTML = `<span>${parsed.reason === 'empty'
          ? (en ? 'Please enter your answer!' : 'Con hãy nhập đáp án nhé!')
          : (en ? 'Please enter a valid number!' : 'Con hãy nhập một số hợp lệ nhé!')}</span>`;
        fb.style.display = 'flex';
      }
      if (!window.shouldAutoFocusInput || window.shouldAutoFocusInput()) p1Inp.focus();
      return;
    }
    checkAnswer(parsed.value, null);
  }
  
  return { start, useHint, checkInputAnswer };
})();
