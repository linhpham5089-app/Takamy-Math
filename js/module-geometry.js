// ============================================================
// module-geometry.js – Geometry / Area / Perimeter / Composite
// ============================================================

window.GeoModule = (() => {
  const grades = ['easy', 'medium', 'hard', 'olympic'];
  let state = {};
  let canvas, ctx;

  function rnd(min, max) { return Math.floor(Math.random() * (max - min + 1)) + min; }

  function persistGeoResume() {
    if (!window.saveLevelResume || !state.question) return;
    const ansEl = document.getElementById('g-ans');
    window.saveLevelResume('m3', state.grade, state.level || 1, {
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
      draftValue: ansEl ? ansEl.value : '',
      currentQuestion: state.question
    });
  }

  // --- State ---
  function start(grade, onComplete, level = 1) {
    const totalQ = 10;
    canvas = document.getElementById('shapeCanvas');
    ctx = canvas.getContext('2d');
    const saved = window.loadLevelResume ? window.loadLevelResume('m3', grade, level) : null;
    if (saved && saved.currentQ >= 1 && saved.currentQ <= totalQ && saved.currentQuestion) {
      state = {
        grade, internalGrade: grade, level, streak: saved.streak || 0, performanceStreak: 0,
        totalQ, currentQ: saved.currentQ, score: saved.score || 0,
        correctCount: saved.correctCount || 0,
        firstTryCorrect: saved.firstTryCorrect || 0,
        afterHintCorrect: saved.afterHintCorrect || 0,
        onComplete, activeShape: 'mixed',
        usedSigs: new Set(Array.isArray(saved.usedSigs) ? saved.usedSigs : []),
        attempts: saved.attempts || 0,
        answered: Boolean(saved.answered),
        lastCorrect: Boolean(saved.lastCorrect),
        question: saved.currentQuestion
      };
      renderQuestion(state.question, {
        attempts: state.attempts,
        answered: state.answered,
        lastCorrect: state.lastCorrect,
        draftValue: saved.draftValue || ''
      });
      return;
    }
    state = { grade, internalGrade: grade, level, streak: 0, performanceStreak: 0, totalQ, currentQ: 0, score: 0, correctCount: 0, firstTryCorrect: 0, afterHintCorrect: 0, onComplete, activeShape: 'mixed', usedSigs: new Set(), attempts: 0 };
    nextQuestion();
  }

  function setShape() {
    // Locked during active 10-question gameplay (consistent with Q4)
    return;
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
    if (!state.usedSigs) state.usedSigs = new Set();

    const qList = window.GeoQuestions.getRandom(state.internalGrade, 30, state.level || 1);
    
    // Filter logic
    let filtered = qList;
    if (state.activeShape !== 'mixed') {
      filtered = qList.filter(q => {
        if (state.activeShape === 'rect') return q.shape.includes('rect') || q.metaShape === 'rect';
        if (state.activeShape === 'tri') return q.shape.includes('tri') || q.metaShape === 'tri' || q.shape === 'angle';
        if (state.activeShape === 'circle') return q.shape.includes('circle') || q.metaShape === 'circle';
        return true;
      });
    }
    const pool = filtered.length > 0 ? filtered : qList;
    const makeSig = (item) => `${item.shape}_${item.questionType}_${item.answer}_${item.w||''}_${item.h||''}_${item.b||''}_${item.s||''}`;
    state.question = pool.find(item => !state.usedSigs.has(makeSig(item))) || pool[0];
    if (!state.question) {
      const ar = document.getElementById('p3-result');
      const nb = document.getElementById('p3-next');
      if (ar) {
        ar.className = 'area-result show';
        ar.textContent = window.currentLang === 'en' ? 'Questions are being updated. Please go back.' : 'Nội dung đang được bổ sung. Con hãy quay lại nhé!';
      }
      if (nb) {
        nb.className = 'geo-next-btn show';
        nb.textContent = t('backToMap');
        nb.onclick = () => { if (typeof window.goMap === 'function') window.goMap(); };
      }
      return;
    }
    state.usedSigs.add(makeSig(state.question));
    state.attempts = 0;
    state.answered = false;
    persistGeoResume();
    renderQuestion(state.question);
  }

  function renderQuestion(q, restore = null) {
    state.attempts = restore ? (restore.attempts || 0) : 0;
    state.answered = restore ? Boolean(restore.answered) : false;
    state.lastCorrect = restore ? Boolean(restore.lastCorrect) : false;
    const pct = ((state.currentQ - 1) / state.totalQ) * 100;
    document.getElementById('p3-progress').style.width = pct + '%';
    document.getElementById('p3-qcount').textContent = t('questionOf', state.currentQ, state.totalQ);
    document.getElementById('p3-score').textContent = state.score;

    document.querySelectorAll('.shape-tab').forEach(tab => {
      tab.classList.toggle('active', tab.dataset.shape === state.activeShape);
    });

    drawShape(q);

    // Cập nhật tiêu đề hướng dẫn theo loại câu hỏi
    const instrEl = document.getElementById('p3-instruction');
    if (instrEl) {
      const isVi = (window.currentLang || 'vi') === 'vi';
      let instrIcon = 'mod_geometry';
      let instrText = (q.shape === 'circle' && q.questionType === 'area')
        ? (isVi ? 'Tìm diện tích hình tròn (π ≈ 3,14)' : 'Find the circle area (π ≈ 3.14)')
        : (isVi ? 'Tìm diện tích hình dưới đây' : 'Find the area of the shape below');
      if (q.questionType === 'find_side') {
        instrIcon = 'topic_measure';
        if (q.perimeter !== undefined) {
          instrText = q.isSquare
            ? (isVi ? `Biết chu vi P = ${q.perimeter} cm — Tìm cạnh hình vuông` : `Given perimeter P = ${q.perimeter} cm — Find the square side`)
            : (isVi ? `Biết chu vi P = ${q.perimeter} cm và chiều dài — Tìm chiều rộng còn thiếu` : `Given perimeter P = ${q.perimeter} cm and length — Find the missing width`);
        } else if (q.targetSide === 'g-h') {
          instrText = isVi
            ? `Biết S = ${q.area} cm² và chiều dài/đáy — Tìm chiều cao / chiều rộng còn thiếu`
            : `Given S = ${q.area} cm² and base/length — Find the missing height / width`;
        } else {
          instrText = isVi
            ? `Biết S = ${q.area} cm² và chiều cao — Tìm chiều dài / đáy còn thiếu`
            : `Given S = ${q.area} cm² and height — Find the missing length / base`;
        }
      } else if (q.questionType === 'perimeter') {
        instrText = isVi ? 'Tính chu vi hình dưới đây' : 'Calculate the perimeter of the shape below';
      } else if (q.questionType === 'angle') {
        instrText = isVi ? 'Tìm góc còn thiếu trong tam giác' : 'Find the missing angle in the triangle';
      } else if (q.questionType === 'symmetry') {
        instrText = isVi ? 'Hình này có bao nhiêu trục đối xứng?' : 'How many lines of symmetry does this shape have?';
      } else if (q.questionType === 'composite_area' || q.questionType === 'composite_area_olympiad') {
        const needsPi = ['composite_annulus', 'composite_circle_square', 'square_corner_gaps', 'leaf_in_square', 'quarter_minus_semicircle', 'right_triangle_inscribed_circle'].includes(q.shape);
        instrText = needsPi
          ? (isVi ? 'Tìm diện tích phần tô đậm (lấy π ≈ 3,14)' : 'Find the area of the shaded region (use π ≈ 3.14)')
          : (isVi ? 'Tìm diện tích phần tô đậm' : 'Find the area of the shaded region');
      } else if (q.questionType === 'find_radius') {
        instrIcon = 'topic_measure';
        instrText = isVi
          ? 'Biết diện tích hình tròn — Tìm bán kính r (π ≈ 3,14)'
          : 'Given the circle area — Find the radius r (π ≈ 3.14)';
      } else if (q.questionType === 'multiple_choice') {
        if (q.shape === 'count_squares' || q.shape === 'count_triangles' || q.shape === 'count_cubes_3d') {
          instrIcon = 'numbers';
          if (q.shape === 'count_squares') {
            instrText = isVi
              ? 'Đếm tất cả hình vuông trong lưới, kể cả hình vuông ghép từ nhiều ô nhỏ.'
              : 'Count all the squares in the grid, including squares made from several smaller cells.';
          } else if (q.shape === 'count_triangles') {
            instrText = isVi
              ? 'Đếm tất cả tam giác trong hình, kể cả tam giác lớn ghép từ nhiều phần.'
              : 'Count all the triangles in the figure, including larger triangles made from smaller parts.';
          } else {
            instrText = isVi
              ? 'Đếm tổng số khối lập phương, kể cả các khối bị che khuất.'
              : 'Count all the cubes, including cubes hidden from view.';
          }
        } else {
          instrText = isVi ? 'Chọn đáp án đúng' : 'Choose the correct answer';
        }
      }
      instrEl.innerHTML = `${AppIcons.render(instrIcon, 'sm')}<span>${instrText}</span>`;
      instrEl.setAttribute('aria-label', instrText);
    }

    const lang = window.currentLang || 'vi';
    
    // Geometry hints are progressive: method first, then apply it to this figure.
    const isVi = lang === 'vi';
    let approach = isVi ? 'Tìm xem đề hỏi về đường bao, phần mặt phẳng hay số hình.' : 'Decide whether the question asks about the boundary, area, or number of shapes.';
    let apply = isVi ? 'Quan sát các cạnh, ô lưới hoặc phần được tô; ghi lại dữ kiện trước khi tính.' : 'Study the sides, grid squares, or shaded part; note the given information before calculating.';
    if (q.questionType === 'perimeter') {
      approach = isVi ? 'Chu vi là độ dài đi một vòng quanh hình; cần xét các cạnh bên ngoài.' : 'Perimeter is the distance around a shape; consider its outer sides.';
      apply = isVi ? 'Cộng các cạnh ngoài. Nếu thiếu cạnh, dùng các cạnh song song hoặc dữ kiện đã cho để tìm.' : 'Add the outer sides. If one side is missing, use parallel sides or the given information to find it.';
    } else if (q.questionType === 'find_side') {
      approach = isVi ? 'Tìm mối liên hệ giữa đại lượng đã biết và cạnh còn thiếu.' : 'Relate the known measurement to the missing side.';
      apply = isVi ? 'Xác định công thức của chu vi hoặc diện tích, thay số đã biết rồi dùng phép tính ngược.' : 'Choose the perimeter or area relationship, substitute known values, then use the inverse operation.';
    } else if (q.questionType === 'find_radius') {
      approach = isVi ? 'Dùng công thức diện tích hình tròn S = π × r² với π ≈ 3,14 để tính ngược r².' : 'Use circle area S = π × r² with π ≈ 3.14 to work backwards to r².';
      apply = isVi ? 'Lấy diện tích S chia cho 3,14 để tìm r × r, rồi tìm số r phù hợp.' : 'Divide area S by 3.14 to get r × r, then find the matching radius r.';
    } else if (q.questionType === 'angle') {
      approach = isVi ? 'Trong tam giác, ba góc ghép lại thành một góc bẹt.' : 'The three angles in a triangle add up to a straight angle.';
      apply = isVi ? 'Cộng các góc đã biết, rồi lấy tổng ba góc trừ phần vừa cộng.' : 'Add the known angles, then subtract that sum from the total for a triangle.';
    } else if (q.questionType === 'symmetry') {
      approach = isVi ? 'Trục đối xứng chia hình thành hai nửa soi gương.' : 'A line of symmetry divides a shape into two mirror-image halves.';
      apply = isVi ? 'Thử lần lượt các đường đi qua hình; chỉ tính đường làm hai nửa khớp nhau.' : 'Test possible lines through the shape; count only those that make matching halves.';
    } else if (q.questionType === 'composite_area' || q.questionType === 'composite_area_olympiad') {
      approach = isVi ? 'Chia hình phức tạp thành hình quen thuộc hoặc lấy hình lớn trừ phần bị bỏ.' : 'Split the composite figure into familiar shapes, or subtract the missing part from a larger shape.';
      apply = isVi ? 'Đánh dấu các kích thước cần dùng, tính từng phần riêng rồi cộng hoặc trừ theo vùng tô.' : 'Mark the needed measurements, find each part separately, then add or subtract to match the shaded region.';
    } else if (q.questionType === 'multiple_choice' && ['count_squares','count_triangles','count_cubes_3d'].includes(q.shape)) {
      approach = isVi ? 'Đếm có thứ tự theo hàng, cỡ hình hoặc từng tầng để không đếm sót.' : 'Count systematically by rows, shape size, or layers so nothing is missed.';
      apply = q.shape === 'count_cubes_3d'
        ? (isVi ? 'Đếm từng cột và tính cả khối bị che ở dưới; sau đó cộng số khối của các cột.' : 'Count each stack, including hidden cubes underneath, then add the cubes in all stacks.')
        : (isVi ? 'Đếm hình nhỏ trước, rồi tìm các hình lớn ghép từ chúng; kiểm tra mỗi hình chỉ tính một lần.' : 'Count small shapes first, then larger shapes made from them; make sure each is counted once.');
    }
    if (window.resetProgressiveHint) window.resetProgressiveHint('p3');
    const p3HintBtn = document.getElementById('p3-hint-btn');
    if (p3HintBtn) p3HintBtn.onclick = () => window.showProgressiveHint && window.showProgressiveHint('p3', [approach, apply], revealGeoSolution);

    const grid = document.getElementById('p3-inputs');
    grid.innerHTML = '';
    
    const calcBtn = document.getElementById('p3-calc');
    
    if (false && q.questionType === 'multiple_choice') {
      // Deprecated MCQ path for numeric counting questions
    } else {
      calcBtn.style.display = 'block';
      
      let inputsToRender = q.inputs;
      const hasGAns = Array.isArray(inputsToRender) && inputsToRender.some(inp => inp && inp.id === 'g-ans');
      if (!hasGAns) {
        inputsToRender = [{ id: 'g-ans', labelKey: 'yourAnswer', value: '' }];
      }

      const isSingle = inputsToRender.length === 1 && inputsToRender[0].id === 'g-ans';
      
      if (isSingle) {
        // Ô nhập kết quả trực tiếp ngay dưới hình trong khung đề
        grid.style.display = 'flex';
        grid.style.gridTemplateColumns = '';
        grid.style.gap = '';
        grid.style.justifyContent = 'center';
        const unitStr = q.questionType === 'find_side' ? 'cm' : ((window.currentLang === 'vi' ? q.unitVi : q.unitEn) || q.unit || '');
        const isDecimal = String(q.answer).includes('.');
        const isVi = (window.currentLang || 'vi') === 'vi';
        let inlineLabel = isVi ? 'Đáp án =' : 'Answer =';
        if (q.questionType === 'area') inlineLabel = isVi ? 'Diện tích =' : 'Area =';
        else if (q.questionType === 'perimeter') inlineLabel = isVi ? 'Chu vi =' : 'Perimeter =';
        else if (q.questionType === 'find_side') inlineLabel = isVi ? 'Cạnh còn thiếu =' : 'Missing side =';
        else if (q.questionType === 'find_radius') inlineLabel = isVi ? 'Bán kính =' : 'Radius =';
        else if (q.questionType === 'angle') inlineLabel = isVi ? 'Góc =' : 'Angle =';
        else if (q.questionType === 'symmetry') inlineLabel = isVi ? 'Số trục =' : 'Axes =';
        else if (q.questionType === 'composite_area' || q.questionType === 'composite_area_olympiad') inlineLabel = isVi ? 'Phần tô =' : 'Shaded =';
        else if (q.shape === 'count_cubes_3d') inlineLabel = isVi ? 'Số khối =' : 'Cubes =';
        else if (q.questionType === 'counting' || q.questionType === 'multiple_choice' || q.shape === 'count_squares' || q.shape === 'count_triangles') inlineLabel = isVi ? 'Số hình =' : 'Count =';

        const wrapper = document.createElement('div');
        wrapper.className = 'input-group input-single geo-inline-answer';
        wrapper.innerHTML = `
          <label for="g-ans" class="geo-inline-label">${inlineLabel}</label>
          <div class="geo-inline-control">
            <input type="text" id="g-ans" class="geo-inline-input" inputmode="${isDecimal ? 'decimal' : 'numeric'}" enterkeyhint="done" value="" placeholder="?" autocomplete="off" aria-label="${inlineLabel} ${t('yourAnswer')}">
            ${unitStr ? `<span class="geo-unit-badge">${unitStr}</span>` : ''}
          </div>
        `;
        const inp = wrapper.querySelector('input');
        if (inp) {
          inp.addEventListener('keydown', e => {
            if (e.key === 'Enter' || e.keyCode === 13) {
              e.preventDefault();
              calculate();
            }
          });
          if (restore && restore.draftValue) inp.value = restore.draftValue;
          inp.disabled = state.answered;
          if (state.answered) inp.classList.add(state.lastCorrect ? 'correct' : 'wrong');
          inp.addEventListener('input', () => {
            inp.classList.remove('wrong');
            persistGeoResume();
          });
        }
        grid.appendChild(wrapper);
      } else {
        // Nhiều ô (find_side) – hiển thị theo grid
        grid.style.display = 'grid';
        grid.style.gridTemplateColumns = 'repeat(auto-fit, minmax(120px, 1fr))';
        grid.style.gap = '12px';
        grid.style.justifyContent = '';
        
        inputsToRender.forEach(inp => {
          const wrapper = document.createElement('div');
          wrapper.className = 'input-group';
          const isReadonly = inp.disabled ? 'readonly disabled' : '';
          const valAttr = (inp.value !== undefined && inp.value !== '') ? `value="${inp.value}"` : 'value=""';
          wrapper.innerHTML = `
            <label>${t(inp.labelKey)}</label>
            <input type="number" id="${inp.id}" step="0.1" ${valAttr} placeholder="?" ${isReadonly}>
          `;
          grid.appendChild(wrapper);
        });
      }

      // Focus vào ô đầu tiên (chỉ trên desktop / màn hình đủ cao)
      if (!window.shouldAutoFocusInput || window.shouldAutoFocusInput()) {
        setTimeout(() => {
          const firstInp = grid.querySelector('input:not([readonly])');
          if (firstInp) firstInp.focus();
        }, 100);
      }
    }

    if (state.answered) {
      if (state.lastCorrect) {
        let rKey = 'areaResult';
        if (q.questionType === 'perimeter') rKey = 'perimeter';
        if (q.questionType === 'find_side' || q.questionType === 'find_radius') rKey = 'correctAnswer';
        if (q.questionType === 'angle') rKey = 'angle';
        if (q.questionType === 'symmetry') rKey = 'symmetry';
        if (q.questionType === 'composite_area' || q.questionType === 'composite_area_olympiad') rKey = 'shadedRegion';
        const calcBtn = document.getElementById('p3-calc');
        if (calcBtn) calcBtn.style.display = 'none';
        document.querySelectorAll('#p3-inputs .choice-btn').forEach(b => {
          b.disabled = true;
          b.classList.add('disabled');
          const tVal = typeof q.answer === 'string' ? b.textContent : parseFloat(b.textContent);
          if (tVal === q.answer) b.classList.add('correct');
        });
        const ar = document.getElementById('p3-result');
        const nb = document.getElementById('p3-next');
        if (ar) {
          ar.className = 'area-result show';
          ar.innerHTML = `<div class="result-label">${t(rKey)}</div>
            <div class="result-value">${q.answer}</div>
            <div class="result-unit">${q.questionType === 'find_side' ? 'cm' : ((window.currentLang === 'vi' ? q.unitVi : q.unitEn) || q.unit || '')}</div>
            <div style="color:var(--success);font-weight:800;margin-top:8px;font-size:1.1rem">${t('correct')}</div>
            <div style="color:var(--text2);font-size:0.85rem;margin-top:4px">${q.formulaExpr || ''}</div>`;
        }
        if (nb) {
          nb.className = 'geo-next-btn show';
          nb.innerHTML = state.currentQ >= state.totalQ
            ? `<span class="inline-icon-label">${AppIcons.render('finish_flag', 'sm')}<span>${t('levelComplete')}</span></span>`
            : t('next') + ' →';
          nb.onclick = nextQuestion;
        }
      } else {
        revealGeoSolution({ silent: true });
      }
    } else {
      document.getElementById('p3-result').className = 'area-result';
      document.getElementById('p3-next').className = 'geo-next-btn';
    }
  }

  function drawShape(q) {
    const W = canvas.width, H = canvas.height;
    ctx.clearRect(0, 0, W, H);
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = '#1D4ED8';
    ctx.fillStyle = 'rgba(37, 99, 235, 0.12)';
    ctx.globalCompositeOperation = 'source-over';

    const pad = 40;
    const padX = 58;
    const padY = 36;

    function labelText(txt, x, y, color = '#B45309', align = 'center') {
      ctx.save();
      ctx.font = 'bold 14px Inter, sans-serif';
      ctx.fillStyle = color;
      ctx.textAlign = align;
      ctx.shadowColor = 'rgba(255,255,255,0.85)';
      ctx.shadowBlur = 6;
      const w = ctx.measureText(String(txt)).width;
      const margin = 6;
      let drawX = x;
      if (align === 'left') {
        if (drawX + w > W - margin) drawX = W - margin - w;
        if (drawX < margin) drawX = margin;
      } else if (align === 'right') {
        if (drawX - w < margin) drawX = margin + w;
        if (drawX > W - margin) drawX = W - margin;
      } else {
        if (drawX - w / 2 < margin) drawX = margin + w / 2;
        if (drawX + w / 2 > W - margin) drawX = W - margin - w / 2;
      }
      const drawY = Math.max(15, Math.min(H - 6, y));
      ctx.fillText(txt, drawX, drawY);
      ctx.restore();
    }

    if (q.shape === 'rect') {
      const maxW = W - padX*2, maxH = H - padY*2;
      const ratio = q.w / q.h;
      let drawW = maxW, drawH = maxW / ratio;
      if (drawH > maxH) { drawH = maxH; drawW = maxH * ratio; }
      
      const cx = (W - drawW) / 2;
      const cy = (H - drawH) / 2;

      ctx.fillStyle = 'rgba(37, 99, 235, 0.12)';
      ctx.strokeStyle = '#1D4ED8';
      ctx.beginPath();
      ctx.rect(cx, cy, drawW, drawH);
      ctx.fill();
      ctx.stroke();

      // Unit square grid on Easy / Medium for counting area (hide on find_side so height isn't leaked)
      if (q.questionType !== 'find_side' && (state.grade === 'easy' || state.grade === 'medium') && q.w > 1 && q.h > 1 && q.w <= 15 && q.h <= 15) {
        ctx.save();
        ctx.beginPath();
        ctx.rect(cx, cy, drawW, drawH);
        ctx.clip();
        ctx.strokeStyle = 'rgba(15,23,42,0.14)';
        ctx.lineWidth = 1;
        for (let i = 1; i < q.w; i++) {
          const gx = cx + (drawW / q.w) * i;
          ctx.beginPath(); ctx.moveTo(gx, cy); ctx.lineTo(gx, cy + drawH); ctx.stroke();
        }
        for (let j = 1; j < q.h; j++) {
          const gy = cy + (drawH / q.h) * j;
          ctx.beginPath(); ctx.moveTo(cx, gy); ctx.lineTo(cx + drawW, gy); ctx.stroke();
        }
        ctx.restore();
      }
      
      const isFindSide = q.questionType === 'find_side';
      const isSquare = q.isSquare === true;
      const lang = window.currentLang || 'vi';
      const labelW = (isFindSide && (q.targetSide === 'g-w' || isSquare)) ? '?' : (isSquare ? `${lang === 'vi' ? 'cạnh' : 'side'} = ${q.w} cm` : `${q.w} cm`);
      const labelH = (isFindSide && q.targetSide === 'g-h' && !isSquare) ? '?' : (isSquare ? null : `${q.h} cm`);
      labelText(labelW, cx + drawW/2, cy + drawH + 20, '#B45309');
      if (labelH !== null) labelText(labelH, cx - 6, cy + drawH/2 + 4, '#047857', 'right');
      
      // Vẽ diện tích / chu vi trong hình cho câu hỏi tìm cạnh
      if (isFindSide && (q.area !== undefined || q.perimeter !== undefined)) {
        ctx.save();
        ctx.font = 'bold 14px Inter, sans-serif';
        ctx.fillStyle = '#C2410C';
        ctx.textAlign = 'center';
        ctx.shadowColor = 'rgba(255,255,255,0.85)';
        ctx.shadowBlur = 8;
        const innerTxt = q.perimeter !== undefined ? `P = ${q.perimeter} cm` : `S = ${q.area} cm²`;
        ctx.fillText(innerTxt, cx + drawW/2, cy + drawH/2);
        ctx.restore();
      }
    } 
    else if (q.shape === 'tri') {
      ctx.fillStyle = 'rgba(37, 99, 235, 0.12)';
      ctx.strokeStyle = '#1D4ED8';
      ctx.beginPath();
      ctx.moveTo(W/2, pad);
      ctx.lineTo(pad, H-pad);
      ctx.lineTo(W-pad, H-pad);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Unit square grid inside triangle on Easy / Medium
      if ((state.grade === 'easy' || state.grade === 'medium') && q.b > 1 && q.h > 1 && q.b <= 15 && q.h <= 15) {
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(W/2, pad);
        ctx.lineTo(pad, H-pad);
        ctx.lineTo(W-pad, H-pad);
        ctx.closePath();
        ctx.clip();
        ctx.strokeStyle = 'rgba(15,23,42,0.14)';
        ctx.lineWidth = 1;
        const triW = W - 2 * pad, triH = H - 2 * pad;
        for (let i = 1; i < q.b; i++) {
          const gx = pad + (triW / q.b) * i;
          ctx.beginPath(); ctx.moveTo(gx, pad); ctx.lineTo(gx, H - pad); ctx.stroke();
        }
        for (let j = 1; j < q.h; j++) {
          const gy = pad + (triH / q.h) * j;
          ctx.beginPath(); ctx.moveTo(pad, gy); ctx.lineTo(W - pad, gy); ctx.stroke();
        }
        ctx.restore();
      }

      ctx.beginPath();
      ctx.setLineDash([5, 5]);
      ctx.strokeStyle = 'rgba(48,209,88,0.6)';
      ctx.moveTo(W/2, pad);
      ctx.lineTo(W/2, H-pad);
      ctx.stroke();
      ctx.setLineDash([]);
      
      const isFindSide = q.questionType === 'find_side';
      const labelB = (isFindSide && q.targetSide === 'g-b') ? 'b = ?' : `b = ${q.b} cm`;
      const labelHeight = (isFindSide && q.targetSide === 'g-h') ? 'h = ?' : `h = ${q.h} cm`;

      labelText(labelB, W/2, H - pad + 22, '#B45309');
      labelText(labelHeight, W/2 + 8, H/2 + 10, '#047857', 'left');
      
      // Vẽ diện tích trong hình cho câu hỏi tìm cạnh
      if (isFindSide && q.area !== undefined) {
        ctx.save();
        ctx.font = 'bold 13px Inter, sans-serif';
        ctx.fillStyle = '#C2410C';
        ctx.textAlign = 'center';
        ctx.shadowColor = 'rgba(255,255,255,0.85)';
        ctx.shadowBlur = 8;
        ctx.fillText(`S = ${q.area} cm²`, W/2, H/2 + 30);
        ctx.restore();
      }
    } 
    else if (q.shape === 'circle') {
      ctx.fillStyle = 'rgba(37, 99, 235, 0.12)';
      ctx.strokeStyle = '#1D4ED8';
      ctx.beginPath();
      ctx.arc(W/2, H/2, Math.min(W, H)/2 - pad, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Radius line
      ctx.beginPath();
      ctx.strokeStyle = '#047857';
      ctx.moveTo(W/2, H/2);
      ctx.lineTo(W/2 + (Math.min(W, H)/2 - pad), H/2);
      ctx.stroke();

      // Center point
      ctx.beginPath();
      ctx.arc(W/2, H/2, 3, 0, Math.PI*2);
      ctx.fillStyle = '#047857';
      ctx.fill();

      // Nếu là câu hỏi tìm bán kính (find_radius / multiple_choice) — Ẩn nhãn r, hiện diện tích
      if (q.questionType === 'find_radius' || q.questionType === 'multiple_choice') {
        // Hiện diện tích biết trước, ẩn bán kính
        const area = parseFloat((3.14 * q.r * q.r).toFixed(2));
        labelText(`S = ${area} cm²`, W/2, H/2 - 10, '#C2410C');
        labelText(`r = ?`, W/2 + (Math.min(W, H)/2 - pad)/2, H/2 - 8, '#FF375F');
      } else {
        labelText(`r = ${q.r} cm`, W/2 + (Math.min(W, H)/2 - pad)/2, H/2 - 8, '#047857');
      }
    }
    else if (q.shape === 'angle') {
      ctx.fillStyle = 'rgba(37, 99, 235, 0.12)';
      ctx.strokeStyle = '#1D4ED8';
      ctx.beginPath();
      ctx.moveTo(W/2, pad);
      ctx.lineTo(pad, H-pad);
      ctx.lineTo(W-pad, H-pad);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Unit square grid inside triangle on Easy / Medium
      if ((state.grade === 'easy' || state.grade === 'medium') && q.b > 1 && q.h > 1 && q.b <= 15 && q.h <= 15) {
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(W/2, pad);
        ctx.lineTo(pad, H-pad);
        ctx.lineTo(W-pad, H-pad);
        ctx.closePath();
        ctx.clip();
        ctx.strokeStyle = 'rgba(15,23,42,0.14)';
        ctx.lineWidth = 1;
        const triW = W - 2 * pad, triH = H - 2 * pad;
        for (let i = 1; i < q.b; i++) {
          const gx = pad + (triW / q.b) * i;
          ctx.beginPath(); ctx.moveTo(gx, pad); ctx.lineTo(gx, H - pad); ctx.stroke();
        }
        for (let j = 1; j < q.h; j++) {
          const gy = pad + (triH / q.h) * j;
          ctx.beginPath(); ctx.moveTo(pad, gy); ctx.lineTo(W - pad, gy); ctx.stroke();
        }
        ctx.restore();
      }
      labelText(`${q.a1}°`, pad + 15, H - pad - 8, '#B45309', 'left');
      labelText(`${q.a2}°`, W - pad - 15, H - pad - 8, '#B45309', 'right');
      labelText(`?`, W/2, pad + 22, '#047857');
    }
    else if (q.shape === 'symmetry') {
      ctx.fillStyle = 'rgba(37, 99, 235, 0.12)';
      ctx.strokeStyle = '#1D4ED8';
      ctx.beginPath();
      if (q.symType === 'square') { ctx.rect(pad + 20, pad, H-pad*2, H-pad*2); }
      else if (q.symType === 'rect') { ctx.rect(pad, pad+20, W-pad*2, H-pad*2-40); }
      else if (q.symType === 'eq_tri') {
        const side = Math.min(W - pad * 2 - 20, Math.round((H - pad * 2) / (Math.sqrt(3) / 2)));
        const hEq = side * Math.sqrt(3) / 2;
        const yBot = (H + hEq) / 2;
        const yTop = yBot - hEq;
        ctx.moveTo(W / 2, yTop);
        ctx.lineTo(W / 2 - side / 2, yBot);
        ctx.lineTo(W / 2 + side / 2, yBot);
      }
      else if (q.symType === 'iso_tri') { ctx.moveTo(W/2, pad); ctx.lineTo(pad+40, H-pad); ctx.lineTo(W-pad-40, H-pad); }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Unit square grid inside triangle on Easy / Medium
      if ((state.grade === 'easy' || state.grade === 'medium') && q.b > 1 && q.h > 1 && q.b <= 15 && q.h <= 15) {
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(W/2, pad);
        ctx.lineTo(pad, H-pad);
        ctx.lineTo(W-pad, H-pad);
        ctx.closePath();
        ctx.clip();
        ctx.strokeStyle = 'rgba(15,23,42,0.14)';
        ctx.lineWidth = 1;
        const triW = W - 2 * pad, triH = H - 2 * pad;
        for (let i = 1; i < q.b; i++) {
          const gx = pad + (triW / q.b) * i;
          ctx.beginPath(); ctx.moveTo(gx, pad); ctx.lineTo(gx, H - pad); ctx.stroke();
        }
        for (let j = 1; j < q.h; j++) {
          const gy = pad + (triH / q.h) * j;
          ctx.beginPath(); ctx.moveTo(pad, gy); ctx.lineTo(W - pad, gy); ctx.stroke();
        }
        ctx.restore();
      }
      labelText((window.currentLang === 'vi' ? q.symName : q.symNameEn), W/2, H - pad + 22, '#0F172A');
    }
    else if (q.shape === 'composite_annulus') {
      const R_max = Math.min(W, H)/2 - pad;
      const scale = R_max / q.r1;
      const r_outer = R_max;
      const r_inner = q.r2 * scale;
      
      ctx.fillStyle = 'rgba(94, 92, 230, 0.3)';
      ctx.strokeStyle = '#1D4ED8';
      ctx.beginPath();
      ctx.arc(W/2, H/2, r_outer, 0, Math.PI*2);
      ctx.fill();
      ctx.stroke();
      
      ctx.globalCompositeOperation = 'destination-out';
      ctx.beginPath();
      ctx.arc(W/2, H/2, r_inner, 0, Math.PI*2);
      ctx.fill();
      
      ctx.globalCompositeOperation = 'source-over';
      ctx.strokeStyle = '#1D4ED8';
      ctx.beginPath();
      ctx.arc(W/2, H/2, r_inner, 0, Math.PI*2);
      ctx.stroke();
      
      ctx.beginPath();
      ctx.arc(W/2, H/2, 3, 0, Math.PI*2);
      ctx.fillStyle = '#FFFFFF';
      ctx.fill();

      ctx.strokeStyle = '#B45309';
      ctx.beginPath();
      ctx.moveTo(W/2, H/2);
      ctx.lineTo(W/2 + r_outer, H/2);
      ctx.stroke();
      labelText(`R = ${q.r1}`, W/2 + r_outer/2, H/2 + 18, '#B45309');
      
      ctx.strokeStyle = '#047857';
      ctx.beginPath();
      ctx.moveTo(W/2, H/2);
      ctx.lineTo(W/2, H/2 - r_inner);
      ctx.stroke();
      labelText(`r = ${q.r2}`, W/2 - 8, H/2 - r_inner/2, '#047857', 'right');
    }
    else if (q.shape === 'composite_circle_square') {
      const sSize = H - pad*2;
      ctx.fillStyle = 'rgba(94, 92, 230, 0.3)'; 
      ctx.strokeStyle = '#1D4ED8';
      ctx.fillRect(W/2 - sSize/2, pad, sSize, sSize);
      ctx.strokeRect(W/2 - sSize/2, pad, sSize, sSize);
      
      ctx.globalCompositeOperation = 'destination-out';
      ctx.beginPath();
      ctx.arc(W/2, H/2, sSize/2, 0, Math.PI*2);
      ctx.fill();
      
      ctx.globalCompositeOperation = 'source-over';
      ctx.strokeStyle = '#1D4ED8';
      ctx.beginPath();
      ctx.arc(W/2, H/2, sSize/2, 0, Math.PI*2);
      ctx.stroke();
      
      ctx.strokeStyle = '#047857';
      ctx.beginPath();
      ctx.moveTo(W/2, H/2);
      ctx.lineTo(W/2 + sSize/2, H/2);
      ctx.stroke();

      labelText(`s = ${q.r * 2} cm`, W/2, H - pad + 22, '#B45309');
      labelText(`r = ${q.r} cm`, W/2 + 8, H/2 - 8, '#047857', 'left');
    }
    else if (q.shape === 'composite_rect_rect') {
      const px = 54, py = 38;
      ctx.fillStyle = 'rgba(94, 92, 230, 0.3)';
      ctx.strokeStyle = '#1D4ED8';
      ctx.fillRect(px, py, W-px*2, H-py*2);
      ctx.strokeRect(px, py, W-px*2, H-py*2);
      
      ctx.globalCompositeOperation = 'destination-out';
      ctx.fillRect(px+36, py+30, W-(px+36)*2, H-(py+30)*2);
      
      ctx.globalCompositeOperation = 'source-over';
      ctx.strokeStyle = '#1D4ED8';
      ctx.strokeRect(px+36, py+30, W-(px+36)*2, H-(py+30)*2);
      
      // Outer rect dimensions
      labelText(`${q.w1} cm`, W/2, py - 10, '#B45309');
      labelText(`${q.h1} cm`, px - 6, H/2 + 4, '#047857', 'right');
      
      // Inner rect dimensions
      labelText(`${q.w2} cm`, W/2, H - (py+30) - 8, '#B45309');
      labelText(`${q.h2} cm`, W - (px+36) + 6, H/2 + 4, '#047857', 'left');
    }
    else if (q.shape === 'composite_l_shape') {
      const ow = W - padX * 2, oh = H - padY * 2;
      const cw = Math.round(ow * (q.w2 / q.w1));
      const ch = Math.round(oh * (q.h2 / q.h1));
      ctx.beginPath();
      ctx.moveTo(padX, padY);
      ctx.lineTo(padX + ow - cw, padY);
      ctx.lineTo(padX + ow - cw, padY + ch);
      ctx.lineTo(padX + ow, padY + ch);
      ctx.lineTo(padX + ow, padY + oh);
      ctx.lineTo(padX, padY + oh);
      ctx.closePath();
      ctx.fillStyle = 'rgba(37, 99, 235, 0.22)';
      ctx.fill();
      ctx.strokeStyle = '#1D4ED8';
      ctx.lineWidth = 2.5;
      ctx.stroke();

      ctx.save();
      ctx.setLineDash([5, 4]);
      ctx.strokeStyle = '#94A3B8';
      ctx.strokeRect(padX + ow - cw, padY, cw, ch);
      ctx.restore();

      labelText(`${q.w1} cm`, padX + ow / 2, padY + oh + 20, '#B45309');
      labelText(`${q.h1} cm`, padX - 6, padY + oh / 2 + 4, '#047857', 'right');
      labelText(`${q.w2} cm`, padX + ow - cw / 2, padY - 10, '#DC2626');
      labelText(`${q.h2} cm`, padX + ow + 6, padY + ch / 2 + 4, '#DC2626', 'left');
    }
    else if (q.shape === 'composite_t_shape') {
      const topW = W - padX * 2;
      const topH = 44;
      const stemW = Math.max(44, Math.round(topW * (q.w2 / q.w1)));
      const stemH = H - padY * 2 - topH;
      const stemX = padX + (topW - stemW) / 2;

      ctx.beginPath();
      ctx.rect(padX, padY, topW, topH);
      ctx.rect(stemX, padY + topH, stemW, stemH);
      ctx.fillStyle = 'rgba(37, 99, 235, 0.22)';
      ctx.fill();
      ctx.strokeStyle = '#1D4ED8';
      ctx.lineWidth = 2.5;
      ctx.stroke();

      labelText(`${q.w1} cm`, padX + topW / 2, padY - 10, '#B45309');
      labelText(`${q.h1} cm`, padX - 6, padY + topH / 2 + 4, '#047857', 'right');
      labelText(`${q.w2} cm`, padX + topW / 2, padY + topH + stemH + 20, '#B45309');
      labelText(`${q.h2} cm`, stemX + stemW + 8, padY + topH + stemH / 2 + 4, '#047857', 'left');
    }
    else if (q.shape === 'count_cubes_3d') {
      const grid = q.cubeGrid || [[2,1],[1,1]];
      const rows = grid.length;
      const cols = grid[0].length;
      let dx = 22, dy = 11, dz = 22;
      // Compute vertical bounds with base originY = 0 to scale/center if tall (e.g. height 4)
      let minRelY = Infinity, maxRelY = -Infinity;
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const h = grid[r][c] || 0;
          if (h <= 0) continue;
          const relBase = -(rows - 1 - r + cols - 1 - c) * dy;
          const relTop = relBase - (h - 1) * dz - dz - 2 * dy;
          if (relTop < minRelY) minRelY = relTop;
          if (relBase > maxRelY) maxRelY = relBase;
        }
      }
      const totalH = maxRelY - minRelY;
      if (totalH > H - 24) {
        const scale = (H - 24) / totalH;
        dx *= scale; dy *= scale; dz *= scale;
        minRelY *= scale; maxRelY *= scale;
      }
      const originX = W / 2 - ((cols - rows) * dx) / 2;
      const originY = (H - (maxRelY - minRelY)) / 2 - minRelY;

      function drawIsoCube(x, y) {
        // Top face
        ctx.beginPath();
        ctx.moveTo(x, y - dz);
        ctx.lineTo(x + dx, y - dz - dy);
        ctx.lineTo(x, y - dz - 2 * dy);
        ctx.lineTo(x - dx, y - dz - dy);
        ctx.closePath();
        ctx.fillStyle = '#93C5FD';
        ctx.fill();
        ctx.strokeStyle = '#1E3A8A';
        ctx.lineWidth = 1.5;
        ctx.stroke();

        // Left face
        ctx.beginPath();
        ctx.moveTo(x - dx, y - dz - dy);
        ctx.lineTo(x, y - dz);
        ctx.lineTo(x, y);
        ctx.lineTo(x - dx, y - dy);
        ctx.closePath();
        ctx.fillStyle = '#60A5FA';
        ctx.fill();
        ctx.stroke();

        // Right face
        ctx.beginPath();
        ctx.moveTo(x, y - dz);
        ctx.lineTo(x + dx, y - dz - dy);
        ctx.lineTo(x + dx, y - dy);
        ctx.lineTo(x, y);
        ctx.closePath();
        ctx.fillStyle = '#2563EB';
        ctx.fill();
        ctx.stroke();
      }

      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const h = grid[r][c] || 0;
          const isoX = originX + (c - r) * dx;
          const isoY = originY - (rows - 1 - r + cols - 1 - c) * dy;
          for (let z = 0; z < h; z++) {
            drawIsoCube(isoX, isoY - z * dz);
          }
        }
      }
    }
    else if (q.shape === 'composite_tri_rect') {
      ctx.fillStyle = 'rgba(94, 92, 230, 0.3)';
      ctx.strokeStyle = '#1D4ED8';
      ctx.fillRect(padX, padY, W-padX*2, H-padY*2);
      ctx.strokeRect(padX, padY, W-padX*2, H-padY*2);
      
      ctx.beginPath();
      ctx.moveTo(padX, padY);
      ctx.lineTo(padX, H-padY);
      ctx.lineTo(W-padX, H-padY);
      ctx.closePath();
      ctx.fillStyle = 'rgba(255,255,255,0.85)';
      ctx.fill();
      ctx.stroke();
      
      // Rect dimensions
      labelText(`${q.w} cm`, W/2, padY - 10, '#B45309');
      labelText(`${q.h} cm`, padX - 6, H/2 + 4, '#047857', 'right');
    }
    else if (q.shape === 'count_squares') {
      const n = q.gridSize;
      const s = Math.min(W, H) - pad*2;
      const cell = s / n;
      const startX = (W - s)/2, startY = (H - s)/2;
      ctx.strokeStyle = '#1D4ED8';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      for(let i=0; i<=n; i++) {
        ctx.moveTo(startX, startY + i*cell); ctx.lineTo(startX + s, startY + i*cell);
        ctx.moveTo(startX + i*cell, startY); ctx.lineTo(startX + i*cell, startY + s);
      }
      ctx.stroke();
    }
    else if (q.shape === 'count_triangles') {
      const s = Math.min(W, H) - pad*2;
      const cx = W/2, cy = H/2 - 10;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      if (q.type === 'square_diag') {
        ctx.strokeStyle = '#1D4ED8';
        ctx.rect(cx - s/2, cy - s/2, s, s);
        ctx.moveTo(cx - s/2, cy - s/2); ctx.lineTo(cx + s/2, cy + s/2);
        ctx.moveTo(cx + s/2, cy - s/2); ctx.lineTo(cx - s/2, cy + s/2);
        ctx.stroke();
        labelText((window.currentLang === 'vi' ? 'Hình vuông + 2 đường chéo' : 'Square + 2 Diagonals'), W/2, H - pad + 22, '#1D4ED8');
        labelText((window.currentLang === 'vi' ? 'Có bao nhiêu tam giác?' : 'How many triangles?'), W/2, pad - 10, '#B45309');
      } else if (q.type === 'star') {
        // Ngôi sao 5 cánh (pentagram) vẽ đầy đủ 5 đường chéo cắt nhau -> tạo đúng 10 tam giác
        const outR = s/2;
        ctx.strokeStyle = '#1D4ED8';
        const pts = [];
        for (let i = 0; i < 5; i++) {
          const a = Math.PI/2 - (i * 2 * Math.PI / 5);
          pts.push([cx + outR * Math.cos(a), cy - outR * Math.sin(a)]);
        }
        const order = [0, 2, 4, 1, 3, 0];
        order.forEach((idx, k) => {
          ctx[k === 0 ? 'moveTo' : 'lineTo'](pts[idx][0], pts[idx][1]);
        });
        ctx.stroke();
        labelText((window.currentLang === 'vi' ? 'Ngôi sao 5 cánh' : '5-Pointed Star'), W/2, pad - 10, '#1D4ED8');
        labelText((window.currentLang === 'vi' ? 'Có bao nhiêu tam giác?' : 'How many triangles?'), W/2, H - pad + 22, '#B45309');
      } else if (q.type === 'star6') {
        // Ngôi sao 6 cánh (David star / hexagram): 2 tam giác đều giao nhau
        const R = s/2;
        ctx.strokeStyle = '#1D4ED8';
        ctx.beginPath();
        // Tam giác thứ nhất (hướng lên)
        for(let i=0; i<3; i++) {
          const a = Math.PI/2 - (i*2*Math.PI/3);
          ctx[i===0?'moveTo':'lineTo'](cx + R*Math.cos(a), cy - R*Math.sin(a));
        }
        ctx.closePath();
        ctx.stroke();
        ctx.beginPath();
        // Tam giác thứ hai (hướng xuống)
        for(let i=0; i<3; i++) {
          const a = -Math.PI/2 - (i*2*Math.PI/3);
          ctx[i===0?'moveTo':'lineTo'](cx + R*Math.cos(a), cy - R*Math.sin(a));
        }
        ctx.closePath();
        ctx.stroke();
        labelText((window.currentLang === 'vi' ? '⬟ Ngôi sao 6 cánh' : '⬟ 6-Pointed Star'), W/2, pad - 10, '#1D4ED8');
        labelText((window.currentLang === 'vi' ? 'Có bao nhiêu tam giác?' : 'How many triangles?'), W/2, H - pad + 22, '#B45309');
      }
    }
    else if (q.shape === 'cut_assemble') {
      const cx = W/2, cy = H/2 - 20;
      ctx.fillStyle = 'rgba(37, 99, 235, 0.12)';
      ctx.strokeStyle = '#1D4ED8';
      ctx.beginPath(); ctx.moveTo(cx-40, cy-40); ctx.lineTo(cx+40, cy-40); ctx.lineTo(cx+40, cy+40); ctx.lineTo(cx, cy+40); ctx.lineTo(cx, cy); ctx.lineTo(cx-40, cy); ctx.closePath(); ctx.fill(); ctx.stroke();
      
      const px = W/2 - 60, py = H - 30;
      labelText('A', px-40, py, '#B45309'); ctx.strokeRect(px-30, py-15, 20, 20);
      labelText('B', px+20, py, '#B45309'); ctx.beginPath(); ctx.moveTo(px+30,py-15); ctx.lineTo(px+50,py-15); ctx.lineTo(px+50,py+5); ctx.lineTo(px+30,py+5); ctx.closePath(); ctx.fill(); ctx.stroke();
      labelText('C', px+80, py, '#B45309'); ctx.beginPath(); ctx.moveTo(px+90,py+5); ctx.lineTo(px+110,py+5); ctx.lineTo(px+100,py-15); ctx.closePath(); ctx.stroke();
    }
    else if (q.shape === 'geo_pattern') {
      const cx = W/2, cy = H/2 - 10;
      const r = 25;
      ctx.strokeStyle = '#1D4ED8';
      const drawPoly = (n, x, y) => {
        ctx.beginPath();
        for(let i=0; i<n; i++) {
          const a = Math.PI/2 - (i*2*Math.PI/n);
          ctx[i===0?'moveTo':'lineTo'](x + r*Math.cos(a), y - r*Math.sin(a));
        }
        ctx.closePath(); ctx.stroke();
      };
      drawPoly(3, cx - 80, cy);
      labelText('→', cx - 40, cy + 5, '#0F172A');
      drawPoly(4, cx, cy);
      labelText('→', cx + 40, cy + 5, '#0F172A');
      if (q.answer === 6) { drawPoly(5, cx + 80, cy); labelText('→ ?', cx + 115, cy + 5, '#FF375F'); }
      else { drawPoly(6, cx + 80, cy); labelText('→ ?', cx + 115, cy + 5, '#FF375F'); }
    }
    else if (q.shape === 'square_corner_gaps') {
      const s = H - pad*2 - 20;
      const cx = W/2, cy = H/2 - 10;
      ctx.fillStyle = 'rgba(94, 92, 230, 0.3)';
      ctx.fillRect(cx - s/2, cy - s/2, s, s);
      ctx.globalCompositeOperation = 'destination-out';
      ctx.beginPath();
      ctx.arc(cx, cy, s/2, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalCompositeOperation = 'source-over';
      ctx.strokeStyle = '#1D4ED8';
      ctx.strokeRect(cx - s/2, cy - s/2, s, s);
      ctx.beginPath();
      ctx.arc(cx, cy, s/2, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.strokeStyle = '#047857';
      ctx.moveTo(cx - s/2, cy);
      ctx.lineTo(cx + s/2, cy);
      ctx.stroke();
      labelText(`s = ${q.s} cm`, cx, cy + s/2 + 22, '#B45309');
    }
    else if (q.shape === 'overlapping_squares') {
      const s = H - pad*2 - 20;
      const cx = W/2, cy = H/2 - 10;
      ctx.strokeStyle = '#1D4ED8';
      ctx.strokeRect(cx - s/2, cy - s/2, s, s);
      ctx.save();
      ctx.beginPath();
      ctx.rect(cx - s/2, cy - s/2, s, s);
      ctx.clip();
      ctx.translate(cx, cy);
      ctx.rotate(20 * Math.PI / 180);
      ctx.fillStyle = 'rgba(94, 92, 230, 0.3)';
      ctx.fillRect(0, 0, s, s);
      ctx.restore();
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(20 * Math.PI / 180);
      ctx.strokeStyle = '#1D4ED8';
      ctx.strokeRect(0, 0, s, s);
      ctx.restore();
      labelText(`s = ${q.s} cm`, cx, cy + s/2 + 22, '#B45309');
    }
    else if (q.shape === 'leaf_in_square') {
      const s = H - pad*2 - 20;
      const cx = W/2, cy = H/2 - 10;
      const x0 = cx - s/2, y0 = cy + s/2; // bottom-left corner
      const x1 = cx + s/2, y1 = cy - s/2; // opposite top-right corner
      ctx.strokeStyle = '#1D4ED8';
      ctx.strokeRect(cx - s/2, cy - s/2, s, s);
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(x0, y0);
      ctx.arc(x0, y0, s, 0, -Math.PI/2, true);
      ctx.closePath();
      ctx.clip();
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.arc(x1, y1, s, Math.PI/2, Math.PI);
      ctx.closePath();
      ctx.fillStyle = 'rgba(94, 92, 230, 0.3)';
      ctx.fill();
      ctx.restore();
      ctx.beginPath();
      ctx.arc(x0, y0, s, 0, -Math.PI/2, true);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(x1, y1, s, Math.PI/2, Math.PI);
      ctx.stroke();
      labelText(`s = ${q.s} cm`, cx, cy + s/2 + 22, '#B45309');
    }
    else if (q.shape === 'lunes_of_hippocrates') {
      const s = H - pad*2 - 20;
      const cx = W/2, cy = H/2 + 10;
      const xA = cx - s/2, yA = cy;
      const xB = cx + s/2, yB = cy;
      const xC = cx, yC = cy - s/2;
      ctx.fillStyle = 'rgba(94, 92, 230, 0.3)';
      const midAC_x = (xA + xC)/2, midAC_y = (yA + yC)/2;
      const r_leg = s / (2 * Math.sqrt(2));
      ctx.beginPath();
      ctx.arc(midAC_x, midAC_y, r_leg, Math.PI * 0.75, Math.PI * 1.75);
      ctx.fill();
      const midBC_x = (xB + xC)/2, midBC_y = (yB + yC)/2;
      ctx.beginPath();
      ctx.arc(midBC_x, midBC_y, r_leg, Math.PI * 1.25, Math.PI * 0.25);
      ctx.fill();
      ctx.globalCompositeOperation = 'destination-out';
      ctx.beginPath();
      ctx.arc(cx, cy, s/2, Math.PI, 0);
      ctx.fill();
      ctx.globalCompositeOperation = 'source-over';
      ctx.fillStyle = 'rgba(255, 255, 255, 0.1)';
      ctx.strokeStyle = '#1D4ED8';
      ctx.beginPath();
      ctx.moveTo(xA, yA);
      ctx.lineTo(xC, yC);
      ctx.lineTo(xB, yB);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Unit square grid inside triangle on Easy / Medium
      if ((state.grade === 'easy' || state.grade === 'medium') && q.b > 1 && q.h > 1 && q.b <= 15 && q.h <= 15) {
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(W/2, pad);
        ctx.lineTo(pad, H-pad);
        ctx.lineTo(W-pad, H-pad);
        ctx.closePath();
        ctx.clip();
        ctx.strokeStyle = 'rgba(15,23,42,0.14)';
        ctx.lineWidth = 1;
        const triW = W - 2 * pad, triH = H - 2 * pad;
        for (let i = 1; i < q.b; i++) {
          const gx = pad + (triW / q.b) * i;
          ctx.beginPath(); ctx.moveTo(gx, pad); ctx.lineTo(gx, H - pad); ctx.stroke();
        }
        for (let j = 1; j < q.h; j++) {
          const gy = pad + (triH / q.h) * j;
          ctx.beginPath(); ctx.moveTo(pad, gy); ctx.lineTo(W - pad, gy); ctx.stroke();
        }
        ctx.restore();
      }
      ctx.beginPath();
      ctx.arc(midAC_x, midAC_y, r_leg, Math.PI * 0.75, Math.PI * 1.75);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(midBC_x, midBC_y, r_leg, Math.PI * 1.25, Math.PI * 0.25);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(cx, cy, s/2, Math.PI, 0);
      ctx.stroke();
      labelText(`a = ${q.a} cm`, cx - s/4 - 12, cy - s/4 - 12, '#B45309', 'right');
    }
    else if (q.shape === 'quarter_minus_semicircle') {
      const s = H - pad*2 - 20;
      const cx = W/2, cy = H/2 - 10;
      const x0 = cx - s/2, y0 = cy + s/2;
      ctx.strokeStyle = 'rgba(124, 122, 255, 0.2)';
      ctx.setLineDash([4, 4]);
      ctx.strokeRect(cx - s/2, cy - s/2, s, s);
      ctx.setLineDash([]);
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(x0, y0);
      ctx.arc(x0, y0, s, 0, -Math.PI/2, true);
      ctx.closePath();
      ctx.clip();
      ctx.fillStyle = 'rgba(94, 92, 230, 0.3)';
      ctx.fillRect(cx - s/2, cy - s/2, s, s);
      ctx.globalCompositeOperation = 'destination-out';
      ctx.beginPath();
      ctx.arc(cx, cy + s/2, s/2, Math.PI, 0);
      ctx.fill();
      ctx.restore();
      ctx.globalCompositeOperation = 'source-over';
      ctx.strokeStyle = '#1D4ED8';
      ctx.beginPath();
      ctx.arc(x0, y0, s, 0, -Math.PI/2, true);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(cx, cy + s/2, s/2, Math.PI, 0);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(x0, y0);
      ctx.lineTo(x0, cy - s/2);
      ctx.moveTo(x0, y0);
      ctx.lineTo(cx + s/2, y0);
      ctx.stroke();
      labelText(`s = ${q.s} cm`, cx, cy + s/2 + 22, '#B45309');
    }
    else if (q.shape === 'right_triangle_inscribed_circle') {
      const xA = pad, yA = H - pad - 20;
      const xB = W - pad, yB = H - pad - 20;
      const xC = pad, yC = pad;
      const b = xB - xA;
      const a = yA - yC;
      const c = Math.sqrt(a*a + b*b);
      const r = (a + b - c)/2;
      const in_x = xA + r;
      const in_y = yA - r;
      ctx.fillStyle = 'rgba(94, 92, 230, 0.3)';
      ctx.beginPath();
      ctx.moveTo(xA, yA);
      ctx.lineTo(xC, yC);
      ctx.lineTo(xB, yB);
      ctx.closePath();
      ctx.fill();
      ctx.globalCompositeOperation = 'destination-out';
      ctx.beginPath();
      ctx.arc(in_x, in_y, r, 0, Math.PI*2);
      ctx.fill();
      ctx.globalCompositeOperation = 'source-over';
      ctx.strokeStyle = '#1D4ED8';
      ctx.beginPath();
      ctx.moveTo(xA, yA);
      ctx.lineTo(xC, yC);
      ctx.lineTo(xB, yB);
      ctx.closePath();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(in_x, in_y, r, 0, Math.PI*2);
      ctx.stroke();
      ctx.beginPath();
      ctx.strokeStyle = '#047857';
      ctx.moveTo(in_x, in_y);
      ctx.lineTo(in_x, yA);
      ctx.stroke();
      labelText(`a = ${q.a} cm`, pad + 38, (yA+yC)/2, '#047857', 'left');
      labelText(`b = ${q.b} cm`, (xA+xB)/2, yA + 22, '#B45309');
      labelText(`c = ${q.c} cm`, (xB+xC)/2 + 20, (yB+yC)/2 - 10, '#B45309', 'left');
      labelText(`r = ?`, in_x + 8, in_y + r/2, '#047857', 'left');
    }
  }

  function revealGeoSolution(opts = {}) {
    state.answered = true;
    if (!opts.silent && window.playVoiceClip) window.playVoiceClip(opts.voiceGroup || 'solution');
    state.lastCorrect = false;
    const q = state.question;
    const ar = document.getElementById('p3-result');
    const calcBtn = document.getElementById('p3-calc');
    const ansEl = document.getElementById('g-ans');
    const nb = document.getElementById('p3-next');
    const lang = window.currentLang || 'vi';
    const formulaHint = lang === 'vi' ? (q.formulaVi || '') : (q.formulaEn || '');

    document.querySelectorAll('#p3-inputs .choice-btn').forEach(b => {
      b.disabled = true;
      b.classList.add('disabled');
      const tVal = typeof q.answer === 'string' ? b.textContent : parseFloat(b.textContent);
      if (tVal === q.answer) b.classList.add('correct');
    });
    if (calcBtn) calcBtn.style.display = 'none';
    if (ansEl) {
      ansEl.disabled = true;
      ansEl.classList.remove('wrong');
      ansEl.classList.add('correct');
    }
    persistGeoResume();

    ar.className = 'area-result show';
    ar.innerHTML = `<div class="result-label">${t('solutionLabel')}</div>
      <div class="result-value" style="color:var(--success)">${q.answer} ${q.questionType === 'find_side' ? 'cm' : ((window.currentLang === 'vi' ? q.unitVi : q.unitEn) || q.unit || '')}</div>
      ${formulaHint ? `<div style="color:var(--text2);font-size:0.85rem;margin-top:6px">${formulaHint}</div>` : ''}
      <div style="color:var(--text2);font-size:0.85rem;margin-top:4px">${q.formulaExpr || ''}</div>`;

    nb.className = 'geo-next-btn show';
    nb.innerHTML = state.currentQ >= state.totalQ
      ? `<span class="inline-icon-label">${AppIcons.render('finish_flag', 'sm')}<span>${t('levelComplete')}</span></span>`
      : t('continueBtn') + ' →';
    nb.onclick = nextQuestion;
  }

  let _submitting = false;
  function calculate(userChoice = null, btn = null) {
    if (state.answered || _submitting) return;
    _submitting = true;
    try {
      const q = state.question;
      let userAnswer = userChoice;

      if (userAnswer === null) {
        const ansEl = document.getElementById('g-ans');
        if (ansEl) {
          const parsed = window.parseTakamyNumber
            ? window.parseTakamyNumber(ansEl.value, q.answer)
            : { ok: ansEl.value.trim() !== '' && !isNaN(parseFloat(ansEl.value)), value: parseFloat(ansEl.value) };
          if (!parsed.ok) return showInputError();
          userAnswer = parsed.value;
        }
      }

      if (userAnswer === null || (typeof userAnswer === 'number' && isNaN(userAnswer))) return showInputError();

      const isCorrect = typeof userAnswer === 'string' ? userAnswer === q.answer : Math.abs(userAnswer - q.answer) <= 0.006;

      const ar = document.getElementById('p3-result');
      ar.className = 'area-result show';

      const calcBtn = document.getElementById('p3-calc');
      const ansEl = document.getElementById('g-ans');
      const nb = document.getElementById('p3-next');

      let rKey = 'areaResult';
      if (q.questionType === 'perimeter') rKey = 'perimeter';
      if (q.questionType === 'find_side' || q.questionType === 'find_radius') rKey = 'correctAnswer';
      if (q.questionType === 'angle') rKey = 'angle';
      if (q.questionType === 'symmetry') rKey = 'symmetry';
      if (q.questionType === 'composite_area' || q.questionType === 'composite_area_olympiad') rKey = 'shadedRegion';

      if (isCorrect) {
        state.answered = true;
        state.lastCorrect = true;
        if (btn) {
          btn.classList.add('correct');
          document.querySelectorAll('#p3-inputs .choice-btn').forEach(b => {
            b.disabled = true;
            b.classList.add('disabled');
          });
        }
        if (calcBtn) calcBtn.style.display = 'none';
        if (ansEl) {
          ansEl.disabled = true;
          ansEl.classList.remove('wrong');
          ansEl.classList.add('correct');
        }

        state.streak++;
        if (window.playVoiceClip) {
          const isStreak = state.streak === 3 || state.streak === 5 || (state.streak > 5 && state.streak % 2 === 1);
          window.playVoiceClip(isStreak ? 'streak' : 'correct');
        }
        state.correctCount = (state.correctCount || 0) + 1;
        if ((state.attempts || 0) === 0) state.firstTryCorrect = (state.firstTryCorrect || 0) + 1;
        else if (state.attempts === 1) state.afterHintCorrect = (state.afterHintCorrect || 0) + 1;
        state.performanceStreak++;
        state.score += 10 + (state.streak > 2 ? 5 : 0);
        document.getElementById('p3-score').textContent = state.score;
        persistGeoResume();
        
        ar.innerHTML = `<div class="result-label">${t(rKey)}</div>
          <div class="result-value">${q.answer}</div>
          <div class="result-unit">${q.questionType === 'find_side' ? 'cm' : ((window.currentLang === 'vi' ? q.unitVi : q.unitEn) || q.unit || '')}</div>
          <div style="color:var(--success);font-weight:800;margin-top:8px;font-size:1.1rem">${t('correct')}</div>
          <div style="color:var(--text2);font-size:0.85rem;margin-top:4px">${q.formulaExpr}</div>`;
        showConfetti();

        nb.className = 'geo-next-btn show';
        nb.innerHTML = state.currentQ >= state.totalQ
          ? `<span class="inline-icon-label">${AppIcons.render('finish_flag', 'sm')}<span>${t('levelComplete')}</span></span>`
          : t('next') + ' →';
        nb.onclick = nextQuestion;
      } else {
        state.attempts = (state.attempts || 0) + 1;
        if (btn) {
          btn.classList.add('wrong', 'disabled');
          btn.disabled = true;
        }
        if (state.performanceStreak > 0) state.performanceStreak = 0;
        state.performanceStreak--; state.streak = 0;

        if (state.attempts === 1) {
          if (window.playVoiceClip) window.playVoiceClip('wrong');
          persistGeoResume();
          if (ansEl) {
            ansEl.disabled = false;
            ansEl.classList.remove('correct');
            ansEl.classList.add('wrong');
            if (!window.shouldAutoFocusInput || window.shouldAutoFocusInput()) ansEl.focus();
          }
          if (calcBtn) calcBtn.style.display = '';
          const lang = window.currentLang || 'vi';
          ar.innerHTML = `<div class="result-label">${t('yourAnswer')}</div>
            <div class="result-value" style="color:var(--error)">${userAnswer}</div>
            <div style="color:var(--error);font-weight:800;margin-top:8px">${t('wrong')}</div>
            <div style="color:var(--text2);font-size:0.85rem;margin-top:4px">${lang === 'vi' ? 'Con thử xem lại dữ kiện và phép tính nhé.' : 'Review the given measurements and your calculation, then try again.'}</div>`;
          nb.className = 'geo-next-btn';
        } else {
          revealGeoSolution({ voiceGroup: 'second_wrong' });
        }
      }
    } finally {
      _submitting = false;
    }
  }

  function showInputError() {
    const ar = document.getElementById('p3-result');
    ar.className = 'area-result show';
    ar.innerHTML = `<div class="inline-icon-label" style="color:var(--warning);font-weight:700">${AppIcons.render('warning', 'sm')}<span>${window.currentLang === 'vi' ? 'Hãy nhập đủ các giá trị!' : 'Please fill in all values!'}</span></div>`;
    setTimeout(() => { ar.className = 'area-result'; }, 2000);
  }

  return { start, calculate, setShape };
})();
