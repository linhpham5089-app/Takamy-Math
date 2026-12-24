// ============================================================
// questions-realworld.js – Real-World Math Questions
// 6 topics: Tiền, Thời gian, Lịch, Đo lường, Tuổi, Chuyển động
// ============================================================

window.RealWorldQuestions = (() => {
  // Fixed seed keeps generated scenarios and duplicate checks reproducible.
  let bankSeed = 0x54414B54;
  function bankRandom() {
    bankSeed = (bankSeed + 0x6D2B79F5) >>> 0;
    let t = bankSeed;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  function rnd(min, max) { return Math.floor(bankRandom() * (max - min + 1)) + min; }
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
      const pay   = price % 5000 === 0 ? price + 5000 : Math.ceil(price / 5000) * 5000;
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

    // Easy: time reading (deterministic durations <=45 and >45 so L1-4 and L5-9 both have >=12 unique)
    const easyTimeCases = [
      { h: 7, m: 15, dur: 15 }, { h: 8, m: 10, dur: 20 }, { h: 9, m: 5, dur: 25 },
      { h: 10, m: 20, dur: 30 }, { h: 11, m: 0, dur: 35 }, { h: 13, m: 15, dur: 40 },
      { h: 14, m: 10, dur: 45 }, { h: 15, m: 25, dur: 30 }, { h: 16, m: 5, dur: 45 },
      { h: 17, m: 30, dur: 15 }, { h: 7, m: 45, dur: 20 }, { h: 8, m: 35, dur: 25 },
      { h: 7, m: 0, dur: 60 }, { h: 8, m: 15, dur: 75 }, { h: 9, m: 30, dur: 90 },
      { h: 10, m: 0, dur: 105 }, { h: 11, m: 15, dur: 60 }, { h: 13, m: 0, dur: 75 },
      { h: 14, m: 30, dur: 90 }, { h: 15, m: 10, dur: 105 }, { h: 16, m: 0, dur: 65 },
      { h: 17, m: 15, dur: 80 }, { h: 6, m: 30, dur: 95 }, { h: 12, m: 20, dur: 70 }
    ];
    easyTimeCases.forEach(({ h, m, dur }) => {
      const startTotalMins = h * 60 + m;
      const endTotalMins = startTotalMins + dur;
      const end_h = Math.floor(endTotalMins / 60);
      const end_m = endTotalMins % 60;
      q.push({
        topic: 'time', difficulty: 'easy',
        skill: 'time_duration', levelBand: dur <= 45 ? [1, 4] : [5, 9],
        questionVi: `Bắt đầu lúc ${h} giờ${m > 0 ? ' ' + m + ' phút' : ''}. Kết thúc lúc ${end_h} giờ${end_m > 0 ? ' ' + end_m + ' phút' : ''}. Kéo dài bao lâu?`,
        questionEn: `Started at ${h}:${m.toString().padStart(2,'0')}. Ended at ${end_h}:${end_m.toString().padStart(2,'0')}. How long did it last?`,
        answer: dur, unitVi: 'phút', unitEn: 'min',
        choices: generateOptions(dur, [dur + 15, dur - 15, dur + 10, dur + 5, dur + 30]),
        explanationVi: `Bước 1: Đổi sang phút hoặc tính chênh lệch giờ và phút. Bước 2: ${end_h}:${end_m.toString().padStart(2,'0')} − ${h}:${m.toString().padStart(2,'0')} = ${dur} phút`,
        explanationEn: `Step 1: Compare start and end hours/minutes. Step 2: ${end_h}:${end_m.toString().padStart(2,'0')} − ${h}:${m.toString().padStart(2,'0')} = ${dur} minutes`,
        answerType: 'multiple_choice'
      });
    });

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

    // Olympic: overnight duration (crossing midnight) & multi-segment school schedule
    const overnightStarts = [20, 21, 22, 23];
    const overnightEnds = [5, 6, 7, 8];
    let otCount = 0;
    for (const sh of overnightStarts) {
      for (const eh of overnightEnds) {
        for (const sm of [0, 15, 30]) {
          if (otCount >= 16) break;
          const em = (sm + 15 * ((otCount % 3) + 1)) % 60;
          const totalMin = ((24 - sh) * 60 - sm) + (eh * 60 + em);
          q.push({
            topic: 'time', difficulty: 'olympic',
            skill: 'time_overnight', levelBand: [1, 9],
            questionVi: `Tàu khởi hành lúc ${sh} giờ ${sm ? sm + ' phút ' : ''}tối nay và đến ga lúc ${eh} giờ ${em ? em + ' phút ' : ''}sáng hôm sau. Chuyến tàu đi hết bao nhiêu phút?`,
            questionEn: `A train departs at ${sh}:${String(sm).padStart(2, '0')} tonight and arrives at ${eh}:${String(em).padStart(2, '0')} the next morning. How many minutes does the trip take?`,
            answer: totalMin, unitVi: 'phút', unitEn: 'min',
            explanationVi: `Từ ${sh}:${String(sm).padStart(2, '0')} đến 24:00 hết ${(24 - sh) * 60 - sm} phút; cộng ${eh * 60 + em} phút sáng hôm sau = ${totalMin} phút.`,
            explanationEn: `From ${sh}:${String(sm).padStart(2, '0')} to 24:00 is ${(24 - sh) * 60 - sm} min; plus ${eh * 60 + em} min next morning = ${totalMin} min.`,
            answerType: 'multiple_choice'
          });
          otCount++;
        }
      }
    }
    for (let periods = 2; periods <= 5; periods++) {
      for (const pLen of [35, 40, 45]) {
        for (const brk of [5, 10]) {
          const totalMin = periods * pLen + (periods - 1) * brk;
          q.push({
            topic: 'time', difficulty: 'olympic',
            skill: 'time_schedule_fencepost', levelBand: [4, 9],
            questionVi: `Một buổi học có ${periods} tiết, mỗi tiết dài ${pLen} phút. Giữa hai tiết liền nhau nghỉ ${brk} phút. Tổng thời gian buổi học (từ đầu tiết 1 đến hết tiết cuối) là bao nhiêu phút?`,
            questionEn: `A class session has ${periods} lessons of ${pLen} minutes each, with a ${brk}-minute break between consecutive lessons. How many minutes is the whole session?`,
            answer: totalMin, unitVi: 'phút', unitEn: 'min',
            explanationVi: `${periods} tiết = ${periods * pLen} phút; có ${periods - 1} lần nghỉ = ${(periods - 1) * brk} phút. Tổng = ${totalMin} phút.`,
            explanationEn: `${periods} lessons = ${periods * pLen} min; ${periods - 1} breaks = ${(periods - 1) * brk} min. Total = ${totalMin} min.`,
            answerType: 'multiple_choice'
          });
        }
      }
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
        questionVi: `Từ ngày ${d1}/${m+1} đến ngày ${d2}/${m+1} là bao nhiêu ngày (số ngày đã trôi qua, không tính ngày bắt đầu)?`,
        questionEn: `How many days pass from ${monthNamesEn[m]} ${d1} to ${monthNamesEn[m]} ${d2} (excluding the start date)?`,
        answer: diff, unitVi: 'ngày', unitEn: 'days',
        choices: [diff, diff + 1, diff - 1, diff + 2].filter(x => x > 0).sort(() => Math.random() - 0.5).slice(0, 4),
        explanationVi: `${d2} - ${d1} = ${diff} ngày`,
        explanationEn: `${d2} - ${d1} = ${diff} days`,
        answerType: 'multiple_choice'
      });
    }

    // Day of week calculations (Bậc 3 · Nâng cao) - 56 distinct pairs
    const seenHardCal = new Set();
    for (let sDay = 0; sDay < 7; sDay++) {
      for (const addDays of [10, 13, 17, 24, 30, 38, 45, 52]) {
        const key = `${sDay}_${addDays}`;
        if (seenHardCal.has(key)) continue;
        seenHardCal.add(key);
        const endDay = (sDay + addDays) % 7;
        q.push({
          topic: 'calendar', difficulty: 'hard',
          skill: 'calendar_weekday', levelBand: addDays <= 24 ? [1, 5] : [6, 9],
          questionVi: `Hôm nay là ${days[sDay]}. Sau ${addDays} ngày nữa là thứ mấy?`,
          questionEn: `Today is ${daysEn[sDay]}. What day of the week is it after ${addDays} days?`,
          answer: endDay, unitVi: '', unitEn: '',
          displayAnswerVi: days[endDay],
          displayAnswerEn: daysEn[endDay],
          choices: [endDay, (endDay + 1) % 7, (endDay + 2) % 7, (endDay - 1 + 7) % 7].sort(() => Math.random() - 0.5),
          explanationVi: `${addDays} chia 7 dư ${addDays % 7}, đếm thêm ${addDays % 7} ngày từ ${days[sDay]} → ${days[endDay]}`,
          explanationEn: `${addDays} mod 7 = ${addDays % 7}, count ${addDays % 7} days from ${daysEn[sDay]} → ${daysEn[endDay]}`,
          answerType: 'multiple_choice_dayofweek'
        });
      }
    }

    // Olympic Calendar: explicit leap-year rule & cross-month day counts
    const leapYears = [2020, 2024, 2028];
    const quarterSets = [
      { idxs: [0, 1, 2], labelVi: '3 tháng đầu năm (Tháng 1, 2, 3)', labelEn: 'the first 3 months (Jan, Feb, Mar)' },
      { idxs: [0, 1], labelVi: '2 tháng đầu năm (Tháng 1, 2)', labelEn: 'the first 2 months (Jan, Feb)' },
      { idxs: [1, 2], labelVi: 'Tháng 2 và Tháng 3', labelEn: 'February and March' },
      { idxs: [1, 2, 3], labelVi: '3 tháng (Tháng 2, 3, 4)', labelEn: '3 months (Feb, Mar, Apr)' }
    ];
    for (const yr of leapYears) {
      for (const qs of quarterSets) {
        const totalDays = qs.idxs.reduce((sum, idx) => sum + (idx === 1 ? 29 : months[idx]), 0);
        q.push({
          topic: 'calendar', difficulty: 'olympic',
          skill: 'calendar_leap_year', levelBand: [1, 9],
          questionVi: `Biết năm ${yr} là năm nhuận (Tháng 2 có 29 ngày). Tổng số ngày của ${qs.labelVi} năm ${yr} là bao nhiêu ngày?`,
          questionEn: `Given that ${yr} is a leap year (February has 29 days), how many days are in ${qs.labelEn} of ${yr}?`,
          answer: totalDays, unitVi: 'ngày', unitEn: 'days',
          explanationVi: `Năm nhuận Tháng 2 có 29 ngày. Cộng số ngày các tháng được ${totalDays} ngày.`,
          explanationEn: `In a leap year February has 29 days. Summing the month lengths gives ${totalDays} days.`,
          answerType: 'multiple_choice'
        });
      }
    }
    const crossMonths = [
      { m1: 3, m1Days: 30, d1: 24, d2: 6 },
      { m1: 4, m1Days: 31, d1: 26, d2: 5 },
      { m1: 5, m1Days: 30, d1: 22, d2: 8 },
      { m1: 6, m1Days: 31, d1: 27, d2: 9 },
      { m1: 8, m1Days: 30, d1: 25, d2: 7 },
      { m1: 9, m1Days: 31, d1: 23, d2: 4 },
      { m1: 10, m1Days: 30, d1: 21, d2: 10 },
      { m1: 0, m1Days: 31, d1: 28, d2: 11 }
    ];
    crossMonths.forEach(({ m1, m1Days, d1, d2 }) => {
      const m2 = m1 + 1;
      const diff = (m1Days - d1) + d2;
      q.push({
        topic: 'calendar', difficulty: 'olympic',
        skill: 'calendar_cross_month', levelBand: [1, 9],
        questionVi: `Biết ${monthNamesVi[m1]} có ${m1Days} ngày. Từ ngày ${d1}/${m1 + 1} đến ngày ${d2}/${m2 + 1} cùng năm là bao nhiêu ngày (số ngày đã trôi qua, không tính ngày bắt đầu)?`,
        questionEn: `Given ${monthNamesEn[m1]} has ${m1Days} days, how many days pass from ${monthNamesEn[m1]} ${d1} to ${monthNamesEn[m2]} ${d2} of the same year (excluding the start date)?`,
        answer: diff, unitVi: 'ngày', unitEn: 'days',
        explanationVi: `Còn ${m1Days} − ${d1} = ${m1Days - d1} ngày trong ${monthNamesVi[m1]}, cộng ${d2} ngày của ${monthNamesVi[m2]} = ${diff} ngày.`,
        explanationEn: `${m1Days} − ${d1} = ${m1Days - d1} days left in ${monthNamesEn[m1]}, plus ${d2} days in ${monthNamesEn[m2]} = ${diff} days.`,
        answerType: 'multiple_choice'
      });
    });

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

    // Mixed & 2-step conversions (hard - 16 distinct deterministic values)
    const hardMeters = [1200, 1500, 1800, 2300, 2500, 2700, 3100, 3400, 3600, 4200, 4500, 4800, 5200, 5500, 6400, 7500];
    hardMeters.forEach(m => {
      const ansKm = parseFloat((m / 1000).toFixed(2));
      q.push({
        topic: 'measurement', difficulty: 'hard',
        skill: 'measure_decimal', levelBand: [1, 4],
        questionVi: `${m} m bằng bao nhiêu km?`,
        questionEn: `${m} m equals how many km?`,
        answer: ansKm, unit: 'km',
        choices: [ansKm, m / 100, m * 1000, m / 10000].map(x => parseFloat(x.toFixed(2))).sort(() => Math.random() - 0.5),
        explanation: `${m} ÷ 1000 = ${ansKm} km`,
        answerType: 'multiple_choice'
      });
    });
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

    // Basic age (bé 6-12 tuổi, đa dạng nhân vật, chuẩn hóa mốc cuối năm đã qua sinh nhật)
    const easyKids = [
      { vi: 'Bé An', en: 'An', age: 6 },
      { vi: 'Bé Bình', en: 'Binh', age: 7 },
      { vi: 'Bé Chi', en: 'Chi', age: 8 },
      { vi: 'Bé Dũng', en: 'Dung', age: 9 },
      { vi: 'Bé Hà', en: 'Ha', age: 10 },
      { vi: 'Bé Khoa', en: 'Khoa', age: 11 },
      { vi: 'Bé Lan', en: 'Lan', age: 12 },
      { vi: 'Em Minh', en: 'Minh', age: 7 },
      { vi: 'Bạn Nam', en: 'Nam', age: 8 },
      { vi: 'Bạn Thảo', en: 'Thao', age: 9 },
      { vi: 'Bạn Tú', en: 'Tu', age: 10 },
      { vi: 'Bạn Vy', en: 'Vy', age: 11 },
      { vi: 'Em Khánh', en: 'Khanh', age: 6 },
      { vi: 'Bạn Quân', en: 'Quan', age: 12 },
      { vi: 'Bé My', en: 'My', age: 8 }
    ];
    easyKids.forEach(item => {
      const birthYear = currentYear - item.age;
      q.push({
        topic: 'age', difficulty: 'easy',
        skill: 'age_basic', levelBand: [1, 5],
        questionVi: `${item.vi} sinh năm ${birthYear}. Tính đến cuối năm ${currentYear} (đã qua sinh nhật), ${item.vi} bao nhiêu tuổi?`,
        questionEn: `${item.en} was born in ${birthYear}. By the end of ${currentYear} (after their birthday), how old is ${item.en}?`,
        answer: item.age, unitVi: 'tuổi', unitEn: 'yrs',
        choices: generateOptions(item.age, [item.age + 1, item.age - 1, item.age + 2, item.age + 3]),
        explanationVi: `Bước 1: Lấy năm hiện tại trừ năm sinh. Bước 2: ${currentYear} − ${birthYear} = ${item.age} tuổi.`,
        explanationEn: `Step 1: Subtract birth year from current year. Step 2: ${currentYear} − ${birthYear} = ${item.age} years old.`,
        answerType: 'multiple_choice'
      });
    });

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
      const isChild = i % 2 === 0;
      const age = isChild ? rnd(7, 11) : rnd(60, 70);
      const whoVi = isChild ? 'Lan' : 'bà';
      const whoEn = isChild ? 'Lan' : 'Grandma';
      const years = rnd(3, 10);
      const future = age + years;
      q.push({
        topic: 'age', difficulty: 'medium',
        skill: 'age_future', levelBand: [6, 9],
        questionVi: `Năm nay ${whoVi} ${age} tuổi. Sau ${years} năm nữa ${whoVi} bao nhiêu tuổi?`,
        questionEn: `${whoEn} is ${age} years old this year. How old will ${whoEn} be in ${years} years?`,
        answer: future, unitVi: 'tuổi', unitEn: 'yrs',
        choices: [future, future + 1, future - 1, future + 2].sort(() => Math.random() - 0.5),
        explanationVi: `${age} + ${years} = ${future} tuổi`,
        explanationEn: `${age} + ${years} = ${future} years old`,
        answerType: 'multiple_choice'
      });
    }

    // Find birth year (bố mẹ 30-45 hoặc ông bà 60-75, 16 cặp phân biệt)
    const hardBirthCases = [
      { vi: 'mẹ', en: 'mom', age: 30 }, { vi: 'bố', en: 'dad', age: 32 },
      { vi: 'mẹ', en: 'mom', age: 34 }, { vi: 'bố', en: 'dad', age: 35 },
      { vi: 'mẹ', en: 'mom', age: 36 }, { vi: 'bố', en: 'dad', age: 38 },
      { vi: 'mẹ', en: 'mom', age: 40 }, { vi: 'bố', en: 'dad', age: 42 },
      { vi: 'ông', en: 'grandpa', age: 62 }, { vi: 'bà', en: 'grandma', age: 60 },
      { vi: 'ông', en: 'grandpa', age: 65 }, { vi: 'bà', en: 'grandma', age: 64 },
      { vi: 'ông', en: 'grandpa', age: 68 }, { vi: 'bà', en: 'grandma', age: 67 },
      { vi: 'ông', en: 'grandpa', age: 72 }, { vi: 'bà', en: 'grandma', age: 70 }
    ];
    hardBirthCases.forEach(({ vi, en, age }) => {
      const birth = currentYear - age;
      q.push({
        topic: 'age', difficulty: 'hard',
        skill: 'age_birth_year', levelBand: [1, 4],
        questionVi: `Tính đến cuối năm ${currentYear} (đã qua sinh nhật), ${vi} ${age} tuổi. Hỏi ${vi} sinh năm nào?`,
        questionEn: `By the end of ${currentYear} (after their birthday), ${en} is ${age} years old. What year were they born?`,
        answer: birth, unit: '',
        choices: [birth, birth - 1, birth + 1, birth + 2].sort(() => Math.random() - 0.5),
        explanation: `${currentYear} - ${age} = ${birth}`,
        answerType: 'multiple_choice'
      });
    });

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
        answer: t, unitVi: 'giờ', unitEn: 'hours',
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
        answer: t, unitVi: 'giờ', unitEn: 'hours',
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
        answer: t, unitVi: 'giờ', unitEn: 'hours',
        choices: [t, t + 1, Math.max(1, t - 1), t + 2].sort(() => Math.random() - 0.5).slice(0, 4),
        explanationVi: `t = ${dist} ÷ (${v2} - ${v1}) = ${t} giờ`,
        explanationEn: `t = ${dist} ÷ (${v2} - ${v1}) = ${t} hours`,
        answerType: 'multiple_choice'
      });
    }
    // 3. Age ratio + sum/difference (16 distinct realistic problems)
    const ageRatioCases = [
      { child: 7, mult: 5, whoVi: 'mẹ', whoEn: 'mother' },
      { child: 8, mult: 4, whoVi: 'mẹ', whoEn: 'mother' },
      { child: 9, mult: 4, whoVi: 'mẹ', whoEn: 'mother' },
      { child: 10, mult: 4, whoVi: 'bố', whoEn: 'father' },
      { child: 11, mult: 3, whoVi: 'mẹ', whoEn: 'mother' },
      { child: 12, mult: 3, whoVi: 'bố', whoEn: 'father' },
      { child: 6, mult: 5, whoVi: 'mẹ', whoEn: 'mother' },
      { child: 9, mult: 5, whoVi: 'bố', whoEn: 'father' },
      { child: 11, mult: 3, whoVi: 'mẹ', whoEn: 'mother' },
      { child: 8, mult: 5, whoVi: 'bố', whoEn: 'father' }
    ];
    ageRatioCases.forEach(({ child, mult, whoVi, whoEn }) => {
      const parent = child * mult;
      const sum = parent + child;
      q.push({
        topic: 'age', difficulty: 'olympic',
        skill: 'age_ratio', levelBand: [1, 9],
        parentAge: parent, childAge: child,
        questionVi: `Tổng số tuổi của ${whoVi} và con là ${sum} tuổi. Tuổi ${whoVi} gấp ${mult} lần tuổi con. Hỏi con bao nhiêu tuổi?`,
        questionEn: `The sum of ${whoEn}'s and child's ages is ${sum}. The ${whoEn} is ${mult} times as old as the child. How old is the child?`,
        answer: child, unitVi: 'tuổi', unitEn: 'yrs',
        choices: [child, child + 2, Math.max(1, child - 2), child + 4].sort(() => Math.random() - 0.5).slice(0, 4),
        explanationVi: `${sum} ÷ (${mult} + 1) = ${child} tuổi`,
        explanationEn: `${sum} ÷ (${mult} + 1) = ${child} years old`,
        answerType: 'multiple_choice'
      });
    });
    const sumDiffCases = [
      { young: 6, diff: 3 }, { young: 7, diff: 4 }, { young: 8, diff: 5 },
      { young: 9, diff: 4 }, { young: 10, diff: 3 }, { young: 11, diff: 5 }
    ];
    sumDiffCases.forEach(({ young, diff }) => {
      const old = young + diff;
      const sum = old + young;
      q.push({
        topic: 'age', difficulty: 'olympic',
        skill: 'age_sum_diff', levelBand: [1, 9],
        questionVi: `Tổng số tuổi của hai anh em là ${sum} tuổi. Anh hơn em ${diff} tuổi. Hỏi em bao nhiêu tuổi?`,
        questionEn: `The sum of two siblings' ages is ${sum}. The older sibling is ${diff} years older. How old is the younger sibling?`,
        answer: young, unitVi: 'tuổi', unitEn: 'yrs',
        choices: [young, young + 1, young - 1, young + 2].sort(() => Math.random() - 0.5),
        explanationVi: `(${sum} − ${diff}) ÷ 2 = ${young} tuổi`,
        explanationEn: `(${sum} − ${diff}) ÷ 2 = ${young} years old`,
        answerType: 'multiple_choice'
      });
    });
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

  function inferRealWorldSkill(q) {
    if (q.skill) return q.skill;
    const text = (q.questionVi || '').toLowerCase();
    if (q.topic === 'money') {
      if (text.includes('giảm') || text.includes('%')) return 'money_discount';
      if (text.includes('trả lại') || text.includes('thừa') || text.includes('còn lại')) return 'money_change';
      if (text.includes('mỗi') || text.includes('1 quyển') || text.includes('1 chiếc') || text.includes('giá 1')) return 'money_unit_price';
      return 'money_sum';
    }
    if (q.topic === 'time') {
      if (text.includes('qua đêm') || text.includes('sáng hôm sau') || text.includes('ngày hôm sau')) return 'time_overnight';
      if (text.includes('sau') || text.includes('thêm')) return 'time_add_min';
      if (text.includes('bao nhiêu phút') || text.includes('đổi') || text.includes('giờ')) return 'time_duration';
      return 'time_clock_read';
    }
    if (q.topic === 'calendar') {
      if (text.includes('nhuận')) return 'calendar_leap_year';
      if (text.includes('thứ')) return 'calendar_day_of_week';
      if (text.includes('từ ngày')) return 'calendar_date_diff';
      if (text.includes('bao nhiêu ngày') && text.includes('tháng')) return 'calendar_days_in_month';
      return 'calendar_date_diff';
    }
    if (q.topic === 'measurement') {
      if (text.includes('lít') || text.includes('ml')) return 'measure_volume_conv';
      if (text.includes('kg') || text.includes('gam') || text.includes('tấn') || text.includes('yến') || text.includes('tạ')) return 'measure_mass_conv';
      if (text.includes('km') || text.includes('cm') || text.includes('mm') || text.includes('dm') || text.includes('mét')) return 'measure_length_conv';
      return 'measure_word_problem';
    }
    if (q.topic === 'age') {
      if (text.includes('gấp')) return 'age_ratio';
      if (text.includes('tổng') && text.includes('hơn')) return 'age_sum_diff';
      if (text.includes('năm nữa') || text.includes('trước')) return 'age_future_past';
      return 'age_diff';
    }
    if (q.topic === 'motion') {
      if (text.includes('gặp nhau') || text.includes('đuổi kịp') || text.includes('ngược chiều')) return 'motion_meet_chase';
      if (text.includes('vận tốc') || text.includes('km/giờ') || text.includes('km/h')) return 'motion_speed';
      if (text.includes('bao lâu') || text.includes('mấy giờ') || text.includes('thời gian')) return 'motion_time';
      return 'motion_distance';
    }
    return `${q.topic}_general`;
  }

  function expandRealWorld(baseList) {
    // Deduplicate the original pools before topping each topic/tier up to its
    // target count; previously the seen set prevented new duplicates but left
    // duplicate records already present in baseList untouched.
    const out = [];
    const seen = new Set();
    baseList.forEach(q => {
      const key = `${q.topic}|${q.difficulty}|${q.questionVi}`;
      if (seen.has(key)) return;
      seen.add(key);
      out.push(q);
    });
    const countCell = (topic, diff) => out.filter(q => q.topic === topic && q.difficulty === diff).length;
    const pushQ = (q) => {
      const k = `${q.topic}|${q.difficulty}|${q.questionVi}`;
      if (seen.has(k)) return false;
      seen.add(k);
      out.push(q);
      return true;
    };
    const bands = [[1, 3], [4, 6], [7, 9]];
    let idxCounter = 0;
    const nextBand = () => bands[(idxCounter++) % 3];

    // 1. MONEY -> >= 50 per tier (>= 200 total)
    const itemPairs = [
      ['bút chì', 'pencil', 3], ['quyển vở', 'notebook', 7], ['cục tẩy', 'eraser', 2],
      ['thước kẻ', 'ruler', 5], ['hộp màu', 'crayon box', 18], ['ba lô', 'backpack', 45],
      ['quyển truyện', 'storybook', 15], ['bình nước', 'water bottle', 25]
    ];
    for (let i = 0; i < itemPairs.length && countCell('money', 'easy') < 50; i++) {
      for (let j = i + 1; j < itemPairs.length && countCell('money', 'easy') < 50; j++) {
        const [n1v, n1e, p1] = itemPairs[i];
        const [n2v, n2e, p2] = itemPairs[j];
        const ans = (p1 + p2) * 1000;
        pushQ({
          topic: 'money', difficulty: 'easy', skill: 'money_sum', levelBand: nextBand(),
          questionVi: `Bé mua 1 ${n1v} giá ${p1}.000đ và 1 ${n2v} giá ${p2}.000đ. Hỏi bé phải trả tất cả bao nhiêu đồng?`,
          questionEn: `A ${n1e} costs ${p1},000 VND and a ${n2e} costs ${p2},000 VND. How much in total?`,
          answer: ans, unitVi: 'đ', unitEn: ' VND',
          explanationVi: `${p1}.000 + ${p2}.000 = ${ans.toLocaleString('en-US').replace(/,/g, '.')} đồng`,
          explanationEn: `${p1},000 + ${p2},000 = ${ans.toLocaleString('en-US')} VND`,
          answerType: 'numeric'
        });
      }
    }
    for (let qty = 2; qty <= 8 && countCell('money', 'medium') < 50; qty++) {
      for (let price = 4; price <= 14 && countCell('money', 'medium') < 50; price += 2) {
        const total = qty * price * 1000;
        const paid = Math.ceil((total + 10000) / 50000) * 50000;
        const change = paid - total;
        pushQ({
          topic: 'money', difficulty: 'medium', skill: 'money_change', levelBand: nextBand(),
          questionVi: `Mẹ mua ${qty} quyển vở, mỗi quyển giá ${price}.000đ. Mẹ đưa cô bán hàng ${paid / 1000}.000đ. Hỏi mẹ được trả lại bao nhiêu đồng?`,
          questionEn: `Mom buys ${qty} notebooks at ${price},000 VND each and pays ${paid / 1000},000 VND. How much change does she get?`,
          answer: change, unitVi: 'đ', unitEn: ' VND',
          explanationVi: `Tiền hàng: ${qty} × ${price}.000 = ${total / 1000}.000đ. Tiền thừa: ${paid / 1000}.000 − ${total / 1000}.000 = ${change}đ`,
          explanationEn: `Cost: ${qty} × ${price},000 = ${total}. Change: ${paid} − ${total} = ${change} VND`,
          answerType: 'numeric'
        });
      }
    }
    for (let base = 40; base <= 120 && countCell('money', 'hard') < 50; base += 10) {
      for (const pct of [10, 20, 25, 50]) {
        if (countCell('money', 'hard') >= 50) break;
        const orig = base * 1000;
        const finalP = orig * (100 - pct) / 100;
        pushQ({
          topic: 'money', difficulty: 'hard', skill: 'money_discount', levelBand: nextBand(),
          questionVi: `Một chiếc áo giá ${base}.000đ đang được giảm giá ${pct}%. Hỏi giá sau khi giảm là bao nhiêu đồng?`,
          questionEn: `A shirt priced at ${base},000 VND is ${pct}% off. What is the sale price?`,
          answer: finalP, unitVi: 'đ', unitEn: ' VND',
          explanationVi: `Giảm ${pct}% còn ${100 - pct}%: ${base}.000 × ${100 - pct} ÷ 100 = ${finalP}đ`,
          explanationEn: `${100 - pct}% of ${orig} = ${finalP} VND`,
          answerType: 'numeric'
        });
      }
    }
    for (let n = 3; n <= 7 && countCell('money', 'olympic') < 50; n++) {
      for (let p = 12; p <= 28 && countCell('money', 'olympic') < 50; p += 4) {
        const promo = Math.floor(n / 3);
        const payQty = n - promo;
        const total = payQty * p * 1000;
        pushQ({
          topic: 'money', difficulty: 'olympic', skill: 'money_promo', levelBand: nextBand(),
          questionVi: `Cửa hàng có chương trình "Mua 2 tặng 1". Mỗi hộp sữa giá ${p}.000đ. Để có ${n} hộp sữa, cần trả ít nhất bao nhiêu đồng?`,
          questionEn: `A store offers "Buy 2 Get 1 Free". Each milk pack costs ${p},000 VND. What is the minimum cost to get ${n} packs?`,
          answer: total, unitVi: 'đ', unitEn: ' VND',
          explanationVi: `Trong ${n} hộp có ${promo} hộp tặng, chỉ trả tiền ${payQty} hộp: ${payQty} × ${p}.000 = ${total}đ`,
          explanationEn: `With ${promo} free pack(s), pay for ${payQty}: ${payQty} × ${p},000 = ${total} VND`,
          answerType: 'numeric'
        });
      }
    }

    // 2. TIME -> >= 50 per tier (>= 200 total)
    for (let h = 1; h <= 6 && countCell('time', 'easy') < 50; h++) {
      for (const m of [10, 15, 20, 25, 30, 40, 45, 50]) {
        if (countCell('time', 'easy') >= 50) break;
        const ans = h * 60 + m;
        pushQ({
          topic: 'time', difficulty: 'easy', skill: 'time_duration', levelBand: nextBand(),
          questionVi: `Đổi ${h} giờ ${m} phút ra phút: kết quả là bao nhiêu phút?`,
          questionEn: `Convert ${h} hour(s) ${m} minutes into minutes.`,
          answer: ans, unitVi: 'phút', unitEn: 'min',
          explanationVi: `${h} × 60 + ${m} = ${ans} phút`,
          explanationEn: `${h} × 60 + ${m} = ${ans} min`,
          answerType: 'numeric'
        });
      }
    }
    for (let sH = 7; sH <= 15 && countCell('time', 'medium') < 50; sH++) {
      for (const dur of [35, 45, 50, 75, 90, 105]) {
        if (countCell('time', 'medium') >= 50) break;
        const endTotal = sH * 60 + 10 + dur;
        const endH = Math.floor(endTotal / 60);
        const endM = endTotal % 60;
        const endMStr = String(endM).padStart(2, '0');
        pushQ({
          topic: 'time', difficulty: 'medium', skill: 'time_duration', levelBand: nextBand(),
          questionVi: `Tiết học bắt đầu lúc ${sH} giờ 10 phút và kết thúc lúc ${endH} giờ ${endMStr} phút cùng ngày. Hỏi tiết học kéo dài bao nhiêu phút?`,
          questionEn: `A class starts at ${sH}:10 and ends at ${endH}:${endMStr} the same day. How many minutes long is it?`,
          answer: dur, unitVi: 'phút', unitEn: 'min',
          explanationVi: `Từ ${sH}:10 đến ${endH}:${endMStr} là ${dur} phút.`,
          explanationEn: `From ${sH}:10 to ${endH}:${endMStr} is ${dur} minutes.`,
          answerType: 'numeric'
        });
      }
    }
    for (let h1 = 6; h1 <= 12 && countCell('time', 'hard') < 50; h1++) {
      for (let dh = 1; dh <= 5 && countCell('time', 'hard') < 50; dh++) {
        for (const m2 of [15, 30, 45]) {
          if (countCell('time', 'hard') >= 50) break;
          const totalMin = dh * 60 + m2;
          pushQ({
            topic: 'time', difficulty: 'hard', skill: 'time_duration', levelBand: nextBand(),
            questionVi: `Một chuyến tàu khởi hành lúc ${h1} giờ 00 phút và đến nơi lúc ${h1 + dh} giờ ${m2} phút cùng ngày. Hỏi chuyến tàu đi hết bao nhiêu phút?`,
            questionEn: `A train departs at ${h1}:00 and arrives at ${h1 + dh}:${m2} the same day. How many minutes does the trip take?`,
            answer: totalMin, unitVi: 'phút', unitEn: 'min',
            explanationVi: `Từ ${h1}:00 đến ${h1 + dh}:${m2} là ${dh} giờ ${m2} phút = ${totalMin} phút.`,
            explanationEn: `From ${h1}:00 to ${h1 + dh}:${m2} is ${dh}h ${m2}m = ${totalMin} min.`,
            answerType: 'numeric'
          });
        }
      }
    }
    for (let nightH = 20; nightH <= 23 && countCell('time', 'olympic') < 50; nightH++) {
      for (let mornH = 5; mornH <= 8 && countCell('time', 'olympic') < 50; mornH++) {
        const totalMin = ((24 - nightH) + mornH) * 60;
        pushQ({
          topic: 'time', difficulty: 'olympic', skill: 'time_overnight', levelBand: nextBand(),
          questionVi: `Chuyến xe đêm xuất phát lúc ${nightH} giờ 00 phút hôm nay và đến nơi lúc ${mornH} giờ 00 phút sáng hôm sau. Hỏi chuyến xe đi hết bao nhiêu phút?`,
          questionEn: `An overnight bus departs at ${nightH}:00 today and arrives at ${mornH}:00 next morning. How many minutes is the trip?`,
          answer: totalMin, unitVi: 'phút', unitEn: 'min',
          explanationVi: `Qua đêm: (24 − ${nightH}) + ${mornH} = ${(24 - nightH) + mornH} giờ = ${totalMin} phút.`,
          explanationEn: `Overnight: (24 − ${nightH}) + ${mornH} = ${(24 - nightH) + mornH} hours = ${totalMin} min.`,
          answerType: 'numeric'
        });
      }
    }

    // 3. CALENDAR -> >= 50 per tier (>= 200 total)
    for (let w = 2; w <= 22 && countCell('calendar', 'easy') < 56; w++) {
      pushQ({
        topic: 'calendar', difficulty: 'easy', skill: 'calendar_days_in_month', levelBand: w % 2 === 0 ? [4, 6] : [7, 9],
        questionVi: `Kỳ nghỉ kéo dài đúng ${w} tuần. Hỏi kỳ nghỉ đó có tất cả bao nhiêu ngày?`,
        questionEn: `A break lasts exactly ${w} weeks. How many days is that in total?`,
        answer: w * 7, unitVi: 'ngày', unitEn: 'days',
        explanationVi: `${w} × 7 = ${w * 7} ngày`,
        explanationEn: `${w} × 7 = ${w * 7} days`,
        answerType: 'numeric'
      });
    }
    for (let weeks = 1; weeks <= 5 && countCell('calendar', 'easy') < 56; weeks++) {
      for (let days = 1; days <= 5 && countCell('calendar', 'easy') < 56; days++) {
        const totalDays = weeks * 7 + days;
        pushQ({
          topic: 'calendar', difficulty: 'easy', skill: 'calendar_duration', levelBand: [1, 6],
          questionVi: `Một chuyến đi kéo dài ${weeks} tuần và ${days} ngày. Hỏi chuyến đi kéo dài tất cả bao nhiêu ngày?`,
          questionEn: `A trip lasts ${weeks} weeks and ${days} days. How many days does it last in total?`,
          answer: totalDays, unitVi: 'ngày', unitEn: 'days',
          explanationVi: `${weeks} tuần = ${weeks * 7} ngày; ${weeks * 7} + ${days} = ${totalDays} ngày.`,
          explanationEn: `${weeks} weeks = ${weeks * 7} days; ${weeks * 7} + ${days} = ${totalDays} days.`,
          answerType: 'numeric'
        });
      }
    }
    const months31 = [1, 3, 5, 7, 8, 10, 12];
    const months30 = [4, 6, 9, 11];
    const variedSpans = [7, 9, 11, 13, 15, 17, 18, 20, 21, 23];
    for (const m of months31) {
      if (countCell('calendar', 'medium') >= 50) break;
      for (let d1 = 2; d1 <= 10 && countCell('calendar', 'medium') < 50; d1 += 2) {
        const span = variedSpans[(m * 3 + d1) % variedSpans.length];
        const d2 = Math.min(31, d1 + span);
        pushQ({
          topic: 'calendar', difficulty: 'medium', skill: 'calendar_date_diff', levelBand: nextBand(),
          questionVi: `Từ ngày ${d1} tháng ${m} đến ngày ${d2} tháng ${m} là bao nhiêu ngày (số ngày đã trôi qua, không tính ngày bắt đầu)?`,
          questionEn: `How many days pass from day ${d1} to day ${d2} of month ${m} (excluding the start date)?`,
          answer: d2 - d1, unitVi: 'ngày', unitEn: 'days',
          explanationVi: `${d2} − ${d1} = ${d2 - d1} ngày`,
          explanationEn: `${d2} − ${d1} = ${d2 - d1} days`,
          answerType: 'numeric'
        });
      }
    }
    for (const m of months30) {
      if (countCell('calendar', 'medium') >= 50) break;
      pushQ({
        topic: 'calendar', difficulty: 'medium', skill: 'calendar_days_in_month', levelBand: nextBand(),
        questionVi: `Tháng ${m} có bao nhiêu ngày?`,
        questionEn: `How many days are in month ${m}?`,
        answer: 30, unitVi: 'ngày', unitEn: 'days',
        explanationVi: `Tháng ${m} luôn có 30 ngày.`,
        explanationEn: `Month ${m} has 30 days.`,
        answerType: 'numeric'
      });
    }
    for (let yr = 2004; yr <= 2040 && countCell('calendar', 'olympic') < 50; yr += 4) {
      const spanMode = (yr / 4) % 3;
      if (spanMode === 0) {
        pushQ({
          topic: 'calendar', difficulty: 'olympic', skill: 'calendar_leap_year', levelBand: nextBand(),
          questionVi: `Năm ${yr} là năm nhuận. Hỏi từ ngày 1/1/${yr} đến hết ngày 31/12/${yr + 1} có tất cả bao nhiêu ngày?`,
          questionEn: `${yr} is a leap year. How many days are there in total across ${yr} and ${yr + 1}?`,
          answer: 366 + 365, unitVi: 'ngày', unitEn: 'days',
          explanationVi: `Năm nhuận ${yr} có 366 ngày, năm ${yr + 1} có 365 ngày → 366 + 365 = 731 ngày.`,
          explanationEn: `Leap year ${yr} (366) + ${yr + 1} (365) = 731 days.`,
          answerType: 'numeric'
        });
      } else if (spanMode === 1) {
        pushQ({
          topic: 'calendar', difficulty: 'olympic', skill: 'calendar_leap_year', levelBand: nextBand(),
          questionVi: `Năm ${yr} là năm nhuận. Hỏi tổng số ngày của 3 tháng đầu năm (tháng 1, tháng 2, tháng 3) năm ${yr} là bao nhiêu?`,
          questionEn: `${yr} is a leap year. How many days are there in total in Jan, Feb, and Mar of ${yr}?`,
          answer: 31 + 29 + 31, unitVi: 'ngày', unitEn: 'days',
          explanationVi: `Năm nhuận có tháng 2 gồm 29 ngày → 31 + 29 + 31 = 91 ngày.`,
          explanationEn: `A leap year has 29 days in Feb → 31 + 29 + 31 = 91 days.`,
          answerType: 'numeric'
        });
      } else {
        pushQ({
          topic: 'calendar', difficulty: 'olympic', skill: 'calendar_leap_year', levelBand: nextBand(),
          questionVi: `Năm ${yr} là năm nhuận. Hỏi năm ${yr} có bao nhiêu ngày hơn năm không nhuận ${yr + 1} và tổng 5 năm từ ${yr} đến ${yr + 4} (có 2 năm nhuận) là bao nhiêu? Tính tổng số ngày 5 năm.`,
          questionEn: `${yr} and ${yr + 4} are leap years, while the 3 years in between are non-leap years. How many total days are in the 5 years from ${yr} to ${yr + 4}?`,
          answer: 2 * 366 + 3 * 365, unitVi: 'ngày', unitEn: 'days',
          explanationVi: `2 × 366 + 3 × 365 = 732 + 1095 = 1827 ngày.`,
          explanationEn: `2 × 366 + 3 × 365 = 732 + 1095 = 1827 days.`,
          answerType: 'numeric'
        });
      }
      if (countCell('calendar', 'olympic') < 50) {
        const extraYrs = (yr % 8 === 0) ? 2 : 3;
        const total = 366 + extraYrs * 365;
        pushQ({
          topic: 'calendar', difficulty: 'olympic', skill: 'calendar_leap_year', levelBand: nextBand(),
          questionVi: `Biết ${yr} là năm nhuận và ${extraYrs} năm liền sau đều là năm không nhuận. Hỏi cả ${extraYrs + 1} năm liên tiếp từ ${yr} đến ${yr + extraYrs} có tổng cộng bao nhiêu ngày?`,
          questionEn: `Given ${yr} is a leap year and the next ${extraYrs} years are non-leap years, how many days are there in total from ${yr} through ${yr + extraYrs}?`,
          answer: total, unitVi: 'ngày', unitEn: 'days',
          explanationVi: `366 + ${extraYrs} × 365 = ${total} ngày.`,
          explanationEn: `366 + ${extraYrs} × 365 = ${total} days.`,
          answerType: 'numeric'
        });
      }
    }
    for (let d = 1; d <= 15 && countCell('calendar', 'olympic') < 50; d++) {
      const d2 = d + (d % 5) + 1;
      const ans = (31 - d + 1) + d2;
      pushQ({
        topic: 'calendar', difficulty: 'olympic', skill: 'calendar_date_diff', levelBand: nextBand(),
        questionVi: `Một dự án kéo dài từ ngày ${d}/3 đến hết ngày ${d2}/4 cùng năm. Tổng số ngày (tính cả 2 ngày đầu và cuối) là bao nhiêu ngày?`,
        questionEn: `A project runs from March ${d} through April ${d2} (inclusive). How many days is that?`,
        answer: ans, unitVi: 'ngày', unitEn: 'days',
        explanationVi: `Tháng 3 có 31 ngày: còn (31 − ${d} + 1) = ${32 - d} ngày ở tháng 3 cộng ${d2} ngày tháng 4 = ${ans} ngày.`,
        explanationEn: `March has 31 days: (31 − ${d} + 1) + ${d2} = ${ans} days.`,
        answerType: 'numeric'
      });
    }

    // 4. MEASUREMENT -> >= 50 per tier (>= 200 total)
    for (let m = 2; m <= 25 && countCell('measurement', 'easy') < 50; m++) {
      pushQ({
        topic: 'measurement', difficulty: 'easy', skill: 'measure_length_conv', levelBand: nextBand(),
        questionVi: `Đổi ${m} mét ra xăng-ti-mét: ${m} m = ? cm`,
        questionEn: `Convert ${m} meters to centimeters: ${m} m = ? cm`,
        answer: m * 100, unitVi: 'cm', unitEn: 'cm',
        explanationVi: `${m} × 100 = ${m * 100} cm`,
        explanationEn: `${m} × 100 = ${m * 100} cm`,
        answerType: 'numeric'
      });
    }
    if (countCell('measurement', 'easy') < 50) {
      pushQ({
        topic: 'measurement', difficulty: 'easy', skill: 'measure_length_conv', levelBand: [1, 3],
        questionVi: 'Một sợi dây dài 1 m 75 cm. Hỏi sợi dây dài bao nhiêu xăng-ti-mét?',
        questionEn: 'A rope is 1 m 75 cm long. How many centimeters long is it?',
        answer: 175, unitVi: 'cm', unitEn: 'cm',
        explanationVi: '1 m = 100 cm; 100 + 75 = 175 cm.',
        explanationEn: '1 m = 100 cm; 100 + 75 = 175 cm.',
        answerType: 'numeric'
      });
    }
    for (let kg = 1; kg <= 12 && countCell('measurement', 'medium') < 50; kg++) {
      for (const g of [200, 350, 500, 750]) {
        if (countCell('measurement', 'medium') >= 50) break;
        const ans = kg * 1000 + g;
        pushQ({
          topic: 'measurement', difficulty: 'medium', skill: 'measure_mass_conv', levelBand: nextBand(),
          questionVi: `Một túi gạo nặng ${kg} kg ${g} g. Đổi ra gam là bao nhiêu gam?`,
          questionEn: `A bag of rice weighs ${kg} kg ${g} g. How many grams is that?`,
          answer: ans, unitVi: 'g', unitEn: 'g',
          explanationVi: `${kg} × 1000 + ${g} = ${ans} g`,
          explanationEn: `${kg} × 1000 + ${g} = ${ans} g`,
          answerType: 'numeric'
        });
      }
    }
    for (let l = 2; l <= 10 && countCell('measurement', 'hard') < 50; l++) {
      for (const ml of [250, 400, 600, 750]) {
        if (countCell('measurement', 'hard') >= 50) break;
        const ans = l * 1000 - ml;
        pushQ({
          topic: 'measurement', difficulty: 'hard', skill: 'measure_volume_conv', levelBand: nextBand(),
          questionVi: `Bình có ${l} lít nước, đã rót ra ${ml} ml. Hỏi trong bình còn lại bao nhiêu ml nước?`,
          questionEn: `A jug holds ${l} liters of water and ${ml} ml is poured out. How many ml remain?`,
          answer: ans, unitVi: 'ml', unitEn: 'ml',
          explanationVi: `${l} lít = ${l * 1000} ml. Còn lại: ${l * 1000} − ${ml} = ${ans} ml`,
          explanationEn: `${l} L = ${l * 1000} ml. Remaining: ${l * 1000} − ${ml} = ${ans} ml`,
          answerType: 'numeric'
        });
      }
    }
    for (let tan = 1; tan <= 8 && countCell('measurement', 'olympic') < 50; tan++) {
      for (const ta of [2, 4, 5, 7, 9]) {
        if (countCell('measurement', 'olympic') >= 50) break;
        const ans = tan * 1000 + ta * 100;
        pushQ({
          topic: 'measurement', difficulty: 'olympic', skill: 'measure_mass_conv', levelBand: nextBand(),
          questionVi: `Một xe tải chở ${tan} tấn ${ta} tạ hàng. Hỏi xe chở tất cả bao nhiêu ki-lô-gam hàng?`,
          questionEn: `A truck carries ${tan} metric tons and ${ta}00 kg of cargo. How many kg in total?`,
          answer: ans, unitVi: 'kg', unitEn: 'kg',
          explanationVi: `${tan} tấn = ${tan * 1000} kg, ${ta} tạ = ${ta * 100} kg → Tổng = ${ans} kg`,
          explanationEn: `${tan} t = ${tan * 1000} kg + ${ta * 100} kg = ${ans} kg`,
          answerType: 'numeric'
        });
      }
    }

    // 5. AGE -> >= 50 per tier (>= 200 total)
    for (let a = 6; a <= 12 && countCell('age', 'easy') < 50; a++) {
      for (let d = 2; d <= 9 && countCell('age', 'easy') < 50; d++) {
        pushQ({
          topic: 'age', difficulty: 'easy', skill: 'age_diff', levelBand: nextBand(),
          questionVi: `Em ${a} tuổi, anh hơn em ${d} tuổi. Hỏi anh bao nhiêu tuổi?`,
          questionEn: `The younger sibling is ${a} years old and the older is ${d} years older. How old is the older sibling?`,
          answer: a + d, unitVi: 'tuổi', unitEn: 'yrs',
          explanationVi: `${a} + ${d} = ${a + d} tuổi`,
          explanationEn: `${a} + ${d} = ${a + d} years old`,
          answerType: 'numeric'
        });
      }
    }
    for (let a = 7; a <= 14 && countCell('age', 'medium') < 50; a++) {
      for (const k of [3, 5, 7]) {
        if (countCell('age', 'medium') >= 50) break;
        const p = a + 24;
        pushQ({
          topic: 'age', difficulty: 'medium', skill: 'age_future_past', levelBand: nextBand(),
          questionVi: `Hiện nay con ${a} tuổi, mẹ ${p} tuổi. Hỏi ${k} năm nữa tổng số tuổi của hai mẹ con là bao nhiêu?`,
          questionEn: `Now the child is ${a} and mom is ${p}. What will the sum of their ages be in ${k} years?`,
          answer: a + p + 2 * k, unitVi: 'tuổi', unitEn: 'yrs',
          explanationVi: `Mỗi người tăng ${k} tuổi: (${a} + ${k}) + (${p} + ${k}) = ${a + p + 2 * k} tuổi`,
          explanationEn: `Each gains ${k} years: ${a + k} + ${p + k} = ${a + p + 2 * k}`,
          answerType: 'numeric'
        });
      }
    }
    for (let y = 5; y <= 12 && countCell('age', 'hard') < 50; y++) {
      for (let d = 3; d <= 9 && countCell('age', 'hard') < 50; d++) {
        const sum = y + (y + d);
        pushQ({
          topic: 'age', difficulty: 'hard', skill: 'age_sum_diff', levelBand: nextBand(),
          questionVi: `Tổng số tuổi của hai chị em là ${sum} tuổi. Chị hơn em ${d} tuổi. Hỏi tuổi của em là bao nhiêu?`,
          questionEn: `The sum of two sisters' ages is ${sum}. The older is ${d} years older. How old is the younger sister?`,
          answer: y, unitVi: 'tuổi', unitEn: 'yrs',
          explanationVi: `(${sum} − ${d}) ÷ 2 = ${y} tuổi`,
          explanationEn: `(${sum} − ${d}) ÷ 2 = ${y}`,
          answerType: 'numeric'
        });
      }
    }
    for (let c = 6; c <= 14 && countCell('age', 'olympic') < 50; c++) {
      for (const m of [3, 4, 5]) {
        if (countCell('age', 'olympic') >= 50) break;
        const parent = c * m;
        const diff = parent - c;
        if (diff < 22 || parent > 55) continue;
        pushQ({
          topic: 'age', difficulty: 'olympic', skill: 'age_ratio', levelBand: nextBand(),
          parentAge: parent, childAge: c,
          questionVi: `Hiện nay tuổi bố gấp ${m} lần tuổi con. Biết bố hơn con ${diff} tuổi. Hỏi hiện nay con bao nhiêu tuổi?`,
          questionEn: `Dad is ${m} times as old as his child, and Dad is ${diff} years older. How old is the child?`,
          answer: c, unitVi: 'tuổi', unitEn: 'yrs',
          explanationVi: `Hiệu số phần: ${m} − 1 = ${m - 1} phần. Tuổi con: ${diff} ÷ ${m - 1} = ${c} tuổi.`,
          explanationEn: `${diff} ÷ (${m} − 1) = ${c} years old`,
          answerType: 'numeric'
        });
      }
    }
    for (let c = 6; c <= 13 && countCell('age', 'olympic') < 50; c++) {
      for (const k of [2, 3, 4, 5]) {
        if (countCell('age', 'olympic') >= 50) break;
        const parent = c * 3 + k * 2;
        const diff = parent - c;
        if (diff < 22 || parent > 55) continue;
        const futureChild = c + k;
        const futureParent = parent + k;
        pushQ({
          topic: 'age', difficulty: 'olympic', skill: 'age_future_past', levelBand: nextBand(),
          parentAge: parent, childAge: c,
          questionVi: `Hiện nay mẹ ${parent} tuổi và con ${c} tuổi. Hỏi sau ${k} năm nữa tổng số tuổi của hai mẹ con là bao nhiêu?`,
          questionEn: `Mom is ${parent} and her child is ${c}. What will the sum of their ages be in ${k} years?`,
          answer: futureChild + futureParent, unitVi: 'tuổi', unitEn: 'yrs',
          explanationVi: `(${parent} + ${k}) + (${c} + ${k}) = ${futureChild + futureParent} tuổi.`,
          explanationEn: `(${parent} + ${k}) + (${c} + ${k}) = ${futureChild + futureParent} years.`,
          answerType: 'numeric'
        });
      }
    }

    // 6. MOTION -> >= 50 per tier (>= 200 total)
    for (let v = 4; v <= 15 && countCell('motion', 'easy') < 50; v++) {
      for (let t = 2; t <= 6 && countCell('motion', 'easy') < 50; t++) {
        pushQ({
          topic: 'motion', difficulty: 'easy', skill: 'motion_distance', levelBand: nextBand(),
          questionVi: `Một bạn đi xe đạp mỗi giờ đi được ${v} km. Hỏi trong ${t} giờ bạn đi được bao nhiêu km?`,
          questionEn: `A cyclist rides ${v} km each hour. How far do they travel in ${t} hours?`,
          answer: v * t, unitVi: 'km', unitEn: 'km',
          explanationVi: `${v} × ${t} = ${v * t} km`,
          explanationEn: `${v} × ${t} = ${v * t} km`,
          answerType: 'numeric'
        });
      }
    }
    for (let v = 30; v <= 70 && countCell('motion', 'medium') < 50; v += 5) {
      for (const t of [2, 3, 4]) {
        if (countCell('motion', 'medium') >= 50) break;
        const s = v * t;
        pushQ({
          topic: 'motion', difficulty: 'medium', skill: 'motion_speed', levelBand: nextBand(),
          questionVi: `Ô tô đi quãng đường ${s} km hết ${t} giờ. Tính vận tốc của ô tô (km/giờ)?`,
          questionEn: `A car travels ${s} km in ${t} hours. What is its speed in km/h?`,
          answer: v, unitVi: 'km/h', unitEn: 'km/h',
          explanationVi: `${s} ÷ ${t} = ${v} km/giờ`,
          explanationEn: `${s} ÷ ${t} = ${v} km/h`,
          answerType: 'numeric'
        });
      }
    }
    for (let v = 40; v <= 80 && countCell('motion', 'hard') < 50; v += 5) {
      for (let t = 2; t <= 6 && countCell('motion', 'hard') < 50; t++) {
        const s = v * t;
        pushQ({
          topic: 'motion', difficulty: 'hard', skill: 'motion_time', levelBand: nextBand(),
          questionVi: `Quãng đường dài ${s} km. Một xe chạy với vận tốc ${v} km/giờ thì đi hết quãng đường đó trong bao nhiêu giờ?`,
          questionEn: `A road is ${s} km long. At ${v} km/h, how many hours does the trip take?`,
          answer: t, unitVi: 'giờ', unitEn: 'hrs',
          explanationVi: `${s} ÷ ${v} = ${t} giờ`,
          explanationEn: `${s} ÷ ${v} = ${t} hours`,
          answerType: 'numeric'
        });
      }
    }
    for (let v1 = 35; v1 <= 55 && countCell('motion', 'olympic') < 50; v1 += 5) {
      for (let v2 = 45; v2 <= 65 && countCell('motion', 'olympic') < 50; v2 += 5) {
        const t = 2 + (((v1 + v2) / 5) % 4);
        const dist = (v1 + v2) * t;
        pushQ({
          topic: 'motion', difficulty: 'olympic', skill: 'motion_meet_chase', levelBand: nextBand(),
          questionVi: `Hai xe khởi hành cùng lúc đi ngược chiều nhau từ hai bến cách nhau ${dist} km, với vận tốc lần lượt là ${v1} km/h và ${v2} km/h. Hỏi sau mấy giờ hai xe gặp nhau?`,
          questionEn: `Two vehicles start at the same time from ${dist} km apart toward each other at ${v1} km/h and ${v2} km/h. After how many hours do they meet?`,
          answer: t, unitVi: 'giờ', unitEn: 'hrs',
          explanationVi: `Tổng vận tốc: ${v1} + ${v2} = ${v1 + v2} km/h. Thời gian gặp: ${dist} ÷ ${v1 + v2} = ${t} giờ.`,
          explanationEn: `Combined speed: ${v1 + v2} km/h. Time = ${dist} ÷ ${v1 + v2} = ${t} hours.`,
          answerType: 'numeric'
        });
      }
    }
    const extraMeetCases = [
      { distance: 100, v1: 30, v2: 20, time: 2 },
      { distance: 180, v1: 40, v2: 50, time: 2 },
      { distance: 90, v1: 20, v2: 25, time: 2 },
      { distance: 150, v1: 40, v2: 35, time: 2 },
      { distance: 240, v1: 50, v2: 30, time: 3 },
      { distance: 240, v1: 45, v2: 35, time: 3 }
    ];
    for (const c of extraMeetCases) {
      if (countCell('motion', 'olympic') >= 50) break;
      pushQ({
        topic: 'motion', difficulty: 'olympic', skill: 'motion_meet_chase', levelBand: [7, 9],
        questionVi: `Hai xe cách nhau ${c.distance} km và đi ngược chiều để gặp nhau. Vận tốc lần lượt là ${c.v1} km/giờ và ${c.v2} km/giờ. Sau bao lâu hai xe gặp nhau?`,
        questionEn: `Two vehicles are ${c.distance} km apart and travel toward each other at ${c.v1} km/h and ${c.v2} km/h. How long until they meet?`,
        answer: c.time, unitVi: 'giờ', unitEn: 'hours',
        explanationVi: `Tổng vận tốc: ${c.v1} + ${c.v2} = ${c.v1 + c.v2} km/giờ. Thời gian: ${c.distance} ÷ ${c.v1 + c.v2} = ${c.time} giờ.`,
        explanationEn: `Combined speed: ${c.v1} + ${c.v2} = ${c.v1 + c.v2} km/h. Time: ${c.distance} ÷ ${c.v1 + c.v2} = ${c.time} hours.`,
        answerType: 'numeric'
      });
    }

    // ── Fill remaining thin Q4 cells so every playable (diff, topic, level 1..9) has >= 10 questions ──
    const easyMeasMid = [
      { n: 2, unitFrom: 'kg', unitTo: 'g', mul: 1000, itemVi: 'túi gạo', itemEn: 'a bag of rice' },
      { n: 4, unitFrom: 'kg', unitTo: 'g', mul: 1000, itemVi: 'quả dưa hấu', itemEn: 'a watermelon' },
      { n: 7, unitFrom: 'kg', unitTo: 'g', mul: 1000, itemVi: 'thùng táo', itemEn: 'a crate of apples' },
      { n: 3, unitFrom: 'lít', unitEnFrom: 'liters', unitTo: 'ml', mul: 1000, itemVi: 'bình nước', itemEn: 'a water jug' }
    ];
    for (const em of easyMeasMid) {
      const ans = em.n * em.mul;
      const uEn = em.unitEnFrom || em.unitFrom;
      pushQ({
        topic: 'measurement', difficulty: 'easy', skill: 'measure_mass_conv', levelBand: [4, 6],
        questionVi: `Một ${em.itemVi} nặng hoặc chứa ${em.n} ${em.unitFrom}. Đổi ra ${em.unitTo} là bao nhiêu?`,
        questionEn: `If ${em.itemEn} measures ${em.n} ${uEn}, how many ${em.unitTo} is that?`,
        answer: ans, unitVi: em.unitTo, unitEn: em.unitTo,
        explanationVi: `${em.n} ${em.unitFrom} = ${em.n} × ${em.mul} = ${ans} ${em.unitTo}.`,
        explanationEn: `${em.n} ${uEn} = ${em.n} × ${em.mul} = ${ans} ${em.unitTo}.`,
        answerType: 'numeric'
      });
    }

    const easyMeasHi = [
      { total: 140, cut: 55, itemVi: 'sợi dây ruy-băng', itemEn: 'ribbon' },
      { total: 200, cut: 75, itemVi: 'cuộn dây thừng', itemEn: 'rope' },
      { total: 165, cut: 80, itemVi: 'thanh gỗ', itemEn: 'wooden strip' },
      { total: 185, cut: 95, itemVi: 'dải vải', itemEn: 'cloth strip' }
    ];
    for (const eh of easyMeasHi) {
      const ans = eh.total - eh.cut;
      pushQ({
        topic: 'measurement', difficulty: 'easy', skill: 'measure_2step', levelBand: [7, 9],
        questionVi: `Một ${eh.itemVi} dài ${eh.total} cm. Bé cắt đi ${eh.cut} cm để gói quà. Phần còn lại dài bao nhiêu cm?`,
        questionEn: `A ${eh.itemEn} is ${eh.total} cm long. You cut off ${eh.cut} cm for wrapping. How many cm are left?`,
        answer: ans, unitVi: 'cm', unitEn: 'cm',
        explanationVi: `${eh.total} - ${eh.cut} = ${ans} cm.`,
        explanationEn: `${eh.total} - ${eh.cut} = ${ans} cm.`,
        answerType: 'numeric'
      });
    }

    const easyMoneyHi = [
      { a: 12000, b: 8000, pay: 50000, itemVi: 'quyển truyện và hộp màu', itemEn: 'a storybook and crayons' },
      { a: 15000, b: 14000, pay: 50000, itemVi: 'bút máy và thước kẻ', itemEn: 'a pen and a ruler' },
      { a: 18000, b: 7000, pay: 50000, itemVi: 'túi bánh và hộp sữa', itemEn: 'snacks and milk' },
      { a: 22000, b: 13000, pay: 50000, itemVi: 'quyển vở và compa', itemEn: 'a notebook and compass' },
      { a: 26000, b: 14000, pay: 100000, itemVi: 'ba lô nhỏ và nhãn vở', itemEn: 'a pouch and stickers' },
      { a: 35000, b: 25000, pay: 100000, itemVi: 'áo mưa và mũ vải', itemEn: 'a raincoat and cap' }
    ];
    for (const emh of easyMoneyHi) {
      const sum = emh.a + emh.b;
      const ans = emh.pay - sum;
      pushQ({
        topic: 'money', difficulty: 'easy', skill: 'money_change', levelBand: [7, 9],
        questionVi: `Mua ${emh.itemVi} hết lần lượt ${emh.a.toLocaleString('vi-VN')}đ và ${emh.b.toLocaleString('vi-VN')}đ. Đưa cô bán hàng ${emh.pay.toLocaleString('vi-VN')}đ thì được thối lại bao nhiêu đồng?`,
        questionEn: `Buying ${emh.itemEn} costs ${emh.a.toLocaleString('en-US')} VND and ${emh.b.toLocaleString('en-US')} VND. If you pay ${emh.pay.toLocaleString('en-US')} VND, how many VND change do you get?`,
        answer: ans, unitVi: 'đ', unitEn: ' VND',
        explanationVi: `Tổng: ${sum.toLocaleString('vi-VN')}đ. Tiền thừa: ${emh.pay.toLocaleString('vi-VN')}đ - ${sum.toLocaleString('vi-VN')}đ = ${ans.toLocaleString('vi-VN')}đ.`,
        explanationEn: `Total: ${sum.toLocaleString('en-US')} VND. Change: ${emh.pay.toLocaleString('en-US')} - ${sum.toLocaleString('en-US')} = ${ans.toLocaleString('en-US')} VND.`,
        answerType: 'numeric'
      });
    }

    const medMotionLo = [
      { v: 12, t: 3, vehVi: 'xe đạp', vehEn: 'bicycle' },
      { v: 15, t: 4, vehVi: 'xe đạp điện', vehEn: 'e-bike' },
      { v: 35, t: 2, vehVi: 'xe máy', vehEn: 'motorbike' },
      { v: 55, t: 3, vehVi: 'xe buýt', vehEn: 'bus' },
      { v: 4, t: 3, vehVi: 'bạn nhỏ đi bộ', vehEn: 'walker' }
    ];
    for (const mml of medMotionLo) {
      const ans = mml.v * mml.t;
      pushQ({
        topic: 'motion', difficulty: 'medium', skill: 'motion_distance', levelBand: [1, 3],
        questionVi: `Một ${mml.vehVi} đi với vận tốc ${mml.v} km/giờ trong ${mml.t} giờ. Quãng đường đi được là bao nhiêu km?`,
        questionEn: `A ${mml.vehEn} travels at ${mml.v} km/h for ${mml.t} hours. How many km does it cover?`,
        answer: ans, unitVi: 'km', unitEn: 'km',
        explanationVi: `Quãng đường = ${mml.v} × ${mml.t} = ${ans} km.`,
        explanationEn: `Distance = ${mml.v} × ${mml.t} = ${ans} km.`,
        answerType: 'numeric'
      });
    }

    const medMotionHi = [
      { s: 120, v: 40, mode: 'time' },
      { s: 180, v: 45, mode: 'time' },
      { s: 150, t: 3, mode: 'speed' },
      { s: 240, t: 4, mode: 'speed' }
    ];
    for (const mmh of medMotionHi) {
      if (mmh.mode === 'time') {
        const ans = mmh.s / mmh.v;
        pushQ({
          topic: 'motion', difficulty: 'medium', skill: 'motion_time', levelBand: [7, 9],
          questionVi: `Một ô tô đi quãng đường ${mmh.s} km với vận tốc ${mmh.v} km/giờ. Hỏi ô tô đi hết bao nhiêu giờ?`,
          questionEn: `A car travels ${mmh.s} km at ${mmh.v} km/h. How many hours does the trip take?`,
          answer: ans, unitVi: 'giờ', unitEn: 'hours',
          explanationVi: `Thời gian = ${mmh.s} ÷ ${mmh.v} = ${ans} giờ.`,
          explanationEn: `Time = ${mmh.s} ÷ ${mmh.v} = ${ans} hours.`,
          answerType: 'numeric'
        });
      } else {
        const ans = mmh.s / mmh.t;
        pushQ({
          topic: 'motion', difficulty: 'medium', skill: 'motion_speed', levelBand: [7, 9],
          questionVi: `Một đoàn tàu đi quãng đường ${mmh.s} km hết ${mmh.t} giờ. Vận tốc của đoàn tàu là bao nhiêu km/giờ?`,
          questionEn: `A train covers ${mmh.s} km in ${mmh.t} hours. What is its speed in km/h?`,
          answer: ans, unitVi: 'km/giờ', unitEn: 'km/h',
          explanationVi: `Vận tốc = ${mmh.s} ÷ ${mmh.t} = ${ans} km/giờ.`,
          explanationEn: `Speed = ${mmh.s} ÷ ${mmh.t} = ${ans} km/h.`,
          answerType: 'numeric'
        });
      }
    }

    const olyMoneyLo = [
      { price: 20000, buy: 4, free: 1, itemVi: 'quyển vở', itemEn: 'notebooks' },
      { price: 15000, buy: 3, free: 1, itemVi: 'cây bút', itemEn: 'pens' },
      { price: 25000, buy: 2, free: 1, itemVi: 'hộp sữa', itemEn: 'milk cartons' },
      { price: 30000, buy: 3, free: 1, itemVi: 'vé trò chơi', itemEn: 'game tickets' },
      { price: 12000, buy: 5, free: 1, itemVi: 'gói bánh', itemEn: 'snack packs' }
    ];
    for (const oml of olyMoneyLo) {
      const totalItems = oml.buy + oml.free;
      const ans = oml.price * oml.buy;
      pushQ({
        topic: 'money', difficulty: 'olympic', skill: 'money_promo', levelBand: [1, 3],
        questionVi: `Cửa hàng khuyến mãi mua ${oml.buy} tặng ${oml.free}. Mỗi ${oml.itemVi} giá ${oml.price.toLocaleString('vi-VN')}đ. Muốn có ${totalItems} ${oml.itemVi} thì phải trả ít nhất bao nhiêu đồng?`,
        questionEn: `A store offers "buy ${oml.buy} get ${oml.free} free". Each item costs ${oml.price.toLocaleString('en-US')} VND. What is the minimum cost for ${totalItems} ${oml.itemEn}?`,
        answer: ans, unitVi: 'đ', unitEn: ' VND',
        explanationVi: `Chỉ cần trả tiền ${oml.buy} món: ${oml.buy} × ${oml.price.toLocaleString('vi-VN')}đ = ${ans.toLocaleString('vi-VN')}đ.`,
        explanationEn: `Pay for ${oml.buy} items: ${oml.buy} × ${oml.price.toLocaleString('en-US')} = ${ans.toLocaleString('en-US')} VND.`,
        answerType: 'numeric'
      });
    }

    const olyMoneyMid = [
      { p1: 80000, d1: 25, p2: 70000, itemVi: 'chiếc cặp', itemEn: 'backpack' },
      { p1: 120000, d1: 20, p2: 105000, itemVi: 'đôi giày', itemEn: 'shoes' },
      { p1: 60000, d1: 10, p2: 50000, itemVi: 'bộ cờ', itemEn: 'chess set' },
      { p1: 100000, d1: 30, p2: 78000, itemVi: 'hộp lắp ghép', itemEn: 'building kit' },
      { p1: 90000, d1: 20, p2: 80000, itemVi: 'bộ đồ bơi', itemEn: 'swimsuit' }
    ];
    for (const omm of olyMoneyMid) {
      const discounted = Math.round(omm.p1 * (1 - omm.d1 / 100));
      const ans = Math.abs(omm.p2 - discounted);
      pushQ({
        topic: 'money', difficulty: 'olympic', skill: 'money_discount', levelBand: [4, 6],
        questionVi: `Cửa hàng A bán ${omm.itemVi} giá ${omm.p1.toLocaleString('vi-VN')}đ và giảm ${omm.d1}%. Cửa hàng B bán đúng món đó giá ${omm.p2.toLocaleString('vi-VN')}đ. Hai cửa hàng chênh lệch nhau bao nhiêu đồng?`,
        questionEn: `Shop A sells a ${omm.itemEn} for ${omm.p1.toLocaleString('en-US')} VND with ${omm.d1}% off. Shop B sells it for ${omm.p2.toLocaleString('en-US')} VND. What is the price difference in VND?`,
        answer: ans, unitVi: 'đ', unitEn: ' VND',
        explanationVi: `Giá ở cửa hàng A: ${discounted.toLocaleString('vi-VN')}đ. Chênh lệch: ${ans.toLocaleString('vi-VN')}đ.`,
        explanationEn: `Shop A price: ${discounted.toLocaleString('en-US')} VND. Difference: ${ans.toLocaleString('en-US')} VND.`,
        answerType: 'numeric'
      });
    }

    const olyTimeLo = [
      { h: 1, m: 25, actVi: 'đọc sách', actEn: 'reading' },
      { h: 1, m: 40, actVi: 'luyện đàn', actEn: 'piano practice' },
      { h: 2, m: 15, actVi: 'làm bài tập', actEn: 'homework' },
      { h: 2, m: 35, actVi: 'đi dã ngoại', actEn: 'a picnic' },
      { h: 3, m: 10, actVi: 'đi tàu hỏa', actEn: 'a train ride' },
      { h: 1, m: 50, actVi: 'chơi thể thao', actEn: 'sports' },
      { h: 2, m: 45, actVi: 'xem phim', actEn: 'watching a movie' },
      { h: 3, m: 20, actVi: 'vẽ tranh', actEn: 'painting' },
      { h: 4, m: 15, actVi: 'tham quan bảo tàng', actEn: 'visiting a museum' }
    ];
    for (const otl of olyTimeLo) {
      const ans = otl.h * 60 + otl.m;
      pushQ({
        topic: 'time', difficulty: 'olympic', skill: 'time_duration', levelBand: [1, 3],
        questionVi: `Minh dành ${otl.h} giờ ${otl.m} phút để ${otl.actVi}. Tổng thời gian đó bằng bao nhiêu phút?`,
        questionEn: `Minh spends ${otl.h} hours ${otl.m} minutes on ${otl.actEn}. How many minutes is that in total?`,
        answer: ans, unitVi: 'phút', unitEn: 'minutes',
        explanationVi: `${otl.h} × 60 + ${otl.m} = ${ans} phút.`,
        explanationEn: `${otl.h} × 60 + ${otl.m} = ${ans} minutes.`,
        answerType: 'numeric'
      });
    }

    const olyMeasLo = [
      { a: 3, b: 45, u1: 'm', u2: 'cm', mul: 100 },
      { a: 5, b: 8, u1: 'm', u2: 'cm', mul: 100 },
      { a: 2, b: 350, u1: 'kg', u2: 'g', mul: 1000 }
    ];
    for (const oml of olyMeasLo) {
      const ans = oml.a * oml.mul + oml.b;
      pushQ({
        topic: 'measurement', difficulty: 'olympic', skill: 'measure_length_conv', levelBand: [1, 3],
        questionVi: `Đổi ${oml.a} ${oml.u1} ${oml.b} ${oml.u2} ra đơn vị ${oml.u2}.`,
        questionEn: `Convert ${oml.a} ${oml.u1} ${oml.b} ${oml.u2} into ${oml.u2}.`,
        answer: ans, unitVi: oml.u2, unitEn: oml.u2,
        explanationVi: `${oml.a} × ${oml.mul} + ${oml.b} = ${ans} ${oml.u2}.`,
        explanationEn: `${oml.a} × ${oml.mul} + ${oml.b} = ${ans} ${oml.u2}.`,
        answerType: 'numeric'
      });
    }

    const olyMeasHi = [
      { l: 2, mlAdd: 750, pour: 450 },
      { l: 3, mlAdd: 500, pour: 850 },
      { l: 4, mlAdd: 250, pour: 1200 }
    ];
    for (const omh of olyMeasHi) {
      const ans = omh.l * 1000 + omh.mlAdd - omh.pour;
      pushQ({
        topic: 'measurement', difficulty: 'olympic', skill: 'measure_2step', levelBand: [7, 9],
        questionVi: `Bình có ${omh.l} lít nước, đổ thêm ${omh.mlAdd} ml rồi rót ra ${omh.pour} ml. Trong bình còn lại bao nhiêu ml nước?`,
        questionEn: `A tank has ${omh.l} liters of water, ${omh.mlAdd} ml is added, and ${omh.pour} ml is poured out. How many ml remain?`,
        answer: ans, unitVi: 'ml', unitEn: 'ml',
        explanationVi: `${omh.l * 1000} + ${omh.mlAdd} - ${omh.pour} = ${ans} ml.`,
        explanationEn: `${omh.l * 1000} + ${omh.mlAdd} - ${omh.pour} = ${ans} ml.`,
        answerType: 'numeric'
      });
    }

    const olyMotionLo = [
      { v1: 50, t1: 2, v2: 12, t2: 1 },
      { v1: 45, t1: 2, v2: 5, t2: 2 },
      { v1: 60, t1: 3, v2: 15, t2: 2 },
      { v1: 40, t1: 3, v2: 6, t2: 2 }
    ];
    for (const omt of olyMotionLo) {
      const ans = omt.v1 * omt.t1 + omt.v2 * omt.t2;
      pushQ({
        topic: 'motion', difficulty: 'olympic', skill: 'motion_distance', levelBand: [1, 3],
        questionVi: `Chặng đầu đi ô tô ${omt.v1} km/giờ trong ${omt.t1} giờ, chặng sau đi chậm ${omt.v2} km/giờ trong ${omt.t2} giờ. Tổng quãng đường là bao nhiêu km?`,
        questionEn: `First leg by car at ${omt.v1} km/h for ${omt.t1} hours, second leg at ${omt.v2} km/h for ${omt.t2} hours. What is the total distance in km?`,
        answer: ans, unitVi: 'km', unitEn: 'km',
        explanationVi: `${omt.v1}×${omt.t1} + ${omt.v2}×${omt.t2} = ${ans} km.`,
        explanationEn: `${omt.v1}×${omt.t1} + ${omt.v2}×${omt.t2} = ${ans} km.`,
        answerType: 'numeric'
      });
    }

    const olyMotionMid = [
      { v1: 38, v2: 42, t: 3 },
      { v1: 45, v2: 55, t: 2 },
      { v1: 32, v2: 48, t: 4 },
      { v1: 52, v2: 38, t: 3 }
    ];
    for (const omm of olyMotionMid) {
      const ans = (omm.v1 + omm.v2) * omm.t;
      pushQ({
        topic: 'motion', difficulty: 'olympic', skill: 'motion_meet_chase', levelBand: [4, 6],
        questionVi: `Hai xe xuất phát cùng lúc từ hai đầu quãng đường, đi ngược chiều nhau với vận tốc ${omm.v1} km/giờ và ${omm.v2} km/giờ. Sau ${omm.t} giờ hai xe gặp nhau. Quãng đường dài bao nhiêu km?`,
        questionEn: `Two vehicles start at the same time from opposite ends at ${omm.v1} km/h and ${omm.v2} km/h, meeting after ${omm.t} hours. How long is the road in km?`,
        answer: ans, unitVi: 'km', unitEn: 'km',
        explanationVi: `(${omm.v1} + ${omm.v2}) × ${omm.t} = ${ans} km.`,
        explanationEn: `(${omm.v1} + ${omm.v2}) × ${omm.t} = ${ans} km.`,
        answerType: 'numeric'
      });
    }

    return out;
  }

  // ── BUILD POOLS BY DIFFICULTY ─────────────────────────────────
  const baseQ = [
    ...buildMoney(),
    ...buildTime(),
    ...buildCalendar(),
    ...buildMeasurement(),
    ...buildAge(),
    ...buildMotion(),
    ...buildOlympic()
  ];

  const allQ = expandRealWorld(baseQ).map((q, idx) => {
    const allowZero = q.answerType === 'multiple_choice_dayofweek';
    const usesDayChoices = q.answerType === 'multiple_choice_dayofweek';
    const usesHourMinuteInputs = q.answerType === 'multiple_choice_hour_min';
    const skillVal = inferRealWorldSkill(q);
    const expVi = q.explanationVi || `Đáp án đúng là ${q.answer}${q.unitVi ? ' ' + q.unitVi : ''}.`;
    const expEn = q.explanationEn || `The correct answer is ${q.answer}${q.unitEn ? ' ' + q.unitEn : ''}.`;
    const { choices: sourceChoices, ...questionData } = q;
    const normalized = {
      ...questionData,
      id: q.id || `q4_${q.topic}_${q.difficulty}_${idx + 1}`,
      // Arithmetic uses learner-entered answers. Weekday questions remain MCQ;
      // time questions with separate hour/minute fields keep their input type.
      answerType: usesDayChoices ? 'multiple_choice_dayofweek' : (usesHourMinuteInputs ? 'multiple_choice_hour_min' : 'numeric'),
      skill: skillVal,
      skillId: skillVal,
      levelBand: (Array.isArray(q.levelBand) && !(q.levelBand[0] === 1 && q.levelBand[1] === 9))
        ? q.levelBand
        : (function resolveSkillBand(sk, diff) {
            if (/^(money_sum|money_change|time_clock_read|calendar_days_in_month|calendar_month_days|measure_length_conv|age_basic|age_diff|motion_distance)$/.test(sk)) return diff === 'olympic' ? [4, 6] : [1, 3];
            if (/^(money_unit_price|time_hour_min|time_add_min|calendar_date_diff|calendar_duration|measure_mass_conv|measure_volume_conv|age_future|age_future_past|age_birth_year|motion_speed|motion_time)$/.test(sk)) return [4, 6];
            if (/^(money_discount|money_profit|money_promo|time_overnight|time_schedule_fencepost|calendar_weekday|calendar_cross_month|calendar_leap_year|measure_decimal|measure_2step|age_constant_diff|age_sum_diff|age_ratio|motion_meet|motion_meet_chase)$/.test(sk)) return [7, 9];
            if (sk === 'time_duration') return diff === 'easy' ? [1, 3] : (diff === 'medium' ? [4, 6] : [7, 9]);
            return [4, 6];
          })(skillVal, q.difficulty),
      explanationVi: expVi,
      explanationEn: expEn
    };
    if (usesDayChoices) normalized.choices = generateOptions(q.answer, sourceChoices || [], allowZero);
    return normalized;
  });

  function getByDifficulty(diff) {
    return allQ.filter(q => q.difficulty === diff);
  }

  function fisherYates(arr) {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function pickStratifiedBySkill(pool, count, keyFn) {
    const buckets = new Map();
    for (const q of pool) {
      const k = keyFn(q) || 'general';
      if (!buckets.has(k)) buckets.set(k, []);
      buckets.get(k).push(q);
    }
    const groups = fisherYates(Array.from(buckets.values()).map(g => fisherYates(g)));
    const result = [];
    let round = 0;
    while (result.length < count) {
      let added = false;
      for (const g of groups) {
        if (round < g.length) {
          result.push(g[round]);
          added = true;
          if (result.length >= count) break;
        }
      }
      if (!added) break;
      round++;
    }
    return result;
  }

  const _filterStats = { fallbacks: 0, thinPools: [] };

  function pickLevel10RealWorld(basePool, diff, topic, count) {
    if (topic === 'all' && count <= 10) {
      const picked = [];
      const used = new Set();
      for (const tp of ['money', 'time', 'calendar', 'measurement', 'age', 'motion']) {
        const cands = fisherYates(basePool.filter(q => q.topic === tp));
        if (cands.length > 0) {
          picked.push(cands[0]);
          used.add(cands[0]);
        }
      }
      const midHi = fisherYates(basePool.filter(q => !used.has(q) && Array.isArray(q.levelBand) && q.levelBand[1] >= 4));
      const usedSkills = new Set(picked.map(q => q.skillId || q.skill));
      for (const q of midHi) {
        if (picked.length >= count) break;
        const sk = q.skillId || q.skill;
        if (!usedSkills.has(sk)) { used.add(q); usedSkills.add(sk); picked.push(q); }
      }
      for (const q of fisherYates(basePool)) {
        if (picked.length >= count) break;
        if (!used.has(q)) { used.add(q); picked.push(q); }
      }
      return fisherYates(picked);
    }
    return pickStratifiedBySkill(basePool, Math.min(count, basePool.length), q => q.skillId || q.skill || q.topic);
  }

  function getRandom(diff, count, topic = 'all', level = 1) {
    let basePool = getByDifficulty(diff);
    if (topic !== 'all') basePool = basePool.filter(q => q.topic === topic);
    if (level >= 1 && level <= 9) {
      let pool = basePool.filter(q => Array.isArray(q.levelBand) && level >= q.levelBand[0] && level <= q.levelBand[1]);
      if (pool.length < Math.min(count, 10)) {
        _filterStats.fallbacks++;
        const lo = Math.max(1, level - 1);
        const hi = Math.min(9, level + 1);
        const adj = basePool.filter(q => Array.isArray(q.levelBand) && ((lo >= q.levelBand[0] && lo <= q.levelBand[1]) || (hi >= q.levelBand[0] && hi <= q.levelBand[1])));
        const seen = new Set(pool);
        for (const q of fisherYates(adj)) {
          if (!seen.has(q)) { seen.add(q); pool.push(q); }
          if (pool.length >= Math.min(count, 10)) break;
        }
        if (pool.length < 10) _filterStats.thinPools.push({ mod: 'Q4', diff, topic, level, count: pool.length });
      }
      return fisherYates(pool).slice(0, Math.min(count, pool.length));
    }
    return pickLevel10RealWorld(basePool, diff, topic, Math.min(count, basePool.length));
  }

  function getFilterStats() { return _filterStats; }

  const topics = ['money', 'time', 'calendar', 'measurement', 'age', 'motion'];

  function getStats() {
    const byTopic = {}, byTier = {};
    const skills = new Set();
    allQ.forEach(q => {
      byTopic[q.topic] = (byTopic[q.topic] || 0) + 1;
      byTier[q.difficulty] = (byTier[q.difficulty] || 0) + 1;
      if (q.skillId) skills.add(q.skillId);
    });
    return { total: allQ.length, byTopic, byTier, distinctSkills: skills.size };
  }

  return { getRandom, getByDifficulty, topics, allQ, getStats, getFilterStats };
})();

console.log('[RealWorldQuestions] Loaded:', window.RealWorldQuestions.allQ.length, 'questions');
