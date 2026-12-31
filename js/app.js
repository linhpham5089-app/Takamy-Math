// ============================================================
// app.js – Core: routing, language, state, utilities
// Difficulty: easy | medium | hard | olympic
// ============================================================

// ─── Safe localStorage (Zalo/WebView thường chặn localStorage) ───
let _storageWarned = false;
function notifyStorageFailure() {
  if (_storageWarned) return;
  _storageWarned = true;
  if (typeof document === 'undefined' || !document.body || typeof document.createElement !== 'function') return;
  try {
    const en = window.currentLang === 'en';
    const toast = document.createElement('div');
    toast.setAttribute('role', 'alert');
    toast.textContent = en
      ? 'Storage is full or blocked. Progress may not be saved on this device.'
      : 'Bộ nhớ thiết bị đầy hoặc bị chặn. Tiến độ có thể không được lưu lại.';
    toast.style.cssText = 'position:fixed;bottom:14px;left:50%;transform:translateX(-50%);z-index:9999;background:#7F1D1D;color:#FFFFFF;padding:10px 16px;border-radius:12px;font-size:0.84rem;font-weight:700;max-width:92vw;text-align:center;box-shadow:0 6px 18px rgba(0,0,0,0.3);';
    document.body.appendChild(toast);
    setTimeout(() => { try { toast.remove(); } catch (e) {} }, 6000);
  } catch (e) {}
}

const _store = (() => {
  const mem = {};
  let _idbTimer = null;
  function scheduleBackup() {
    if (typeof indexedDB === 'undefined') return;
    if (_idbTimer) clearTimeout(_idbTimer);
    _idbTimer = setTimeout(() => {
      try {
        const req = indexedDB.open('tykamy_math_backup', 1);
        req.onupgradeneeded = () => {
          const db = req.result;
          if (!db.objectStoreNames.contains('kv')) db.createObjectStore('kv');
        };
        req.onsuccess = () => {
          try {
            const db = req.result;
            const tx = db.transaction('kv', 'readwrite');
            const store = tx.objectStore('kv');
            const snap = {};
            for (let i = 0; i < localStorage.length; i++) {
              const key = localStorage.key(i);
              if (key) snap[key] = localStorage.getItem(key);
            }
            store.put(snap, 'ls_snapshot');
          } catch (e) {}
        };
      } catch (e) {}
    }, 300);
  }
  try {
    localStorage.setItem('__test__', '1');
    localStorage.removeItem('__test__');
    return {
      get: k => localStorage.getItem(k),
      set: (k, v) => { try { localStorage.setItem(k, v); scheduleBackup(); } catch(e) { mem[k] = v; notifyStorageFailure(); } },
      remove: k => { try { localStorage.removeItem(k); scheduleBackup(); } catch(e) { delete mem[k]; } },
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

// Request persistent storage & restore from IndexedDB mirror if localStorage was evicted
(function initDurablePersistence() {
  try {
    if (navigator.storage && typeof navigator.storage.persist === 'function') {
      navigator.storage.persist().catch(() => {});
    }
  } catch (e) {}
  try {
    if (typeof indexedDB !== 'undefined' && !localStorage.getItem('math_profiles')) {
      const req = indexedDB.open('tykamy_math_backup', 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains('kv')) db.createObjectStore('kv');
      };
      req.onsuccess = () => {
        try {
          const db = req.result;
          const tx = db.transaction('kv', 'readonly');
          const getReq = tx.objectStore('kv').get('ls_snapshot');
          getReq.onsuccess = () => {
            const snap = getReq.result;
            if (!snap || typeof snap !== 'object' || !snap.math_profiles) return;
            if (localStorage.getItem('math_profiles')) return;
            Object.entries(snap).forEach(([k, v]) => {
              if (typeof v === 'string') {
                try { localStorage.setItem(k, v); } catch (e) {}
              }
            });
            try {
              window.mathProfiles = JSON.parse(localStorage.getItem('math_profiles') || '[]');
              const savedActive = localStorage.getItem('math_active_profile');
              if (savedActive) window.activeProfile = savedActive;
              if (typeof renderProfiles === 'function') renderProfiles();
              if (typeof updateHomeUI === 'function') updateHomeUI();
            } catch (e) {}
          };
        } catch (e) {}
      };
    }
  } catch (e) {}
})();

// ─── Phát hiện Zalo / In-App Browser & quản lý trạng thái banner tập trung ───
const TakamyInAppBanner = (() => {
  let resizeObserver = null;
  let resizeBound = false;

  function clearAppInlinePadding() {
    const app = document.getElementById('app');
    if (app && app.style.paddingTop) {
      app.style.paddingTop = '';
    }
  }

  function syncHeight() {
    const banner = document.getElementById('inapp-banner');
    clearAppInlinePadding();
    if (!banner || !banner.isConnected) {
      document.documentElement.style.removeProperty('--inapp-banner-h');
      if (document.body) document.body.classList.remove('has-inapp-banner');
      return 0;
    }
    const h = Math.ceil(banner.getBoundingClientRect().height || 0);
    document.documentElement.style.setProperty('--inapp-banner-h', `${h}px`);
    if (document.body) document.body.classList.add('has-inapp-banner');
    return h;
  }

  function close() {
    const banner = document.getElementById('inapp-banner');
    if (banner) banner.remove();
    if (resizeObserver) {
      resizeObserver.disconnect();
      resizeObserver = null;
    }
    if (resizeBound) {
      window.removeEventListener('resize', syncHeight);
      resizeBound = false;
    }
    document.documentElement.style.removeProperty('--inapp-banner-h');
    if (document.body) document.body.classList.remove('has-inapp-banner');
    clearAppInlinePadding();
  }

  function createBannerElement() {
    const banner = document.createElement('div');
    banner.id = 'inapp-banner';
    banner.style.cssText = [
      'position:fixed', 'top:0', 'left:0', 'right:0', 'z-index:99999',
      'background:#1a73e8', 'color:#fff', 'padding:8px 12px',
      'font:600 13px/1.3 sans-serif', 'text-align:center',
      'display:flex', 'align-items:center', 'justify-content:center', 'flex-wrap:wrap', 'gap:6px 8px',
      'box-shadow:0 2px 12px rgba(0,0,0,0.3)'
    ].join(';');
    const isEn = (_store.get('math_lang') || 'vi') === 'en';
    const globeSvg = window.AppIcons ? window.AppIcons.render('globe', 'sm') : '';
    const closeSvg = window.AppIcons ? window.AppIcons.render('close', 'sm') : 'x';
    banner.innerHTML = isEn ? `
      <span class="inline-icon-label">${globeSvg}<span>For the best experience, open in Chrome!</span></span>
      <button type="button" data-inapp-open style="background:#fff;color:#1a73e8;border:none;border-radius:20px;padding:6px 14px;font:700 13px sans-serif;cursor:pointer;white-space:nowrap;">
        Open Chrome
      </button>
      <button type="button" data-inapp-close aria-label="Close"
        style="background:transparent;color:#fff;border:none;cursor:pointer;padding:4px;line-height:1;display:inline-flex;align-items:center;">${closeSvg}</button>
    ` : `
      <span class="inline-icon-label">${globeSvg}<span>Để chơi tốt hơn, hãy mở bằng trình duyệt Chrome!</span></span>
      <button type="button" data-inapp-open style="background:#fff;color:#1a73e8;border:none;border-radius:20px;padding:6px 14px;font:700 13px sans-serif;cursor:pointer;white-space:nowrap;">
        Mở Chrome
      </button>
      <button type="button" data-inapp-close aria-label="Đóng"
        style="background:transparent;color:#fff;border:none;cursor:pointer;padding:4px;line-height:1;display:inline-flex;align-items:center;">${closeSvg}</button>
    `;

    const openBtn = banner.querySelector('[data-inapp-open]');
    if (openBtn) {
      openBtn.addEventListener('click', () => {
        const url = window.location.href;
        const intentUrl = 'intent://' + url.replace(/^https?:\/\//, '') + '#Intent;scheme=https;package=com.android.chrome;end';
        try { window.location.href = intentUrl; } catch (e) {
          if (navigator.clipboard) navigator.clipboard.writeText(url);
          alert(isEn
            ? 'Link copied! Open Chrome and paste it into the address bar.'
            : 'Đã sao chép link! Mở Chrome và dán vào thanh địa chỉ.');
        }
      });
    }

    const closeBtn = banner.querySelector('[data-inapp-close]');
    if (closeBtn) {
      closeBtn.addEventListener('click', close);
    }
    return banner;
  }

  function mount() {
    if (document.getElementById('inapp-banner')) {
      syncHeight();
      return;
    }
    const banner = createBannerElement();
    document.body.prepend(banner);
    if (typeof ResizeObserver !== 'undefined') {
      resizeObserver = new ResizeObserver(syncHeight);
      resizeObserver.observe(banner);
    }
    if (!resizeBound) {
      window.addEventListener('resize', syncHeight);
      resizeBound = true;
    }
    syncHeight();
  }

  function init() {
    clearAppInlinePadding();
    const ua = navigator.userAgent || '';
    const forceInApp = /[?&]inapp=1(?:&|$)/.test(window.location.search);
    const isZalo = /ZaloApp|Zalo/i.test(ua);
    const isFBWebView = /FBAN|FBAV|Instagram/i.test(ua);
    const isLineWebView = /Line\//i.test(ua);
    const isInApp = forceInApp || isZalo || isFBWebView || isLineWebView ||
      (/Android/.test(ua) && !/Chrome\/\d/.test(ua) && /Version\//.test(ua));

    if (!isInApp) {
      close();
      return;
    }
    if (document.body) {
      mount();
    } else {
      document.addEventListener('DOMContentLoaded', mount, { once: true });
    }
  }

  init();
  return { mount, sync: syncHeight, close, isOpen: () => Boolean(document.getElementById('inapp-banner')) };
})();
window.TakamyInAppBanner = TakamyInAppBanner;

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
window.mathProfiles = (() => {
  const raw = _store.get('math_profiles');
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (e) {
    _store.set('backup_corrupt_math_profiles', String(raw));
    return [];
  }
})();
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

window.shouldAutoFocusInput = function() {
  const desktopFine = window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine) and (min-width: 768px)').matches;
  return Boolean(desktopFine && window.innerHeight > 740);
};

window.parseTakamyNumber = function(raw, expectedAnswer) {
  const trimmed = String(raw ?? '').trim().replace(/\s+/g, '');
  if (!trimmed) return { ok: false, reason: 'empty' };
  // Support simple fractions a/b without eval
  if (/^-?\d+\/-?\d+$/.test(trimmed)) {
    const [numStr, denStr] = trimmed.split('/');
    const num = parseInt(numStr, 10);
    const den = parseInt(denStr, 10);
    if (!Number.isFinite(num) || !Number.isFinite(den) || den === 0) {
      return { ok: false, reason: 'invalid' };
    }
    return { ok: true, value: num / den };
  }
  let normalized = trimmed;
  const isExpIntThousands = expectedAnswer !== undefined && Number.isInteger(Number(expectedAnswer)) && Math.abs(Number(expectedAnswer)) >= 1000;
  if (/^-?\d{1,3}(\.\d{3})+$/.test(normalized) && isExpIntThousands) {
    normalized = normalized.replace(/\./g, '');
  } else if (/^-?\d{1,3}(,\d{3})+$/.test(normalized) && isExpIntThousands) {
    normalized = normalized.replace(/,/g, '');
  } else {
    if (normalized.includes(',') && normalized.includes('.')) {
      return { ok: false, reason: 'invalid' };
    }
    normalized = normalized.replace(',', '.');
  }
  if (!/^-?\d+(\.\d+)?$/.test(normalized)) {
    return { ok: false, reason: 'invalid' };
  }
  const value = parseFloat(normalized);
  if (!Number.isFinite(value)) return { ok: false, reason: 'invalid' };
  return { ok: true, value };
};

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

function getLevelLockStatus(mod, diff, level, xpDataOpt, topicXpOpt) {
  const lv = parseInt(level, 10) || 1;
  if (lv <= 1) {
    return { locked: false, reason: '', needPrevClear: false, missingXp: 0, reqXp: 0 };
  }
  const xpData = xpDataOpt || getXpProgress();
  const tierMap = (xpData[mod] && xpData[mod][diff]) || {};
  let topicXp = typeof topicXpOpt === 'number' ? topicXpOpt : 0;
  if (typeof topicXpOpt !== 'number') {
    for (let i = 1; i <= 10; i++) {
      topicXp += (tierMap[i] && tierMap[i].bestXp) ? tierMap[i].bestXp : 0;
    }
  }
  const prevEntry = tierMap[lv - 1];
  const prevCleared = Boolean(prevEntry && (prevEntry.completed || (prevEntry.bestXp || 0) >= 12));
  const needPrevClear = !prevCleared;
  const reqXp = LEVEL_UNLOCK_XP[lv] || 0;
  const missingXp = Math.max(0, reqXp - topicXp);
  const locked = needPrevClear || missingXp > 0;
  let reason = '';
  if (needPrevClear && missingXp > 0) reason = 'both';
  else if (needPrevClear) reason = 'prev_level';
  else if (missingXp > 0) reason = 'xp';
  return { locked, reason, needPrevClear, missingXp, reqXp };
}

function formatLevelLockShort(status, level) {
  if (!status || !status.locked) return '';
  if (status.reason === 'both') return t('missingPrevAndXpShort', level - 1, status.missingXp);
  if (status.reason === 'prev_level') return t('missingPrevShort', level - 1);
  return t('missingXpShort', status.missingXp);
}

function formatLevelLockToast(status, level) {
  if (!status || !status.locked) return '';
  if (status.reason === 'both') return t('levelLockedBothMsg', level - 1, status.missingXp, level);
  if (status.reason === 'prev_level') return t('levelLockedPrevMsg', level - 1, level);
  return t('levelLockedXpMsg', status.missingXp, level);
}

function getNextUnlockInfo(mod, diff) {
  const xpData = getXpProgress();
  const topicXp = getTopicTierXp(mod, diff);
  for (let lv = 2; lv <= 10; lv++) {
    const st = getLevelLockStatus(mod, diff, lv, xpData, topicXp);
    if (st.locked) {
      return {
        nextLevel: lv,
        currentXp: topicXp,
        requiredXp: st.reqXp,
        missingXp: st.missingXp,
        needPrevClear: st.needPrevClear,
        reason: st.reason
      };
    }
  }
  return { nextLevel: 10, currentXp: topicXp, requiredXp: 300, missingXp: 0, needPrevClear: false, reason: '' };
}

function getPlayerSummary(profileId = window.activeProfile) {
  const pid = profileId || window.activeProfile || 'p_default';
  const k = (suffix) => `${pid}_${suffix}`;
  let xpData = {};
  if (pid === window.activeProfile) {
    xpData = getXpProgress();
  } else {
    try { xpData = JSON.parse(_store.get(k('xp_progress_v1')) || '{}'); } catch (e) { xpData = {}; }
  }

  let totalXp = 0;
  let totalStars = 0;
  const activeDiff = window.viewingDifficulty || window.currentDifficulty || 'easy';
  const byModule = {
    m1: { done: 0, total: 10, xp: 0, stars: 0 },
    m2: { done: 0, total: 10, xp: 0, stars: 0 },
    m3: { done: 0, total: 10, xp: 0, stars: 0 },
    m4: { done: 0, total: 10, xp: 0, stars: 0 }
  };

  let hasXpData = false;
  ['m1', 'm2', 'm3', 'm4'].forEach(m => {
    ['easy', 'medium', 'hard', 'olympic'].forEach(d => {
      const tierMap = (xpData[m] && xpData[m][d]) || {};
      for (let lv = 1; lv <= 10; lv++) {
        const entry = tierMap[lv];
        if (entry && (entry.bestXp || entry.completed)) {
          hasXpData = true;
          const xp = entry.bestXp || 0;
          const stars = xp >= 30 ? 3 : xp >= 20 ? 2 : xp >= 12 ? 1 : 0;
          totalXp += xp;
          totalStars += stars;
          byModule[m].xp += xp;
          byModule[m].stars += stars;
          if (d === activeDiff && (entry.completed || xp >= 12)) {
            byModule[m].done++;
          }
        }
      }
    });
  });

  if (!hasXpData && pid !== window.activeProfile) {
    ['m1', 'm2', 'm3', 'm4'].forEach(m => {
      ['easy', 'medium', 'hard', 'olympic'].forEach(d => {
        const s = parseInt(_store.get(k(`stars_${m}_${d}`)) || '0', 10);
        if (s > 0) {
          const xp = s >= 3 ? 30 : s === 2 ? 20 : 12;
          totalStars += s;
          totalXp += xp;
          byModule[m].xp += xp;
          byModule[m].stars += s;
        }
      });
    });
  }

  const bestTimeRaw = parseInt(_store.get(k('best_time_overall')) || '0', 10);
  const bestTime = bestTimeRaw > 0 ? bestTimeRaw : null;
  const tpRaw = parseInt(_store.get(k('thinking_power')) || '100', 10);
  const thinkingPower = isNaN(tpRaw) ? 100 : tpRaw;
  const firstTryCorrect = parseInt(_store.get(k('stats_first_try')) || '0', 10) || 0;
  const afterHintCorrect = parseInt(_store.get(k('stats_after_hint')) || '0', 10) || 0;

  let streakCount = 0;
  let dailyDoneToday = false;
  try {
    const s = JSON.parse(_store.get(k('daily_streak')) || '{}');
    const today = getLocalDateStr();
    const yest = new Date(); yest.setDate(yest.getDate() - 1);
    const yesterday = getLocalDateStr(yest);
    if (s.lastDate === today) { streakCount = s.count || 0; dailyDoneToday = true; }
    else if (s.lastDate === yesterday) { streakCount = s.count || 0; }
  } catch (e) {}

  let unlockedJellies = [];
  try {
    const rawJ = _store.get(k('unlocked_jellies'));
    if (rawJ) unlockedJellies = JSON.parse(rawJ);
  } catch (e) {}

  return {
    profileId: pid,
    totalXp,
    totalStars,
    byModule,
    bestTime,
    thinkingPower,
    firstTryCorrect,
    afterHintCorrect,
    streakCount,
    dailyDoneToday,
    unlockedJellies
  };
}
window.getPlayerSummary = getPlayerSummary;

function getTotalStarsAndPoints() {
  const s = getPlayerSummary();
  return { totalStars: s.totalStars, totalPoints: s.totalXp, totalXp: s.totalXp };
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
      if (typeof Notification !== 'undefined' && Notification.permission === 'granted') {
        new Notification('Tykamy Math', { body: t('jellyReminderPout') });
      }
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
  window.viewingDifficulty = getLastViewedDiff();
  showScreen('screen-home');
  updateHomeUI();
  if (!window._takamyGreeted && window.playVoiceClip) {
    const summary = getPlayerSummary();
    const greetKey = summary && summary.totalXp > 0 ? 'comeback' : 'welcome';
    Promise.resolve(window.playVoiceClip(greetKey)).then(played => {
      if (played) window._takamyGreeted = true;
    }).catch(() => {});
  }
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
  const s = getPlayerSummary(profileId);
  return { totalXp: s.totalXp, totalStars: s.totalStars };
}

let _p2Mode = 'select'; // 'select' | 'edit' | 'create'
let _p2SelectedAvatar = 'bg2_jelly';
const BG2_AVATAR_SRC = {
  bg2_jelly: 'assets/bg2/avatar-jelly.png',
  bg2_octopus: 'assets/bg2/avatar-octopus.png',
  bg2_starfish: 'assets/bg2/avatar-starfish.png',
  bg2_turtle: 'assets/bg2/avatar-turtle.png'
};

function setProfileMode(mode) {
  _p2Mode = mode;
  const editor = document.getElementById('p2-editor-panel');
  const modeActions = document.getElementById('p2-mode-actions');
  const cancelBtn = document.getElementById('p2-cancel-btn');
  const confirmLbl = document.getElementById('p2-confirm-label');
  const caption = document.getElementById('p2-mode-caption');
  const en = window.currentLang === 'en';

  if (editor) editor.hidden = (mode === 'select');
  if (modeActions) modeActions.hidden = (mode !== 'select');
  if (cancelBtn) cancelBtn.hidden = (mode === 'select');

  if (confirmLbl) {
    if (mode === 'create') confirmLbl.textContent = en ? 'CREATE PROFILE' : 'TẠO HỒ SƠ';
    else if (mode === 'edit') confirmLbl.textContent = en ? 'SAVE CHANGES' : 'LƯU THAY ĐỔI';
    else confirmLbl.textContent = t('confirmUpper');
  }
  if (caption) {
    if (mode === 'create') caption.textContent = en ? 'New Player' : 'Hồ sơ mới';
    else if (mode === 'edit') caption.textContent = en ? 'Editing Profile' : 'Đang chỉnh sửa';
    else caption.textContent = t('currentAvatarLabel');
  }
}

function syncProfileBoardUI(profile) {
  const nameInp = document.getElementById('p2-name-input');
  const nameDisplay = document.getElementById('p2-selected-name');
  const heroImg = document.getElementById('p2-current-avatar-img');
  const profName = profile ? (profile.name || '') : '';
  if (nameDisplay) nameDisplay.textContent = profName || t('defaultPlayer');
  if (nameInp) {
    nameInp.placeholder = t('playerNamePlaceholder');
    nameInp.value = profName;
  }
  const av = (profile && profile.avatar) || 'bg2_jelly';
  _p2SelectedAvatar = av;
  if (heroImg) {
    if (av.startsWith('data:image/')) {
      heroImg.src = av;
    } else if (BG2_AVATAR_SRC[av]) {
      heroImg.src = BG2_AVATAR_SRC[av];
    } else {
      heroImg.src = BG2_AVATAR_SRC.bg2_jelly;
    }
  }
  document.querySelectorAll('.p2-companion-btn').forEach(btn => {
    const isSel = btn.dataset.avatar === av;
    btn.classList.toggle('active', isSel);
    btn.setAttribute('aria-pressed', isSel ? 'true' : 'false');
  });
}

window.renderProfiles = function() {
  const list = document.getElementById('profiles-list');
  if (!list) return;
  list.innerHTML = '';
  setProfileMode('select');

  window.mathProfiles.forEach(p => {
    const el = document.createElement('div');
    el.className = 'p2-saved-chip' + (p.id === window.activeProfile ? ' active' : '');
    el.setAttribute('role', 'listitem');
    el.setAttribute('tabindex', '0');
    const summary = getProfileSummary(p.id);
    el.setAttribute('aria-label', `${p.name} · ${summary.totalXp} XP`);
    const delBtn = window.mathProfiles.length > 1
      ? `<button type="button" class="p2-chip-del" title="${t('deleteProfile')}" onclick="event.stopPropagation(); window.deleteProfile('${p.id}')">×</button>`
      : '';
    el.innerHTML = `
      <span class="p2-chip-av">${AppIcons.avatar(p.avatar, 'sm')}</span>
      <span class="p2-chip-name">${p.name}</span>
      <span class="p2-chip-xp">${summary.totalXp} XP ⭐</span>
      ${delBtn}
    `;
    const onChoose = () => {
      window.activeProfile = p.id;
      saveProfiles();
      window.renderProfiles();
    };
    el.onclick = onChoose;
    el.onkeydown = (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        onChoose();
      }
    };
    list.appendChild(el);
  });

  const activeProf = window.mathProfiles.find(p => p.id === window.activeProfile) || window.mathProfiles[0];
  syncProfileBoardUI(activeProf);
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

// --- Screens & Browser History ---
const _navStack = [];
function _syncHistory(id, opts = {}) {
  if (typeof window === 'undefined' || !window.history || typeof window.history.pushState !== 'function') return;
  if (opts && opts.fromHistory) return;
  if (_navStack.length === 0) {
    _navStack.push(id);
    try { window.history.replaceState({ screen: id, navIdx: 0 }, '', ''); } catch (e) {}
    return;
  }
  const top = _navStack[_navStack.length - 1];
  if (opts && opts.replaceHistory) {
    _navStack[_navStack.length - 1] = id;
    try { window.history.replaceState({ screen: id, navIdx: _navStack.length - 1 }, '', ''); } catch (e) {}
    return;
  }
  if (top !== id) {
    _navStack.push(id);
    try { window.history.pushState({ screen: id, navIdx: _navStack.length - 1 }, '', ''); } catch (e) {}
  }
}

function showScreen(id, opts = {}) {
  if (window.takamyAudio) window.takamyAudio.stop();
  document.body.classList.toggle('is-welcome-active', id === 'screen-welcome');
  document.body.classList.toggle('is-q4-topics-active', id === 'screen-q4-topics');
  document.body.classList.toggle('is-gameplay-active', ['screen-game1', 'screen-game2', 'screen-game3', 'screen-game4'].includes(id));
  document.body.classList.toggle('is-map-active', id === 'screen-map');
  document.body.classList.toggle('is-result-active', id === 'screen-result');
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
  const el = document.getElementById(id);
  if (el) { el.classList.add('active'); el.scrollTop = 0; }
  _syncHistory(id, opts);
}

if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
  window.addEventListener('popstate', e => {
    const curEl = document.querySelector('.screen.active');
    const curActive = curEl ? curEl.id : '';
    const st = e && e.state;
    const target = st && st.screen;

    // Close open profile modal first if any
    const modal = document.getElementById('profile-modal');
    if (modal && modal.style.display && modal.style.display !== 'none') {
      modal.style.display = 'none';
      if (curActive) {
        try { window.history.pushState({ screen: curActive, navIdx: Math.max(0, _navStack.length - 1) }, '', ''); } catch (err) {}
      }
      return;
    }

    let nextScreen = target;
    if (!nextScreen || nextScreen === curActive) {
      if (['screen-game1', 'screen-game2', 'screen-game3', 'screen-game4', 'screen-result'].includes(curActive)) {
        nextScreen = 'screen-map';
      } else if (curActive === 'screen-map') {
        nextScreen = window.selectedTopic === 'm4' ? 'screen-q4-topics' : 'screen-home';
      } else if (['screen-q4-topics', 'screen-stats'].includes(curActive)) {
        nextScreen = 'screen-home';
      } else if (curActive === 'screen-profiles') {
        nextScreen = 'screen-welcome';
      } else {
        return;
      }
    }

    if (st && typeof st.navIdx === 'number' && st.navIdx >= 0 && st.navIdx < _navStack.length) {
      _navStack.length = st.navIdx + 1;
    } else if (_navStack.length > 1) {
      _navStack.pop();
    }

    if (nextScreen.startsWith('screen-game')) {
      // Avoid jumping forward into an uninitialized/finished gameplay screen
      goMap({ fromHistory: true });
      try { window.history.replaceState({ screen: 'screen-map', navIdx: Math.max(0, _navStack.length - 1) }, '', ''); } catch (err) {}
      return;
    }
    if (nextScreen === 'screen-map') {
      goMap({ fromHistory: true });
    } else if (nextScreen === 'screen-q4-topics') {
      openQ4Stations({ fromHistory: true });
    } else if (nextScreen === 'screen-stats') {
      renderStatsScreen();
      showScreen('screen-stats', { fromHistory: true });
    } else if (nextScreen === 'screen-home') {
      goHome({ fromHistory: true });
    } else {
      stopLevelTimer();
      window.takamyAudio && window.takamyAudio.stop();
      showScreen(nextScreen, { fromHistory: true });
    }
  });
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
  if (window.currentLang !== lang) window._takamyGreeted = false;
  window.currentLang = lang;
  _store.set('math_lang', lang);
  applyLang();
  if (typeof window.resetAllHintDrawers === 'function') window.resetAllHintDrawers();
  window.ensureDefaultProfile();
  window.renderProfiles();
  showScreen('screen-profiles');
  updateHomeUI();
  const statsBack = document.getElementById('stats-back-btn');
  if (statsBack) statsBack.setAttribute('aria-label', (window.currentLang || 'vi') === 'en' ? 'Back to Home' : 'Về trang chủ');
  if (window.updateMuteButtonsUI) window.updateMuteButtonsUI();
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

function getTierLockInfo(mod, diff) {
  // Bậc 1-4 hiện mở tự do; giữ hook rõ ràng nếu có điều kiện khóa Bậc
  return { locked: false, reason: '' };
}

const VALID_TIERS = ['easy', 'medium', 'hard', 'olympic'];
function getLastViewedDiff() {
  const raw = _store.get(getProfileKey('last_viewed_diff'));
  return VALID_TIERS.includes(raw) ? raw : 'easy';
}
function saveLastViewedDiff(diff) {
  if (VALID_TIERS.includes(diff)) {
    _store.set(getProfileKey('last_viewed_diff'), diff);
  }
}

function selectDifficulty(diff, opts = {}) {
  const safeDiff = VALID_TIERS.includes(diff) ? diff : 'easy';
  const lockInfo = getTierLockInfo(window.selectedTopic || 'm1', safeDiff);
  if (lockInfo.locked) {
    const toast = document.getElementById('level-lock-toast');
    if (toast) {
      toast.textContent = lockInfo.reason;
      toast.hidden = false;
    }
    return;
  }
  // Tách bạch Bậc đang xem (viewingDifficulty) với Bậc đang học đã lưu (currentDifficulty)
  window.viewingDifficulty = safeDiff;
  saveLastViewedDiff(safeDiff);
  if (opts && opts.commitProgress) {
    window.currentDifficulty = diff;
    _store.set('math_difficulty', diff);
  }
  const toast = document.getElementById('level-lock-toast');
  if (toast) toast.hidden = true;
  const mapScreen = document.getElementById('screen-map');
  if (mapScreen && mapScreen.classList.contains('active')) {
    _shouldScrollMap = true;
  }
  updateHomeUI();
}

function applyTierTheme(diff) {
  const safeDiff = VALID_TIERS.includes(diff) ? diff : 'easy';
  if (document.body) document.body.dataset.diff = safeDiff;
  const appEl = document.getElementById('app');
  if (appEl) appEl.dataset.diff = safeDiff;
}

function updateHomeUI() {
  const savedDiff = window.currentDifficulty || 'easy';
  const diff = VALID_TIERS.includes(window.viewingDifficulty) ? window.viewingDifficulty : getLastViewedDiff();
  const mod = window.selectedTopic || 'm1';
  applyTierTheme(diff);

  // Sync dynamic tier description & B2 read-only map badge (never calls selectDifficulty)
  const descKeyMap = { easy: 'tierDescEasy', medium: 'tierDescMedium', hard: 'tierDescHard', olympic: 'tierDescOlympic' };
  const descEl = document.getElementById('home-tier-desc');
  if (descEl) descEl.textContent = t(descKeyMap[diff] || 'tierDescEasy');
  const mapBadgeIcon = document.getElementById('map-active-tier-icon');
  const mapBadgeLbl = document.getElementById('map-active-tier-label');
  const iconMap = { easy: '★', medium: '★★', hard: '★★★', olympic: '👑' };
  const nameKeyMap = { easy: 'diffEasy', medium: 'diffMedium', hard: 'diffHard', olympic: 'diffOlympic' };
  if (mapBadgeIcon) mapBadgeIcon.textContent = iconMap[diff] || '★';
  if (mapBadgeLbl) mapBadgeLbl.textContent = t(nameKeyMap[diff] || 'diffEasy');

  const summary = getPlayerSummary();

  // Tier 1: Topic cards active state + overall progress (X/10 Level) from central summary
  ['m1','m2','m3','m4'].forEach(m => {
    const card = document.querySelector(`.module-card[data-mod="${m}"]`);
    const isSel = m === mod;
    if (card) {
      card.classList.toggle('active', isSel);
      card.classList.toggle('olympic-mode', savedDiff === 'olympic');
      card.setAttribute('aria-pressed', isSel ? 'true' : 'false');
    }
    const doneCount = summary.byModule[m] ? summary.byModule[m].done : 0;
    const progEl = document.getElementById(`prog-${m}`);
    if (progEl) progEl.textContent = `${doneCount}/10`;
  });

  // Tier 2: Compact Level buttons — show viewing active state + distinct Tier lock + learning dot
  const tierShieldLockSvg = '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 2l7 3v6c0 5-3.5 9-7 11-3.5-2-7-6-7-11V5l7-3z"/><rect x="9.5" y="11" width="5" height="4" rx="1"/><path d="M10.5 11V9.5a1.5 1.5 0 0 1 3 0V11"/></svg>';
  document.querySelectorAll('.diff-btn-compact').forEach(b => {
    const d = b.dataset.diff;
    const isSel = d === diff;
    const isSavedActive = d === savedDiff && diff !== savedDiff;
    const lockInfo = getTierLockInfo(mod, d);
    b.classList.toggle('active', isSel);
    b.classList.toggle('is-saved-learning', isSavedActive);
    b.classList.toggle('tier-locked', lockInfo.locked);
    b.setAttribute('aria-pressed', isSel ? 'true' : 'false');
    b.setAttribute('aria-disabled', lockInfo.locked ? 'true' : 'false');
    if (nameKeyMap[d]) b.setAttribute('aria-label', t(nameKeyMap[d]));

    const lockEl = b.querySelector(`[data-tier-lock="${d}"]`);
    if (lockEl) {
      lockEl.hidden = !lockInfo.locked;
      lockEl.innerHTML = lockInfo.locked ? `${tierShieldLockSvg}<span>${lockInfo.reason}</span>` : '';
    }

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

  // Achievement Cards: Thinking Power / Best Time / Stars & Points from central summary
  const tpVal = summary.thinkingPower;
  const tpEl = document.getElementById('home-thinking-power');
  if (tpEl) tpEl.textContent = tpVal;
  const mapTpEl = document.getElementById('map-thinking-power');
  if (mapTpEl) mapTpEl.textContent = tpVal;

  const overallBest = summary.bestTime;
  const bestFormatted = overallBest ? formatDuration(overallBest) : '--:--';
  const btEl = document.getElementById('home-best-time');
  if (btEl) btEl.textContent = bestFormatted;
  const mapBtEl = document.getElementById('map-best-time');
  if (mapBtEl) mapBtEl.textContent = bestFormatted;

  const spEl = document.getElementById('home-stars-points');
  const totalXp = summary.totalXp;
  if (spEl) {
    spEl.textContent = `${totalXp} XP ⭐`;
  }
  const mapSpEl = document.getElementById('map-stars-points');
  if (mapSpEl) mapSpEl.textContent = `${totalXp} XP ⭐`;

  const xpInfo = getNextUnlockInfo(mod, diff);
  const pct = xpInfo.missingXp === 0 ? 100 : Math.min(100, Math.round((xpInfo.currentXp / Math.max(1, xpInfo.requiredXp)) * 100));
  const xpFillEl = document.getElementById('home-xp-progress-fill');
  const xpTxtEl = document.getElementById('home-xp-progress-text');
  if (xpFillEl) {
    xpFillEl.style.width = `${pct}%`;
  }
  const mapXpFillEl = document.getElementById('map-xp-progress-fill');
  if (mapXpFillEl) mapXpFillEl.style.width = `${pct}%`;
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
  const mapGuideTxt = document.getElementById('map-guide-text');
  if (mapGuideTxt) {
    mapGuideTxt.textContent = streak.todayDone ? `✓ ${t('dailyGoalDone')}` : t('dailyGoalTodo');
  }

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
    if (!getLevelLockStatus(mod, diff, lv, xpData, topicXp).locked) highestUnlocked = lv;
  }

  const modCodes = { m1: 'Q1', m2: 'Q2', m3: 'Q3', m4: 'Q4' };
  const modNames = { m1: t('module1'), m2: t('module2'), m3: t('module3'), m4: t('module4') };
  const diffNames = { easy: t('diffEasy'), medium: t('diffMedium'), hard: t('diffHard'), olympic: t('diffOlympic') };
  const seaNames = { easy: t('seaEasy'), medium: t('seaMedium'), hard: t('seaHard'), olympic: t('seaOlympic') };

  const mapSection = document.getElementById('level-map-section');
  if (mapSection) mapSection.dataset.sea = diff;

  const titleEl = document.getElementById('level-map-title');
  if (titleEl) {
    const savedDiff = window.currentDifficulty || 'easy';
    const viewTag = diff !== savedDiff
      ? (window.currentLang === 'en' ? ' (Viewing)' : ' (Đang xem)')
      : '';
    titleEl.innerHTML = '';
    titleEl.appendChild(document.createTextNode(`${diffNames[diff]}${viewTag} · `));
    const xpSpan = document.createElement('span');
    xpSpan.className = 'map-title-xp';
    xpSpan.textContent = `${topicXp} XP ⭐`;
    titleEl.appendChild(xpSpan);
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
    const lvStars = bestXp >= 30 ? 3 : bestXp >= 20 ? 2 : bestXp >= 12 ? 1 : 0;
    const lockStatus = getLevelLockStatus(mod, diff, lv, xpData, topicXp);
    const isLocked = lockStatus.locked;
    const isCompleted = !isLocked && lvStars === 3;
    const isReview = !isLocked && lvStars >= 1 && lvStars < 3;
    const isCurrent = !isLocked && lvStars === 0;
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
    const renderMiniStars = (count) => {
      let s = '';
      for (let i = 1; i <= 3; i++) {
        s += `<span class="map-mini-star ${i <= count ? 'lit' : 'empty'}" aria-hidden="true">${i <= count ? '★' : '☆'}</span>`;
      }
      return s;
    };

    if (isStageFinal) {
      if (isCompleted) {
        islandSvg = '<img class="island-sprite-img treasure-img" src="assets/icons-3d/island-treasure.png" alt="">';
        statusHtml = `<span class="level-node-stars state-completed" aria-hidden="true">${renderMiniStars(3)}</span>`;
      } else if (isReview) {
        islandSvg = '<img class="island-sprite-img treasure-img" src="assets/icons-3d/island-treasure.png" alt="">';
        statusHtml = `<span class="level-node-stars state-review" aria-hidden="true">${renderMiniStars(lvStars)}<span class="map-replay-dot">↻</span></span>`;
      } else if (isCurrent) {
        islandSvg = '<img class="island-sprite-img treasure-img" src="assets/icons-3d/island-treasure.png" alt="">';
        playBadge = `<span class="level-node-play"><svg class="island-start-flag-svg" viewBox="0 0 48 48" overflow="visible" aria-hidden="true"><use href="#island-start-flag"/></svg><span>${t('playAction')} →</span></span>`;
      } else {
        islandSvg = '<img class="island-sprite-img treasure-img is-locked-img" src="assets/icons-3d/island-locked.png" alt="">';
      }
    } else {
      if (isCompleted) {
        islandSvg = '<img class="island-sprite-img" src="assets/icons-3d/island-complete.png" alt="">';
        statusHtml = `<span class="level-node-stars state-completed" aria-hidden="true">${renderMiniStars(3)}</span>`;
      } else if (isReview) {
        islandSvg = '<img class="island-sprite-img" src="assets/icons-3d/island-complete.png" alt="">';
        statusHtml = `<span class="level-node-stars state-review" aria-hidden="true">${renderMiniStars(lvStars)}<span class="map-replay-dot">↻</span></span>`;
      } else if (isCurrent) {
        islandSvg = '<img class="island-sprite-img" src="assets/icons-3d/island-current.png" alt="">';
        playBadge = `<span class="level-node-play"><svg class="island-start-flag-svg" viewBox="0 0 48 48" overflow="visible" aria-hidden="true"><use href="#island-start-flag"/></svg><span>${t('playAction')} →</span></span>`;
      } else {
        islandSvg = '<img class="island-sprite-img" src="assets/icons-3d/island-locked.png" alt="">';
      }
    }

    const lockIconHtml = isLocked ? '<span class="level-lock-pin" aria-hidden="true">🔒</span>' : '';
    const numBadge = `<span class="level-num-badge ${stateClass}" aria-hidden="true">${lv}</span>`;
    btn.innerHTML = `${playBadge}<span class="level-island-art" aria-hidden="true">${islandSvg}${numBadge}${lockIconHtml}</span>${statusHtml ? `<span class="level-island-label">${statusHtml}</span>` : ''}`;
    const stateLabel = isLocked ? formatLevelLockToast(lockStatus, lv) : isCompleted ? '3/3 ★' : isReview ? `${lvStars}/3 ★` : t('levelCurrent');
    btn.setAttribute('aria-label', `${modNames[mod]} · ${seaNames[diff]} · ${lv} (${stateLabel})`);

    btn.addEventListener('click', () => {
      if (isLocked) {
        btn.classList.remove('is-shaking');
        void btn.offsetWidth;
        btn.classList.add('is-shaking');
        const toast = document.getElementById('level-lock-toast');
        if (toast) {
          toast.textContent = formatLevelLockToast(lockStatus, lv);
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
        if (activeFrontierLv > 2) {
          const rect = currentBtnEl.getBoundingClientRect();
          const targetTop = Math.max(0, rect.top + window.scrollY - window.innerHeight * 0.58);
          window.scrollTo({ top: targetTop, behavior: reduced ? 'auto' : 'smooth' });
        } else {
          window.scrollTo({ top: 0, behavior: 'auto' });
        }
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
    let doneD = `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
    const frontierIdx = Math.max(0, Math.min(pts.length - 1, (unlocked || 1) - 1));
    for (let i = 1; i < pts.length; i++) {
      const p0 = pts[i - 1], p1 = pts[i];
      const midY = ((p0.y + p1.y) / 2).toFixed(1);
      const seg = ` C ${p0.x.toFixed(1)} ${midY}, ${p1.x.toFixed(1)} ${midY}, ${p1.x.toFixed(1)} ${p1.y.toFixed(1)}`;
      d += seg;
      if (i <= frontierIdx) doneD += seg;
    }
    pathEl.setAttribute('d', d);
    pathEl.setAttribute('stroke', 'rgba(255, 255, 255, 0.42)');
    pathEl.setAttribute('stroke-dasharray', '8 10');
    pathEl.setAttribute('stroke-width', '4.5');
    let donePath = document.getElementById('level-path-done');
    if (!donePath) {
      donePath = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      donePath.id = 'level-path-done';
      donePath.setAttribute('fill', 'none');
      donePath.setAttribute('stroke-linecap', 'round');
      svg.appendChild(donePath);
    }
    donePath.setAttribute('d', frontierIdx > 0 ? doneD : '');
    donePath.setAttribute('stroke', '#FEF9C3');
    donePath.setAttribute('stroke-dasharray', '2 11');
    donePath.setAttribute('stroke-width', '6');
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
function goHome(opts = {}) {
  const fromHistory = Boolean(opts && opts.fromHistory === true);
  if (!fromHistory && _navStack.length >= 2 && _navStack[_navStack.length - 2] === 'screen-home' && window.history && typeof window.history.back === 'function') {
    window.history.back();
    return;
  }
  stopLevelTimer();
  window.takamyAudio && window.takamyAudio.stop();
  showScreen('screen-home', { fromHistory });
  updateHomeUI();
}
function goMap(opts = {}) {
  const fromHistory = Boolean(opts && opts.fromHistory === true);
  if (!fromHistory && _navStack.length >= 2 && _navStack[_navStack.length - 2] === 'screen-map' && window.history && typeof window.history.back === 'function') {
    window.history.back();
    return;
  }
  stopLevelTimer();
  window.takamyAudio && window.takamyAudio.stop();
  _shouldScrollMap = true;
  showScreen('screen-map', { fromHistory });
  updateHomeUI();
}
function openQ4Stations(opts = {}) {
  const fromHistory = Boolean(opts && opts.fromHistory === true);
  if (!fromHistory && _navStack.length >= 2 && _navStack[_navStack.length - 2] === 'screen-q4-topics' && window.history && typeof window.history.back === 'function') {
    window.history.back();
    return;
  }
  selectTopic('m4');
  renderQ4Stations();
  showScreen('screen-q4-topics', { fromHistory });
}
function renderQ4Stations() {
  const grid = document.getElementById('q4-stations-grid');
  if (!grid || !window.RealWorldModule) return;
  grid.innerHTML = '';
  const lang = window.currentLang || 'vi';
  const rwBase = 'takamy_icons/Q1-Q2-Q3-Q4-3D/Q1-Q3-Q4-3D/03_sprites_webp_256/q4_subtopics';
  const stations = [
    { id: 'money', img: `${rwBase}/rw_money.webp`, vi: 'Tiền', en: 'Money' },
    { id: 'time', img: `${rwBase}/rw_time.webp`, vi: 'Thời gian', en: 'Time' },
    { id: 'calendar', img: `${rwBase}/rw_calendar.webp`, vi: 'Lịch', en: 'Calendar' },
    { id: 'measurement', img: `${rwBase}/rw_measurement.webp`, vi: 'Đo lường', en: 'Measurement' },
    { id: 'age', img: `${rwBase}/rw_age.webp`, vi: 'Tuổi', en: 'Age' },
    { id: 'motion', img: `${rwBase}/rw_motion.webp`, vi: 'Chuyển động', en: 'Motion' },
    { id: 'all', img: 'assets/icons-3d/q4-bg6/icon-mixed.png', vi: 'Tổng hợp', en: 'Mixed' }
  ];
  const curDiff = VALID_TIERS.includes(window.viewingDifficulty) ? window.viewingDifficulty : getLastViewedDiff();
  stations.forEach(st => {
    const avail = (window.RealWorldQuestions && window.RealWorldQuestions.getRandom)
      ? (window.RealWorldQuestions.getRandom(curDiff, 10, st.id, 1) || []).length
      : 10;
    const isShort = avail < 10;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'q4-station-card' + (st.id === 'all' ? ' q4-station-mixed' : '') + (window.selectedQ4Topic === st.id ? ' active' : '') + (isShort ? ' disabled' : '');
    if (isShort) btn.disabled = true;
    btn.innerHTML = `<span class="q4-station-icon" aria-hidden="true"><img class="q4-station-img" src="${st.img}" alt=""></span><span class="q4-station-name">${lang === 'vi' ? st.vi : st.en}</span>${isShort ? `<span style="font-size:0.7rem;color:#B45309;font-weight:700">${lang === 'vi' ? 'Đang bổ sung' : 'Updating'}</span>` : ''}`;
    btn.onclick = () => {
      if (isShort) return;
      window.selectedQ4Topic = st.id;
      window.viewingDifficulty = curDiff;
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
  window.viewingDifficulty = VALID_TIERS.includes(window.viewingDifficulty) ? window.viewingDifficulty : getLastViewedDiff();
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
  const lockStatus = getLevelLockStatus(mod, diff, level);
  if (lockStatus.locked) {
    const toast = document.getElementById('level-lock-toast');
    if (toast) {
      toast.textContent = formatLevelLockToast(lockStatus, level);
      toast.hidden = false;
    }
    return false;
  }
  currentModule = mod;
  currentDifficulty = diff;
  currentLevel = level;
  window.selectedTopic = mod;
  window.currentDifficulty = diff;
  window.currentLevel = level;
  _store.set('math_topic', mod);
  _store.set('math_difficulty', diff);
  _store.set('math_level', String(level));
  applyTierTheme(diff);

  const modNames = { m1: t('module1'), m2: t('module2'), m3: t('module3'), m4: t('module4') };
  const diffNames = { easy: t('diffEasy'), medium: t('diffMedium'), hard: t('diffHard'), olympic: t('diffOlympic') };
  const ctxText = `${diffNames[diff]} · Level ${level}/10`;

  const fromResult = document.getElementById('screen-result')?.classList.contains('active');
  startLevelTimer();
  if (mod === 'm1') {
    showScreen('screen-game1', { replaceHistory: fromResult });
    document.getElementById('g1-header-title').textContent = t('module1');
    const cEl = document.getElementById('g1-context'); if (cEl) cEl.textContent = ctxText;
    const badge = document.getElementById('g1-diff-badge');
    if (badge) { badge.innerHTML = AppIcons.diffIcon(diff, 'sm'); badge.className = 'diff-badge' + (diff === 'olympic' ? ' olympic' : ''); }
    PatternModule.start(diff, (score, total, correctCount, stats) => showResult(mod, score, total, correctCount, level, stats), level);
  } else if (mod === 'm2') {
    showScreen('screen-game2', { replaceHistory: fromResult });
    document.getElementById('g2-header-title').textContent = t('module2');
    const cEl = document.getElementById('g2-context'); if (cEl) cEl.textContent = ctxText;
    const badge = document.getElementById('g2-diff-badge');
    if (badge) { badge.innerHTML = AppIcons.diffIcon(diff, 'sm'); badge.className = 'diff-badge' + (diff === 'olympic' ? ' olympic' : ''); }
    SortModule.start(diff, (score, total, correctCount, stats) => showResult(mod, score, total, correctCount, level, stats), level);
  } else if (mod === 'm3') {
    showScreen('screen-game3', { replaceHistory: fromResult });
    document.getElementById('g3-header-title').textContent = t('module3');
    const cEl = document.getElementById('g3-context'); if (cEl) cEl.textContent = ctxText;
    const badge = document.getElementById('g3-diff-badge');
    if (badge) { badge.innerHTML = AppIcons.diffIcon(diff, 'sm'); badge.className = 'diff-badge' + (diff === 'olympic' ? ' olympic' : ''); }
    GeoModule.start(diff, (score, total, correctCount, stats) => showResult(mod, score, total, correctCount, level, stats), level);
  } else if (mod === 'm4') {
    showScreen('screen-game4', { replaceHistory: fromResult });
    const q4Topic = window.selectedQ4Topic || 'all';
    const q4TopicNames = {
      money:       { vi: 'Chủ đề Tiền',        en: 'Money' },
      time:        { vi: 'Chủ đề Thời gian',   en: 'Time' },
      calendar:    { vi: 'Chủ đề Lịch',        en: 'Calendar' },
      measurement: { vi: 'Chủ đề Đo lường',    en: 'Measurement' },
      age:         { vi: 'Chủ đề Tuổi',        en: 'Age' },
      motion:      { vi: 'Chủ đề Chuyển động', en: 'Motion' },
      all:         { vi: 'Tổng hợp',           en: 'Mixed' }
    };
    const q4Meta = q4TopicNames[q4Topic] || q4TopicNames.all;
    const q4Label = window.currentLang === 'en' ? q4Meta.en : q4Meta.vi;
    document.getElementById('g4-header-title').textContent = t('module4');
    const cEl = document.getElementById('g4-context');
    if (cEl) cEl.textContent = `${q4Label} · ${diffNames[diff]} · L${level}/10`;
    const badge = document.getElementById('g4-diff-badge');
    if (badge) { badge.innerHTML = AppIcons.diffIcon(diff, 'sm'); badge.className = 'diff-badge' + (diff === 'olympic' ? ' olympic' : ''); }
    RealWorldModule.start(diff, (score, total, correctCount, stats) => showResult(mod, score, total, correctCount, level, stats), level, q4Topic);
  }
  setTimeout(() => {
    if (window.playVoiceClip && document.body.classList.contains('is-gameplay-active')) {
      window.playVoiceClip('start');
    }
  }, 150);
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
    if (!getLevelLockStatus(mod, diff, lv, xpData, topicXp).locked) highestUnlocked = lv;
  }

  const mapData = getMapData(mod, diff);
  const prevUnlockedLevel = mapData.unlockedLevel || 1;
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
  const starsEl = document.getElementById('result-stars');
  if (starsEl) {
    starsEl.innerHTML = stars === 3
      ? '<img class="res-stars-3-img" src="assets/icons-3d/result-bg8/stars-3.png" alt="3 stars">'
      : AppIcons.stars(stars, 3, 'lg');
  }
  document.getElementById('result-score').textContent = `+${xp} XP ⭐`;
  document.getElementById('result-subtitle').textContent = passed
    ? t('xpEarnedResult', deltaXp, Math.max(oldBestXp, xp))
    : t('xpNotPassedMsg', rawXp);

  const lang = window.currentLang || 'vi';
  const modNamesRes = { m1: t('module1'), m2: t('module2'), m3: t('module3'), m4: t('module4') };
  const diffLabelRes = { easy: t('diffEasy'), medium: t('diffMedium'), hard: t('diffHard'), olympic: t('diffOlympic') }[diff] || diff;
  const ctxSubEl = document.getElementById('result-context-sub');
  if (ctxSubEl) ctxSubEl.textContent = `${modNamesRes[mod] || ''} · ${diffLabelRes} · Level ${level}/10`;

  const lblCorr = document.getElementById('res-lbl-correct');
  const lblTime = document.getElementById('res-lbl-time');
  const lblAcc = document.getElementById('res-lbl-acc');
  if (lblCorr) lblCorr.textContent = lang === 'en' ? 'Correct:' : 'Đúng:';
  if (lblTime) lblTime.textContent = lang === 'en' ? 'Time:' : 'Thời gian:';
  if (lblAcc) lblAcc.textContent = lang === 'en' ? 'Accuracy:' : 'Chính xác:';

  const corrValEl = document.getElementById('result-correct-val');
  const timeValEl = document.getElementById('result-time-val');
  const accValEl = document.getElementById('result-accuracy-val');
  if (corrValEl) corrValEl.textContent = `${correct} / ${total} 🏆`;
  if (timeValEl) timeValEl.textContent = formatDuration(elapsedSec);
  if (accValEl) accValEl.textContent = `${total > 0 ? Math.round((correct / total) * 100) : 0}%`;

  const accEl = document.getElementById('result-accuracy');
  if (accEl) {
    if (!passed) accEl.textContent = lang === 'en' ? 'Need at least 12 XP (4/10) to unlock next!' : 'Cần ít nhất 12 XP (4/10 câu) để qua màn nhé!';
    else if (level === 10) accEl.textContent = t('passedFinalMsg');
    else accEl.textContent = t('passedLevelMsg', correct, level + 1);
  }

  const attemptStatsEl = document.getElementById('result-attempt-stats');
  if (attemptStatsEl) {
    attemptStatsEl.innerHTML = `<span class="res-meta-chip">${t('firstTryLabel')}: ${firstTry}/${total}</span><span class="res-meta-chip">${t('afterHintLabel')}: ${afterHint}</span><span class="res-meta-chip">⏱ ${formatDuration(elapsedSec)} · 🔥 ${streak.count}</span>`;
  }

  const bestEl = document.getElementById('result-best');
  if (bestEl) {
    const diffLabel = { easy: t('diffEasy'), medium: t('diffMedium'), hard: t('diffHard'), olympic: t('diffOlympic') }[diff] || diff;
    const summary = getPlayerSummary();
    const overallBest = summary.bestTime || bestSec;
    const bestTimeStr = overallBest ? ` · ${t('bestTime')}: ${formatDuration(overallBest)}` : '';
    bestEl.innerHTML = `<span class="res-meta-chip">${t('thinkingPower')}: ${thinkingPower}${bestTimeStr}</span><span class="res-meta-chip">${diffLabel} · ${topicXp} XP ⭐</span>`;
  }

  const nextBtn = document.getElementById('result-next-level');
  if (nextBtn) {
    const canNext = level < 10 && !getLevelLockStatus(mod, diff, level + 1, xpData, topicXp).locked;
    nextBtn.hidden = !canNext;
    nextBtn.onclick = () => startGame(mod, diff, level + 1);
  }

  const nextDiffOrder = { easy: 'medium', medium: 'hard', hard: 'olympic' };
  const nextDiff = nextDiffOrder[diff];
  const nextDiffBtn = document.getElementById('result-next-diff');
  if (nextDiffBtn) {
    const showNextDiff = passed && level === 10 && Boolean(nextDiff);
    nextDiffBtn.hidden = !showNextDiff;
    if (showNextDiff) {
      nextDiffBtn.onclick = () => {
        selectDifficulty(nextDiff, { commitProgress: true });
        goMap();
      };
    }
  }

  const retryBtn = document.getElementById('result-again');
  if (retryBtn) {
    retryBtn.hidden = false;
  }

  // Switch screen BEFORE playing completion voice so showScreen()'s takamyAudio.stop() doesn't abort it
  showScreen('screen-result', { replaceHistory: true });
  if (window.playVoiceClip) {
    const unlockedNew = passed && (highestUnlocked > prevUnlockedLevel || (level === 10 && Boolean(nextDiff)));
    if (stars === 3 && correct === total) window.playVoiceClip('perfect');
    else if (unlockedNew) window.playVoiceClip('unlock');
    else if (passed) window.playVoiceClip('complete');
    else window.playVoiceClip('wrong_03');
  }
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
    const zoneKey = zone.id === 'p2-dropzone' ? 'dropzone' : 'source';
    zone.addEventListener('dragover', e => {
      e.preventDefault();
      zone.classList.add('drag-over');
      if (window._sortDragOver) window._sortDragOver(zoneKey, e);
    });
    zone.addEventListener('dragleave', (e) => {
      if (!zone.contains(e.relatedTarget)) {
        zone.classList.remove('drag-over');
        if (window._sortDragLeave) window._sortDragLeave(zoneKey);
      }
    });
    zone.addEventListener('drop', e => {
      e.preventDefault();
      zone.classList.remove('drag-over');
      window._sortDrop(zoneKey, e);
    });
  });
}

// --- Speech Synthesis (Read Aloud on user click only) ---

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

function normalizeMathForSpeech(text, lang) {
  let s = String(text || '');
  if (lang === 'vi') {
    s = s.replace(/\b1\/2\b/g, 'một phần hai')
         .replace(/\b1\/4\b/g, 'một phần tư')
         .replace(/\b3\/4\b/g, 'ba phần tư')
         .replace(/(\d+)\s*[×x]\s*(\d+)/gi, '$1 nhân $2')
         .replace(/(\d+)\s*÷\s*(\d+)/g, '$1 chia $2')
         .replace(/(\d+)\s+\/\s+(\d+)/g, '$1 chia $2')
         .replace(/(\d+)\s*[−-]\s*(\d+)/g, '$1 trừ $2')
         .replace(/(\d+)\s*\+\s*(\d+)/g, '$1 cộng $2')
         .replace(/cm²/g, 'xăng-ti-mét vuông')
         .replace(/m²/g, 'mét vuông')
         .replace(/(\d+)\s*đ(?![a-zA-ZÀ-ỹ])/g, '$1 đồng')
         .replace(/\bVND\b/g, 'đồng')
         .replace(/\s*→\s*/g, ', tiếp theo là ')
         .replace(/\s*[|]\s*/g, ', ')
         .replace(/\?/g, 'dấu hỏi chấm');
  } else {
    s = s.replace(/\b1\/2\b/g, 'one half')
         .replace(/\b1\/4\b/g, 'one quarter')
         .replace(/\b3\/4\b/g, 'three quarters')
         .replace(/(\d+)\s*[×x]\s*(\d+)/gi, '$1 times $2')
         .replace(/(\d+)\s*÷\s*(\d+)/g, '$1 divided by $2')
         .replace(/(\d+)\s+\/\s+(\d+)/g, '$1 divided by $2')
         .replace(/(\d+)\s*[−-]\s*(\d+)/g, '$1 minus $2')
         .replace(/(\d+)\s*\+\s*(\d+)/g, '$1 plus $2')
         .replace(/cm²/g, 'square centimeters')
         .replace(/m²/g, 'square meters')
         .replace(/\bVND\b/g, 'dong')
         .replace(/\s*→\s*/g, ', then ')
         .replace(/\s*[|]\s*/g, ', ')
         .replace(/\?/g, 'question mark');
  }
  return s.replace(/\s+/g, ' ').trim();
}

window.updateMuteButtonsUI = function() {
  const muted = Boolean(window.takamyAudio && window.takamyAudio.isMuted());
  const lang = window.currentLang || 'vi';
  const label = muted
    ? (lang === 'en' ? 'Sound off (tap to unmute)' : 'Âm thanh đang tắt (chạm để bật)')
    : (lang === 'en' ? 'Sound on (tap to mute)' : 'Âm thanh đang bật (chạm để tắt)');
  const btn = document.getElementById('home-mute-btn');
  if (btn) {
    btn.classList.toggle('is-muted', muted);
    btn.setAttribute('aria-pressed', muted ? 'true' : 'false');
    btn.setAttribute('aria-label', label);
    btn.setAttribute('title', label);
    const iconEl = btn.querySelector('.hud-mute-icon');
    if (iconEl) iconEl.textContent = muted ? '🔇' : '🔊';
  }
};

window.toggleAppMute = function() {
  if (!window.takamyAudio) return;
  window.takamyAudio.setMuted(!window.takamyAudio.isMuted());
  window.updateMuteButtonsUI();
};

window.normalizeMathForSpeech = normalizeMathForSpeech;
window.selectReadAloudVoice = selectReadAloudVoice;

window.speakMathText = function(text, opts = {}) {
  const lang = window.currentLang || 'vi';
  const btn = (opts && opts.btn) || null;
  const nextOpts = Object.assign({}, opts, btn ? { btn } : {});
  if (window.takamyAudio) {
    window.takamyAudio.speak(text, lang, nextOpts);
    return;
  }
  const synth = window.speechSynthesis;
  if (!synth) return;
  const voices = synth.getVoices();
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
  if (level === 1 && window.playVoiceClip) window.playVoiceClip('hint');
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
  const statsBack = document.getElementById('stats-back-btn');
  if (statsBack) statsBack.setAttribute('aria-label', (window.currentLang || 'vi') === 'en' ? 'Back to Home' : 'Về trang chủ');
  if (window.updateMuteButtonsUI) window.updateMuteButtonsUI();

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
        selectDifficulty('olympic', { commitProgress: true });
        openTopicMap(window.selectedTopic || 'm1');
      } else if (nav === 'stats') {
        openStatsScreen();
      }
    });
  });

  // Welcome screen 3D language triggers + TTS audio prompt
  document.querySelectorAll('.lang-choice-trigger').forEach(btn => {
    btn.addEventListener('click', () => {
      const lang = btn.dataset.lang || 'vi';
      btn.classList.add('is-chosen');
      setTimeout(() => {
        btn.classList.remove('is-chosen');
        window.selectLanguage(lang);
      }, 160);
    });
  });
  document.querySelectorAll('.lang-tts-trigger').forEach(btn => {
    btn.addEventListener('click', () => {
      const lang = (window.currentLang || 'vi') === 'en' ? 'en' : 'vi';
      const promptText = lang === 'en' ? 'Please select your language.' : 'Hãy chọn ngôn ngữ của bạn.';
      if (typeof window.speakMathText === 'function') {
        window.speakMathText(promptText);
      } else if ('speechSynthesis' in window) {
        try {
          window.speechSynthesis.cancel();
          const u = new SpeechSynthesisUtterance(promptText);
          u.lang = lang === 'en' ? 'en-US' : 'vi-VN';
          window.speechSynthesis.speak(u);
        } catch (e) {}
      }
    });
  });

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
        try {
          if (typeof Notification !== 'undefined' && Notification.permission === 'default') {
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
        } catch (e) {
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
      const mod = window.selectedTopic || 'm1';
      const diff = window.currentDifficulty || 'easy';
      const xpData = getXpProgress();
      const topicXp = getTopicTierXp(mod, diff);
      let highestUnlocked = 1;
      for (let lv = 1; lv <= 10; lv++) {
        if (!getLevelLockStatus(mod, diff, lv, xpData, topicXp).locked) highestUnlocked = lv;
      }
      if (grid) updateMapPathAndSwimmer(grid, curr, highestUnlocked, false);
    }, 100);
  });

  // Screen 0B Wooden Profile Board interactions
  document.querySelectorAll('.p2-companion-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const av = btn.dataset.avatar || 'bg2_jelly';
      _p2SelectedAvatar = av;
      window._uploadedAvatarDataUrl = '';
      document.querySelectorAll('.p2-companion-btn').forEach(b => {
        const isSel = b === btn;
        b.classList.toggle('active', isSel);
        b.setAttribute('aria-pressed', isSel ? 'true' : 'false');
      });
      const heroImg = document.getElementById('p2-current-avatar-img');
      if (heroImg && BG2_AVATAR_SRC[av]) heroImg.src = BG2_AVATAR_SRC[av];
    });
  });

  const p2EditBtn = document.getElementById('p2-edit-btn');
  if (p2EditBtn) {
    p2EditBtn.addEventListener('click', () => {
      const activeProf = window.mathProfiles.find(p => p.id === window.activeProfile) || window.mathProfiles[0];
      window._uploadedAvatarDataUrl = '';
      syncProfileBoardUI(activeProf);
      setProfileMode('edit');
      const inp = document.getElementById('p2-name-input');
      if (inp) inp.focus();
    });
  }

  const p2NewBtn = document.getElementById('p2-new-btn');
  if (p2NewBtn) {
    p2NewBtn.addEventListener('click', () => {
      window._uploadedAvatarDataUrl = '';
      syncProfileBoardUI({ name: '', avatar: 'bg2_jelly' });
      setProfileMode('create');
      const inp = document.getElementById('p2-name-input');
      if (inp) inp.focus();
    });
  }

  const p2CancelBtn = document.getElementById('p2-cancel-btn');
  if (p2CancelBtn) {
    p2CancelBtn.addEventListener('click', () => {
      window._uploadedAvatarDataUrl = '';
      const activeProf = window.mathProfiles.find(p => p.id === window.activeProfile) || window.mathProfiles[0];
      syncProfileBoardUI(activeProf);
      setProfileMode('select');
    });
  }

  const p2ConfirmBtn = document.getElementById('p2-confirm-btn');
  if (p2ConfirmBtn) {
    p2ConfirmBtn.addEventListener('click', () => {
      if (_p2Mode === 'select') {
        const activeProf = window.mathProfiles.find(p => p.id === window.activeProfile) || window.mathProfiles[0];
        if (activeProf) window.selectProfile(activeProf.id);
        return;
      }
      const nameInp = document.getElementById('p2-name-input');
      const rawName = (nameInp ? nameInp.value : '').trim();
      const finalName = rawName || t('defaultPlayer');
      const finalAvatar = window._uploadedAvatarDataUrl || _p2SelectedAvatar || 'bg2_jelly';
      window._uploadedAvatarDataUrl = '';
      if (_p2Mode === 'create') {
        window.addProfile(finalName, finalAvatar);
      } else {
        const activeProf = window.mathProfiles.find(p => p.id === window.activeProfile) || window.mathProfiles[0];
        if (activeProf) {
          activeProf.name = finalName;
          activeProf.avatar = finalAvatar;
          saveProfiles();
          window.renderProfiles();
        } else {
          window.addProfile(finalName, finalAvatar);
        }
      }
    });
  }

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

function renderStatsScreen() {
  const s = getPlayerSummary();
  const lang = window.currentLang || 'vi';
  const xpEl = document.getElementById('stats-total-xp');
  const starEl = document.getElementById('stats-total-stars');
  const streakEl = document.getElementById('stats-streak');
  const btEl = document.getElementById('stats-best-time');
  if (xpEl) xpEl.textContent = `${s.totalXp} XP ⭐`;
  if (starEl) starEl.textContent = `${s.totalStars} ⭐`;
  if (streakEl) streakEl.textContent = `${s.streakCount} 🔥`;
  if (btEl) btEl.textContent = s.bestTime ? formatDuration(s.bestTime) : '--:--';

  const topicList = document.getElementById('stats-topic-list');
  if (topicList) {
    const modNames = {
      m1: t('module1Title') || 'Q1',
      m2: t('module2Title') || 'Q2',
      m3: t('module3Title') || 'Q3',
      m4: t('module4Title') || 'Q4'
    };
    topicList.innerHTML = ['m1', 'm2', 'm3', 'm4'].map(m => {
      const info = s.byModule[m] || { done: 0, total: 10, xp: 0 };
      const pct = Math.min(100, Math.round((info.done / 10) * 100));
      return `<div class="stats-topic-row">
        <div class="stats-topic-head"><span>${modNames[m]}</span><span>${info.done}/10 · ${info.xp} XP</span></div>
        <div class="stats-bar-track"><div class="stats-bar-fill" style="width:${pct}%"></div></div>
      </div>`;
    }).join('');
  }

  const accRow = document.getElementById('stats-accuracy-row');
  if (accRow) {
    const tot = s.firstTryCorrect + s.afterHintCorrect;
    const rate = tot > 0 ? Math.round((s.firstTryCorrect / tot) * 100) : 0;
    accRow.innerHTML = `
      <div class="stats-acc-chip"><span>${t('firstTryLabel')}</span><strong>${s.firstTryCorrect}</strong></div>
      <div class="stats-acc-chip"><span>${t('afterHintLabel')}</span><strong>${s.afterHintCorrect}</strong></div>
      <div class="stats-acc-chip"><span>${lang === 'en' ? '1st-try rate' : 'Tỉ lệ lần 1'}</span><strong>${rate}%</strong></div>
    `;
  }

  const jellyRow = document.getElementById('stats-jelly-row');
  if (jellyRow) {
    const jNames = window.LANG && window.LANG[lang] && window.LANG[lang].jellyNames ? window.LANG[lang].jellyNames : [];
    const jList = Array.isArray(s.unlockedJellies) ? s.unlockedJellies : [];
    if (jList.length === 0) {
      jellyRow.innerHTML = `<span class="stats-empty-note">${lang === 'en' ? 'Complete islands to collect Jellyfish friends!' : 'Hoàn thành các đảo để sưu tầm bạn Sứa nhé!'}</span>`;
    } else {
      jellyRow.innerHTML = jList.map((idx, i) => {
        const name = jNames[idx] || `#${idx + 1}`;
        return `<span class="stats-jelly-badge">🪼 ${name}</span>`;
      }).join('');
    }
  }
}

window.openStatsScreen = function() {
  renderStatsScreen();
  showScreen('screen-stats');
};
