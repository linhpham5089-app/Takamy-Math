// ============================================================
// module-realworld.js – Real-World Math Game Module (Module 4)
// Topics: Tiền, Thời gian, Lịch, Đo lường, Tuổi, Chuyển động
// ============================================================

window.RealWorldModule = (() => {
  let state = {};

  const TOPIC_META = {
    money:       { icon: 'topic_money',    labelVi: 'Tiền',        labelEn: 'Money' },
    time:        { icon: 'topic_time',     labelVi: 'Thời gian',   labelEn: 'Time' },
    calendar:    { icon: 'topic_calendar', labelVi: 'Lịch',        labelEn: 'Calendar' },
    measurement: { icon: 'topic_measure',  labelVi: 'Đo lường',    labelEn: 'Measurement' },
    age:         { icon: 'topic_age',      labelVi: 'Tuổi',        labelEn: 'Age' },
    motion:      { icon: 'topic_motion',   labelVi: 'Chuyển động', labelEn: 'Motion' }
  };

  function showEmptyPoolState(noticeText) {
    const lang = window.currentLang || 'vi';
    const qText = document.getElementById('rw-question');
    const choicesWrap = document.getElementById('rw-choices');
    const inlineBox = document.getElementById('rw-inline-answer');
    const inlinePrefix = document.getElementById('rw-inline-prefix');
    const inputArea = document.getElementById('rw-input-area');
    const fb = document.getElementById('rw-feedback');
    const nb = document.getElementById('rw-next');
    const exp = document.getElementById('rw-explanation');
    if (choicesWrap) { choicesWrap.innerHTML = ''; choicesWrap.style.display = 'none'; }
    if (inputArea) inputArea.style.display = 'none';
    if (exp) exp.style.display = 'none';
    if (qText) {
      qText.textContent = noticeText || (lang === 'vi'
        ? 'Nội dung chủ đề này đang được bổ sung. Con hãy quay lại bản đồ để chọn chủ đề hoặc bậc khác nhé!'
        : 'Questions for this topic are being updated. Please go back to the map to pick another topic or tier!');
    }
    if (fb) {
      fb.className = 'feedback-bar';
      fb.style.display = 'none';
    }
    if (nb) {
      nb.className = 'next-btn show';
      nb.textContent = t('backToMap');
      nb.onclick = () => { if (typeof window.goMap === 'function') window.goMap(); };
    }
  }

  function persistRwResume() {
    if (!window.saveLevelResume || !state.currentQuestion) return;
    const rwInput = document.getElementById('rw-input');
    const rwHr = document.getElementById('rw-input-hr');
    const rwMin = document.getElementById('rw-input-min');
    window.saveLevelResume('m4', state.grade, state.level || 1, {
      activeTopic: state.activeTopic,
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
      draftValue: rwInput ? rwInput.value : '',
      draftHr: rwHr ? rwHr.value : '',
      draftMin: rwMin ? rwMin.value : '',
      currentQuestion: state.currentQuestion
    });
  }

  // ─── Start ────────────────────────────────────────────────────
  function start(grade, onComplete, level = 1, initialTopic = 'all') {
    const totalQ = 10;
    const topic = initialTopic || 'all';
    const saved = window.loadLevelResume ? window.loadLevelResume('m4', grade, level) : null;
    let legacyNotice = false;
    if (saved && !saved.activeTopic) {
      // Phiên chơi lưu từ bản cũ thiếu trường chủ đề: xóa phiên cũ an toàn, không xóa tiến độ tổng thể
      if (window.clearLevelResume) window.clearLevelResume('m4', grade, level);
      legacyNotice = true;
    } else if (saved && saved.currentQ >= 1 && saved.currentQ <= totalQ && saved.currentQuestion && saved.currentQuestion.topic && saved.activeTopic === topic) {
      state = {
        grade, level, totalQ, currentQ: saved.currentQ, score: saved.score || 0,
        correctCount: saved.correctCount || 0,
        firstTryCorrect: saved.firstTryCorrect || 0,
        afterHintCorrect: saved.afterHintCorrect || 0,
        streak: saved.streak || 0,
        onComplete, activeTopic: topic, questionPool: [], usedIndices: new Set(), usedSigs: new Set(Array.isArray(saved.usedSigs) ? saved.usedSigs : []),
        attempts: saved.attempts || 0,
        answered: Boolean(saved.answered),
        lastCorrect: Boolean(saved.lastCorrect),
        currentQuestion: saved.currentQuestion
      };
      refillPool();
      renderQuestion(state.currentQuestion, {
        attempts: state.attempts,
        answered: state.answered,
        lastCorrect: state.lastCorrect,
        draftValue: saved.draftValue || '',
        draftHr: saved.draftHr || '',
        draftMin: saved.draftMin || ''
      });
      return;
    }
    state = {
      grade, level, totalQ, currentQ: 0, score: 0, correctCount: 0, firstTryCorrect: 0, afterHintCorrect: 0, streak: 0,
      onComplete, activeTopic: topic, questionPool: [],
      usedIndices: new Set(), usedSigs: new Set(), attempts: 0
    };
    refillPool();
    if (!state.questionPool || state.questionPool.length === 0) {
      showEmptyPoolState();
      return;
    }
    nextQuestion();
    if (legacyNotice) {
      const fb = document.getElementById('rw-feedback');
      const lang = window.currentLang || 'vi';
      if (fb) {
        fb.className = 'feedback-bar';
        fb.innerHTML = `<span>${lang === 'vi' ? 'Đã tạo lượt mới cho chủ đề bạn chọn.' : 'Started a fresh round for your selected topic.'}</span>`;
        fb.style.display = 'flex';
      }
    }
  }

  function refillPool() {
    let pool = window.RealWorldQuestions.getRandom(
      state.grade,
      50,
      state.activeTopic,
      state.level || 1
    );
    if ((!pool || pool.length === 0) && state.activeTopic === 'all') {
      pool = window.RealWorldQuestions.getRandom(state.grade, 50, 'all', state.level || 1);
    }
    state.questionPool = pool || [];
    state.usedIndices = new Set();
  }

  // ─── Question flow ────────────────────────────────────────────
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

    // Pick unused question (deduplicated via Set)
    if (!state.usedSigs) state.usedSigs = new Set();
    let q = null;
    for (let i = 0; i < state.questionPool.length; i++) {
      const cand = state.questionPool[i];
      const sig = `${cand.topic}_${cand.questionEn || cand.questionVi}`;
      if (!state.usedIndices.has(i) && !state.usedSigs.has(sig)) {
        state.usedIndices.add(i);
        state.usedSigs.add(sig);
        q = cand;
        break;
      }
    }
    if (!q) {
      refillPool();
      for (let i = 0; i < state.questionPool.length; i++) {
        const cand = state.questionPool[i];
        const sig = `${cand.topic}_${cand.questionEn || cand.questionVi}`;
        if (!state.usedSigs.has(sig)) {
          state.usedIndices.add(i);
          state.usedSigs.add(sig);
          q = cand;
          break;
        }
      }
      if (!q) {
        showEmptyPoolState();
        return;
      }
    }

    state.currentQuestion = q;
    state.attempts = 0;
    state.answered = false;
    persistRwResume();
    renderQuestion(q);
  }

  // ─── Render ───────────────────────────────────────────────────
  function renderQuestion(q, restore = null) {
    if (!q || !q.topic) {
      showEmptyPoolState();
      return;
    }
    state.attempts = restore ? (restore.attempts || 0) : 0;
    state.answered = restore ? Boolean(restore.answered) : false;
    state.lastCorrect = restore ? Boolean(restore.lastCorrect) : false;
    const lang = window.currentLang || 'vi';

    // Progress
    const pct = ((state.currentQ - 1) / state.totalQ) * 100;
    document.getElementById('rw-progress').style.width = pct + '%';
    document.getElementById('rw-qcount').textContent = t('questionOf', state.currentQ, state.totalQ);
    document.getElementById('rw-score').textContent = state.score;

    // Topic badge
    const meta = TOPIC_META[q.topic];
    const badge = document.getElementById('rw-topic-badge');
    if (badge) {
      badge.innerHTML = `${AppIcons.render(meta.icon, 'sm')}<span>${lang === 'vi' ? meta.labelVi : meta.labelEn}</span>`;
      badge.className = 'rw-topic-badge inline-icon-label rw-badge-' + q.topic;
    }

    // Question text: break long multi-sentence problems into scannable lines
    const qText = document.getElementById('rw-question');
    const rawQ = lang === 'vi' ? q.questionVi : q.questionEn;
    const parts = rawQ.split(/(?<=[.!?])\s+/).filter(Boolean);
    if (parts.length >= 2) {
      qText.innerHTML = parts.map((line, i) =>
        `<span class="rw-fact-line${i === parts.length - 1 ? ' rw-fact-question' : ''}">${line}</span>`
      ).join(' ');
    } else {
      qText.textContent = rawQ;
    }
    qText.className = 'rw-question-text';


    // Hint drawer (hidden by default, toggled on demand without score penalty)
    if (window.resetProgressiveHint) window.resetProgressiveHint('rw');
    const rwHintBtn = document.getElementById('rw-hint-btn');
    const hints = {
      money: lang === 'vi' ? ['Tìm xem đề cho giá tiền, số tiền trả, tiền thừa hay phần trăm thay đổi.', 'Gạch chân số tiền liên quan; chọn cộng, trừ hoặc phép tính phần trăm phù hợp với câu hỏi.'] : ['Identify prices, payment, change, or a percentage change in the story.', 'Mark the relevant amounts; choose addition, subtraction, or a percentage operation that fits the question.'],
      time: lang === 'vi' ? ['Xác định mốc bắt đầu, mốc kết thúc và khoảng thời gian cần tìm.', 'Đổi giờ và phút về cùng đơn vị nếu cần, rồi cộng hoặc trừ theo chiều thời gian.'] : ['Identify the start, end, and duration you need to find.', 'Convert hours and minutes to one unit if needed, then add or subtract along the timeline.'],
      calendar: lang === 'vi' ? ['Xem đề hỏi số ngày, ngày trong tuần hay số ngày của một tháng.', 'Đếm qua mốc tuần hoặc tháng; khi tìm thứ, chia số ngày dịch chuyển thành nhóm 7.'] : ['Check whether the question asks for days, a weekday, or the length of a month.', 'Count across week or month boundaries; for weekdays, group shifts into sevens.'],
      measurement: lang === 'vi' ? ['So sánh đơn vị đề cho với đơn vị đề yêu cầu.', 'Dùng quan hệ đổi đơn vị để nhân hoặc chia; đổi về cùng đơn vị trước khi cộng trừ.'] : ['Compare the unit given with the unit requested.', 'Use the conversion relationship to multiply or divide; convert to one unit before adding or subtracting.'],
      age: lang === 'vi' ? ['Tìm các mốc tuổi hoặc năm được nêu và xác định khoảng chênh lệch.', 'Sắp xếp các mốc theo thời gian; dùng phép cộng trừ để tìm tuổi cần hỏi.'] : ['Identify the ages or years mentioned and the time gap between them.', 'Put the dates in time order, then use addition or subtraction to find the requested age.'],
      motion: lang === 'vi' ? ['Tách dữ kiện thành quãng đường, vận tốc và thời gian; xem ai đi cùng chiều hay ngược chiều.', 'Chọn phép tính phù hợp cho tình huống, rồi thay các dữ kiện đã biết vào.'] : ['Sort the information into distance, speed, and time; check whether the travelers move together or toward each other.', 'Choose the operation that matches the situation, then use the known values.']
    };
    if (rwHintBtn) rwHintBtn.onclick = () => window.showProgressiveHint && window.showProgressiveHint('rw', hints[q.topic] || hints.money, revealRwSolution);

    // Input vs Choices (numeric & hour-min use input; ONLY weekday classification stays MCQ)
    const isMcq = q.answerType === 'multiple_choice_dayofweek';
    const isHourMin = q.answerType === 'multiple_choice_hour_min';
    const choicesWrap = document.getElementById('rw-choices');
    const inlineBox = document.getElementById('rw-inline-answer');
    const inlinePrefix = document.getElementById('rw-inline-prefix');
    const inputArea = document.getElementById('rw-input-area');
    const singleRow = document.getElementById('rw-input-row');
    const hmRow = document.getElementById('rw-hourmin-row');
    const rwInput = document.getElementById('rw-input');
    const rwUnit = document.getElementById('rw-unit');
    const rwHr = document.getElementById('rw-input-hr');
    const rwMin = document.getElementById('rw-input-min');
    const rwUnitHr = document.getElementById('rw-unit-hr');
    const rwUnitMin = document.getElementById('rw-unit-min');
    const rwSubmit = document.getElementById('rw-submit');
    const unit = lang === 'vi' ? (q.unitVi !== undefined ? q.unitVi : (q.unit || '')) : (q.unitEn !== undefined ? q.unitEn : (q.unit || ''));
    const displayUnit = unit || (q.topic === 'money' ? (lang === 'vi' ? 'đ' : 'VND') : '');

    if (choicesWrap) choicesWrap.innerHTML = '';

    if (isMcq) {
      if (inlineBox) inlineBox.hidden = true;
      if (inputArea) inputArea.style.display = 'none';
      if (choicesWrap) choicesWrap.style.display = '';
      const choices = q.choices || [0,1,2,3];
      const dayNames = lang === 'vi'
        ? ['Chủ nhật','Thứ hai','Thứ ba','Thứ tư','Thứ năm','Thứ sáu','Thứ bảy']
        : ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];

      choices.forEach(val => {
        const btn = document.createElement('button');
        btn.className = 'rw-choice-btn';
        btn.textContent = dayNames[val] || val;
        btn.dataset.value = val;
        btn.onclick = () => checkAnswer(val, btn);
        if (choicesWrap) choicesWrap.appendChild(btn);
      });
    } else if (isHourMin) {
      if (choicesWrap) choicesWrap.style.display = 'none';
      if (inlineBox) inlineBox.hidden = false;
      if (inlinePrefix) inlinePrefix.textContent = lang === 'vi' ? 'Thời gian:' : 'Duration:';
      if (inputArea) inputArea.style.display = 'flex';
      if (singleRow) singleRow.style.display = 'none';
      if (hmRow) hmRow.style.display = 'flex';
      if (rwUnitHr) rwUnitHr.textContent = lang === 'vi' ? 'giờ' : 'hr';
      if (rwUnitMin) rwUnitMin.textContent = lang === 'vi' ? 'phút' : 'min';
      if (rwHr) {
        rwHr.value = restore ? (restore.draftHr || '') : '';
        rwHr.disabled = state.answered;
        rwHr.classList.remove('correct', 'wrong');
        rwHr.setAttribute('aria-label', lang === 'vi' ? 'Số giờ' : 'Hours');
        rwHr.oninput = persistRwResume;
        rwHr.onkeydown = e => {
          if (e.key === 'Enter' || e.keyCode === 13) {
            e.preventDefault();
            if (rwMin) rwMin.focus();
          }
        };
      }
      if (rwMin) {
        rwMin.value = restore ? (restore.draftMin || '') : '';
        rwMin.disabled = state.answered;
        rwMin.classList.remove('correct', 'wrong');
        rwMin.setAttribute('aria-label', lang === 'vi' ? 'Số phút' : 'Minutes');
        rwMin.oninput = persistRwResume;
        rwMin.onkeydown = e => {
          if (e.key === 'Enter' || e.keyCode === 13) {
            e.preventDefault();
            checkInputAnswer();
          }
        };
      }
      if (rwSubmit) {
        rwSubmit.disabled = state.answered;
        rwSubmit.onclick = checkInputAnswer;
      }
    } else {
      if (choicesWrap) choicesWrap.style.display = 'none';
      if (inlineBox) inlineBox.hidden = false;
      if (inlinePrefix) {
        const qLast = (String(rawQ || '').split(/[.!]\s+/).pop() || String(rawQ || '')).trim();
        let pfx = lang === 'vi' ? 'Trả lời:' : 'Answer:';
        if (q.topic === 'money') {
          if (/thừa|thối lại|còn lại|trả lại|change|left/i.test(qLast)) pfx = lang === 'vi' ? 'Tiền thừa:' : 'Change:';
          else if (/tổng|cộng|hết|phải trả|total|altogether|cost|pay/i.test(qLast)) pfx = lang === 'vi' ? 'Tổng cộng phải trả' : 'Total to pay';
          else pfx = lang === 'vi' ? 'Số tiền:' : 'Amount:';
        } else if (q.topic === 'age') {
          if (/năm nào|sinh năm|birth year|what year/i.test(qLast)) pfx = lang === 'vi' ? 'Năm:' : 'Year:';
          else if (/tổng.*tuổi|sum of.*age/i.test(qLast)) pfx = lang === 'vi' ? 'Tổng số tuổi:' : 'Total age:';
          else if (/hơn.*bao nhiêu|kém.*bao nhiêu|chênh|cách đây|bao nhiêu năm|how many years|difference/i.test(qLast)) pfx = lang === 'vi' ? 'Số năm:' : 'Years:';
          else pfx = lang === 'vi' ? 'Số tuổi:' : 'Age:';
        } else if (q.topic === 'measurement') {
          pfx = /=|\bđổi\b|convert/i.test(rawQ) ? (lang === 'vi' ? 'Đổi bằng' : 'Equals') : (lang === 'vi' ? 'Kết quả:' : 'Result:');
        } else if (q.topic === 'motion') {
          if (/vận tốc|tốc độ|speed/i.test(qLast)) pfx = lang === 'vi' ? 'Vận tốc:' : 'Speed:';
          else if (/quãng đường|dài bao nhiêu|distance|how far|how long is/i.test(qLast)) pfx = lang === 'vi' ? 'Quãng đường:' : 'Distance:';
          else if (/thời gian|bao nhiêu giờ|mất mấy giờ|how many hours|how long/i.test(qLast)) pfx = lang === 'vi' ? 'Thời gian:' : 'Time:';
          else pfx = lang === 'vi' ? 'Kết quả:' : 'Answer:';
        }
        inlinePrefix.textContent = pfx;
      }
      if (inputArea) inputArea.style.display = 'flex';
      if (hmRow) hmRow.style.display = 'none';
      if (singleRow) singleRow.style.display = 'flex';
      if (rwInput) {
        rwInput.value = restore ? (restore.draftValue || '') : '';
        rwInput.disabled = state.answered;
        rwInput.classList.remove('correct', 'wrong');
        rwInput.classList.toggle('rw-input-wide', q.topic === 'money');
        rwInput.inputMode = String(q.answer).includes('.') ? 'decimal' : 'numeric';
        rwInput.setAttribute('aria-label', t('yourAnswer'));
        rwInput.oninput = persistRwResume;
        rwInput.onkeydown = e => {
          if (e.key === 'Enter' || e.keyCode === 13) {
            e.preventDefault();
            checkInputAnswer();
          }
        };
      }
      if (rwUnit) {
        if (displayUnit) {
          rwUnit.textContent = displayUnit;
          rwUnit.style.display = 'inline-flex';
        } else {
          rwUnit.textContent = '';
          rwUnit.style.display = 'none';
        }
      }
      if (rwSubmit) {
        rwSubmit.disabled = state.answered;
        rwSubmit.onclick = checkInputAnswer;
      }
    }

    // Feedback + next reset (or restore if resuming mid-question)
    const fb = document.getElementById('rw-feedback');
    const nb = document.getElementById('rw-next');
    const exp = document.getElementById('rw-explanation');
    if (exp) exp.style.display = 'none';
    if (state.answered) {
      if (state.lastCorrect) {
        const rwInput = document.getElementById('rw-input');
        const rwHr = document.getElementById('rw-input-hr');
        const rwMin = document.getElementById('rw-input-min');
        const rwSubmit = document.getElementById('rw-submit');
        if (rwInput) { rwInput.disabled = true; rwInput.classList.add('correct'); }
        if (rwHr) { rwHr.disabled = true; rwHr.classList.add('correct'); }
        if (rwMin) { rwMin.disabled = true; rwMin.classList.add('correct'); }
        if (rwSubmit) rwSubmit.disabled = true;
        document.querySelectorAll('#rw-choices .rw-choice-btn').forEach(b => {
          b.disabled = true;
          b.classList.add('disabled');
          if (Math.abs(parseFloat(b.dataset.value) - parseFloat(q.answer)) < 0.01) b.classList.add('correct');
        });
        if (fb) {
          fb.className = 'feedback-bar correct-fb';
          fb.innerHTML = `<span>${t('correct')}</span>`;
          fb.style.display = 'flex';
        }
        const expText = lang === 'vi' ? (q.explanationVi || q.explanation) : (q.explanationEn || q.explanation);
        if (exp && expText) {
          exp.innerHTML = `<span class="inline-icon-label">${AppIcons.render('bulb', 'sm')}<span>${expText}</span></span>`;
          exp.style.display = 'block';
        }
        if (nb) {
          nb.className = 'next-btn show';
          nb.innerHTML = state.currentQ >= state.totalQ
            ? `<span class="inline-icon-label">${AppIcons.render('finish_flag', 'sm')}<span>${t('levelComplete')}</span></span>`
            : t('next') + ' →';
          nb.onclick = nextQuestion;
        }
      } else {
        revealRwSolution({ silent: true });
      }
    } else if (state.attempts === 1 && fb) {
      fb.className = 'feedback-bar wrong-fb';
      fb.innerHTML = `<span>${t('wrong')}</span><span style="font-size:0.85rem;opacity:0.95">${lang === 'vi' ? 'Con đọc lại câu chuyện và thử lại nhé.' : 'Read the story again and try again.'}</span>`;
      fb.style.display = 'flex';
      if (nb) { nb.className = 'next-btn'; nb.textContent = ''; }
    } else {
      if (fb) { fb.className = 'feedback-bar'; fb.style.display = 'none'; }
      if (nb) { nb.className = 'next-btn'; nb.textContent = ''; }
    }
  }

  function revealRwSolution(opts = {}) {
    state.answered = true;
    if (!opts.silent && window.playVoiceClip) window.playVoiceClip(opts.voiceGroup || 'solution');
    state.lastCorrect = false;
    const q = state.currentQuestion;
    const allBtns = document.querySelectorAll('#rw-choices .rw-choice-btn');
    const fb = document.getElementById('rw-feedback');
    const exp = document.getElementById('rw-explanation');
    const nb = document.getElementById('rw-next');
    const lang = window.currentLang || 'vi';

    const rwInput = document.getElementById('rw-input');
    const rwHr = document.getElementById('rw-input-hr');
    const rwMin = document.getElementById('rw-input-min');
    const rwSubmit = document.getElementById('rw-submit');
    if (rwInput) rwInput.disabled = true;
    if (rwHr) rwHr.disabled = true;
    if (rwMin) rwMin.disabled = true;
    if (rwSubmit) rwSubmit.disabled = true;
    persistRwResume();

    allBtns.forEach(b => {
      b.disabled = true;
      b.classList.add('disabled');
      if (Math.abs(parseFloat(b.dataset.value) - parseFloat(q.answer)) < 0.01) {
        b.classList.add('correct');
      }
    });

    const rawUnit = lang === 'vi' ? (q.unitVi !== undefined ? q.unitVi : (q.unit || '')) : (q.unitEn !== undefined ? q.unitEn : (q.unit || ''));
    const unit = String(rawUnit || '').trim();
    const displayAns = lang === 'vi' ? (q.displayAnswerVi || q.displayAnswer) : (q.displayAnswerEn || q.displayAnswer);
    const ansDisplay = displayAns || (q.topic === 'money' && typeof q.answer === 'number'
      ? q.answer.toLocaleString(lang === 'vi' ? 'vi-VN' : 'en-US') + (unit ? (unit === 'đ' ? 'đ' : ' ' + unit) : '')
      : q.answer + (unit ? (unit.startsWith(':') ? unit : ' ' + unit) : ''));

    fb.className = 'feedback-bar wrong-fb solution-fb';
    fb.innerHTML = `<span><b>${t('solutionLabel')}</b> ${ansDisplay}</span>`;
    fb.style.display = 'flex';

    const expText = lang === 'vi' ? (q.explanationVi || q.explanation) : (q.explanationEn || q.explanation);
    if (exp && expText) {
      exp.innerHTML = `<span class="inline-icon-label">${AppIcons.render('bulb', 'sm')}<span>${expText}</span></span>`;
      exp.style.display = 'block';
    }

    nb.className = 'next-btn show';
    nb.innerHTML = state.currentQ >= state.totalQ
      ? `<span class="inline-icon-label">${AppIcons.render('finish_flag', 'sm')}<span>${t('levelComplete')}</span></span>`
      : t('continueBtn') + ' →';
    nb.onclick = () => {
      if (exp) exp.style.display = 'none';
      nextQuestion();
    };
  }

  let _submitting = false;
  function checkInputAnswer() {
    if (state.answered || _submitting) return;
    _submitting = true;
    setTimeout(() => { _submitting = false; }, 180);
    const q = state.currentQuestion;
    if (!q) return;
    const lang = window.currentLang || 'vi';
    const fb = document.getElementById('rw-feedback');

    if (q.answerType === 'multiple_choice_hour_min') {
      const rwHr = document.getElementById('rw-input-hr');
      const rwMin = document.getElementById('rw-input-min');
      if (!rwHr || !rwMin) return;
      const pHr = window.parseTakamyNumber(rwHr.value, 10);
      const pMin = window.parseTakamyNumber(rwMin.value, 59);
      if (!pHr.ok || !pMin.ok) {
        if (fb) {
          fb.className = 'feedback-bar wrong-fb';
          fb.innerHTML = `<span>${(pHr.reason === 'empty' || pMin.reason === 'empty')
            ? (lang === 'vi' ? 'Con hãy nhập đủ số giờ và số phút nhé!' : 'Please enter both hours and minutes!')
            : (lang === 'vi' ? 'Con hãy nhập số giờ và phút hợp lệ nhé!' : 'Please enter valid hours and minutes!')}</span>`;
          fb.style.display = 'flex';
        }
        if (!window.shouldAutoFocusInput || window.shouldAutoFocusInput()) (pHr.ok ? rwMin : rwHr).focus();
        return;
      }
      if (!Number.isInteger(pHr.value) || pHr.value < 0) {
        if (fb) {
          fb.className = 'feedback-bar wrong-fb';
          fb.innerHTML = `<span>${lang === 'vi' ? 'Số giờ cần là số nguyên không âm nhé!' : 'Hours must be a whole number (0 or greater)!'}</span>`;
          fb.style.display = 'flex';
        }
        if (!window.shouldAutoFocusInput || window.shouldAutoFocusInput()) rwHr.focus();
        return;
      }
      if (!Number.isInteger(pMin.value) || pMin.value < 0 || pMin.value >= 60) {
        if (fb) {
          fb.className = 'feedback-bar wrong-fb';
          fb.innerHTML = `<span>${lang === 'vi' ? 'Số phút cần là số nguyên từ 0 đến 59 nhé!' : 'Minutes must be a whole number from 0 to 59!'}</span>`;
          fb.style.display = 'flex';
        }
        if (!window.shouldAutoFocusInput || window.shouldAutoFocusInput()) rwMin.focus();
        return;
      }
      checkAnswer(pHr.value * 60 + pMin.value, null);
      return;
    }

    const rwInput = document.getElementById('rw-input');
    if (!rwInput) return;
    const parsed = window.parseTakamyNumber
      ? window.parseTakamyNumber(rwInput.value, q.answer)
      : { ok: rwInput.value.trim() !== '' && !isNaN(parseFloat(rwInput.value)), value: parseFloat(rwInput.value), reason: rwInput.value.trim() === '' ? 'empty' : 'invalid' };
    if (!parsed.ok) {
      if (fb) {
        fb.className = 'feedback-bar wrong-fb';
        fb.innerHTML = `<span>${parsed.reason === 'empty'
          ? (lang === 'vi' ? 'Con hãy nhập đáp án nhé!' : 'Please enter your answer!')
          : (lang === 'vi' ? 'Con hãy nhập một số hợp lệ nhé!' : 'Please enter a valid number!')}</span>`;
        fb.style.display = 'flex';
      }
      if (!window.shouldAutoFocusInput || window.shouldAutoFocusInput()) rwInput.focus();
      return;
    }
    checkAnswer(parsed.value, null);
  }

  // ─── Check Answer ─────────────────────────────────────────────
  function checkAnswer(val, btn) {
    if (state.answered) return;
    const q = state.currentQuestion;
    const rwInput = document.getElementById('rw-input');
    const rwSubmit = document.getElementById('rw-submit');
    const allBtns = document.querySelectorAll('#rw-choices .rw-choice-btn');
    const isCorrect = Math.abs(parseFloat(val) - parseFloat(q.answer)) < 0.01;
    const fb = document.getElementById('rw-feedback');
    const exp = document.getElementById('rw-explanation');
    const nb = document.getElementById('rw-next');

    if (isCorrect) {
      state.answered = true;
      state.lastCorrect = true;
      if (rwInput) { rwInput.disabled = true; rwInput.classList.remove('wrong'); rwInput.classList.add('correct'); }
      const rwHr = document.getElementById('rw-input-hr');
      const rwMin = document.getElementById('rw-input-min');
      if (rwHr) { rwHr.disabled = true; rwHr.classList.remove('wrong'); rwHr.classList.add('correct'); }
      if (rwMin) { rwMin.disabled = true; rwMin.classList.remove('wrong'); rwMin.classList.add('correct'); }
      if (rwSubmit) rwSubmit.disabled = true;
      allBtns.forEach(b => { b.disabled = true; b.classList.add('disabled'); });
      if (btn) btn.classList.add('correct');
      state.streak++;
      if (window.playVoiceClip) {
        const isStreak = state.streak === 3 || state.streak === 5 || (state.streak > 5 && state.streak % 2 === 1);
        window.playVoiceClip(isStreak ? 'streak' : 'correct');
      }
      state.correctCount = (state.correctCount || 0) + 1;
      if ((state.attempts || 0) === 0) state.firstTryCorrect = (state.firstTryCorrect || 0) + 1;
      else if (state.attempts === 1) state.afterHintCorrect = (state.afterHintCorrect || 0) + 1;
      const pts = state.streak >= 3 ? 15 : 10;
      state.score += pts;
      document.getElementById('rw-score').textContent = state.score;
      persistRwResume();

      fb.className = 'feedback-bar correct-fb';
      fb.innerHTML = `<span>${t('correct')}</span><span style="font-size:0.85rem;opacity:0.8">+${pts} ${window.currentLang === 'en' ? 'pts' : 'điểm'}</span>`;
      fb.style.display = 'flex';
      showConfetti();

      const lang = window.currentLang || 'vi';
      const expText = lang === 'vi' ? (q.explanationVi || q.explanation) : (q.explanationEn || q.explanation);
      if (exp && expText) {
        exp.innerHTML = `<span class="inline-icon-label">${AppIcons.render('bulb', 'sm')}<span>${expText}</span></span>`;
        exp.style.display = 'block';
      }

      nb.className = 'next-btn show';
      nb.innerHTML = state.currentQ >= state.totalQ
        ? `<span class="inline-icon-label">${AppIcons.render('finish_flag', 'sm')}<span>${t('levelComplete')}</span></span>`
        : t('next') + ' →';
      nb.onclick = () => {
        if (exp) exp.style.display = 'none';
        nextQuestion();
      };
    } else {
      state.attempts = (state.attempts || 0) + 1;
      if (btn) {
        btn.classList.add('wrong', 'disabled');
        btn.disabled = true;
      } else if (rwInput) {
        rwInput.classList.add('wrong');
      }
      state.streak = 0;

      if (state.attempts === 1) {
        if (window.playVoiceClip) window.playVoiceClip('wrong');
        if (rwInput) { rwInput.disabled = false; }
        const rwHr = document.getElementById('rw-input-hr');
        const rwMin = document.getElementById('rw-input-min');
        if (rwHr) { rwHr.disabled = false; rwHr.classList.add('wrong'); }
        if (rwMin) { rwMin.disabled = false; rwMin.classList.add('wrong'); }
        if (rwSubmit) rwSubmit.disabled = false;
        persistRwResume();
        const lang = window.currentLang || 'vi';
        fb.className = 'feedback-bar wrong-fb';
        fb.innerHTML = `<span>${t('wrong')}</span><span style="font-size:0.85rem;opacity:0.95">${lang === 'vi' ? 'Con đọc lại câu chuyện và thử lại nhé.' : 'Read the story again and try again.'}</span>`;
        fb.style.display = 'flex';
        if (exp) exp.style.display = 'none';
        nb.className = 'next-btn';
      } else {
        revealRwSolution({ voiceGroup: 'second_wrong' });
      }
    }
  }

  return { start };
})();
