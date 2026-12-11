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

  // ─── Start ────────────────────────────────────────────────────
  function start(grade, onComplete, level = 1, initialTopic = 'all') {
    const totalQ = 10;
    const saved = window.loadLevelResume ? window.loadLevelResume('m4', grade, level) : null;
    if (saved && saved.currentQ >= 1 && saved.currentQ <= totalQ && saved.currentQuestion && (!initialTopic || initialTopic === 'all' || saved.activeTopic === initialTopic)) {
      state = {
        grade, level, totalQ, currentQ: saved.currentQ, score: saved.score || 0,
        correctCount: saved.correctCount || 0,
        firstTryCorrect: saved.firstTryCorrect || 0,
        afterHintCorrect: saved.afterHintCorrect || 0,
        streak: saved.streak || 0,
        onComplete, activeTopic: saved.activeTopic || initialTopic || 'all', questionPool: [], usedIndices: new Set(), usedSigs: new Set(), attempts: 0,
        currentQuestion: saved.currentQuestion
      };
      refillPool();
      renderTopicBar();
      renderQuestion(state.currentQuestion);
      return;
    }
    state = {
      grade, level, totalQ, currentQ: 0, score: 0, correctCount: 0, firstTryCorrect: 0, afterHintCorrect: 0, streak: 0,
      onComplete, activeTopic: initialTopic || 'all', questionPool: [],
      usedIndices: new Set(), usedSigs: new Set(), attempts: 0
    };
    // Pre-load questions
    refillPool();
    renderTopicBar();
    nextQuestion();
  }

  function refillPool() {
    let pool = window.RealWorldQuestions.getRandom(
      state.grade,
      50,
      state.activeTopic,
      state.level || 1
    );
    if (!pool || pool.length === 0) {
      pool = window.RealWorldQuestions.getRandom(state.grade, 50, 'all', state.level || 1);
    }
    state.questionPool = pool || [];
    state.usedIndices = new Set();
  }

  function setTopic(topic) {
    if (topic === state.activeTopic) return;
    const applySwitch = () => {
      state.activeTopic = topic;
      state.currentQ = 0;
      state.score = 0;
      state.correctCount = 0;
      state.firstTryCorrect = 0;
      state.afterHintCorrect = 0;
      state.streak = 0;
      state.usedSigs = new Set();
      if (window.clearLevelResume) window.clearLevelResume('m4', state.grade, state.level);
      refillPool();
      renderTopicBar();
      nextQuestion();
    };
    if (state.currentQ >= 1 && state.currentQ <= state.totalQ) {
      const modal = document.getElementById('rw-switch-confirm');
      const yesBtn = document.getElementById('rw-switch-yes');
      const noBtn = document.getElementById('rw-switch-no');
      if (modal && yesBtn && noBtn) {
        modal.classList.add('active');
        yesBtn.onclick = () => { modal.classList.remove('active'); applySwitch(); };
        noBtn.onclick = () => { modal.classList.remove('active'); };
        return;
      }
    }
    applySwitch();
  }

  // ─── Topic bar (with short visible text labels for touch devices) ───
  function renderTopicBar() {
    const bar = document.getElementById('rw-topic-bar');
    if (!bar) return;
    bar.innerHTML = '';
    const lang = window.currentLang || 'vi';

    // "All" button
    const allBtn = document.createElement('button');
    allBtn.type = 'button';
    allBtn.className = 'rw-topic-btn' + (state.activeTopic === 'all' ? ' active' : '');
    const allLabel = lang === 'vi' ? 'Tổng hợp' : 'Mixed';
    allBtn.innerHTML = `<span class="rw-topic-icon" aria-hidden="true">${AppIcons.render('globe', 'sm')}</span><span class="rw-topic-lbl">${allLabel}</span>`;
    allBtn.setAttribute('aria-label', allLabel);
    allBtn.onclick = () => setTopic('all');
    bar.appendChild(allBtn);

    window.RealWorldQuestions.topics.forEach(topic => {
      const meta = TOPIC_META[topic];
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'rw-topic-btn' + (state.activeTopic === topic ? ' active' : '');
      const lbl = lang === 'vi' ? meta.labelVi : meta.labelEn;
      btn.innerHTML = `<span class="rw-topic-icon" aria-hidden="true">${AppIcons.render(meta.icon, 'sm')}</span><span class="rw-topic-lbl">${lbl}</span>`;
      btn.setAttribute('aria-label', lbl);
      btn.onclick = () => setTopic(topic);
      bar.appendChild(btn);
    });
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
      q = state.questionPool[0];
      state.usedIndices.add(0);
    }

    state.currentQuestion = q;
    if (window.saveLevelResume) {
      window.saveLevelResume('m4', state.grade, state.level || 1, {
        currentQ: state.currentQ, score: state.score,
        correctCount: state.correctCount, streak: state.streak, currentQuestion: q
      });
    }
    renderQuestion(q);
  }

  // ─── Render ───────────────────────────────────────────────────
  function renderQuestion(q) {
    state.attempts = 0;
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

    // Question text
    const qText = document.getElementById('rw-question');
    qText.textContent = lang === 'vi' ? q.questionVi : q.questionEn;
    qText.className = 'rw-question-text';

    const speakBtn = document.getElementById('rw-speak-btn');
    if (speakBtn && window.speakMathText) {
      speakBtn.onclick = () => window.speakMathText(qText.textContent);
    }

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

    // Choices
    const choicesWrap = document.getElementById('rw-choices');
    choicesWrap.innerHTML = '';

    const choices = q.answerType === 'multiple_choice_dayofweek'
      ? (q.choices || [0,1,2,3])
      : (q.choices || []);

    const dayNames = lang === 'vi'
      ? ['Chủ nhật','Thứ hai','Thứ ba','Thứ tư','Thứ năm','Thứ sáu','Thứ bảy']
      : ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
    const unit = lang === 'vi' ? (q.unitVi !== undefined ? q.unitVi : (q.unit || '')) : (q.unitEn !== undefined ? q.unitEn : (q.unit || ''));

    choices.forEach(val => {
      const btn = document.createElement('button');
      btn.className = 'rw-choice-btn';

      if (q.answerType === 'multiple_choice_dayofweek') {
        btn.textContent = dayNames[val] || val;
      } else if (q.answerType === 'multiple_choice_hour_min') {
        const ch = Math.floor(val / 60), cm = val % 60;
        btn.textContent = lang === 'vi' ? `${ch} giờ ${cm} phút` : `${ch} hr ${cm} min`;
      } else if (q.topic === 'money' && typeof val === 'number') {
        const txt = val.toLocaleString(lang === 'vi' ? 'vi-VN' : 'en-US') + unit;
        btn.innerHTML = `${AppIcons.vndNote(val, lang)}<span>${txt}</span>`;
      } else {
        btn.textContent = val + (val !== '' && unit ? ' ' + unit : '');
      }

      btn.dataset.value = val;
      btn.onclick = () => checkAnswer(val, btn);
      choicesWrap.appendChild(btn);
    });

    // Feedback + next reset
    const fb = document.getElementById('rw-feedback');
    fb.className = 'feedback-bar';
    fb.style.display = 'none';
    const nb = document.getElementById('rw-next');
    nb.className = 'next-btn';
    nb.textContent = '';
  }

  function revealRwSolution() {
    const q = state.currentQuestion;
    const allBtns = document.querySelectorAll('#rw-choices .rw-choice-btn');
    const fb = document.getElementById('rw-feedback');
    const exp = document.getElementById('rw-explanation');
    const nb = document.getElementById('rw-next');
    const lang = window.currentLang || 'vi';

    allBtns.forEach(b => {
      b.disabled = true;
      b.classList.add('disabled');
      if (Math.abs(parseFloat(b.dataset.value) - parseFloat(q.answer)) < 0.01) {
        b.classList.add('correct');
      }
    });

    const unit = lang === 'vi' ? (q.unitVi !== undefined ? q.unitVi : (q.unit || '')) : (q.unitEn !== undefined ? q.unitEn : (q.unit || ''));
    const displayAns = lang === 'vi' ? (q.displayAnswerVi || q.displayAnswer) : (q.displayAnswerEn || q.displayAnswer);
    const ansDisplay = displayAns || (q.topic === 'money' && typeof q.answer === 'number'
      ? q.answer.toLocaleString(lang === 'vi' ? 'vi-VN' : 'en-US') + unit
      : q.answer + (unit ? ' ' + unit : ''));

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

  // ─── Check Answer ─────────────────────────────────────────────
  function checkAnswer(val, btn) {
    const q = state.currentQuestion;
    const allBtns = document.querySelectorAll('#rw-choices .rw-choice-btn');
    const isCorrect = Math.abs(parseFloat(val) - parseFloat(q.answer)) < 0.01;
    const fb = document.getElementById('rw-feedback');
    const exp = document.getElementById('rw-explanation');
    const nb = document.getElementById('rw-next');

    if (isCorrect) {
      allBtns.forEach(b => { b.disabled = true; b.classList.add('disabled'); });
      btn.classList.add('correct');
      state.streak++;
      state.correctCount = (state.correctCount || 0) + 1;
      if ((state.attempts || 0) === 0) state.firstTryCorrect = (state.firstTryCorrect || 0) + 1;
      else if (state.attempts === 1) state.afterHintCorrect = (state.afterHintCorrect || 0) + 1;
      const pts = state.streak >= 3 ? 15 : 10;
      state.score += pts;
      document.getElementById('rw-score').textContent = state.score;

      fb.className = 'feedback-bar correct-fb';
      fb.innerHTML = `<span>${t('correct')}</span><span style="font-size:0.85rem;opacity:0.8">+${pts} pts</span>`;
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
      btn.classList.add('wrong', 'disabled');
      btn.disabled = true;
      state.streak = 0;

      if (state.attempts === 1) {
        fb.className = 'feedback-bar wrong-fb';
        fb.innerHTML = `<span>${t('wrong')}</span><span style="font-size:0.85rem;opacity:0.95">${lang === 'vi' ? 'Con đọc lại câu chuyện và thử chọn phép tính khác nhé.' : 'Read the story again and try a different operation.'}</span>`;
        fb.style.display = 'flex';
        if (exp) exp.style.display = 'none';
        nb.className = 'next-btn';
      } else {
        revealRwSolution();
      }
    }
  }

  return { start, setTopic };
})();
