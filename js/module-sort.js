// ============================================================
// module-sort.js – Themed Sort Game (Game 2)
// Renders emoji objects with drag-and-drop, mission text, star bursts
// ============================================================

window.SortModule = (() => {
  let state = {};
  let dragEl = null, dragOrigin = null;
  let touchDragEl = null, touchClone = null, touchOffX = 0, touchOffY = 0;

  // ─── Start ────────────────────────────────────────────────────
  function start(grade, onComplete, level = 1) {
    const totalQ = 10;
    document.querySelectorAll('.sort-controls').forEach(el => el.style.display = 'none');
    setupTapZones();
    const saved = window.loadLevelResume ? window.loadLevelResume('m2', grade, level) : null;
    if (saved && saved.currentQ >= 1 && saved.currentQ <= totalQ && saved.currentQuestion) {
      state = {
        grade, level, totalQ,
        currentQ: saved.currentQ, score: saved.score || 0,
        correctCount: saved.correctCount || 0,
        firstTryCorrect: saved.firstTryCorrect || 0,
        afterHintCorrect: saved.afterHintCorrect || 0,
        streak: saved.streak || 0,
        onComplete, questionPool: [], usedSigs: new Set(), performanceStreak: 0, selected: null, attempts: 0,
        currentQuestion: saved.currentQuestion,
        placed: [], items: [...saved.currentQuestion.items]
      };
      renderRound(state.currentQuestion);
      return;
    }
    state = {
      grade, level, totalQ, currentQ: 0, score: 0, correctCount: 0, firstTryCorrect: 0, afterHintCorrect: 0, streak: 0,
      onComplete, questionPool: [], usedSigs: new Set(),
      performanceStreak: 0, attempts: 0,
      selected: null
    };
    nextRound();
  }

  function setupTapZones() {
    const dz = document.getElementById('p2-dropzone');
    const src = document.getElementById('p2-source');
    if (dz && !dz.dataset.tapBound) {
      dz.dataset.tapBound = '1';
      dz.addEventListener('click', (e) => {
        if (e.target.closest('.sort-card')) return;
        if (state.selected && state.selected.zone === 'source') {
          moveCardBetweenZones(state.selected.idx, 'source', 'dropzone');
        }
      });
    }
    if (src && !src.dataset.tapBound) {
      src.dataset.tapBound = '1';
      src.addEventListener('click', (e) => {
        if (e.target.closest('.sort-card')) return;
        if (state.selected && state.selected.zone === 'placed') {
          moveCardBetweenZones(state.selected.idx, 'placed', 'source');
        }
      });
    }
  }

  function nextRound() {
    if (window.takamyAudio) window.takamyAudio.stop();
    if (state.currentQ >= state.totalQ) {
      state.onComplete(state.score, state.totalQ, state.correctCount, {
        firstTryCorrect: state.firstTryCorrect || 0,
        afterHintCorrect: state.afterHintCorrect || 0
      });
      return;
    }
    state.currentQ++;

    // Get fresh question from pool
    if (!state.usedSigs) state.usedSigs = new Set();
    if (state.questionPool.length === 0) {
      state.questionPool = window.SortQuestions.getRandom(state.grade, 20, state.level || 1);
    }
    let idx = state.questionPool.findIndex(item => !item.sig || !state.usedSigs.has(item.sig));
    if (idx === -1) {
      state.questionPool = window.SortQuestions.getRandom(state.grade, 20, state.level || 1);
      idx = 0;
    }
    const q = state.questionPool.splice(idx, 1)[0];
    if (q && q.sig) state.usedSigs.add(q.sig);
    state.currentQuestion = q;
    state.placed = [];
    state.items = [...q.items];
    if (window.saveLevelResume) {
      window.saveLevelResume('m2', state.grade, state.level || 1, {
        currentQ: state.currentQ, score: state.score,
        correctCount: state.correctCount, streak: state.streak, currentQuestion: q
      });
    }

    renderRound(q);
  }

  // ─── Rendering ────────────────────────────────────────────────
  function renderRound(q) {
    state.attempts = 0;
    const subBtn = document.getElementById('p2-submit');
    if (subBtn) subBtn.disabled = false;
    const lang = window.currentLang || 'vi';

    // Progress
    const pct = ((state.currentQ - 1) / state.totalQ) * 100;
    document.getElementById('p2-progress').style.width = pct + '%';
    document.getElementById('p2-qcount').textContent = t('questionOf', state.currentQ, state.totalQ);
    document.getElementById('p2-score').textContent = state.score;

    // Mission / instruction
    const mission = lang === 'vi' ? q.missionVi : q.missionEn;
    const criteria = lang === 'vi' ? q.criteriaVi : q.criteriaEn;
    const instrEl = document.getElementById('p2-instruction');
    instrEl.innerHTML = `
      <span class="sort-theme-icon">${AppIcons.render(q.themeIcon, 'md')}</span>
      <span class="sort-mission">${mission}</span>
      <span class="sort-criteria inline-icon-label">${AppIcons.render('chart', 'sm')}<span>${lang === 'vi' ? 'Tiêu chí' : 'Criterion'}: <b>${criteria}</b></span></span>
    `;
    instrEl.className = 'sort-instruction themed';

    const speakBtn = document.getElementById('p2-speak-btn');
    if (speakBtn && window.speakMathText) {
      speakBtn.onclick = () => window.speakMathText(`${mission}. ${criteria}`);
    }

    // Hint drawer (hidden by default, toggled on demand without score penalty)
    if (window.resetProgressiveHint) window.resetProgressiveHint('p2');
    const hintBtn = document.getElementById('p2-hint-btn');
    const hintTextEl = document.getElementById('p2-hint-text');
    if (hintTextEl) {
      const dirText = q.direction === 'asc'
        ? (lang === 'vi' ? 'từ nhỏ đến lớn' : 'from smallest to largest')
        : (lang === 'vi' ? 'từ lớn đến nhỏ' : 'from largest to smallest');
      hintTextEl.innerHTML = '';
      const steps = q.type === 'math'
        ? (lang === 'vi' ? ['Tính từng phép tính trước; sau đó so sánh các kết quả theo thứ tự yêu cầu.', 'Làm lần lượt từng thẻ, ghi nhớ kết quả rồi chọn thẻ nhỏ hơn hoặc lớn hơn kế tiếp.'] : ['Work out each expression first, then compare the results in the requested order.', 'Handle one card at a time, remember its value, and choose the next smaller or larger card.'])
        : (lang === 'vi' ? [`Dựa vào tiêu chí “${criteria}” và xếp ${dirText}; đừng dựa vào màu hay vị trí thẻ.`, 'So sánh hai thẻ một lần theo đúng tiêu chí, rồi kiểm tra thứ tự của cả dãy.'] : [`Use “${criteria}” and order ${dirText}; do not rely on card color or position.`, 'Compare two cards at a time using the criterion, then check the order of the full row.']);
      if (hintBtn) hintBtn.onclick = () => window.showProgressiveHint && window.showProgressiveHint('p2', steps, revealSortSolution);
    }

    // Direction buttons update
    document.querySelectorAll('.dir-btn').forEach(b => {
      b.classList.toggle('active', b.dataset.dir === q.direction);
    });

    // Render source cards
    const source = document.getElementById('p2-source');
    source.innerHTML = '';
    state.items.forEach((item, idx) => {
      source.appendChild(createCard(item, idx, 'source'));
    });

    // Clear drop zone
    const dz = document.getElementById('p2-dropzone');
    dz.innerHTML = `<span class="drop-zone-label">↓ ${lang === 'vi' ? 'Kéo vào đây' : 'Drag here'}</span>`;

    // Reset UI
    const fb = document.getElementById('p2-feedback');
    fb.className = 'feedback-bar';
    fb.style.display = 'none';
    const nb = document.getElementById('p2-next');
    nb.className = 'next-btn';
  }

  // ─── Card creation ────────────────────────────────────────────
  function createCard(item, idx, zone) {
    const lang = window.currentLang || 'vi';
    const card = document.createElement('div');
    card.className = 'sort-card themed-card';
    card.draggable = true;
    card.tabIndex = 0;
    card.setAttribute('role', 'button');
    card.dataset.idx = idx;
    card.dataset.zone = zone;

    const name = lang === 'vi' ? item.nameVi : item.nameEn;
    card.setAttribute('aria-label', name);
    const q = state.currentQuestion;

    // Format criterion value display
    let valDisplay = '';
    if (q) {
      const criteriaEn = q.criteriaEn || '';
      if (criteriaEn.includes('km/h') || criteriaEn.includes('speed')) {
        valDisplay = item.criterionValue >= 1000
          ? (item.criterionValue / 1000).toFixed(0) + 'k km/h'
          : item.criterionValue + ' km/h';
      } else if (criteriaEn.includes('AU')) {
        valDisplay = item.criterionValue + ' AU';
      } else if (criteriaEn.includes('depth')) {
        valDisplay = item.criterionValue + ' m';
      } else if (criteriaEn.includes('price')) {
        const currency = lang === 'vi' ? 'đ' : ' VND';
        valDisplay = item.criterionValue >= 1000
          ? (item.criterionValue / 1000).toFixed(0) + 'k ' + (lang === 'vi' ? 'đ' : 'VND')
          : item.criterionValue + currency;
      } else if (criteriaEn.includes('weight')) {
        valDisplay = item.criterionValue >= 1000000
          ? (item.criterionValue / 1000000).toFixed(1) + (lang === 'vi' ? ' tấn' : ' t')
          : item.criterionValue >= 1000
          ? (item.criterionValue / 1000).toFixed(1) + ' kg'
          : item.criterionValue + ' g';
      } else if (criteriaEn.includes('height')) {
        valDisplay = item.criterionValue + ' m';
      } else if (criteriaEn.includes('size')) {
        valDisplay = item.criterionValue + ' cm';
      } else if (criteriaEn.includes('stage') || criteriaEn.includes('power') || criteriaEn.includes('value')) {
        valDisplay = ''; // hidden – logical ordering or math
      } else if (criteriaEn.includes('score')) {
        valDisplay = item.criterionValue + ' pts';
      }
    }

    if (q && q.type === 'math') {
      card.className = 'sort-card math-card';
      card.style.cssText += ';background:#EFF6FF!important;color:#1E3A8A!important;border-color:#3B82F6!important;';
      card.innerHTML = `<div class="mc-expr" style="color:#1E3A8A;font-weight:900;">${name}</div>`;
    } else {
      card.className = 'sort-card themed-card';
      card.style.cssText += ';background:#FFFFFF!important;border-color:#F59E0B!important;';
      card.innerHTML = `
        <div class="tc-emoji">${AppIcons.render(item.icon || item.emoji, 'data')}</div>
        <div class="tc-name" style="color:#0F172A;font-size:0.9rem;font-weight:800;">${name}</div>
        ${valDisplay ? `<div class="tc-val" style="color:#FFFFFF;background:#2563EB;border-radius:6px;padding:2px 7px;font-size:0.68rem;font-weight:800;">${valDisplay}</div>` : ''}
      `;
    }

    if (zone === 'placed') {
      const moveBar = document.createElement('div');
      moveBar.className = 'sort-move-bar';
      const leftBtn = document.createElement('button');
      leftBtn.type = 'button';
      leftBtn.className = 'sort-move-btn';
      leftBtn.textContent = '←';
      leftBtn.setAttribute('aria-label', lang === 'vi' ? 'Chuyển sang trái' : 'Move left');
      leftBtn.addEventListener('click', (e) => { e.stopPropagation(); reorderPlaced(idx, -1); });
      const rightBtn = document.createElement('button');
      rightBtn.type = 'button';
      rightBtn.className = 'sort-move-btn';
      rightBtn.textContent = '→';
      rightBtn.setAttribute('aria-label', lang === 'vi' ? 'Chuyển sang phải' : 'Move right');
      rightBtn.addEventListener('click', (e) => { e.stopPropagation(); reorderPlaced(idx, 1); });
      moveBar.appendChild(leftBtn);
      moveBar.appendChild(rightBtn);
      card.appendChild(moveBar);
    }

    card.addEventListener('click', (e) => {
      if (e.target.closest('.sort-move-btn')) return;
      onCardTap(card);
    });
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        const curIdx = parseInt(card.dataset.idx);
        const curZone = card.dataset.zone;
        moveCardBetweenZones(curIdx, curZone, curZone === 'source' ? 'dropzone' : 'source');
      } else if (card.dataset.zone === 'placed' && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) {
        e.preventDefault();
        reorderPlaced(parseInt(card.dataset.idx), e.key === 'ArrowLeft' ? -1 : 1);
      }
    });

    card.addEventListener('dragstart', onDragStart);
    card.addEventListener('dragend',   onDragEnd);
    card.addEventListener('touchstart', onTouchStart, { passive: false });

    return card;
  }

  function clearSelection() {
    state.selected = null;
    document.querySelectorAll('.sort-card.selected').forEach(el => el.classList.remove('selected'));
  }

  function onCardTap(card) {
    const idx = parseInt(card.dataset.idx);
    const zone = card.dataset.zone;
    if (state.selected && state.selected.idx === idx && state.selected.zone === zone) {
      // Second tap on same card: toggle between source and dropzone for effortless 2-tap placement
      moveCardBetweenZones(idx, zone, zone === 'source' ? 'dropzone' : 'source');
      return;
    }
    clearSelection();
    state.selected = { idx, zone };
    card.classList.add('selected');
  }

  function reorderPlaced(idx, dir) {
    const target = idx + dir;
    if (target < 0 || target >= state.placed.length) return;
    const tmp = state.placed[idx];
    state.placed[idx] = state.placed[target];
    state.placed[target] = tmp;
    clearSelection();
    rebuildDropzone();
    const cards = document.querySelectorAll('#p2-dropzone .sort-card');
    if (cards[target]) cards[target].focus();
  }

  function moveCardBetweenZones(idx, fromZone, targetZone) {
    clearSelection();
    if (targetZone === 'dropzone' && fromZone === 'source') {
      const srcEl = document.querySelector(`#p2-source .sort-card[data-idx="${idx}"]`);
      state.placed.push(state.items[idx]);
      if (srcEl) srcEl.remove();
      appendToZone(state.items[idx], state.placed.length - 1, 'placed');
    } else if (targetZone === 'source' && fromZone === 'placed') {
      const item = state.placed.splice(idx, 1)[0];
      const card = createCard(item, state.items.indexOf(item), 'source');
      document.getElementById('p2-source').appendChild(card);
      rebuildDropzone();
    }
    if (document.getElementById('p2-source').children.length === 0) {
      removeDropZoneLabel();
    }
  }

  // ─── Drag (desktop) ───────────────────────────────────────────
  function onDragStart(e) {
    dragEl = e.currentTarget;
    dragOrigin = dragEl.dataset.zone;
    e.dataTransfer.effectAllowed = 'move';
    setTimeout(() => { if (dragEl) dragEl.classList.add('dragging'); }, 10);
  }
  function onDragEnd() {
    if (dragEl) dragEl.classList.remove('dragging');
    dragEl = null;
  }

  window._sortDrop = function(targetZone) {
    if (!dragEl) return;
    const idx = parseInt(dragEl.dataset.idx);
    const fromZone = dragEl.dataset.zone;

    if (targetZone === 'dropzone' && fromZone === 'source') {
      state.placed.push(state.items[idx]);
      dragEl.remove();
      appendToZone(state.items[idx], state.placed.length - 1, 'placed');
    } else if (targetZone === 'source' && fromZone === 'placed') {
      const item = state.placed.splice(idx, 1)[0];
      dragEl.remove();
      const card = createCard(item, state.items.indexOf(item), 'source');
      document.getElementById('p2-source').appendChild(card);
      rebuildDropzone();
    }
    if (document.getElementById('p2-source').children.length === 0) {
      removeDropZoneLabel();
    }
  };

  function appendToZone(item, idx, zone) {
    const dz = document.getElementById('p2-dropzone');
    removeDropZoneLabel();
    const card = createCard(item, state.placed.indexOf(item), zone);
    card.classList.add('placed');
    dz.appendChild(card);
  }

  function rebuildDropzone() {
    const dz = document.getElementById('p2-dropzone');
    const lang = window.currentLang || 'vi';
    dz.innerHTML = state.placed.length === 0
      ? `<span class="drop-zone-label">↓ ${lang === 'vi' ? 'Kéo vào đây' : 'Drag here'}</span>` : '';
    state.placed.forEach((item, i) => appendToZone(item, i, 'placed'));
  }

  function removeDropZoneLabel() {
    const lbl = document.querySelector('#p2-dropzone .drop-zone-label');
    if (lbl) lbl.remove();
  }

  // ─── Touch drag ───────────────────────────────────────────────
  function onTouchStart(e) {
    const card = e.currentTarget;
    touchDragEl = card;
    const touch = e.touches[0];
    const rect = card.getBoundingClientRect();
    touchOffX = touch.clientX - rect.left;
    touchOffY = touch.clientY - rect.top;

    touchClone = card.cloneNode(true);
    touchClone.style.cssText = `
      position:fixed;z-index:9999;pointer-events:none;
      width:${rect.width}px;height:${rect.height}px;
      left:${rect.left}px;top:${rect.top}px;
      opacity:0.9;transform:scale(1.12) rotate(4deg);
      box-shadow:0 16px 48px rgba(48,209,88,0.45);
      border:2px solid #30D158;border-radius:16px;
    `;
    document.body.appendChild(touchClone);
    card.style.opacity = '0.25';

    document.addEventListener('touchmove', onTouchMove, { passive: false });
    document.addEventListener('touchend', onTouchEnd);
    e.preventDefault();
  }

  function onTouchMove(e) {
    if (!touchClone) return;
    const touch = e.touches[0];
    touchClone.style.left = (touch.clientX - touchOffX) + 'px';
    touchClone.style.top  = (touch.clientY - touchOffY) + 'px';
    e.preventDefault();
  }

  function onTouchEnd(e) {
    if (!touchDragEl || !touchClone) return;
    const touch = e.changedTouches[0];
    const target = document.elementFromPoint(touch.clientX, touch.clientY);

    touchClone.remove(); touchClone = null;
    touchDragEl.style.opacity = '';

    const dz  = document.getElementById('p2-dropzone');
    const src = document.getElementById('p2-source');

    if (dz && (dz.contains(target) || target === dz)) {
      if (touchDragEl.dataset.zone === 'source') {
        const idx = parseInt(touchDragEl.dataset.idx);
        state.placed.push(state.items[idx]);
        touchDragEl.remove();
        appendToZone(state.items[idx], state.placed.length - 1, 'placed');
      }
    } else if (src && (src.contains(target) || target === src)) {
      if (touchDragEl.dataset.zone === 'placed') {
        const idx = parseInt(touchDragEl.dataset.idx);
        const item = state.placed.splice(idx, 1)[0];
        touchDragEl.remove();
        const card = createCard(item, state.items.indexOf(item), 'source');
        src.appendChild(card);
        rebuildDropzone();
      }
    }

    touchDragEl = null;
    document.removeEventListener('touchmove', onTouchMove);
    document.removeEventListener('touchend', onTouchEnd);
    if (document.getElementById('p2-source').children.length === 0) removeDropZoneLabel();
  }

  function revealSortSolution() {
    const lang = window.currentLang || 'vi';
    const q = state.currentQuestion;
    const sorted = [...state.items].sort((a, b) =>
      q.direction === 'asc' ? a.num - b.num : b.num - a.num
    );
    const correctOrder = sorted.map(it => lang === 'vi' ? (it.nameVi || it.nameEn) : (it.nameEn || it.nameVi)).join(' → ');
    const criteria = lang === 'vi' ? q.criteriaVi : q.criteriaEn;
    const fb = document.getElementById('p2-feedback');
    const nb = document.getElementById('p2-next');
    const subBtn = document.getElementById('p2-submit');
    if (subBtn) subBtn.disabled = true;

    fb.className = 'feedback-bar wrong-fb solution-fb';
    fb.innerHTML = `<span class="inline-icon-label">${AppIcons.render('bulb', 'sm')}<span><b>${t('solutionLabel')}</b> ${correctOrder}</span></span><span style="font-size:0.84rem;opacity:0.95">${criteria}</span>`;
    fb.style.display = 'flex';

    nb.className = 'next-btn show';
    nb.innerHTML = state.currentQ >= state.totalQ
      ? `<span class="inline-icon-label">${AppIcons.render('finish_flag', 'sm')}<span>${t('levelComplete')}</span></span>`
      : t('continueBtn') + ' →';
    nb.onclick = nextRound;
  }

  // ─── Check Answer ─────────────────────────────────────────────
  function checkSort() {
    const lang = window.currentLang || 'vi';
    const q    = state.currentQuestion;

    if (state.placed.length !== state.items.length) {
      const fb = document.getElementById('p2-feedback');
      fb.className = 'feedback-bar wrong-fb';
      fb.innerHTML = `<span class="inline-icon-label">${AppIcons.render('warning', 'sm')}<span>${lang === 'vi' ? 'Hãy xếp tất cả các thẻ!' : 'Place all cards first!'}</span></span>`;
      fb.style.display = 'flex';
      setTimeout(() => { fb.style.display = 'none'; }, 2000);
      return;
    }

    const sorted = [...state.placed].sort((a, b) =>
      q.direction === 'asc' ? a.num - b.num : b.num - a.num
    );
    let wrongCount = 0;
    const isCorrect = state.placed.every((item, i) => {
      const ok = item.num === sorted[i].num;
      if (!ok) wrongCount++;
      return ok;
    });

    // Color cards
    const placedCards = document.querySelectorAll('#p2-dropzone .sort-card');
    placedCards.forEach((card, i) => {
      card.classList.remove('placed');
      const ok = state.placed[i].num === sorted[i].num;
      card.classList.add(ok ? 'correct-placed' : 'wrong-placed');
      if (ok) spawnStar(card);
    });

    const fb = document.getElementById('p2-feedback');
    const nb = document.getElementById('p2-next');
    if (isCorrect) {
      if (state.performanceStreak < 0) state.performanceStreak = 0;
      state.performanceStreak++;
      state.streak++;
      state.correctCount = (state.correctCount || 0) + 1;
      if ((state.attempts || 0) === 0) state.firstTryCorrect = (state.firstTryCorrect || 0) + 1;
      else if (state.attempts === 1) state.afterHintCorrect = (state.afterHintCorrect || 0) + 1;
      const pts = state.streak >= 3 ? 15 : 10;
      state.score += pts;
      document.getElementById('p2-score').textContent = state.score;
      fb.className = 'feedback-bar correct-fb';
      fb.innerHTML = `<span class="inline-icon-label">${AppIcons.render('party', 'sm')}<span>${t('correct')}</span></span><span class="inline-icon-label" style="font-size:0.85rem;opacity:0.8"><span>+${pts} pts</span>${AppIcons.render('star_full', 'sm')}</span>`;
      fb.style.display = 'flex';
      if (state.streak >= 2) showConfetti();

      nb.className = 'next-btn show';
      nb.innerHTML = state.currentQ >= state.totalQ
        ? `<span class="inline-icon-label">${AppIcons.render('finish_flag', 'sm')}<span>${t('levelComplete')}</span></span>`
        : t('next') + ' →';
      nb.onclick = nextRound;
    } else {
      state.attempts = (state.attempts || 0) + 1;
      if (state.performanceStreak > 0) state.performanceStreak = 0;
      state.performanceStreak--;
      state.streak = 0;

      if (state.attempts === 1) {
        const criteria = lang === 'vi' ? q.criteriaVi : q.criteriaEn;
        const dirHint = q.direction === 'asc'
          ? (lang === 'vi' ? 'nhỏ đến lớn' : 'smallest to largest')
          : (lang === 'vi' ? 'lớn đến nhỏ' : 'largest to smallest');
        const hintMsg = lang === 'vi'
          ? `Con thử so sánh lại theo tiêu chí “${criteria}”, ${dirHint} nhé.`
          : `Try comparing again by “${criteria}”, ${dirHint}.`;
        fb.className = 'feedback-bar wrong-fb';
        fb.innerHTML = `<span class="inline-icon-label">${AppIcons.render('thinking', 'sm')}<span>${t('wrong')}</span></span><span style="font-size:0.85rem;opacity:0.95">${hintMsg}</span>`;
        fb.style.display = 'flex';
        nb.className = 'next-btn';
        setTimeout(() => {
          document.querySelectorAll('#p2-dropzone .sort-card').forEach(c => {
            c.classList.remove('correct-placed', 'wrong-placed');
            c.classList.add('placed');
          });
        }, 1200);
      } else {
        revealSortSolution();
      }
    }
  }

  function shuffleCards() {
    const shBtn = document.getElementById('p2-shuffle');
    if (shBtn) {
      shBtn.classList.remove('is-shuffling');
      void shBtn.offsetWidth;
      shBtn.classList.add('is-shuffling');
      setTimeout(() => shBtn.classList.remove('is-shuffling'), 260);
    }
    state.placed = [];
    state.items = [...state.items].sort(() => Math.random() - 0.5);

    const source = document.getElementById('p2-source');
    source.innerHTML = '';
    state.items.forEach((item, idx) => source.appendChild(createCard(item, idx, 'source')));

    const lang = window.currentLang || 'vi';
    const dz = document.getElementById('p2-dropzone');
    dz.innerHTML = `<span class="drop-zone-label">↓ ${lang === 'vi' ? 'Kéo vào đây' : 'Drag here'}</span>`;
    document.getElementById('p2-feedback').style.display = 'none';
    document.getElementById('p2-next').className = 'next-btn';
  }

  // ─── Star burst effect ────────────────────────────────────────
  function spawnStar(card) {
    const rect = card.getBoundingClientRect();
    const star = document.createElement('div');
    star.innerHTML = AppIcons.render('star_full', 'md');
    star.style.cssText = `
      position:fixed;left:${rect.left + rect.width/2}px;top:${rect.top}px;
      pointer-events:none;z-index:9999;
      animation:starFloat 0.8s ease forwards;
    `;
    document.body.appendChild(star);
    star.addEventListener('animationend', () => star.remove());
  }

  return { start, checkSort, shuffleCards };
})();
