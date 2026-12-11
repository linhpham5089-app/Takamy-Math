// ============================================================
// app.js – Core: routing, language, state, utilities
// Difficulty: easy | medium | hard | olympic
// ============================================================

// ─── Safe localStorage (Zalo/WebView thường chặn localStorage) ───
const _store = (() => {
  const mem = {};
  try {
    localStorage.setItem('__test__', '1');
    localStorage.removeItem('__test__');
    return {
      get: k => localStorage.getItem(k),
      set: (k, v) => { try { localStorage.setItem(k, v); } catch(e) { mem[k] = v; } },
      remove: k => { try { localStorage.removeItem(k); } catch(e) { delete mem[k]; } },
      key: i => { try { return localStorage.key(i); } catch(e) { return Object.keys(mem)[i] || null; } },
      get length() { try { return localStorage.length; } catch(e) { return Object.keys(mem).length; } }
    };
  } catch(e) {
    // localStorage bị chặn (Zalo, Facebook WebView, Private mode...)
    return {
      get: k => mem[k] !== undefined ? mem[k] : null,
      set: (k, v) => { mem[k] = v; },
      remove: k => { delete mem[k]; },
      key: i => Object.keys(mem)[i] || null,
      get length() { return Object.keys(mem).length; }
    };
  }
})();

// ─── Phát hiện Zalo / In-App Browser ───────────────────────────
(function detectInAppBrowser() {
  const ua = navigator.userAgent || '';
  const isZalo = /ZaloApp|Zalo/i.test(ua);
  const isFBWebView = /FBAN|FBAV|Instagram/i.test(ua);
  const isLineWebView = /Line\//i.test(ua);
  const isInApp = isZalo || isFBWebView || isLineWebView ||
    // Dấu hiệu chung của WebView: không có chrome/safari thật
    (/Android/.test(ua) && !/Chrome\/\d/.test(ua) && /Version\//.test(ua));

  if (isInApp) {
    // Tạo banner hướng dẫn mở Chrome
    const banner = document.createElement('div');
    banner.id = 'inapp-banner';
    banner.style.cssText = [
      'position:fixed', 'top:0', 'left:0', 'right:0', 'z-index:99999',
      'background:#1a73e8', 'color:#fff', 'padding:12px 16px',
      'font:600 14px/1.4 sans-serif', 'text-align:center',
      'display:flex', 'align-items:center', 'justify-content:center', 'gap:10px',
      'box-shadow:0 2px 12px rgba(0,0,0,0.3)'
    ].join(';');
    const isEn = (_store.get('math_lang') || 'vi') === 'en';
    const globeSvg = window.AppIcons ? window.AppIcons.render('globe', 'sm') : '';
    const closeSvg = window.AppIcons ? window.AppIcons.render('close', 'sm') : 'x';
    banner.innerHTML = isEn ? `
      <span class="inline-icon-label">${globeSvg}<span>For the best experience, open in Chrome!</span></span>
      <button onclick="
        var url = window.location.href;
        var intentUrl = 'intent://' + url.replace(/^https?:\\/\\//, '') + '#Intent;scheme=https;package=com.android.chrome;end';
        try { window.location.href = intentUrl; } catch(e) {
          navigator.clipboard && navigator.clipboard.writeText(url);
          alert('Link copied! Open Chrome and paste it into the address bar.');
        }
      " style="background:#fff;color:#1a73e8;border:none;border-radius:20px;padding:6px 14px;font:700 13px sans-serif;cursor:pointer;white-space:nowrap;">
        Open Chrome
      </button>
      <button onclick="document.getElementById('inapp-banner').remove()"
        style="background:transparent;color:#fff;border:none;cursor:pointer;padding:4px;line-height:1;display:inline-flex;align-items:center;">${closeSvg}</button>
    ` : `
      <span class="inline-icon-label">${globeSvg}<span>Để chơi tốt hơn, hãy mở bằng trình duyệt Chrome!</span></span>
      <button onclick="
        var url = window.location.href;
        var intentUrl = 'intent://' + url.replace(/^https?:\\/\\//, '') + '#Intent;scheme=https;package=com.android.chrome;end';
        try { window.location.href = intentUrl; } catch(e) {
          navigator.clipboard && navigator.clipboard.writeText(url);
          alert('Đã sao chép link! Mở Chrome và dán vào thanh địa chỉ.');
        }
      " style="background:#fff;color:#1a73e8;border:none;border-radius:20px;padding:6px 14px;font:700 13px sans-serif;cursor:pointer;white-space:nowrap;">
        Mở Chrome
      </button>
      <button onclick="document.getElementById('inapp-banner').remove()"
        style="background:transparent;color:#fff;border:none;cursor:pointer;padding:4px;line-height:1;display:inline-flex;align-items:center;">${closeSvg}</button>
    `;
    // Chèn banner sau khi DOM sẵn sàng
    if (document.body) {
      document.body.prepend(banner);
      // Đẩy app xuống để không bị che
      const app = document.getElementById('app');
      if (app) app.style.paddingTop = banner.offsetHeight + 'px';
    } else {
      document.addEventListener('DOMContentLoaded', () => {
        document.body.prepend(banner);
        const app = document.getElementById('app');
        if (app) app.style.paddingTop = (banner.offsetHeight || 60) + 'px';
      });
    }
  }
})();

// --- Globals ---
window.currentLang = _store.get('math_lang') || 'vi';
window.currentDifficulty = _store.get('math_difficulty') || 'easy';
window.selectedTopic = _store.get('math_topic') || 'm1';
window.currentLevel = parseInt(_store.get('math_level') || '1', 10) || 1;
let _pendingWelcomeLang = _store.get('math_lang') || 'vi';

let currentModule = window.selectedTopic;
let currentDifficulty = window.currentDifficulty;
let currentLevel = window.currentLevel;

// --- Profiles ---
window.mathProfiles = JSON.parse(_store.get('math_profiles') || '[]');
window.activeProfile = _store.get('math_active_profile') || null;

function saveProfiles() {
  _store.set('math_profiles', JSON.stringify(window.mathProfiles));
  _store.set('math_active_profile', window.activeProfile || '');
}


function migrateLegacyData() {
  if (window.mathProfiles.length === 0) {
    let hasLegacy = false;
    for (let i = 0; i < _store.length; i++) {
      const k = _store.key(i);
      if (k && (k.startsWith('hs_m') || k.startsWith('stars_m') || k.startsWith('map_m') || k.startsWith('resume_m'))) {
        hasLegacy = true; break;
      }
    }
    if (hasLegacy) {
      const pid = 'p1';
      window.mathProfiles.push({ id: pid, name: t('defaultPlayer'), avatar: 'cat' });
      window.activeProfile = pid;
      
      const keysToMigrate = [];
      for (let i = 0; i < _store.length; i++) {
        const k = _store.key(i);
        if (k && (k.startsWith('hs_m') || k.startsWith('stars_m') || k.startsWith('map_m') || k.startsWith('resume_m'))) {
          keysToMigrate.push(k);
        }
      }
      keysToMigrate.forEach(k => {
        _store.set(`${pid}_${k}`, _store.get(k));
        _store.remove(k);
      });
      saveProfiles();
    }
  }
}

function getProfileKey(key) {
  const pid = window.activeProfile || 'default';
  return `${pid}_${key}`;
}

// ─── Stopwatch, Thinking Power, Best Time, Daily Streak ───────
let _levelTimerInterval = null;
let _levelStartMs = 0;

function formatDuration(sec) {
  const s = Math.max(0, Math.floor(sec || 0));
  const mm = String(Math.floor(s / 60)).padStart(2, '0');
  const ss = String(s % 60).padStart(2, '0');
  return `${mm}:${ss}`;
}

function startLevelTimer() {
  stopLevelTimer();
  _levelStartMs = Date.now();
  const update = () => {
    const txt = formatDuration((Date.now() - _levelStartMs) / 1000);
    ['p1-timer', 'p2-timer', 'p3-timer', 'rw-timer'].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.textContent = txt;
    });
  };
  update();
  _levelTimerInterval = setInterval(update, 1000);
}

function stopLevelTimer() {
  if (_levelTimerInterval) {
    clearInterval(_levelTimerInterval);
    _levelTimerInterval = null;
  }
  return _levelStartMs ? Math.max(1, Math.round((Date.now() - _levelStartMs) / 1000)) : 0;
}

function getThinkingPower() {
  return parseInt(_store.get(getProfileKey('thinking_power')) || '100', 10);
}

function updateThinkingPower(diff, firstTry, afterHint, newlyCompleted) {
  const tierBonus = { easy: 2, medium: 4, hard: 6, olympic: 8 }[diff] || 2;
  const gain = (firstTry * 2) + (afterHint * 1) + (newlyCompleted ? tierBonus : 0);
  const next = getThinkingPower() + gain;
  _store.set(getProfileKey('thinking_power'), String(next));
  const prev1 = parseInt(_store.get(getProfileKey('stats_first_try')) || '0', 10);
  const prevH = parseInt(_store.get(getProfileKey('stats_after_hint')) || '0', 10);
  _store.set(getProfileKey('stats_first_try'), String(prev1 + firstTry));
  _store.set(getProfileKey('stats_after_hint'), String(prevH + afterHint));
  return next;
}

function getBestTime(mod, diff, level) {
  const v = parseInt(_store.get(getProfileKey(`best_time_${mod}_${diff}_${level}`)) || '0', 10);
  return v > 0 ? v : null;
}

function saveBestTime(mod, diff, level, sec) {
  if (!sec || sec <= 0) return null;
  const prev = getBestTime(mod, diff, level);
  const best = prev ? Math.min(prev, sec) : sec;
  _store.set(getProfileKey(`best_time_${mod}_${diff}_${level}`), String(best));
  const overallPrev = parseInt(_store.get(getProfileKey('best_time_overall')) || '0', 10);
  const overall = overallPrev > 0 ? Math.min(overallPrev, sec) : sec;
  _store.set(getProfileKey('best_time_overall'), String(overall));
  return best;
}

function getOverallBestTime() {
  const v = parseInt(_store.get(getProfileKey('best_time_overall')) || '0', 10);
  return v > 0 ? v : null;
}

// ─── XP ⭐ System, High-Water Mark & Unlock Thresholds (L1–L10) ───
const LEVEL_UNLOCK_XP = [0, 0, 20, 40, 60, 80, 105, 130, 155, 180, 210];

function calcLevelXp(correctCount, total) {
  const rawXp = total > 0 ? Math.round((correctCount / total) * 30) : 0;
  if (rawXp < 12) return { rawXp, xp: 0, stars: 0, passed: false };
  if (rawXp <= 17) return { rawXp, xp: 12, stars: 1, passed: true };
  if (rawXp <= 23) return { rawXp, xp: 20, stars: 2, passed: true };
  return { rawXp, xp: 30, stars: 3, passed: true };
}

function getXpProgress() {
  const key = getProfileKey('xp_progress_v1');
  let data = null;
  const raw = _store.get(key);
  if (raw) {
    try { data = JSON.parse(raw); } catch (e) {}
  }
  if (!data || typeof data !== 'object') {
    data = {};
  }
  // Auto-migrate legacy map/hs/stars data into xpProgress[topic][tier][level] = { bestXp, completed }
  let changed = false;
  ['m1', 'm2', 'm3', 'm4'].forEach(m => {
    if (!data[m]) data[m] = {};
    ['easy', 'medium', 'hard', 'olympic'].forEach(d => {
      if (!data[m][d]) data[m][d] = {};
      const mapRaw = _store.get(getProfileKey(`map_${m}_${d}`));
      if (mapRaw) {
        try {
          const md = JSON.parse(mapRaw);
          Object.entries(md.levels || {}).forEach(([lvStr, lvInfo]) => {
            if (!lvInfo || (!lvInfo.completed && !lvInfo.stars)) return;
            const lv = parseInt(lvStr, 10);
            if (!data[m][d][lv]) {
              const s = lvInfo.stars || 1;
              const bestXp = s >= 3 ? 30 : s === 2 ? 20 : 12;
              data[m][d][lv] = { bestXp, completed: true };
              changed = true;
            }
          });
        } catch (e) {}
      } else {
        const legacyStars = getStars(m, d);
        const legacyHS = getHS(m, d);
        if ((legacyStars > 0 || legacyHS > 0) && !data[m][d][1]) {
          const bestXp = legacyStars >= 3 ? 30 : legacyStars === 2 ? 20 : 12;
          data[m][d][1] = { bestXp, completed: true };
          changed = true;
        }
      }
    });
  });
  if (changed || !raw) {
    _store.set(key, JSON.stringify(data));
  }
  return data;
}

function saveXpProgress(data) {
  _store.set(getProfileKey('xp_progress_v1'), JSON.stringify(data));
}

function getTopicTierXp(mod, diff) {
  const xpData = getXpProgress();
  const tierMap = (xpData[mod] && xpData[mod][diff]) || {};
  let sum = 0;
  for (let lv = 1; lv <= 10; lv++) {
    sum += (tierMap[lv] && tierMap[lv].bestXp) ? tierMap[lv].bestXp : 0;
  }
  return sum;
}

function getNextUnlockInfo(mod, diff) {
  const topicXp = getTopicTierXp(mod, diff);
  for (let lv = 2; lv <= 10; lv++) {
    const req = LEVEL_UNLOCK_XP[lv] || 0;
    if (topicXp < req) {
      return { nextLevel: lv, currentXp: topicXp, requiredXp: req, missingXp: req - topicXp };
    }
  }
  return { nextLevel: 10, currentXp: topicXp, requiredXp: 300, missingXp: 0 };
}

function getTotalStarsAndPoints() {
  const xpData = getXpProgress();
  let totalXp = 0;
  let totalStars = 0;
  ['m1', 'm2', 'm3', 'm4'].forEach(m => {
    ['easy', 'medium', 'hard', 'olympic'].forEach(d => {
      const tierMap = (xpData[m] && xpData[m][d]) || {};
      for (let lv = 1; lv <= 10; lv++) {
        const entry = tierMap[lv];
        if (entry && entry.bestXp) {
          totalXp += entry.bestXp;
          totalStars += entry.bestXp >= 30 ? 3 : entry.bestXp >= 20 ? 2 : 1;
        }
      }
    });
  });
  return { totalStars, totalPoints: totalXp, totalXp };
}

function getLocalDateStr(d = new Date()) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function getDailyStreak() {
  const today = getLocalDateStr();
  const yestDate = new Date();
  yestDate.setDate(yestDate.getDate() - 1);
  const yesterday = getLocalDateStr(yestDate);

  let data = { count: 0, best: 0, lastDate: '', todayDone: false };
  const raw = _store.get(getProfileKey('daily_streak'));
  if (raw) {
    try { data = { ...data, ...JSON.parse(raw) }; } catch (e) {}
  }
  if (data.lastDate === today) {
    data.todayDone = true;
  } else if (data.lastDate === yesterday) {
    data.todayDone = false;
  } else if (data.lastDate) {
    data.count = 0;
    data.todayDone = false;
    _store.set(getProfileKey('daily_streak'), JSON.stringify(data));
  }
  return data;
}

function recordDailyGoal() {
  const today = getLocalDateStr();
  const streak = getDailyStreak();
  if (!streak.todayDone) {
    streak.count = (streak.count || 0) + 1;
    streak.best = Math.max(streak.best || 0, streak.count);
    streak.lastDate = today;
    streak.todayDone = true;
    _store.set(getProfileKey('daily_streak'), JSON.stringify(streak));
  }
  return streak;
}

function checkDailyReminder() {
  const enabled = _store.get(getProfileKey('reminder_enabled')) === '1';
  const streak = getDailyStreak();
  if (typeof updateReminderMood === 'function') {
    updateReminderMood(streak, enabled);
  }
  if (!enabled || !('Notification' in window) || Notification.permission !== 'granted') return;
  if (streak.todayDone) return;
  const targetTime = _store.get(getProfileKey('reminder_time')) || '20:00';
  const now = new Date();
  const hhmm = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
  const today = getLocalDateStr(now);
  if (hhmm >= targetTime && hhmm <= '23:00' && _store.get(getProfileKey('reminder_notified_date')) !== today) {
    _store.set(getProfileKey('reminder_notified_date'), today);
    try {
      new Notification('Tykamy Math', { body: t('jellyReminderPout') });
    } catch (e) {}
  }
}

function updateReminderMood(streak, enabled) {
  const pill = document.getElementById('hud-jelly-reminder');
  const textEl = document.getElementById('hud-jelly-reminder-text');
  const poutFace = document.getElementById('jelly-face-pout');
  const happyFace = document.getElementById('jelly-face-happy');
  if (!pill || !textEl) return;

  const targetTime = _store.get(getProfileKey('reminder_time')) || '20:00';
  const now = new Date();
  const hhmm = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
  const inWindow = hhmm >= targetTime && hhmm <= '23:00';

  if (streak && streak.todayDone) {
    pill.classList.remove('is-pouting');
    pill.classList.add('is-happy');
    pill.hidden = true;
    if (poutFace) poutFace.style.display = 'none';
    if (happyFace) happyFace.style.display = '';
    textEl.textContent = t('jellyReminderHappy');
  } else if (enabled && inWindow) {
    pill.classList.add('is-pouting');
    pill.classList.remove('is-happy');
    pill.hidden = false;
    if (poutFace) poutFace.style.display = '';
    if (happyFace) happyFace.style.display = 'none';
    textEl.textContent = t('jellyReminderPout');
  } else {
    pill.hidden = true;
  }
}

// High scores
function getHS(mod, diff) {
  return parseInt(_store.get(getProfileKey(`hs_${mod}_${diff}`)) || '0');
}
function setHS(mod, diff, score) {
  const prev = getHS(mod, diff);
  if (score > prev) _store.set(getProfileKey(`hs_${mod}_${diff}`), score);
}
function getStars(mod, diff) {
  return parseInt(_store.get(getProfileKey(`stars_${mod}_${diff}`)) || '0');
}
function setStars(mod, diff, stars) {
  const prev = getStars(mod, diff);
  if (stars > prev) _store.set(getProfileKey(`stars_${mod}_${diff}`), stars);
}

// ─── 10-Level Map & Mid-Quiz Resume Storage (with Legacy Migration) ───
function getMapData(mod, diff) {
  const mapKey = getProfileKey(`map_${mod}_${diff}`);
  let raw = _store.get(mapKey);
  if (raw) {
    try { return JSON.parse(raw); } catch (e) {}
  }
  // Migrate legacy hs/stars without deleting old keys
  const legacyStars = getStars(mod, diff);
  const legacyHS = getHS(mod, diff);
  const data = { unlockedLevel: 1, levels: {} };
  if (legacyStars > 0 || legacyHS > 0) {
    data.levels[1] = { completed: true, bestScore: legacyHS, stars: legacyStars || 1, bestCorrect: 8 };
    data.unlockedLevel = 2;
    _store.set(mapKey, JSON.stringify(data));
  }
  return data;
}

function saveMapData(mod, diff, data) {
  _store.set(getProfileKey(`map_${mod}_${diff}`), JSON.stringify(data));
}

window.saveLevelResume = function(mod, diff, level, payload) {
  _store.set(getProfileKey(`resume_${mod}_${diff}_${level}`), JSON.stringify(payload));
};

window.loadLevelResume = function(mod, diff, level) {
  const raw = _store.get(getProfileKey(`resume_${mod}_${diff}_${level}`));
  if (!raw) return null;
  try { return JSON.parse(raw); } catch (e) { return null; }
};

window.clearLevelResume = function(mod, diff, level) {
  _store.remove(getProfileKey(`resume_${mod}_${diff}_${level}`));
};

window.openProfiles = function() {
  window.renderProfiles();
  showScreen('screen-profiles');
};

// Profile Functions
window.ensureDefaultProfile = function() {
  migrateLegacyData();
  if (window.mathProfiles.length === 0) {
    const pid = 'p1';
    window.mathProfiles.push({ id: pid, name: t('defaultPlayer'), avatar: 'cat' });
    window.activeProfile = pid;
    saveProfiles();
  } else if (!window.activeProfile || !window.mathProfiles.some(p => p.id === window.activeProfile)) {
    window.activeProfile = window.mathProfiles[0].id;
    saveProfiles();
  }
};

window.initProfiles = function() {
  window.ensureDefaultProfile();
  showScreen('screen-home');
  updateHomeUI();
};

window.selectProfile = function(id) {
  window.activeProfile = id;
  saveProfiles();
  showScreen('screen-home');
  updateHomeUI();
};

window.addProfile = function(name, avatar) {
  if (!name.trim()) return;
  const id = 'p' + Date.now();
  window.mathProfiles.push({ id, name, avatar });
  saveProfiles();
  window.selectProfile(id);
};

window.deleteProfile = function(id) {
  if (window.mathProfiles.length <= 1) return;
  window.mathProfiles = window.mathProfiles.filter(p => p.id !== id);
  const toRemove = [];
  for (let i = 0; i < _store.length; i++) {
    const k = _store.key(i);
    if (k && k.startsWith(`${id}_`)) toRemove.push(k);
  }
  toRemove.forEach(k => _store.remove(k));
  if (window.activeProfile === id) {
    window.activeProfile = window.mathProfiles[0].id;
  }
  saveProfiles();
  window.renderProfiles();
  updateHomeUI();
};

function getProfileSummary(profileId) {
  let totalXp = 0;
  let totalStars = 0;
  const xpRaw = _store.get(`tkm_${profileId}_xp_progress_v1`);
  if (xpRaw) {
    try {
      const xpData = JSON.parse(xpRaw);
      ['m1', 'm2', 'm3', 'm4'].forEach(m => {
        ['easy', 'medium', 'hard', 'olympic'].forEach(d => {
          const tierMap = (xpData[m] && xpData[m][d]) || {};
          for (let lv = 1; lv <= 10; lv++) {
            const entry = tierMap[lv];
            if (entry && entry.bestXp) {
              totalXp += entry.bestXp;
              totalStars += entry.bestXp >= 30 ? 3 : entry.bestXp >= 20 ? 2 : 1;
            }
          }
        });
      });
      return { totalXp, totalStars };
    } catch (e) {}
  }
  ['m1', 'm2', 'm3', 'm4'].forEach(m => {
    ['easy', 'medium', 'hard', 'olympic'].forEach(d => {
      const s = parseInt(_store.get(`tkm_${profileId}_stars_${m}_${d}`) || '0', 10);
      if (s > 0) {
        totalStars += s;
        totalXp += s >= 3 ? 30 : s === 2 ? 20 : 12;
      }
    });
  });
  return { totalXp, totalStars };
}

window.renderProfiles = function() {
  const list = document.getElementById('profiles-list');
  if (!list) return;
  list.innerHTML = '';
  window.mathProfiles.forEach(p => {
    const el = document.createElement('div');
    el.className = 'profile-card';
    el.style.position = 'relative';
    el.setAttribute('role', 'button');
    el.setAttribute('tabindex', '0');
    const summary = getProfileSummary(p.id);
    el.setAttribute('aria-label', `${p.name} · ${summary.totalXp} XP · ${summary.totalStars} ★`);
    const delBtn = window.mathProfiles.length > 1
      ? `<button type="button" class="profile-delete-btn" title="${t('deleteProfile')}" onclick="event.stopPropagation(); window.deleteProfile('${p.id}')">×</button>`
      : '';
    el.innerHTML = `
      ${delBtn}
      <div class="profile-avatar">${AppIcons.avatar(p.avatar, 'lg')}</div>
      <div class="profile-name">${p.name}</div>
      <div class="profile-stats-pill">${summary.totalXp} XP ⭐ · ${summary.totalStars} ★</div>
      <button type="button" class="profile-edit-btn" title="${t('rename')}" onclick="event.stopPropagation(); window.renameProfile('${p.id}')">${AppIcons.render('edit', 'sm')}</button>
    `;
    el.onclick = () => window.selectProfile(p.id);
    el.onkeydown = (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        window.selectProfile(p.id);
      }
    };
    list.appendChild(el);
  });

  // Nút thêm người chơi mới – luôn hiện ở cuối
  const addBtn = document.createElement('div');
  addBtn.className = 'profile-card add-profile-btn';
  addBtn.setAttribute('role', 'button');
  addBtn.setAttribute('tabindex', '0');
  addBtn.setAttribute('aria-label', t('addPlayer'));
  addBtn.innerHTML = `
    <div class="profile-avatar">${AppIcons.render('profile_add', 'lg')}</div>
    <div class="profile-name">${t('addPlayer')}</div>
  `;
  const openAddModal = () => document.getElementById('add-profile-popup').classList.add('active');
  addBtn.onclick = openAddModal;
  addBtn.onkeydown = (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      openAddModal();
    }
  };
  list.appendChild(addBtn);
};


window.renameProfile = function(id) {
  const profile = window.mathProfiles.find(p => p.id === id);
  if (!profile) return;
  // Dùng modal HTML thay vì prompt() (Zalo/WebView chặn prompt)
  let modal = document.getElementById('rename-modal');
  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'rename-modal';
    modal.style.cssText = 'position:fixed;inset:0;z-index:99998;background:rgba(15,23,42,0.45);display:flex;align-items:center;justify-content:center;';
    modal.innerHTML = `
      <div style="background:#FFFFFF;border:2px solid #BFDBFE;border-radius:20px;padding:24px;width:80%;max-width:320px;box-shadow:0 12px 36px rgba(15,23,42,0.15);">
        <div id="rename-title" style="color:#0F172A;font:700 16px Plus Jakarta Sans,sans-serif;margin-bottom:12px;"></div>
        <input id="rename-input" type="text" style="width:100%;padding:10px 14px;border-radius:12px;border:2px solid #2563EB;background:#F8FAFC;color:#0F172A;font:600 15px Plus Jakarta Sans,sans-serif;box-sizing:border-box;outline:none;">
        <div style="display:flex;gap:10px;margin-top:16px;">
          <button id="rename-cancel" style="flex:1;padding:10px;border-radius:12px;border:1px solid #CBD5E1;background:#E2E8F0;color:#0F172A;font:600 14px sans-serif;cursor:pointer;"></button>
          <button id="rename-ok" style="flex:1;padding:10px;border-radius:12px;border:none;background:#2563EB;color:#FFFFFF;font:700 14px sans-serif;cursor:pointer;"></button>
        </div>
      </div>
    `;
    document.body.appendChild(modal);
  }
  const titleEl = document.getElementById('rename-title');
  const ok = document.getElementById('rename-ok');
  const cancel = document.getElementById('rename-cancel');
  if (titleEl) titleEl.textContent = t('renamePrompt');
  if (cancel) cancel.textContent = t('cancel');
  if (ok) ok.textContent = t('save');
  const input = document.getElementById('rename-input');
  input.value = profile.name;
  modal.style.display = 'flex';
  setTimeout(() => input.focus(), 100);
  const doSave = () => {
    const newName = input.value.trim();
    if (newName) {
      profile.name = newName;
      saveProfiles();
      window.renderProfiles();
      if (window.activeProfile === id) updateHomeUI();
    }
    modal.style.display = 'none';
    ok.onclick = null; cancel.onclick = null;
  };
  ok.onclick = doSave;
  cancel.onclick = () => { modal.style.display = 'none'; ok.onclick = null; cancel.onclick = null; };
  input.onkeydown = e => { if (e.key === 'Enter') doSave(); };
};

// --- Screens ---
function showScreen(id) {
  if (window.takamyAudio) window.takamyAudio.stop();
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
  const el = document.getElementById(id);
  if (el) { el.classList.add('active'); el.scrollTop = 0; }
}

// --- Language ---
function applyLang() {
  const lang = window.currentLang || 'vi';
  document.documentElement.lang = lang;

  // Update data-i18n elements
  document.querySelectorAll('[data-i18n]').forEach(el => {
    const key = el.dataset.i18n;
    el.textContent = t(key);
  });

  // Update data-i18n-placeholder elements
  document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
    const key = el.dataset.i18nPlaceholder;
    el.placeholder = t(key);
  });

  if (typeof hydrateIcons === 'function') hydrateIcons();
  if (typeof updateSpeakButtonsVisibility === 'function') updateSpeakButtonsVisibility();
  updateHomeUI();
}

window.previewWelcomeLang = function(lang) {
  _pendingWelcomeLang = lang;
  document.querySelectorAll('.welcome-lang-btn').forEach(btn => {
    const isSel = btn.dataset.lang === lang;
    btn.classList.toggle('active', isSel);
    btn.setAttribute('aria-pressed', isSel ? 'true' : 'false');
  });
  const viStatus = document.querySelector('[data-lang-status="vi"]');
  const enStatus = document.querySelector('[data-lang-status="en"]');
  if (viStatus) viStatus.textContent = lang === 'vi' ? '✓ Đang chọn' : '';
  if (enStatus) enStatus.textContent = lang === 'en' ? '✓ Selected' : '';
  const contLabel = document.getElementById('welcome-continue-label');
  if (contLabel) contLabel.textContent = lang === 'vi' ? 'Tiếp tục' : 'Continue';
};

let _startupFlowPending = true;
window.selectLanguage = function(lang) {
  if (window.takamyAudio) window.takamyAudio.stop();
  window.currentLang = lang;
  _store.set('math_lang', lang);
  applyLang();
  if (typeof window.resetAllHintDrawers === 'function') window.resetAllHintDrawers();
  window.ensureDefaultProfile();
  window.renderProfiles();
  showScreen('screen-profiles');
  updateHomeUI();
};

window.openLanguageScreen = function() {
  if (window.takamyAudio) window.takamyAudio.stop();
  if (typeof window.resetAllHintDrawers === 'function') window.resetAllHintDrawers();
  window.previewWelcomeLang(window.currentLang || 'vi');
  showScreen('screen-welcome');
};

// --- Difficulty & Topic selection (3-Tier Home) ---
function selectTopic(mod) {
  window.selectedTopic = mod;
  _store.set('math_topic', mod);
  const toast = document.getElementById('level-lock-toast');
  if (toast) toast.hidden = true;
  updateHomeUI();
}

let _shouldScrollMap = false;

function selectDifficulty(diff) {
  window.currentDifficulty = diff;
  _store.set('math_difficulty', diff);
  const toast = document.getElementById('level-lock-toast');
  if (toast) toast.hidden = true;
  const mapScreen = document.getElementById('screen-map');
  if (mapScreen && mapScreen.classList.contains('active')) {
    _shouldScrollMap = true;
  }
  updateHomeUI();
}

function updateHomeUI() {
  const diff = window.currentDifficulty || 'easy';
  const mod = window.selectedTopic || 'm1';

  // Tier 1: Topic cards active state + overall progress (X/10 Level)
  ['m1','m2','m3','m4'].forEach(m => {
    const card = document.querySelector(`.module-card[data-mod="${m}"]`);
    const isSel = m === mod;
    if (card) {
      card.classList.toggle('active', isSel);
      card.classList.toggle('olympic-mode', diff === 'olympic');
      card.setAttribute('aria-pressed', isSel ? 'true' : 'false');
    }
    const mapData = getMapData(m, diff);
    const doneCount = Object.values(mapData.levels || {}).filter(x => x && x.completed).length;
    const progEl = document.getElementById(`prog-${m}`);
    if (progEl) progEl.textContent = `${doneCount}/10 Level`;
  });

  // Tier 2: Compact Level buttons active state + mastery star if Level 10 completed
  document.querySelectorAll('.diff-btn-compact').forEach(b => {
    const d = b.dataset.diff;
    const isSel = d === diff;
    b.classList.toggle('active', isSel);
    b.setAttribute('aria-pressed', isSel ? 'true' : 'false');
    const starEl = b.querySelector(`[data-diff-star="${d}"]`);
    if (starEl) {
      const mData = getMapData(mod, d);
      const done10 = Boolean(mData.levels && mData.levels[10] && mData.levels[10].completed);
      starEl.hidden = !done10;
      starEl.innerHTML = done10 ? AppIcons.render('star_full', 'sm') : '';
    }
  });

  // Profile Header
  const activeP = window.mathProfiles.find(p => p.id === window.activeProfile);
  const pAvatar = document.getElementById('home-profile-avatar');
  const pName = document.getElementById('home-profile-name');
  if (activeP && pAvatar && pName) {
    pAvatar.innerHTML = AppIcons.avatar(activeP.avatar, 'sm');
    pName.textContent = activeP.name;
  }

  // Achievement Cards: Thinking Power / Best Time / Stars & Points
  const tpEl = document.getElementById('home-thinking-power');
  if (tpEl) tpEl.textContent = getThinkingPower();

  const btEl = document.getElementById('home-best-time');
  if (btEl) {
    const overallBest = getOverallBestTime();
    btEl.textContent = overallBest ? formatDuration(overallBest) : '--:--';
  }

  const spEl = document.getElementById('home-stars-points');
  const { totalXp } = getTotalStarsAndPoints();
  if (spEl) {
    spEl.textContent = `${totalXp} XP ⭐`;
  }
  const xpInfo = getNextUnlockInfo(mod, diff);
  const xpFillEl = document.getElementById('home-xp-progress-fill');
  const xpTxtEl = document.getElementById('home-xp-progress-text');
  if (xpFillEl) {
    const pct = xpInfo.missingXp === 0 ? 100 : Math.min(100, Math.round((xpInfo.currentXp / Math.max(1, xpInfo.requiredXp)) * 100));
    xpFillEl.style.width = `${pct}%`;
  }
  if (xpTxtEl) {
    xpTxtEl.textContent = xpInfo.missingXp === 0
      ? t('allUnlockedXp')
      : t('nextUnlockProgress', xpInfo.currentXp, xpInfo.requiredXp, xpInfo.nextLevel);
  }
  const hdrStarsEl = document.getElementById('home-header-stars');
  if (hdrStarsEl) hdrStarsEl.textContent = totalXp;

  // Daily Streak Header Badge & Reminder Card (default window 20:00 - 23:00)
  const streak = getDailyStreak();
  const streakCountEl = document.getElementById('home-streak-count');
  if (streakCountEl) streakCountEl.textContent = streak.count || 0;
  const remCard = document.getElementById('daily-reminder-card');
  const remStatus = document.getElementById('daily-goal-status-text');
  if (remCard && remStatus) {
    remCard.classList.toggle('done', Boolean(streak.todayDone));
    remStatus.textContent = streak.todayDone ? `✓ ${t('dailyGoalDone')}` : t('dailyGoalTodo');
  }
  const remBtn = document.getElementById('reminder-toggle-btn');
  const remTimeInp = document.getElementById('reminder-time-input');
  const remEnabled = _store.get(getProfileKey('reminder_enabled')) === '1';
  const remTime = _store.get(getProfileKey('reminder_time')) || '20:00';
  if (remTimeInp) {
    remTimeInp.value = remTime;
  }
  if (remBtn) {
    remBtn.classList.toggle('active', remEnabled);
    remBtn.textContent = remEnabled ? t('reminderEnabled') : t('reminderEnableBtn');
  }
  updateReminderMood(streak, remEnabled);

  const sub = document.getElementById('home-subtitle');
  if (sub) sub.textContent = t('appSubtitle');

  // Update topic card progress text on Home
  const xpDataAll = getXpProgress();
  ['m1', 'm2', 'm3', 'm4'].forEach(m => {
    const pEl = document.getElementById(`prog-${m}`);
    if (pEl) {
      const tierMap = (xpDataAll[m] && xpDataAll[m][diff]) || {};
      let doneCnt = 0;
      let tierXp = 0;
      for (let lv = 1; lv <= 10; lv++) {
        if (tierMap[lv] && tierMap[lv].completed) doneCnt++;
        if (tierMap[lv] && tierMap[lv].bestXp) tierXp += tierMap[lv].bestXp;
      }
      pEl.hidden = false;
      pEl.textContent = `${doneCnt}/10 Level · ${tierXp} XP ⭐`;
    }
  });

  // Update map back button destination (Q4 -> Q4 Stations; Q1-Q3 -> Home)
  const mapBackBtn = document.getElementById('map-back-home');
  if (mapBackBtn) {
    const lbl = mapBackBtn.querySelector('.back-label');
    if (mod === 'm4') {
      if (lbl) lbl.textContent = t('backToQ4Stations');
      mapBackBtn.onclick = () => openQ4Stations();
    } else {
      if (lbl) lbl.textContent = t('backToTopics');
      mapBackBtn.onclick = () => goHome();
    }
  }

  // Tier 3: Render 10-Level Map
  renderLevelMap(mod, diff);
}

function renderLevelMap(mod, diff) {
  const xpData = getXpProgress();
  const tierXpMap = (xpData[mod] && xpData[mod][diff]) || {};
  const topicXp = getTopicTierXp(mod, diff);

  let highestUnlocked = 1;
  for (let lv = 2; lv <= 10; lv++) {
    if (topicXp >= (LEVEL_UNLOCK_XP[lv] || 0)) highestUnlocked = lv;
  }

  const modCodes = { m1: 'Q1', m2: 'Q2', m3: 'Q3', m4: 'Q4' };
  const modNames = { m1: t('module1'), m2: t('module2'), m3: t('module3'), m4: t('module4') };
  const diffNames = { easy: t('diffEasy'), medium: t('diffMedium'), hard: t('diffHard'), olympic: t('diffOlympic') };
  const seaNames = { easy: t('seaEasy'), medium: t('seaMedium'), hard: t('seaHard'), olympic: t('seaOlympic') };

  const mapSection = document.getElementById('level-map-section');
  if (mapSection) mapSection.dataset.sea = diff;

  const titleEl = document.getElementById('level-map-title');
  if (titleEl) {
    titleEl.textContent = `${seaNames[diff]} · ${diffNames[diff]} · ${topicXp} XP ⭐`;
  }
  const mapHeaderEl = document.getElementById('map-header-title');
  if (mapHeaderEl) mapHeaderEl.textContent = `${modCodes[mod]} · ${modNames[mod]}`;

  const masteryEl = document.getElementById('level-mastery-badge');
  const level10Done = Boolean(tierXpMap[10] && tierXpMap[10].completed);
  if (masteryEl) {
    masteryEl.hidden = !level10Done;
    if (level10Done) {
      masteryEl.innerHTML = `${AppIcons.render('jelly_10', 'sm')}<span>${t('masteryBadge')}</span>`;
    }
  }

  const grid = document.getElementById('level-map-grid');
  if (!grid) return;
  grid.innerHTML = '';
  const toast = document.getElementById('level-lock-toast');
  if (toast) toast.hidden = true;

  let currentBtnEl = null;
  let activeFrontierLv = highestUnlocked;
  for (let lv = 1; lv <= highestUnlocked; lv++) {
    if (!tierXpMap[lv] || (tierXpMap[lv].bestXp || 0) < 12) {
      activeFrontierLv = lv;
      break;
    }
  }

  for (let lv = 1; lv <= 10; lv++) {
    const lvEntry = tierXpMap[lv] || { bestXp: 0, completed: false };
    const bestXp = lvEntry.bestXp || 0;
    const reqXp = LEVEL_UNLOCK_XP[lv] || 0;
    const isLocked = lv > 1 && topicXp < reqXp;
    const missingXp = Math.max(0, reqXp - topicXp);
    const isCompleted = !isLocked && bestXp >= 30;
    const isReview = !isLocked && bestXp >= 12 && bestXp < 30;
    const isCurrent = !isLocked && !isCompleted && !isReview;
    const isStageFinal = lv === 10;

    const stateClass = isLocked ? 'locked' : isCompleted ? 'completed' : isReview ? 'review-xp' : 'current';

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `level-node ${stateClass}` + (isStageFinal ? ' review' : '');
    btn.dataset.level = lv;
    btn.setAttribute('aria-disabled', isLocked ? 'true' : 'false');
    if (lv === activeFrontierLv) currentBtnEl = btn;

    let islandSvg = '';
    let statusHtml = '';
    let playBadge = '';
    if (isStageFinal) {
      if (isCompleted) {
        islandSvg = '<img class="island-sprite-img treasure-img" src="assets/icons-3d/island-treasure.png" alt="">';
        statusHtml = `<span class="level-node-status state-completed">✓ 30/30 XP</span>`;
      } else if (isReview) {
        islandSvg = '<img class="island-sprite-img treasure-img" src="assets/icons-3d/island-treasure.png" alt="">';
        statusHtml = `<span class="level-node-status state-review">↻ ★ ${bestXp}/30 XP</span>`;
      } else if (isCurrent) {
        islandSvg = '<img class="island-sprite-img treasure-img" src="assets/icons-3d/island-treasure.png" alt="">';
        playBadge = `<span class="level-node-play"><svg class="island-start-flag-svg" viewBox="0 0 48 48" overflow="visible" aria-hidden="true"><use href="#island-start-flag"/></svg><span>${t('playAction')} →</span></span>`;
        statusHtml = `<span class="level-node-status state-current">${t('levelCurrentReview')}</span>`;
      } else {
        islandSvg = '<img class="island-sprite-img treasure-img is-locked-img" src="assets/icons-3d/island-locked.png" alt="">';
        statusHtml = `<span class="level-node-status state-locked">🔒 ${t('missingXpShort', missingXp)}</span>`;
      }
    } else {
      if (isCompleted) {
        islandSvg = '<img class="island-sprite-img" src="assets/icons-3d/island-complete.png" alt="">';
        statusHtml = `<span class="level-node-status state-completed">✓ 30/30 XP</span>`;
      } else if (isReview) {
        islandSvg = '<img class="island-sprite-img" src="assets/icons-3d/island-complete.png" alt="">';
        statusHtml = `<span class="level-node-status state-review">↻ ★ ${bestXp}/30 XP</span>`;
      } else if (isCurrent) {
        islandSvg = '<img class="island-sprite-img" src="assets/icons-3d/island-current.png" alt="">';
        playBadge = `<span class="level-node-play"><svg class="island-start-flag-svg" viewBox="0 0 48 48" overflow="visible" aria-hidden="true"><use href="#island-start-flag"/></svg><span>${t('playAction')} →</span></span>`;
        statusHtml = `<span class="level-node-status state-current">${t('levelCurrent')}</span>`;
      } else {
        islandSvg = '<img class="island-sprite-img" src="assets/icons-3d/island-locked.png" alt="">';
        statusHtml = `<span class="level-node-status state-locked">🔒 ${t('missingXpShort', missingXp)}</span>`;
      }
    }

    const numBadge = `<span class="level-num-badge ${stateClass}" aria-hidden="true">${lv}</span>`;
    btn.innerHTML = `${playBadge}<span class="level-island-art" aria-hidden="true">${islandSvg}${numBadge}</span><span class="level-island-label">${statusHtml}</span>`;
    btn.setAttribute('aria-label', `${modNames[mod]} · ${seaNames[diff]} · Level ${lv}`);

    btn.addEventListener('click', () => {
      if (isLocked) {
        btn.classList.remove('is-shaking');
        void btn.offsetWidth;
        btn.classList.add('is-shaking');
        const toast = document.getElementById('level-lock-toast');
        if (toast) {
          toast.textContent = t('levelLockedXpMsg', missingXp, lv);
          toast.hidden = false;
        }
        return;
      }
      startGame(mod, diff, lv);
    });
    grid.appendChild(btn);
  }

  // Update S-curve path & Takamy Jellyfish swimmer + auto-scroll ONLY on map open / tier switch
  const mapScreen = document.getElementById('screen-map');
  const isMapVisible = Boolean(mapScreen && mapScreen.classList.contains('active'));
  const shouldSwim = _shouldScrollMap && isMapVisible;

  if (isMapVisible) {
    requestAnimationFrame(() => {
      updateMapPathAndSwimmer(grid, currentBtnEl, activeFrontierLv, shouldSwim);
      if (_shouldScrollMap && currentBtnEl) {
        _shouldScrollMap = false;
        const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        currentBtnEl.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'center' });
      }
    });
  }
}

function updateMapPathAndSwimmer(grid, currentBtnEl, unlocked, shouldSwim) {
  const wrap = document.getElementById('level-path-wrap');
  const svg = document.getElementById('level-path-svg');
  const pathEl = document.getElementById('level-path-line');
  const swimmer = document.getElementById('takamy-swimmer');
  if (!wrap) return;

  const nodes = Array.from(grid.querySelectorAll('.level-node'));
  if (nodes.length === 0) return;

  const wrapRect = wrap.getBoundingClientRect();
  if (wrapRect.width <= 0 || wrapRect.height <= 0) return;

  // Compute accurate connecting curve through all 10 islands top -> bottom
  if (svg && pathEl) {
    svg.setAttribute('viewBox', `0 0 ${Math.round(wrapRect.width)} ${Math.round(wrapRect.height)}`);
    const pts = nodes.map(n => {
      const r = n.getBoundingClientRect();
      return { x: r.left - wrapRect.left + r.width / 2, y: r.top - wrapRect.top + r.height / 2 };
    });
    let d = `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
    for (let i = 1; i < pts.length; i++) {
      const p0 = pts[i - 1], p1 = pts[i];
      const midY = ((p0.y + p1.y) / 2).toFixed(1);
      d += ` C ${p0.x.toFixed(1)} ${midY}, ${p1.x.toFixed(1)} ${midY}, ${p1.x.toFixed(1)} ${p1.y.toFixed(1)}`;
    }
    pathEl.setAttribute('d', d);
  }

  // Position single Takamy Jellyfish beside Current island (next to Play button, never overlapping)
  if (swimmer) {
    if (!swimmer.dataset.hydrated) {
      swimmer.innerHTML = '<img class="swimmer-jelly-img" src="assets/icons-3d/mascot-jellyfish.png" alt="" aria-hidden="true">';
      swimmer.dataset.hydrated = '1';
    }
    const targetNode = currentBtnEl || nodes[nodes.length - 1];
    const prevIdx = Math.max(0, (unlocked || 1) - 2);
    const prevNode = nodes[prevIdx] || targetNode;

    const getPosBeside = (node) => {
      const r = node.getBoundingClientRect();
      const sw = swimmer.offsetWidth || 48;
      const sh = swimmer.offsetHeight || 48;
      const leftSpace = r.left - wrapRect.left;
      const rightSpace = wrapRect.right - r.right;
      const rawX = rightSpace >= sw + 6
        ? r.right - wrapRect.left + 8
        : leftSpace - sw - 8;
      const x = Math.max(4, Math.min(wrapRect.width - sw - 4, rawX));
      const rawY = r.top - wrapRect.top + r.height - sh - 6;
      const y = Math.max(4, Math.min(wrapRect.height - sh - 4, rawY));
      return { x: Math.round(x), y: Math.round(y) };
    };

    const targetPos = getPosBeside(targetNode);
    const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    swimmer.classList.remove('is-swimming');

    if (reduced || !shouldSwim || prevNode === targetNode) {
      swimmer.style.transition = 'none';
      swimmer.style.transform = `translate3d(${targetPos.x}px, ${targetPos.y}px, 0)`;
    } else {
      const startPos = getPosBeside(prevNode);
      swimmer.style.transition = 'none';
      swimmer.style.transform = `translate3d(${startPos.x}px, ${startPos.y}px, 0)`;
      void swimmer.offsetWidth;
      swimmer.classList.add('is-swimming');
      swimmer.style.transition = 'transform 1100ms cubic-bezier(0.22, 1, 0.36, 1)';
      swimmer.style.transform = `translate3d(${targetPos.x}px, ${targetPos.y}px, 0)`;
      setTimeout(() => swimmer.classList.remove('is-swimming'), 1150);
    }
  }
}

// --- Navigation ---
function goHome() { stopLevelTimer(); window.takamyAudio && window.takamyAudio.stop(); showScreen('screen-home'); updateHomeUI(); }
function goMap() { stopLevelTimer(); window.takamyAudio && window.takamyAudio.stop(); _shouldScrollMap = true; showScreen('screen-map'); updateHomeUI(); }
function openQ4Stations() {
  selectTopic('m4');
  renderQ4Stations();
  showScreen('screen-q4-topics');
}
function renderQ4Stations() {
  const grid = document.getElementById('q4-stations-grid');
  if (!grid || !window.RealWorldModule) return;
  grid.innerHTML = '';
  const lang = window.currentLang || 'vi';
  const stations = [
    { id: 'money', icon: 'topic_money', vi: 'Tiền', en: 'Money' },
    { id: 'time', icon: 'topic_time', vi: 'Thời gian', en: 'Time' },
    { id: 'calendar', icon: 'topic_calendar', vi: 'Lịch', en: 'Calendar' },
    { id: 'measurement', icon: 'topic_measure', vi: 'Đo lường', en: 'Measurement' },
    { id: 'age', icon: 'topic_age', vi: 'Tuổi', en: 'Age' },
    { id: 'motion', icon: 'topic_motion', vi: 'Chuyển động', en: 'Motion' },
    { id: 'all', icon: 'globe', vi: 'Tổng hợp', en: 'Mixed' }
  ];
  stations.forEach(st => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'q4-station-card' + (window.selectedQ4Topic === st.id ? ' active' : '');
    btn.innerHTML = `<span class="q4-station-icon" aria-hidden="true">${AppIcons.render(st.icon, 'lg')}</span><span class="q4-station-name">${lang === 'vi' ? st.vi : st.en}</span>`;
    btn.onclick = () => {
      window.selectedQ4Topic = st.id;
      _shouldScrollMap = true;
      showScreen('screen-map');
      updateHomeUI();
    };
    grid.appendChild(btn);
  });
}
function openTopicMap(mod) {
  if (mod === 'm4') {
    openQ4Stations();
    return;
  }
  selectTopic(mod);
  _shouldScrollMap = true;
  showScreen('screen-map');
  updateHomeUI();
}

function openModule(mod) {
  currentModule = mod;
  const diff = window.currentDifficulty || 'easy';
  currentDifficulty = diff;
  startGame(mod, diff);
}

function startGame(mod, diff, level = 1) {
  currentModule = mod;
  currentDifficulty = diff;
  currentLevel = level;
  window.selectedTopic = mod;
  window.currentDifficulty = diff;
  window.currentLevel = level;
  _store.set('math_topic', mod);
  _store.set('math_difficulty', diff);
  _store.set('math_level', String(level));

  const modNames = { m1: t('module1'), m2: t('module2'), m3: t('module3'), m4: t('module4') };
  const diffNames = { easy: t('diffEasy'), medium: t('diffMedium'), hard: t('diffHard'), olympic: t('diffOlympic') };
  const ctxText = `${modNames[mod]} · ${diffNames[diff]} · Level ${level}/10`;

  startLevelTimer();
  if (mod === 'm1') {
    showScreen('screen-game1');
    document.getElementById('g1-header-title').textContent = t('module1');
    const cEl = document.getElementById('g1-context'); if (cEl) cEl.textContent = ctxText;
    const badge = document.getElementById('g1-diff-badge');
    if (badge) { badge.innerHTML = AppIcons.diffIcon(diff, 'sm'); badge.className = 'diff-badge' + (diff === 'olympic' ? ' olympic' : ''); }
    PatternModule.start(diff, (score, total, correctCount, stats) => showResult(mod, score, total, correctCount, level, stats), level);
  } else if (mod === 'm2') {
    showScreen('screen-game2');
    document.getElementById('g2-header-title').textContent = t('module2');
    const cEl = document.getElementById('g2-context'); if (cEl) cEl.textContent = ctxText;
    const badge = document.getElementById('g2-diff-badge');
    if (badge) { badge.innerHTML = AppIcons.diffIcon(diff, 'sm'); badge.className = 'diff-badge' + (diff === 'olympic' ? ' olympic' : ''); }
    SortModule.start(diff, (score, total, correctCount, stats) => showResult(mod, score, total, correctCount, level, stats), level);
  } else if (mod === 'm3') {
    showScreen('screen-game3');
    document.getElementById('g3-header-title').textContent = t('module3');
    const cEl = document.getElementById('g3-context'); if (cEl) cEl.textContent = ctxText;
    const badge = document.getElementById('g3-diff-badge');
    if (badge) { badge.innerHTML = AppIcons.diffIcon(diff, 'sm'); badge.className = 'diff-badge' + (diff === 'olympic' ? ' olympic' : ''); }
    GeoModule.start(diff, (score, total, correctCount, stats) => showResult(mod, score, total, correctCount, level, stats), level);
  } else if (mod === 'm4') {
    showScreen('screen-game4');
    document.getElementById('g4-header-title').textContent = t('module4');
    const cEl = document.getElementById('g4-context'); if (cEl) cEl.textContent = ctxText;
    const badge = document.getElementById('g4-diff-badge');
    if (badge) { badge.innerHTML = AppIcons.diffIcon(diff, 'sm'); badge.className = 'diff-badge' + (diff === 'olympic' ? ' olympic' : ''); }
    RealWorldModule.start(diff, (score, total, correctCount, stats) => showResult(mod, score, total, correctCount, level, stats), level, window.selectedQ4Topic || 'all');
  }
}

function showResult(mod, score, total, correctCount, level = 1, stats = {}) {
  const elapsedSec = stopLevelTimer();
  const diff = window.currentDifficulty;
  const maxScore = total * 10;
  const correct = typeof correctCount === 'number' ? correctCount : total;
  const firstTry = (stats && typeof stats.firstTryCorrect === 'number') ? stats.firstTryCorrect : correct;
  const afterHint = (stats && typeof stats.afterHintCorrect === 'number') ? stats.afterHintCorrect : 0;

  const { rawXp, xp, stars, passed } = calcLevelXp(correct, total);

  // Read & migrate XP progress BEFORE updating legacy stars/hs keys
  const xpData = getXpProgress();
  if (!xpData[mod]) xpData[mod] = {};
  if (!xpData[mod][diff]) xpData[mod][diff] = {};
  const prevXpEntry = xpData[mod][diff][level] || { bestXp: 0, completed: false };
  const oldBestXp = prevXpEntry.bestXp || 0;
  const deltaXp = passed ? Math.max(0, xp - oldBestXp) : 0;
  const newlyCompleted = passed && !prevXpEntry.completed;

  window.clearLevelResume(mod, diff, level);
  setHS(mod, diff, score);
  if (passed) setStars(mod, diff, stars);

  if (passed) {
    xpData[mod][diff][level] = {
      bestXp: Math.max(oldBestXp, xp),
      completed: true
    };
    saveXpProgress(xpData);
  }

  const topicXp = getTopicTierXp(mod, diff);
  let highestUnlocked = 1;
  for (let lv = 2; lv <= 10; lv++) {
    if (topicXp >= (LEVEL_UNLOCK_XP[lv] || 0)) highestUnlocked = lv;
  }

  const mapData = getMapData(mod, diff);
  const prevInfo = (mapData.levels && mapData.levels[level]) || {};
  mapData.levels[level] = {
    completed: Boolean(prevInfo.completed || passed),
    bestScore: Math.max(prevInfo.bestScore || 0, score),
    stars: Math.max(prevInfo.stars || 0, stars),
    bestCorrect: Math.max(prevInfo.bestCorrect || 0, correct)
  };
  mapData.unlockedLevel = Math.max(mapData.unlockedLevel || 1, highestUnlocked);
  saveMapData(mod, diff, mapData);

  const bestSec = saveBestTime(mod, diff, level, elapsedSec);
  const thinkingPower = updateThinkingPower(diff, firstTry, afterHint, newlyCompleted);
  const streak = passed ? recordDailyGoal() : getDailyStreak();

  let trophyIcon, title;
  if (stars === 3) { trophyIcon = 'trophy'; title = t('congratulations'); }
  else if (passed) { trophyIcon = 'star_full'; title = t('goodJob'); }
  else { trophyIcon = 'star_full'; title = t('levelComplete'); }

  document.getElementById('result-trophy').innerHTML = AppIcons.render(trophyIcon, 'xl');
  document.getElementById('result-title').textContent = title;
  document.getElementById('result-stars').innerHTML = AppIcons.stars(stars, 3, 'lg');
  document.getElementById('result-score').textContent = `${xp} XP`;
  document.getElementById('result-subtitle').textContent = passed
    ? t('xpEarnedResult', deltaXp, Math.max(oldBestXp, xp))
    : t('xpNotPassedMsg', rawXp);

  const accEl = document.getElementById('result-accuracy');
  if (accEl) {
    if (!passed) accEl.textContent = t('xpNotPassedMsg', rawXp);
    else if (level === 10) accEl.textContent = t('passedFinalMsg');
    else accEl.textContent = t('passedLevelMsg', correct, level + 1);
  }

  const attemptStatsEl = document.getElementById('result-attempt-stats');
  if (attemptStatsEl) {
    attemptStatsEl.textContent = `${t('firstTryLabel')}: ${firstTry}/${total} · ${t('afterHintLabel')}: ${afterHint} · ⏱ ${formatDuration(elapsedSec)} · 🔥 ${streak.count}`;
  }

  const bestEl = document.getElementById('result-best');
  if (bestEl) {
    const diffLabel = { easy: t('diffEasy'), medium: t('diffMedium'), hard: t('diffHard'), olympic: t('diffOlympic') }[diff] || diff;
    const bestTimeStr = bestSec ? ` · ${t('bestTime')}: ${formatDuration(bestSec)}` : '';
    bestEl.textContent = `${t('thinkingPower')}: ${thinkingPower}${bestTimeStr} | ${diffLabel} · ${topicXp} XP ⭐`;
  }

  const nextBtn = document.getElementById('result-next-level');
  if (nextBtn) {
    const canNext = level < 10 && topicXp >= (LEVEL_UNLOCK_XP[level + 1] || 0);
    nextBtn.hidden = !canNext;
    nextBtn.onclick = () => startGame(mod, diff, level + 1);
  }

  const nextDiffOrder = { easy: 'medium', medium: 'hard', hard: 'olympic' };
  const nextDiff = nextDiffOrder[diff];
  const nextDiffBtn = document.getElementById('result-next-diff');
  if (nextDiffBtn) {
    const showNextDiff = level === 10 && Boolean(nextDiff);
    nextDiffBtn.hidden = !showNextDiff;
    if (showNextDiff) {
      nextDiffBtn.onclick = () => {
        selectDifficulty(nextDiff);
        goMap();
      };
    }
  }

  const retryBtn = document.getElementById('result-again');
  if (retryBtn) {
    retryBtn.hidden = level === 10;
  }

  showScreen('screen-result');
  if (passed) setTimeout(showConfetti, 200);
}

// --- Confetti ---
window.showConfetti = function() {
  const colors = ['#6C63FF','#A78BFA','#FFD93D','#FF6584','#6BCB77','#4ECDC4','#FF9A3C'];
  for (let i = 0; i < 40; i++) {
    const el = document.createElement('div');
    el.className = 'confetti-piece';
    el.style.cssText = `
      left: ${Math.random() * 100}vw;
      top: -20px;
      background: ${colors[Math.floor(Math.random() * colors.length)]};
      width: ${6 + Math.random() * 10}px;
      height: ${6 + Math.random() * 10}px;
      border-radius: ${Math.random() > 0.5 ? '50%' : '2px'};
      animation-duration: ${1.5 + Math.random() * 2}s;
      animation-delay: ${Math.random() * 0.5}s;
    `;
    document.body.appendChild(el);
    el.addEventListener('animationend', () => el.remove());
  }
};

// --- Drag-and-drop setup for sort module ---
function setupSortDrop() {
  const dz = document.getElementById('p2-dropzone');
  const src = document.getElementById('p2-source');

  [dz, src].forEach(zone => {
    zone.addEventListener('dragover', e => {
      e.preventDefault();
      zone.classList.add('drag-over');
    });
    zone.addEventListener('dragleave', () => zone.classList.remove('drag-over'));
    zone.addEventListener('drop', e => {
      e.preventDefault();
      zone.classList.remove('drag-over');
      window._sortDrop(zone.id === 'p2-dropzone' ? 'dropzone' : 'source');
    });
  });
}

// --- Speech Synthesis (Read Aloud on user click only) ---
let _cachedVoices = [];

function selectReadAloudVoice(voices, lang) {
  const prefix = lang === 'vi' ? 'vi' : 'en';
  const matches = voices.filter(v => v.lang && v.lang.toLowerCase().startsWith(prefix));
  if (!matches.length) return null;

  // Prefer natural/online voices when the device provides them. Voice names vary
  // by browser and operating system, so keep a language-matched fallback.
  const score = voice => {
    const name = voice.name.toLowerCase();
    let points = 0;
    if (/natural|neural|online/.test(name)) points += 5;
    if (/google/.test(name)) points += 3;
    if (/microsoft/.test(name)) points += 2;
    if (/compact|espeak|robot/.test(name)) points -= 5;
    if (voice.default) points += 1;
    return points;
  };
  return matches.sort((a, b) => score(b) - score(a))[0];
}

function updateSpeakButtonsVisibility() {
  const synth = window.speechSynthesis;
  const lang = window.currentLang || 'vi';
  let hasVoice = Boolean(window.takamyAudio);
  if (!hasVoice && synth && typeof synth.getVoices === 'function') {
    _cachedVoices = synth.getVoices();
    hasVoice = Boolean(selectReadAloudVoice(_cachedVoices, lang));
  }
  document.querySelectorAll('.speak-btn').forEach(btn => {
    btn.style.display = hasVoice ? 'inline-flex' : 'none';
  });
}

function normalizeMathForSpeech(text, lang) {
  let s = String(text || '');
  if (lang === 'vi') {
    s = s.replace(/\b1\/2\b/g, 'một phần hai')
         .replace(/\b1\/4\b/g, 'một phần tư')
         .replace(/\b3\/4\b/g, 'ba phần tư')
         .replace(/(\d+)\s*[×x]\s*(\d+)/g, '$1 nhân $2')
         .replace(/(\d+)\s*[÷\/]\s*(\d+)/g, '$1 chia $2')
         .replace(/cm²/g, 'xăng-ti-mét vuông')
         .replace(/m²/g, 'mét vuông')
         .replace(/(\d+)\s*đ\b/g, '$1 đồng')
         .replace(/\bVND\b/g, 'đồng')
         .replace(/\s*→\s*/g, ', tiếp theo là ')
         .replace(/\s*[|]\s*/g, ', ')
         .replace(/\?/g, 'dấu hỏi chấm');
  } else {
    s = s.replace(/\b1\/2\b/g, 'one half')
         .replace(/\b1\/4\b/g, 'one quarter')
         .replace(/\b3\/4\b/g, 'three quarters')
         .replace(/(\d+)\s*[×x]\s*(\d+)/g, '$1 times $2')
         .replace(/(\d+)\s*[÷\/]\s*(\d+)/g, '$1 divided by $2')
         .replace(/cm²/g, 'square centimeters')
         .replace(/m²/g, 'square meters')
         .replace(/\bVND\b/g, 'dong')
         .replace(/\s*→\s*/g, ', then ')
         .replace(/\s*[|]\s*/g, ', ')
         .replace(/\?/g, 'question mark');
  }
  return s.replace(/\s+/g, ' ').trim();
}

window.normalizeMathForSpeech = normalizeMathForSpeech;
window.selectReadAloudVoice = selectReadAloudVoice;

window.speakMathText = function(text, opts = {}) {
  const lang = window.currentLang || 'vi';
  if (window.takamyAudio) {
    window.takamyAudio.speak(text, lang, opts);
    return;
  }
  const synth = window.speechSynthesis;
  if (!synth) return;
  const voices = _cachedVoices.length ? _cachedVoices : synth.getVoices();
  const voice = selectReadAloudVoice(voices, lang);
  if (!voice) return;
  synth.cancel();
  const utter = new SpeechSynthesisUtterance(normalizeMathForSpeech(text, lang));
  utter.voice = voice;
  utter.lang = voice.lang;
  utter.rate = 0.88;
  utter.pitch = 1;
  utter.volume = 1;
  synth.speak(utter);
};

window.toggleHintDrawer = function(prefix, forceOpen) {
  const btn = document.getElementById(`${prefix}-hint-btn`);
  const drawer = document.getElementById(`${prefix}-hint-drawer`);
  if (!drawer) return;
  const open = typeof forceOpen === 'boolean' ? forceOpen : drawer.hidden;
  drawer.hidden = !open;
  drawer.classList.toggle('open', open);
  if (btn) btn.setAttribute('aria-expanded', open ? 'true' : 'false');
};

// Progressive, on-demand hints shared by all question modules.
window.showProgressiveHint = function(prefix, steps, solutionAction) {
  const btn = document.getElementById(`${prefix}-hint-btn`);
  const body = document.getElementById(`${prefix}-hint-text`) || document.getElementById(`${prefix}-hint`);
  if (!btn || !body) return;
  const level = Math.min(2, Number(btn.dataset.hintLevel || 0) + 1);
  btn.dataset.hintLevel = String(level);
  body.innerHTML = steps.slice(0, level).map((step, i) =>
    `<div class="hint-stage"><strong>${i === 0 ? (window.currentLang === 'en' ? 'Hint 1 · Approach:' : 'Gợi ý 1 · Cách nghĩ:') : (window.currentLang === 'en' ? 'Hint 2 · Apply:' : 'Gợi ý 2 · Áp dụng:')}</strong> ${step}</div>`
  ).join('');
  window.toggleHintDrawer(prefix, true);
  // The second hint deliberately advances from strategy to the worked solution.
  if (level === 2 && solutionAction) solutionAction();
};

window.resetProgressiveHint = function(prefix) {
  const btn = document.getElementById(`${prefix}-hint-btn`);
  const body = document.getElementById(`${prefix}-hint-text`) || document.getElementById(`${prefix}-hint`);
  if (btn) { btn.dataset.hintLevel = '0'; btn.disabled = false; }
  if (body) body.innerHTML = '';
  window.toggleHintDrawer(prefix, false);
};

window.resetAllHintDrawers = function() {
  ['p1', 'p2', 'p3', 'rw'].forEach(p => window.resetProgressiveHint(p));
};

// --- Hydrate static [data-icon] elements ---
function hydrateIcons() {
  if (!window.AppIcons) return;
  document.querySelectorAll('[data-icon]').forEach(el => {
    const name = el.dataset.icon;
    const size = el.dataset.size || 'md';
    el.innerHTML = AppIcons.render(name, size);
  });
}

// --- Init ---
document.addEventListener('DOMContentLoaded', () => {
  hydrateIcons();
  updateSpeakButtonsVisibility();
  if (window.speechSynthesis && typeof window.speechSynthesis.addEventListener === 'function') {
    window.speechSynthesis.addEventListener('voiceschanged', updateSpeakButtonsVisibility);
  }

  // Service Worker chỉ hoạt động trên HTTP/HTTPS, không dùng file://
  if ('serviceWorker' in navigator && location.protocol !== 'file:') {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  }

  // Difficulty buttons (Tier 2 compact)
  document.querySelectorAll('.diff-btn-compact').forEach(btn => {
    btn.addEventListener('click', () => selectDifficulty(btn.dataset.diff));
  });

  // Topic cards (Screen 1 -> Screen 2 Level Map)
  document.querySelectorAll('.module-card').forEach(card => {
    card.addEventListener('click', () => openTopicMap(card.dataset.mod));
  });

  // Home 4-tab bottom navigation
  document.querySelectorAll('.bottom-nav-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const nav = btn.dataset.nav;
      if (nav === 'study') {
        showScreen('screen-home');
      } else if (nav === 'map') {
        openTopicMap(window.selectedTopic || 'm1');
      } else if (nav === 'challenge') {
        selectDifficulty('olympic');
        openTopicMap(window.selectedTopic || 'm1');
      } else if (nav === 'stats') {
        const modal = document.getElementById('achievements-modal');
        if (modal) modal.classList.add('active');
      }
    });
  });

  // Welcome screen language buttons + Continue button
  document.querySelectorAll('.welcome-lang-btn').forEach(btn => {
    btn.addEventListener('click', () => window.previewWelcomeLang(btn.dataset.lang));
  });
  const contBtn = document.getElementById('welcome-continue-btn');
  if (contBtn) {
    contBtn.addEventListener('click', () => window.selectLanguage(_pendingWelcomeLang || 'vi'));
  }

  // Switch Language buttons in headers
  document.querySelectorAll('.switch-lang-btn').forEach(btn => {
    btn.addEventListener('click', () => window.openLanguageScreen());
  });

  // Back buttons (Map/Profiles -> Home, Game/Result -> Map)
  document.querySelectorAll('.header-back').forEach(btn => {
    btn.addEventListener('click', () => {
      if (btn.dataset.backTarget === 'map') goMap();
      else goHome();
    });
  });

  // Hint drawer close buttons
  document.querySelectorAll('[data-close-hint]').forEach(btn => {
    btn.addEventListener('click', () => window.toggleHintDrawer(btn.dataset.closeHint, false));
  });

  // Pattern: hint button
  const hintBtn = document.getElementById('p1-hint-btn');
  if (hintBtn) hintBtn.addEventListener('click', () => PatternModule.useHint());

  // Sort: submit + shuffle
  const submitBtn = document.getElementById('p2-submit');
  if (submitBtn) submitBtn.addEventListener('click', () => SortModule.checkSort());
  const shuffleBtn = document.getElementById('p2-shuffle');
  if (shuffleBtn) shuffleBtn.addEventListener('click', () => SortModule.shuffleCards());

  // Geometry: calculate
  const calcBtn = document.getElementById('p3-calc');
  if (calcBtn) calcBtn.addEventListener('click', () => GeoModule.calculate());
  
  // Geometry shape tabs
  document.querySelectorAll('.shape-tab').forEach(tab => {
    tab.addEventListener('click', () => {
      GeoModule.setShape(tab.dataset.shape);
    });
  });

  // Result: retry + home
  document.getElementById('result-again')?.addEventListener('click', () => {
    window.clearLevelResume(currentModule, currentDifficulty, currentLevel);
    startGame(currentModule, currentDifficulty, currentLevel);
  });
  document.getElementById('result-home')?.addEventListener('click', goMap);

  // Daily Reminder toggle & time
  const remBtn = document.getElementById('reminder-toggle-btn');
  const remTimeInp = document.getElementById('reminder-time-input');
  if (remTimeInp) {
    remTimeInp.addEventListener('change', () => {
      _store.set(getProfileKey('reminder_time'), remTimeInp.value || '20:00');
      updateHomeUI();
    });
  }
  if (remBtn) {
    remBtn.addEventListener('click', () => {
      const currentlyOn = _store.get(getProfileKey('reminder_enabled')) === '1';
      if (currentlyOn) {
        _store.set(getProfileKey('reminder_enabled'), '0');
        updateHomeUI();
      } else {
        if ('Notification' in window && Notification.permission === 'default') {
          Notification.requestPermission().then(() => {
            _store.set(getProfileKey('reminder_enabled'), '1');
            updateHomeUI();
          }).catch(() => {
            _store.set(getProfileKey('reminder_enabled'), '1');
            updateHomeUI();
          });
        } else {
          _store.set(getProfileKey('reminder_enabled'), '1');
          updateHomeUI();
        }
      }
    });
  }
  setInterval(checkDailyReminder, 30000);

  // Setup sort drop zones
  setupSortDrop();

  // Re-align ocean path & Takamy swimmer on viewport resize
  let _mapResizeTimer = null;
  window.addEventListener('resize', () => {
    const mapScreen = document.getElementById('screen-map');
    if (!mapScreen || !mapScreen.classList.contains('active')) return;
    clearTimeout(_mapResizeTimer);
    _mapResizeTimer = setTimeout(() => {
      const grid = document.getElementById('level-map-grid');
      const curr = grid ? grid.querySelector('.level-node.current') : null;
      const mapData = getMapData(window.selectedTopic || 'm1', window.currentDifficulty || 'easy');
      if (grid) updateMapPathAndSwimmer(grid, curr, mapData.unlockedLevel || 1, false);
    }, 100);
  });

  // Startup flow: ALWAYS 1. Language (#screen-welcome) -> 2. Profiles (#screen-profiles) -> 3. Home (#screen-home)
  const savedLang = _store.get('math_lang');
  const initialLang = (savedLang === 'en' || savedLang === 'vi') ? savedLang : 'vi';
  window.currentLang = initialLang;
  window.ensureDefaultProfile();
  applyLang();
  window.previewWelcomeLang(initialLang);
  _startupFlowPending = true;
  showScreen('screen-welcome');
});
