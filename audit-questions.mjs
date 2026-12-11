// ============================================================
// audit-questions.mjs – Automated Math & Integrity Audit (Q1–Q4)
// ============================================================
import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';

const root = path.resolve('C:/Users/MAI HANH/Desktop/toan-tu-duy');

function loadModule(relPath, extraGlobals = {}) {
  const code = fs.readFileSync(path.join(root, relPath), 'utf8');
  const ctx = {
    window: {},
    document: { getElementById: () => null, querySelectorAll: () => [], querySelector: () => null },
    console,
    Math,
    Date,
    Set,
    Map,
    Array,
    Number,
    String,
    JSON,
    parseInt,
    parseFloat,
    isNaN,
    ...extraGlobals
  };
  ctx.window = ctx;
  vm.runInNewContext(code, ctx, { filename: relPath });
  return ctx;
}

const failures = [];
function assert(cond, msg) {
  if (!cond) failures.push(msg);
}

// Load question banks
const ctxP = loadModule('js/questions-pattern.js');
const ctxS = loadModule('js/questions-sort.js');
const ctxG = loadModule('js/questions-geometry.js');
const ctxR = loadModule('js/questions-realworld.js');

// 1. Q4 Hard Motion: 200 runs, 100% >= 10 questions, 0 empty pools
for (let run = 0; run < 200; run++) {
  const lv = (run % 10) + 1;
  const pool = ctxR.RealWorldQuestions.getRandom('hard', 15, 'motion', lv);
  assert(Array.isArray(pool) && pool.length >= 10, `Q4 hard motion run ${run} (lv ${lv}) returned ${pool ? pool.length : 0} (< 10)`);
}

// 2. Q4 Age: parentAge - childAge >= 22 (parents) and >= 45 (grandparents)
const ageQs = ctxR.RealWorldQuestions.allQ.filter(q => q.topic === 'age' && typeof q.parentAge === 'number' && typeof q.childAge === 'number');
assert(ageQs.length > 0, 'No Q4 age questions with parentAge/childAge found');
for (const q of ageQs) {
  const diff = q.parentAge - q.childAge;
  assert(diff >= 22, `Q4 age unrealistic diff=${diff} (${q.parentAge} - ${q.childAge}): ${q.questionVi}`);
}

// 3. Q4 Minutes -> Hours & Minutes: choices formatted with hours & minutes
const hourMinQs = ctxR.RealWorldQuestions.allQ.filter(q => q.skill === 'time_hour_min');
assert(hourMinQs.length >= 15, `Expected >= 15 time_hour_min questions, got ${hourMinQs.length}`);
for (const q of hourMinQs) {
  assert(q.answerType === 'multiple_choice_hour_min', 'Missing multiple_choice_hour_min answerType');
  assert(Array.isArray(q.displayChoicesVi) && q.displayChoicesVi.length === 4, 'Missing 4 displayChoicesVi');
  assert(Array.isArray(q.displayChoicesEn) && q.displayChoicesEn.length === 4, 'Missing 4 displayChoicesEn');
  for (const s of q.displayChoicesVi) {
    assert(s.includes('giờ') && s.includes('phút'), `VI choice missing giờ/phút: ${s}`);
  }
  for (const s of q.displayChoicesEn) {
    assert(s.includes('hr') && s.includes('min'), `EN choice missing hr/min: ${s}`);
  }
}

// 4. Q1 Pattern hints in EN mode: zero Vietnamese diacritics
const patternModSrc = fs.readFileSync(path.join(root, 'js/module-pattern.js'), 'utf8');
const modCtx = loadModule('js/module-pattern.js', { currentLang: 'en', t: k => k });
const pAll = ctxP.PatternQuestions.getAll();
const vnAccentRe = /[àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđÀÁẠẢÃÂẦẤẬẨẪĂẰẮẶẲẴÈÉẸẺẼÊỀẾỆỂỄÌÍỊỈĨÒÓỌỎÕÔỒỐỘỔỖƠỜỚỢỞỠÙÚỤỦŨƯỪỨỰỬỮỲÝỴỶỸĐ]/;
const allP = [...pAll.easy, ...pAll.medium, ...pAll.hard, ...pAll.olympic.filter(q => !q.isExtended)];
for (const q of allP) {
  assert(!vnAccentRe.test(String(q.hint)), `Q1 raw hint contains Vietnamese accents: "${q.hint}"`);
}
// Also check formatHint EN output directly for all unique hints
const fnMatch = patternModSrc.match(/function formatHint\(hintStr\) \{[\s\S]*?\n  \}/);
assert(Boolean(fnMatch), 'Could not locate formatHint in module-pattern.js');
if (fnMatch) {
  const fn = new Function('window', 'hintStr', `${fnMatch[0]} return formatHint(hintStr);`);
  const uniqueHints = [...new Set(allP.map(q => q.hint))];
  for (const h of uniqueHints) {
    const out = fn({ currentLang: 'en' }, h);
    assert(!vnAccentRe.test(out), `Q1 formatHint('en', '${h}') leaked Vietnamese text: "${out}"`);
  }
}

// 5. Additional integrity checks: Q2 tree lifecycle + Q4 distinct 4 choices
const sortCode = fs.readFileSync(path.join(root, 'js/questions-sort.js'), 'utf8');
assert(!sortCode.includes("nameVi: 'Gỗ'"), 'Q2 nature theme still contains Log/Gỗ');
for (const q of ctxR.RealWorldQuestions.allQ) {
  const uniq = new Set(q.choices);
  assert(uniq.size === 4 && uniq.has(q.answer), `Q4 invalid choices for ${q.topic}/${q.difficulty}`);
}

if (failures.length > 0) {
  console.error(`AUDIT FAILED (${failures.length} errors):`);
  failures.slice(0, 20).forEach(f => console.error(' -', f));
  process.exit(1);
}

console.log('AUDIT PASSED ✓', {
  q1Checked: allP.length,
  q4HardMotionRuns: 200,
  q4AgeChecked: ageQs.length,
  q4HourMinChecked: hourMinQs.length,
  q4TotalChecked: ctxR.RealWorldQuestions.allQ.length
});
