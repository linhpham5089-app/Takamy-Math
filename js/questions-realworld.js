// ============================================================
// questions-realworld.js – Real-World Math Questions
// 6 topics: Tiền, Thời gian, Lịch, Đo lường, Tuổi, Chuyển động
// ============================================================

window.RealWorldQuestions = (() => {
  function rnd(min, max) { return Math.floor(Math.random() * (max - min + 1)) + min; }
  function generateOptions(correct, candidates, allowZero = false) {
    const s = new Set([correct]);
    for (const c of candidates) {
      if (s.size >= 4) break;
      if ((allowZero ? c >= 0 : c > 0) && c !== correct) s.add(c);
    }
    let step = 1;
    while (s.size < 4) {
      const cand = correct + step;
      if (allowZero ? cand >= 0 : cand > 0) s.add(cand);
      step++;
    }
    return Array.from(s).sort(() => Math.random() - 0.5);
  }

  // ── MONEY (Tiền) ─────────────────────────────────────────────
  function buildMoney() {
    const q = [];

    // Easy: simple prices, change
    for (let i = 0; i < 20; i++) {
      const price = rnd(1, 9) * 1000 + rnd(0, 9) * 100;
      const pay   = Math.ceil(price / 5000) * 5000;
      const change = pay - price;
      const wrongChoices = [change + 500, change + 1000, change + 1500, change + 2000];
      if (change >= 500) wrongChoices.push(change - 500);
      const choices = [change, ...wrongChoices].slice(0, 4).sort(() => Math.random() - 0.5);
      q.push({
        topic: 'money',
        difficulty: 'easy',
        skill: 'money_change', levelBand: [1, 4],
        questionVi: `Một quyển sách giá ${price.toLocaleString('vi')}đ. Bạn đưa ${pay.toLocaleString('vi')}đ. Bạn được thối lại bao nhiêu?`,
        questionEn: `A book costs ${price.toLocaleString('en-US')} VND. You pay ${pay.toLocaleString('en-US')} VND. How much change do you get?`,
        answer: change,
        unitVi: 'đ',
        unitEn: ' VND',
        choices: choices,
        explanationVi: `${pay.toLocaleString('vi-VN')}đ - ${price.toLocaleString('vi-VN')}đ = ${change.toLocaleString('vi-VN')}đ`,
        explanationEn: `${pay.toLocaleString('en-US')} VND - ${price.toLocaleString('en-US')} VND = ${change.toLocaleString('en-US')} VND`,
        answerType: 'multiple_choice'
      });
    }

    for (let i = 0; i < 20; i++) {
      const p1 = rnd(1, 5) * 5000, p2 = rnd(1, 5) * 5000;
      const total = p1 + p2;
      q.push({
        topic: 'money', difficulty: 'easy',
        questionVi: `Một chiếc bút giá ${p1.toLocaleString('vi-VN')}đ và một quyển vở giá ${p2.toLocaleString('vi-VN')}đ. Tổng cộng phải trả bao nhiêu?`,
        questionEn: `A pen costs ${p1.toLocaleString('en-US')} VND and a notebook costs ${p2.toLocaleString('en-US')} VND. What is the total?`,
        answer: total, unitVi: 'đ', unitEn: ' VND',
        choices: [total, total - 5000, total + 5000, total + 10000].sort(() => Math.random() - 0.5),
        explanationVi: `${p1.toLocaleString('vi-VN')}đ + ${p2.toLocaleString('vi-VN')}đ = ${total.toLocaleString('vi-VN')}đ`,
        explanationEn: `${p1.toLocaleString('en-US')} VND + ${p2.toLocaleString('en-US')} VND = ${total.toLocaleString('en-US')} VND`,
        answerType: 'multiple_choice'
      });
    }

    // Medium: percentages, discounts
    for (let i = 0; i < 15; i++) {
      const original = rnd(2, 20) * 10000;
      const discount = [10, 20, 25, 30, 50][rnd(0, 4)];
      const sale = Math.round(original * (1 - discount / 100));
      let choicesSet = new Set([Math.round(sale)]);
      choicesSet.add(Math.round(original * discount / 100));
      choicesSet.add(Math.round(sale + original * 0.1));
      choicesSet.add(Math.round(original - discount * 1000));
      choicesSet.add(Math.round(sale - original * 0.1));
      const choices = Array.from(choicesSet).slice(0, 4).sort(() => Math.random() - 0.5);
      
      q.push({
        topic: 'money', difficulty: 'medium',
        questionVi: `Áo giá gốc ${original.toLocaleString('vi-VN')}đ, giảm ${discount}%. Giá sau khi giảm là bao nhiêu?`,
        questionEn: `A shirt originally costs ${original.toLocaleString('en-US')} VND, discounted ${discount}%. What is the sale price?`,
        answer: sale, unitVi: 'đ', unitEn: ' VND',
        choices: choices,
        explanationVi: `${original.toLocaleString('vi-VN')}đ × (1 - ${discount}/100) = ${sale.toLocaleString('vi-VN')}đ`,
        explanationEn: `${original.toLocaleString('en-US')} VND × (1 - ${discount}/100) = ${sale.toLocaleString('en-US')} VND`,
        answerType: 'multiple_choice'
      });
    }

    // Hard: basic percentages (10%, 20%, 25%, 50%) + profit
    for (let i = 0; i < 16; i++) {
      const base = rnd(2, 16) * 10000;
      const pct = [10, 20, 25, 50][i % 4];
      const part = Math.round(base * pct / 100);
      const cSet = new Set([part]);
      [base - part, part + 5000, Math.max(1000, part - 5000), part + 10000, part * 2].forEach(v => {
        if (v > 0 && cSet.size < 4) cSet.add(v);
      });
      q.push({
        topic: 'money', difficulty: 'hard',
        skill: 'percent_basic', levelBand: [1, 5],
        questionVi: `Một chiếc ba lô giá ${base.toLocaleString('vi-VN')}đ, được giảm ${pct}%. Hỏi được giảm bao nhiêu tiền?`,
        questionEn: `A backpack costs ${base.toLocaleString('en-US')} VND with a ${pct}% discount. How much money is saved?`,
        answer: part, unitVi: 'đ', unitEn: ' VND',
        choices: Array.from(cSet).sort(() => Math.random() - 0.5),
        explanationVi: `${base.toLocaleString('vi-VN')}đ × ${pct}% = ${part.toLocaleString('vi-VN')}đ`,
        explanationEn: `${base.toLocaleString('en-US')} VND × ${pct}% = ${part.toLocaleString('en-US')} VND`,
        answerType: 'multiple_choice'
      });
    }
    for (let i = 0; i < 15; i++) {
      const cost = rnd(5, 20) * 10000;
      const profitPct = [10, 20, 25, 50][rnd(0, 3)];
      const sell = Math.round(cost * (1 + profitPct / 100));
      q.push({
        topic: 'money', difficulty: 'hard',
        skill: 'money_profit', levelBand: [6, 9],
        questionVi: `Mua hàng ${cost.toLocaleString('vi-VN')}đ, bán lời ${profitPct}%. Giá bán là bao nhiêu?`,
        questionEn: `Bought for ${cost.toLocaleString('en-US')} VND, sold at ${profitPct}% profit. What is the selling price?`,
        answer: sell, unitVi: 'đ', unitEn: ' VND',
        choices: [sell, cost + profitPct * 100, cost - profitPct * 100, sell + 5000].map(Math.round).sort(() => Math.random() - 0.5).slice(0, 4),
        explanationVi: `${cost.toLocaleString('vi-VN')}đ × (1 + ${profitPct}/100) = ${sell.toLocaleString('vi-VN')}đ`,
        explanationEn: `${cost.toLocaleString('en-US')} VND × (1 + ${profitPct}/100) = ${sell.toLocaleString('en-US')} VND`,
        answerType: 'multiple_choice'
      });
    }

    return q;
  }

  // ── TIME (Thời gian) ──────────────────────────────────────────
  function buildTime() {
    const q = [];

    // Easy: time reading (using total minutes to guarantee positive duration)
    for (let i = 0; i < 20; i++) {
      const h = rnd(1, 10), m = [0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55][rnd(0, 11)];
      const startTotalMins = h * 60 + m;
      const dur = rnd(1, 6) * 15;
      const endTotalMins = startTotalMins + dur;
      const end_h = Math.floor(endTotalMins / 60);
      const end_m = endTotalMins % 60;
      q.push({
        topic: 'time', difficulty: 'easy',
        skill: 'time_duration', levelBand: dur <= 45 ? [1, 4] : [5, 9],
        questionVi: `Bắt đầu lúc ${h} giờ ${m > 0 ? m + ' phút' : ''}. Kết thúc lúc ${end_h} giờ ${end_m > 0 ? end_m + ' phút' : ''}. Kéo dài bao lâu?`,
        questionEn: `Started at ${h}:${m.toString().padStart(2,'0')}. Ended at ${end_h}:${end_m.toString().padStart(2,'0')}. How long did it last?`,
        answer: dur, unitVi: 'phút', unitEn: 'min',
        choices: generateOptions(dur, [dur + 15, dur - 15, dur + 10, dur + 5, dur + 30]),
        explanationVi: `Bước 1: Đổi sang phút hoặc tính chênh lệch giờ và phút. Bước 2: ${end_h}:${end_m.toString().padStart(2,'0')} − ${h}:${m.toString().padStart(2,'0')} = ${dur} phút`,
        explanationEn: `Step 1: Compare start and end hours/minutes. Step 2: ${end_h}:${end_m.toString().padStart(2,'0')} − ${h}:${m.toString().padStart(2,'0')} = ${dur} minutes`,
        answerType: 'multiple_choice'
      });
    }

    // Medium: hours and minutes conversion
    for (let i = 0; i < 15; i++) {
      const h = rnd(1, 5), m = rnd(1, 59);
      const totalMin = h * 60 + m;
      const rawChoices = generateOptions(totalMin, [totalMin - 10, totalMin + 30, totalMin - 60, totalMin + 15]);
      q.push({
        topic: 'time', difficulty: 'medium',
        skill: 'time_hour_min', levelBand: [1, 9],
        questionVi: `${totalMin} phút bằng bao nhiêu giờ bao nhiêu phút?`,
        questionEn: `${totalMin} minutes equals how many hours and minutes?`,
        answer: totalMin, unitVi: 'phút', unitEn: 'min',
        displayAnswerVi: `${h} giờ ${m} phút`,
        displayAnswerEn: `${h} hr ${m} min`,
        displayChoicesVi: rawChoices.map(v => `${Math.floor(v / 60)} giờ ${v % 60} phút`),
        displayChoicesEn: rawChoices.map(v => `${Math.floor(v / 60)} hr ${v % 60} min`),
        choices: rawChoices,
        explanationVi: `${totalMin} ÷ 60 = ${h} giờ ${m} phút`,
        explanationEn: `${totalMin} ÷ 60 = ${h} hr ${m} min`,
        answerType: 'multiple_choice_hour_min'
      });
    }

    // Hard: time zones, schedules
    for (let i = 0; i < 15; i++) {
      const depart = rnd(6, 18);
      const dur_h = rnd(1, 5);
      const arrive = (depart + dur_h) % 24;
      q.push({
        topic: 'time', difficulty: 'hard',
        questionVi: `Xe xuất phát lúc ${depart} giờ, đi trong ${dur_h} tiếng. Xe đến nơi lúc mấy giờ?`,
        questionEn: `The bus departs at ${depart}:00 and travels for ${dur_h} hours. When does it arrive?`,
        answer: arrive, unitVi: 'giờ', unitEn: ':00',
        choices: [arrive, (arrive + 1) % 24, (arrive - 1 + 24) % 24, (arrive + 2) % 24].sort(() => Math.random() - 0.5),
        explanationVi: `${depart} + ${dur_h} = ${arrive} giờ`,
        explanationEn: `${depart}:00 + ${dur_h}h = ${arrive}:00`,
        answerType: 'multiple_choice'
      });
    }

    return q;
  }

  // ── CALENDAR (Lịch) ────────────────────────────────────────────
  function buildCalendar() {
    const q = [];
    const months = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
    const monthNamesVi = ['Tháng 1','Tháng 2','Tháng 3','Tháng 4','Tháng 5','Tháng 6','Tháng 7','Tháng 8','Tháng 9','Tháng 10','Tháng 11','Tháng 12'];
    const monthNamesEn = ['January','February','March','April','May','June','July','August','September','October','November','December'];
    const days = ['Chủ nhật','Thứ hai','Thứ ba','Thứ tư','Thứ năm','Thứ sáu','Thứ bảy'];
    const daysEn = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];

    // Days in month
    months.forEach((d, i) => {
      for (let j = 0; j < 3; j++) {
        q.push({
          topic: 'calendar', difficulty: 'easy',
          skill: 'calendar_month_days', levelBand: [1, 5],
          questionVi: `${monthNamesVi[i]} (năm không nhuận) có bao nhiêu ngày?`,
          questionEn: `How many days does ${monthNamesEn[i]} (non-leap year) have?`,
          answer: d, unitVi: 'ngày', unitEn: 'days',
          choices: [28, 29, 30, 31].sort(() => Math.random() - 0.5),
          explanationVi: `Bước 1: Nhớ quy tắc nắm tay đếm số ngày các tháng. Bước 2: ${monthNamesVi[i]} có ${d} ngày.`,
          explanationEn: `Step 1: Recall the knuckle rule for month lengths. Step 2: ${monthNamesEn[i]} has ${d} days.`,
          answerType: 'multiple_choice'
        });
      }
    });

    // Days between dates (same month)
    for (let i = 0; i < 20; i++) {
      const m = rnd(0, 11);
      const d1 = rnd(1, 15), d2 = rnd(d1 + 1, Math.min(d1 + 20, months[m]));
      const diff = d2 - d1;
      q.push({
        topic: 'calendar', difficulty: 'medium',
        questionVi: `Từ ngày ${d1}/${m+1} đến ngày ${d2}/${m+1} là bao nhiêu ngày?`,
        questionEn: `From ${monthNamesEn[m]} ${d1} to ${monthNamesEn[m]} ${d2} is how many days?`,
        answer: diff, unitVi: 'ngày', unitEn: 'days',
        choices: [diff, diff + 1, diff - 1, diff + 2].filter(x => x > 0).sort(() => Math.random() - 0.5).slice(0, 4),
        explanationVi: `${d2} - ${d1} = ${diff} ngày`,
        explanationEn: `${d2} - ${d1} = ${diff} days`,
        answerType: 'multiple_choice'
      });
    }

    // Day of week calculations (Bậc 3 · Nâng cao)
    for (let i = 0; i < 18; i++) {
      const startDay = rnd(0, 6);
      const addDays = i < 9 ? rnd(10, 25) : rnd(26, 60);
      const endDay = (startDay + addDays) % 7;
      q.push({
        topic: 'calendar', difficulty: 'hard',
        skill: 'calendar_weekday', levelBand: addDays <= 25 ? [1, 5] : [6, 9],
        questionVi: `Hôm nay là ${days[startDay]}. Sau ${addDays} ngày nữa là thứ mấy?`,
        questionEn: `Today is ${daysEn[startDay]}. What day of the week is it after ${addDays} days?`,
        answer: endDay, unitVi: '', unitEn: '',
        displayAnswerVi: days[endDay],
        displayAnswerEn: daysEn[endDay],
        choices: [endDay, (endDay + 1) % 7, (endDay + 2) % 7, (endDay - 1 + 7) % 7].sort(() => Math.random() - 0.5),
        explanationVi: `${addDays} chia 7 dư ${addDays % 7}, đếm thêm ${addDays % 7} ngày từ ${days[startDay]} → ${days[endDay]}`,
        explanationEn: `${addDays} mod 7 = ${addDays % 7}, count ${addDays % 7} days from ${daysEn[startDay]} → ${daysEn[endDay]}`,
        answerType: 'multiple_choice_dayofweek'
      });
    }

    return q;
  }

  // ── MEASUREMENT (Đo lường) ─────────────────────────────────────
  function buildMeasurement() {
    const q = [];

    // Length: km <-> m
    for (let i = 0; i < 15; i++) {
      const km = rnd(1, 20);
      q.push({
        topic: 'measurement', difficulty: 'easy',
        questionVi: `${km} km bằng bao nhiêu mét?`,
        questionEn: `${km} km equals how many meters?`,
        answer: km * 1000, unit: 'm',
        choices: [km * 1000, km * 100, km * 10000, (km - 1) * 1000].sort(() => Math.random() - 0.5),
        explanation: `${km} × 1000 = ${km * 1000} m`,
        answerType: 'multiple_choice'
      });
    }
    // cm <-> m
    for (let i = 0; i < 15; i++) {
      const cm = rnd(10, 500);
      q.push({
        topic: 'measurement', difficulty: 'easy',
        questionVi: `${cm} cm bằng bao nhiêu mm?`,
        questionEn: `${cm} cm equals how many mm?`,
        answer: cm * 10, unit: 'mm',
        choices: [cm * 10, cm * 100, cm, cm + 10].sort(() => Math.random() - 0.5),
        explanation: `${cm} × 10 = ${cm * 10} mm`,
        answerType: 'multiple_choice'
      });
    }

    // Weight: kg <-> g
    for (let i = 0; i < 15; i++) {
      const kg = rnd(1, 10);
      q.push({
        topic: 'measurement', difficulty: 'medium',
        questionVi: `${kg} kg bằng bao nhiêu gam?`,
        questionEn: `${kg} kg equals how many grams?`,
        answer: kg * 1000, unit: 'g',
        choices: [kg * 1000, kg * 100, (kg + 1) * 1000, (kg - 1) * 1000].filter(x => x > 0).sort(() => Math.random() - 0.5),
        explanation: `${kg} × 1000 = ${kg * 1000} g`,
        answerType: 'multiple_choice'
      });
    }

    // Volume: L <-> ml
    for (let i = 0; i < 10; i++) {
      const l = rnd(1, 5);
      q.push({
        topic: 'measurement', difficulty: 'medium',
        questionVi: `${l} lít bằng bao nhiêu mL?`,
        questionEn: `${l} liters equals how many mL?`,
        answer: l * 1000, unit: 'mL',
        choices: [l * 1000, l * 100, l * 10, (l + 1) * 1000].sort(() => Math.random() - 0.5),
        explanation: `${l} × 1000 = ${l * 1000} mL`,
        answerType: 'multiple_choice'
      });
    }

    // Mixed & 2-step conversions (hard)
    for (let i = 0; i < 10; i++) {
      const m = rnd(1, 5) * 1000 + rnd(1, 9) * 100;
      q.push({
        topic: 'measurement', difficulty: 'hard',
        skill: 'measure_decimal', levelBand: [1, 4],
        questionVi: `${m} m bằng bao nhiêu km?`,
        questionEn: `${m} m equals how many km?`,
        answer: parseFloat((m / 1000).toFixed(2)), unit: 'km',
        choices: [m / 1000, m / 100, m * 1000, m / 10000].map(x => parseFloat(x.toFixed(2))).sort(() => Math.random() - 0.5),
        explanation: `${m} ÷ 1000 = ${(m/1000).toFixed(2)} km`,
        answerType: 'multiple_choice'
      });
    }
    for (let i = 0; i < 18; i++) {
      if (i % 3 === 0) {
        const mPart = rnd(2, 8), cmPart = rnd(1, 9) * 10;
        const totalCm = mPart * 100 + cmPart;
        q.push({
          topic: 'measurement', difficulty: 'hard',
          skill: 'measure_2step', levelBand: [5, 9],
          questionVi: `Sợi dây dài ${mPart} m ${cmPart} cm. Đổi sang cm là bao nhiêu?`,
          questionEn: `A ribbon is ${mPart} m ${cmPart} cm long. How many cm is that?`,
          answer: totalCm, unit: 'cm',
          choices: [totalCm, totalCm + 100, Math.max(10, totalCm - 100), mPart * 10 + cmPart].sort(() => Math.random() - 0.5),
          explanationVi: `${mPart} m = ${mPart * 100} cm; ${mPart * 100} + ${cmPart} = ${totalCm} cm`,
          explanationEn: `${mPart} m = ${mPart * 100} cm; ${mPart * 100} + ${cmPart} = ${totalCm} cm`,
          answerType: 'multiple_choice'
        });
      } else if (i % 3 === 1) {
        const kgPart = rnd(2, 7), gPart = rnd(1, 9) * 100;
        const totalG = kgPart * 1000 + gPart;
        q.push({
          topic: 'measurement', difficulty: 'hard',
          skill: 'measure_2step', levelBand: [5, 9],
          questionVi: `Túi gạo nặng ${kgPart} kg ${gPart} g. Đổi sang gam là bao nhiêu?`,
          questionEn: `A bag of rice weighs ${kgPart} kg ${gPart} g. How many grams is that?`,
          answer: totalG, unit: 'g',
          choices: [totalG, totalG + 1000, totalG - 100, kgPart * 100 + gPart].sort(() => Math.random() - 0.5),
          explanationVi: `${kgPart} kg = ${kgPart * 1000} g; ${kgPart * 1000} + ${gPart} = ${totalG} g`,
          explanationEn: `${kgPart} kg = ${kgPart * 1000} g; ${kgPart * 1000} + ${gPart} = ${totalG} g`,
          answerType: 'multiple_choice'
        });
      } else {
        const lPart = rnd(2, 6), mlPart = rnd(1, 9) * 100;
        const totalMl = lPart * 1000 + mlPart;
        q.push({
          topic: 'measurement', difficulty: 'hard',
          skill: 'measure_2step', levelBand: [5, 9],
          questionVi: `Bình nước chứa ${lPart} lít ${mlPart} mL. Đổi sang mL là bao nhiêu?`,
          questionEn: `A water jug holds ${lPart} L ${mlPart} mL. How many mL is that?`,
          answer: totalMl, unit: 'mL',
          choices: [totalMl, totalMl + 1000, totalMl - 100, lPart * 100 + mlPart].sort(() => Math.random() - 0.5),
          explanationVi: `${lPart} lít = ${lPart * 1000} mL; ${lPart * 1000} + ${mlPart} = ${totalMl} mL`,
          explanationEn: `${lPart} L = ${lPart * 1000} mL; ${lPart * 1000} + ${mlPart} = ${totalMl} mL`,
          answerType: 'multiple_choice'
        });
      }
    }

    return q;
  }

  // ── AGE (Tuổi) ────────────────────────────────────────────────
  function buildAge() {
    const q = [];
    const currentYear = new Date().getFullYear();

    // Basic age (bé 7-11 tuổi, chuẩn hóa mốc cuối năm đã qua sinh nhật)
    for (let i = 0; i < 20; i++) {
      const age = rnd(7, 11);
      const birthYear = currentYear - age;
      q.push({
        topic: 'age', difficulty: 'easy',
        skill: 'age_basic', levelBand: [1, 5],
        questionVi: `Bé sinh năm ${birthYear}. Tính đến cuối năm ${currentYear} (đã qua sinh nhật), bé bao nhiêu tuổi?`,
        questionEn: `A child was born in ${birthYear}. By the end of ${currentYear} (after their birthday), how old is the child?`,
        answer: age, unitVi: 'tuổi', unitEn: 'yrs',
        choices: generateOptions(age, [age + 1, age - 1, age + 2, age + 3]),
        explanationVi: `Bước 1: Lấy năm hiện tại trừ năm sinh. Bước 2: ${currentYear} − ${birthYear} = ${age} tuổi.`,
        explanationEn: `Step 1: Subtract birth year from current year. Step 2: ${currentYear} − ${birthYear} = ${age} years old.`,
        answerType: 'multiple_choice'
      });
    }

    // Age difference (bố mẹ hơn con 22-36 tuổi, bé 7-11 tuổi)
    for (let i = 0; i < 20; i++) {
      const ageB = rnd(7, 11);
      const diff = rnd(22, 36);
      const ageA = ageB + diff;
      q.push({
        topic: 'age', difficulty: 'medium',
        skill: 'age_diff', levelBand: [1, 5],
        parentAge: ageA, childAge: ageB,
        questionVi: `Bố ${ageA} tuổi, con ${ageB} tuổi. Bố hơn con mấy tuổi?`,
        questionEn: `Father is ${ageA} years old, child is ${ageB} years old. How many years older is the father?`,
        answer: diff, unitVi: 'tuổi', unitEn: 'yrs',
        choices: [diff, diff + 1, diff - 1, diff + 2].filter(x => x > 0).sort(() => Math.random() - 0.5),
        explanationVi: `${ageA} - ${ageB} = ${diff} tuổi`,
        explanationEn: `${ageA} - ${ageB} = ${diff} years`,
        answerType: 'multiple_choice'
      });
    }

    // Future age (bé 7-11 hoặc ông bà 60-75)
    for (let i = 0; i < 15; i++) {
      const age = i % 2 === 0 ? rnd(7, 11) : rnd(60, 70);
      const years = rnd(3, 10);
      const future = age + years;
      q.push({
        topic: 'age', difficulty: 'medium',
        skill: 'age_future', levelBand: [6, 9],
        questionVi: `Năm nay ${age} tuổi. Sau ${years} năm nữa là bao nhiêu tuổi?`,
        questionEn: `Currently ${age} years old. How old in ${years} years?`,
        answer: future, unitVi: 'tuổi', unitEn: 'yrs',
        choices: [future, future + 1, future - 1, future + 2].sort(() => Math.random() - 0.5),
        explanationVi: `${age} + ${years} = ${future} tuổi`,
        explanationEn: `${age} + ${years} = ${future} years old`,
        answerType: 'multiple_choice'
      });
    }

    // Find birth year (bố mẹ 30-45 hoặc ông bà 60-75, chuẩn hóa mốc cuối năm đã qua sinh nhật)
    for (let i = 0; i < 12; i++) {
      const isGrand = i % 2 === 1;
      const age = isGrand ? rnd(60, 75) : rnd(30, 45);
      const whoVi = isGrand ? 'ông' : 'mẹ';
      const whoEn = isGrand ? 'grandpa' : 'mom';
      const birth = currentYear - age;
      q.push({
        topic: 'age', difficulty: 'hard',
        skill: 'age_birth_year', levelBand: [1, 4],
        questionVi: `Tính đến cuối năm ${currentYear} (đã qua sinh nhật), ${whoVi} ${age} tuổi. Hỏi ${whoVi} sinh năm nào?`,
        questionEn: `By the end of ${currentYear} (after their birthday), ${whoEn} is ${age} years old. What year were they born?`,
        answer: birth, unit: '',
        choices: [birth, birth - 1, birth + 1, birth + 2].sort(() => Math.random() - 0.5),
        explanation: `${currentYear} - ${age} = ${birth}`,
        answerType: 'multiple_choice'
      });
    }

    // Constant age difference over years (Bậc 3 · Nâng cao, chênh lệch tuổi hợp lý)
    for (let i = 0; i < 15; i++) {
      const isGrand = i % 2 === 1;
      const childAge = rnd(7, 11);
      const diff = isGrand ? rnd(45, 62) : rnd(22, 36);
      const parentAge = childAge + diff;
      const yearsLater = rnd(4, 12);
      const whoVi = isGrand ? 'Ông' : 'Mẹ';
      const whoEn = isGrand ? 'Grandpa' : 'Mom';
      q.push({
        topic: 'age', difficulty: 'hard',
        skill: 'age_constant_diff', levelBand: [5, 9],
        parentAge, childAge,
        questionVi: `Năm nay ${whoVi} ${parentAge} tuổi, bé ${childAge} tuổi. Sau ${yearsLater} năm nữa, ${whoVi} hơn bé bao nhiêu tuổi?`,
        questionEn: `This year ${whoEn} is ${parentAge} and the child is ${childAge}. In ${yearsLater} years, how many years older will ${whoEn} be?`,
        answer: diff, unitVi: 'tuổi', unitEn: 'yrs',
        choices: [diff, diff + yearsLater, Math.max(1, diff - yearsLater), diff + 2].sort(() => Math.random() - 0.5),
        explanationVi: `Hiệu số tuổi không đổi qua các năm: ${parentAge} - ${childAge} = ${diff} tuổi`,
        explanationEn: `Age difference never changes over time: ${parentAge} - ${childAge} = ${diff} years`,
        answerType: 'multiple_choice'
      });
    }

    return q;
  }

  // ── MOTION (Chuyển động) ──────────────────────────────────────
  function buildMotion() {
    const q = [];

    // v = s/t easy
    for (let i = 0; i < 20; i++) {
      const s = rnd(1, 10) * 10, t = rnd(1, 5);
      const v = s / t;
      if (!Number.isInteger(v)) continue;
      q.push({
        topic: 'motion', difficulty: 'easy',
        questionVi: `Xe đi ${s} km trong ${t} giờ. Vận tốc là bao nhiêu km/h?`,
        questionEn: `A car travels ${s} km in ${t} hours. What is the speed?`,
        answer: v, unit: 'km/h',
        choices: [v, v + 5, v - 5, v + 10].filter(x => x > 0).sort(() => Math.random() - 0.5).slice(0, 4),
        explanation: `v = s / t = ${s} / ${t} = ${v} km/h`,
        answerType: 'multiple_choice'
      });
    }

    // s = v*t medium
    for (let i = 0; i < 20; i++) {
      const v = rnd(2, 12) * 10, t = rnd(2, 5);
      const s = v * t;
      q.push({
        topic: 'motion', difficulty: 'medium',
        questionVi: `Xe đi với vận tốc ${v} km/h trong ${t} giờ. Quãng đường là bao nhiêu?`,
        questionEn: `A car travels at ${v} km/h for ${t} hours. What is the distance?`,
        answer: s, unit: 'km',
        choices: [s, s + 10, s - 10, s + 20].filter(x => x > 0).sort(() => Math.random() - 0.5).slice(0, 4),
        explanation: `s = v × t = ${v} × ${t} = ${s} km`,
        answerType: 'multiple_choice'
      });
    }

    // t = s/v medium
    for (let i = 0; i < 15; i++) {
      const v = rnd(2, 8) * 10, t = rnd(2, 5);
      const s = v * t;
      q.push({
        topic: 'motion', difficulty: 'medium',
        questionVi: `Xe đi ${s} km với vận tốc ${v} km/h. Mất bao nhiêu giờ?`,
        questionEn: `A car travels ${s} km at ${v} km/h. How many hours does it take?`,
        answer: t, unitVi: 'giờ', unitEn: 'hrs',
        choices: [t, t + 1, t - 1, t + 2].filter(x => x > 0).sort(() => Math.random() - 0.5).slice(0, 4),
        explanationVi: `t = s / v = ${s} / ${v} = ${t} giờ`,
        explanationEn: `t = s / v = ${s} / ${v} = ${t} hours`,
        answerType: 'multiple_choice'
      });
    }

    // Relative motion (hard) – Constructive generation from meetTime so 100% succeed
    for (let i = 0; i < 20; i++) {
      const t = [2, 3, 4, 5][i % 4];
      const v1 = rnd(3, 6) * 10;
      const v2 = rnd(3, 6) * 10 + (i % 3 === 0 ? 5 : 0);
      const dist = (v1 + v2) * t;
      q.push({
        topic: 'motion', difficulty: 'hard',
        skill: 'motion_meet', levelBand: [1, 9],
        questionVi: `Hai xe xuất phát cùng lúc, ngược chiều, cách nhau ${dist} km. Xe A: ${v1} km/h, xe B: ${v2} km/h. Gặp nhau sau bao lâu?`,
        questionEn: `Two cars start simultaneously, going toward each other, ${dist} km apart. Car A: ${v1} km/h, Car B: ${v2} km/h. When do they meet?`,
        answer: t, unitVi: 'giờ', unitEn: 'hrs',
        choices: generateOptions(t, [t + 1, t - 1, t + 2, t + 3]),
        explanationVi: `t = ${dist} ÷ (${v1} + ${v2}) = ${t} giờ`,
        explanationEn: `t = ${dist} ÷ (${v1} + ${v2}) = ${t} hours`,
        answerType: 'multiple_choice'
      });
    }

    return q;
  }

  // ── OLYMPIC WORD PROBLEMS (Quốc tế) ──────────────────────────
  function buildOlympic() {
    const q = [];
    // 1. Two-step money: discount + extra tax/discount or 2 items
    for (let i = 0; i < 30; i++) {
      const price = rnd(4, 20) * 10000;
      const d1 = [10, 20, 25][rnd(0, 2)];
      const qty = rnd(2, 4);
      const total = Math.round(price * (1 - d1 / 100) * qty);
      q.push({
        topic: 'money', difficulty: 'olympic',
        questionVi: `Một món đồ giá ${price.toLocaleString('vi-VN')}đ được giảm ${d1}%. Mua ${qty} món như vậy hết bao nhiêu tiền?`,
        questionEn: `An item costs ${price.toLocaleString('en-US')} VND and is discounted by ${d1}%. How much do ${qty} items cost?`,
        answer: total, unitVi: 'đ', unitEn: ' VND',
        choices: [total, Math.round(total + 10000), Math.round(total - 10000), Math.round(price * qty)].filter(x => x > 0).sort(() => Math.random() - 0.5).slice(0, 4),
        explanationVi: `${price.toLocaleString('vi-VN')}đ × (1 - ${d1}/100) × ${qty} = ${total.toLocaleString('vi-VN')}đ`,
        explanationEn: `${price.toLocaleString('en-US')} VND × (1 - ${d1}/100) × ${qty} = ${total.toLocaleString('en-US')} VND`,
        answerType: 'multiple_choice'
      });
    }
    // 2. Catch-up motion (same direction)
    for (let i = 0; i < 30; i++) {
      const v1 = rnd(3, 6) * 10;
      const v2 = v1 + rnd(1, 3) * 10;
      const t = rnd(2, 5);
      const dist = (v2 - v1) * t;
      q.push({
        topic: 'motion', difficulty: 'olympic',
        questionVi: `Xe A đi trước ${dist} km với vận tốc ${v1} km/h. Xe B đuổi theo cùng chiều với vận tốc ${v2} km/h. Sau bao lâu xe B đuổi kịp xe A?`,
        questionEn: `Car A is ${dist} km ahead moving at ${v1} km/h. Car B chases at ${v2} km/h. After how many hours does Car B catch Car A?`,
        answer: t, unitVi: 'giờ', unitEn: 'hrs',
        choices: [t, t + 1, Math.max(1, t - 1), t + 2].sort(() => Math.random() - 0.5).slice(0, 4),
        explanationVi: `t = ${dist} ÷ (${v2} - ${v1}) = ${t} giờ`,
        explanationEn: `t = ${dist} ÷ (${v2} - ${v1}) = ${t} hours`,
        answerType: 'multiple_choice'
      });
    }
    // 3. Age sum & difference / ratio (bé 7-11 tuổi, chênh lệch mẹ-con 22..40)
    for (let i = 0; i < 30; i++) {
      const child = rnd(7, 11);
      const mult = child >= 8 ? 4 : 5;
      const parent = child * mult;
      const sum = parent + child;
      q.push({
        topic: 'age', difficulty: 'olympic',
        skill: 'age_ratio', levelBand: [1, 9],
        parentAge: parent, childAge: child,
        questionVi: `Tổng số tuổi của mẹ và con là ${sum} tuổi. Tuổi mẹ gấp ${mult} lần tuổi con. Hỏi con bao nhiêu tuổi?`,
        questionEn: `The sum of mother's and child's ages is ${sum}. Mother is ${mult} times as old as the child. How old is the child?`,
        answer: child, unitVi: 'tuổi', unitEn: 'yrs',
        choices: [child, child + 2, Math.max(1, child - 2), child + 4].sort(() => Math.random() - 0.5).slice(0, 4),
        explanationVi: `${sum} ÷ (${mult} + 1) = ${child} tuổi`,
        explanationEn: `${sum} ÷ (${mult} + 1) = ${child} years old`,
        answerType: 'multiple_choice'
      });
    }
    // 4. Measurement multi-step
    for (let i = 0; i < 30; i++) {
      const km = rnd(2, 6);
      const m = rnd(1, 9) * 100;
      const totalM = km * 1000 + m;
      q.push({
        topic: 'measurement', difficulty: 'olympic',
        questionVi: `Một đoạn đường dài ${km} km ${m} m. Đổi ra mét là bao nhiêu?`,
        questionEn: `A road is ${km} km ${m} m long. How many meters is that in total?`,
        answer: totalM, unitVi: 'm', unitEn: 'm',
        choices: [totalM, totalM + 100, totalM - 100, totalM + 1000].sort(() => Math.random() - 0.5).slice(0, 4),
        explanationVi: `${km} × 1000 + ${m} = ${totalM} m`,
        explanationEn: `${km} × 1000 + ${m} = ${totalM} m`,
        answerType: 'multiple_choice'
      });
    }
    return q;
  }

  // ── BUILD POOLS BY DIFFICULTY ─────────────────────────────────
  const allQ = [
    ...buildMoney(),
    ...buildTime(),
    ...buildCalendar(),
    ...buildMeasurement(),
    ...buildAge(),
    ...buildMotion(),
    ...buildOlympic()
  ].map(q => {
    const allowZero = q.answerType === 'multiple_choice_dayofweek';
    return { ...q, choices: generateOptions(q.answer, q.choices || [], allowZero) };
  });

  function getByDifficulty(diff) {
    return allQ.filter(q => q.difficulty === diff);
  }

  function getRandom(diff, count, topic = 'all', level = 1) {
    let pool = getByDifficulty(diff);
    if (topic !== 'all') pool = pool.filter(q => q.topic === topic);
    if (level >= 1 && level <= 9) {
      const bandPool = pool.filter(q => !q.levelBand || (level >= q.levelBand[0] && level <= q.levelBand[1]));
      if (bandPool.length >= Math.min(count, 5)) pool = bandPool;
    }
    const shuffled = [...pool].sort(() => Math.random() - 0.5);
    return shuffled.slice(0, Math.min(count, shuffled.length));
  }

  const topics = ['money', 'time', 'calendar', 'measurement', 'age', 'motion'];

  return { getRandom, getByDifficulty, topics, allQ };
})();

console.log('[RealWorldQuestions] Loaded:', window.RealWorldQuestions.allQ.length, 'questions');
