// ============================================================
// audio.js – Hybrid 3-Layer TTS Controller (TakamyAudioManager)
// Layer 1: Static pre-recorded audio (assets/audio/{lang}/{key}.mp3)
// Layer 2: Vercel /api/tts (Azure Speech) + RAM Blob cache + AbortController
// Layer 3: Browser window.speechSynthesis offline/error fallback
// ============================================================

const VOICE_GROUPS = {
  correct:  ['correct_01', 'correct_02', 'correct_03', 'correct_04', 'correct_05', 'correct_06'],
  streak:   ['streak_01', 'streak_02', 'streak_03'],
  wrong:        ['wrong_01', 'wrong_02', 'wrong_03', 'wrong_04'],
  second_wrong: ['second_wrong_01', 'second_wrong_02', 'second_wrong_03'],
  hint:         ['hint_01', 'hint_02'],
  solution: ['solution_01'],
  welcome:  ['welcome_01'],
  start:    ['start_level_01'],
  complete: ['level_complete_01', 'level_complete_02', 'level_complete_03'],
  perfect:  ['perfect_score_01'],
  unlock:   ['unlock_tier_01'],
  comeback: ['comeback_01']
};

const VOICE_TEXTS_FALLBACK = {
  vi: {
    correct_01: 'Chính xác!',
    streak_01: 'Đúng liên tiếp!',
    wrong_01: 'Chưa đúng, thử lại nhé!',
    second_wrong_01: 'Mình cùng xem cách làm nhé!',
    second_wrong_02: 'Cùng tìm hiểu lời giải nào!',
    second_wrong_03: 'Takamy giúp con một chút nhé!',
    hint_01: 'Mở gợi ý nhé!',
    solution_01: 'Cùng xem cách giải nhé!',
    welcome_01: 'Chào mừng đến với Tykamy Math!',
    start_level_01: 'Bắt đầu nhé!',
    level_complete_01: 'Hoàn thành rồi!',
    perfect_score_01: 'Trọn ba sao!',
    unlock_tier_01: 'Mở bậc mới rồi!',
    comeback_01: 'Mừng bạn quay lại!'
  },
  en: {
    correct_01: 'Correct!',
    streak_01: 'Great streak!',
    wrong_01: 'Not quite. Try again!',
    second_wrong_01: "Let's work through it together!",
    second_wrong_02: "Let's explore the solution!",
    second_wrong_03: "Let's get a little help from Takamy!",
    hint_01: "Let's see a hint!",
    solution_01: "Let's see the solution!",
    welcome_01: 'Welcome to Tykamy Math!',
    start_level_01: "Let's begin!",
    level_complete_01: 'Level complete!',
    perfect_score_01: 'Three stars!',
    unlock_tier_01: 'New tier unlocked!',
    comeback_01: 'Welcome back!'
  }
};

class TakamyAudioManager {
  constructor() {
    this._ramCache = new Map();
    this._arrayCache = new Map();
    this._bufferCache = new Map();
    this._blobPending = new Map();
    this._maxCache = 150;
    this._ctx = null;
    this._bufferSource = null;
    this._audio = null;
    this._abortCtrl = null;
    this._playToken = 0;
    this._activeBtn = null;
    this._unlocked = false;
    this._lastClipByGroup = Object.create(null);
    this._groups = VOICE_GROUPS;
    this._manifest = null;
    this._muted = false;
    try {
      this._muted = window.localStorage && window.localStorage.getItem('takamy_voice_muted') === '1';
    } catch (e) {}
    this._bindUnlock();
    this._loadManifest();
  }

  _getAudioContext() {
    if (this._ctx) return this._ctx;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) this._ctx = new AC();
    } catch (e) {}
    return this._ctx;
  }

  _bindUnlock() {
    if (typeof document === 'undefined') return;
    const unlock = () => {
      if (this._unlocked) return;
      this._unlocked = true;
      try {
        const ctx = this._getAudioContext();
        if (ctx) {
          if (ctx.state === 'suspended' && typeof ctx.resume === 'function') {
            ctx.resume().then(() => this._decodePendingBuffers()).catch(() => {});
          } else {
            this._decodePendingBuffers();
          }
          try {
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            gain.gain.value = 0;
            osc.connect(gain);
            gain.connect(ctx.destination);
            osc.start(0);
            osc.stop(ctx.currentTime + 0.01);
          } catch (e) {}
        }
      } catch (e) {}
    };
    ['pointerdown', 'touchstart', 'keydown'].forEach(evt => {
      document.addEventListener(evt, unlock, { once: true, passive: true, capture: true });
    });
  }

  _decodeBuffer(url, arrayBuf) {
    const ctx = this._getAudioContext();
    if (!ctx || !arrayBuf || this._bufferCache.has(url) || typeof ctx.decodeAudioData !== 'function') {
      return Promise.resolve(this._bufferCache.get(url) || null);
    }
    try {
      return ctx.decodeAudioData(arrayBuf.slice(0))
        .then(decoded => {
          if (decoded) this._bufferCache.set(url, decoded);
          return decoded;
        })
        .catch(() => null);
    } catch (e) {
      return Promise.resolve(null);
    }
  }

  _decodePendingBuffers() {
    this._arrayCache.forEach((buf, url) => {
      if (!this._bufferCache.has(url)) this._decodeBuffer(url, buf);
    });
  }

  _loadManifest() {
    if (typeof fetch !== 'function' || location.protocol === 'file:') return;
    fetch('assets/audio/manifest.json')
      .then(res => (res && res.ok ? res.json() : null))
      .then(data => {
        if (!data || typeof data !== 'object') return;
        this._manifest = data;
        if (data.groups && typeof data.groups === 'object') {
          this._groups = Object.assign({}, VOICE_GROUPS, data.groups);
        }
        this._prewarmLang(window.currentLang || 'vi');
      })
      .catch(() => {});
  }

  _fetchBlobUrl(url) {
    if (!url || String(url).startsWith('blob:') || location.protocol === 'file:' || typeof fetch !== 'function') {
      return Promise.resolve(url);
    }
    const cached = this._ramCache.get(url);
    if (cached) return Promise.resolve(cached);
    if (this._blobPending.has(url)) return this._blobPending.get(url);
    const p = fetch(url)
      .then(res => {
        if (!res || !res.ok) throw new Error('http_' + (res ? res.status : 0));
        return res.arrayBuffer();
      })
      .then(arrayBuf => {
        if (this._ramCache.size >= this._maxCache) {
          const firstKey = this._ramCache.keys().next().value;
          const oldUrl = this._ramCache.get(firstKey);
          if (oldUrl && String(oldUrl).startsWith('blob:')) {
            try { URL.revokeObjectURL(oldUrl); } catch (e) {}
          }
          this._ramCache.delete(firstKey);
          this._arrayCache.delete(firstKey);
          this._bufferCache.delete(firstKey);
        }
        this._arrayCache.set(url, arrayBuf);
        const blob = new Blob([arrayBuf], { type: 'audio/mpeg' });
        const bUrl = URL.createObjectURL(blob);
        this._ramCache.set(url, bUrl);
        this._blobPending.delete(url);
        this._decodeBuffer(url, arrayBuf);
        return bUrl;
      })
      .catch(() => {
        this._blobPending.delete(url);
        return url;
      });
    this._blobPending.set(url, p);
    return p;
  }

  _prewarmLang(lang) {
    if (!this._manifest || location.protocol === 'file:' || this.isMuted()) return;
    const targetLang = lang === 'en' ? 'en' : 'vi';
    if (this._prewarmedLang === targetLang) return;
    this._prewarmedLang = targetLang;
    const entries = this._manifest[targetLang];
    if (!entries || typeof entries !== 'object') return;
    const urls = Object.values(entries).map(v => v && v.src).filter(Boolean);
    const run = () => {
      urls.forEach(u => { this._fetchBlobUrl(u); });
    };
    if (typeof window.requestIdleCallback === 'function') {
      window.requestIdleCallback(run, { timeout: 1500 });
    } else {
      setTimeout(run, 300);
    }
  }

  isMuted() {
    return Boolean(this._muted || window.soundEnabled === false);
  }

  setMuted(muted) {
    this._muted = Boolean(muted);
    try {
      if (window.localStorage) {
        window.localStorage.setItem('takamy_voice_muted', this._muted ? '1' : '0');
      }
    } catch (e) {}
    if (this._muted) this.stop();
  }

  isEnabled() {
    return !this.isMuted();
  }

  _setActiveBtn(btn) {
    this._clearActiveBtn();
    if (btn && btn.classList) {
      this._activeBtn = btn;
      btn.classList.add('is-speaking');
      btn.setAttribute('aria-pressed', 'true');
    }
  }

  _clearActiveBtn() {
    if (this._activeBtn && this._activeBtn.classList) {
      this._activeBtn.classList.remove('is-speaking');
      this._activeBtn.setAttribute('aria-pressed', 'false');
    }
    this._activeBtn = null;
  }

  stop() {
    this._playToken++;
    this._clearActiveBtn();
    if (this._abortCtrl) {
      try { this._abortCtrl.abort(); } catch (e) {}
      this._abortCtrl = null;
    }
    if (this._bufferSource) {
      try {
        this._bufferSource.onended = null;
        this._bufferSource.stop();
        this._bufferSource.disconnect();
      } catch (e) {}
      this._bufferSource = null;
    }
    if (this._audio) {
      try {
        this._audio.onended = null;
        this._audio.onerror = null;
        this._audio.pause();
        this._audio.currentTime = 0;
      } catch (e) {}
      this._audio = null;
    }
    if (window.speechSynthesis) {
      try { window.speechSynthesis.cancel(); } catch (e) {}
    }
  }

  _normalizeSpeech(text, lang) {
    if (typeof window.normalizeMathForSpeech === 'function') {
      return window.normalizeMathForSpeech(text, lang);
    }
    return String(text || '');
  }

  async _playUrl(url, token) {
    const playSrc = await this._fetchBlobUrl(url);
    if (token !== this._playToken) throw new Error('aborted');

    // Fast path: 0-ms Web Audio AudioBufferSourceNode when decoded & context is running
    const ctx = this._getAudioContext();
    if (ctx) {
      if (ctx.state === 'suspended' && typeof ctx.resume === 'function') {
        try { await ctx.resume(); } catch (e) {}
      }
      if (token !== this._playToken) throw new Error('aborted');
      let buf = this._bufferCache.get(url);
      if (!buf && this._arrayCache.has(url)) {
        buf = await this._decodeBuffer(url, this._arrayCache.get(url));
      }
      if (token !== this._playToken) throw new Error('aborted');
      if (buf && ctx.state === 'running') {
        return new Promise((resolve, reject) => {
          if (token !== this._playToken) return reject(new Error('aborted'));
          try {
            const src = ctx.createBufferSource();
            src.buffer = buf;
            src.connect(ctx.destination);
            this._bufferSource = src;
            src.onended = () => {
              if (this._bufferSource === src) this._bufferSource = null;
              resolve();
            };
            src.start(0);
          } catch (err) {
            if (this._bufferSource) this._bufferSource = null;
            reject(err);
          }
        });
      }
    }

    return new Promise((resolve, reject) => {
      if (token !== this._playToken) return reject(new Error('aborted'));
      let audio;
      try {
        audio = new Audio(playSrc);
        audio.preload = 'auto';
      } catch (e) {
        return reject(e);
      }
      this._audio = audio;
      audio.onended = () => {
        if (this._audio === audio) this._audio = null;
        resolve();
      };
      audio.onerror = () => {
        if (this._audio === audio) this._audio = null;
        reject(new Error('audio_error'));
      };
      try {
        const p = audio.play();
        if (p && typeof p.catch === 'function') {
          p.catch(err => {
            if (this._audio === audio) this._audio = null;
            reject(err);
          });
        }
      } catch (err) {
        if (this._audio === audio) this._audio = null;
        reject(err);
      }
    });
  }

  _speakFallback(text, lang, token) {
    const synth = window.speechSynthesis;
    if (!synth || !text) {
      this._clearActiveBtn();
      return;
    }
    const prefix = lang === 'en' ? 'en' : 'vi';
    const voices = typeof synth.getVoices === 'function' ? synth.getVoices() : [];
    const voice = typeof window.selectReadAloudVoice === 'function'
      ? window.selectReadAloudVoice(voices, lang)
      : voices.find(v => v.lang && v.lang.toLowerCase().startsWith(prefix));
    const utter = new SpeechSynthesisUtterance(this._normalizeSpeech(text, lang));
    if (voice) {
      utter.voice = voice;
      utter.lang = voice.lang;
    } else {
      utter.lang = lang === 'en' ? 'en-US' : 'vi-VN';
    }
    utter.rate = 0.92;
    utter.onend = () => {
      if (token === this._playToken) this._clearActiveBtn();
    };
    utter.onerror = () => {
      if (token === this._playToken) this._clearActiveBtn();
    };
    try {
      synth.cancel();
      synth.speak(utter);
    } catch (e) {
      if (token === this._playToken) this._clearActiveBtn();
    }
  }

  _pickClipKey(groupOrKey) {
    const pool = this._groups[groupOrKey];
    if (Array.isArray(pool) && pool.length > 0) {
      if (pool.length === 1) return pool[0];
      const last = this._lastClipByGroup[groupOrKey];
      const candidates = last ? pool.filter(k => k !== last) : pool;
      const list = candidates.length > 0 ? candidates : pool;
      const picked = list[Math.floor(Math.random() * list.length)];
      this._lastClipByGroup[groupOrKey] = picked;
      return picked;
    }
    return String(groupOrKey || '').replace(/\.mp3$/i, '');
  }

  _getClipMeta(key, lang) {
    const targetLang = lang === 'en' ? 'en' : 'vi';
    const mEntry = this._manifest && this._manifest[targetLang] && this._manifest[targetLang][key];
    if (mEntry && mEntry.src) {
      return { src: mEntry.src, text: mEntry.text || '' };
    }
    const fbLang = VOICE_TEXTS_FALLBACK[targetLang] || VOICE_TEXTS_FALLBACK.vi;
    const prefix = key.replace(/_\d+$/, '_01');
    return {
      src: `assets/audio/${targetLang}/${key}.mp3`,
      text: fbLang[key] || fbLang[prefix] || ''
    };
  }

  async playClip(groupOrKey, lang, opts = {}) {
    if (!this.isEnabled() || !groupOrKey) return false;
    const targetLang = (lang || window.currentLang || 'vi') === 'en' ? 'en' : 'vi';
    this._prewarmLang(targetLang);
    const key = this._pickClipKey(groupOrKey);
    if (!key) return false;

    const meta = this._getClipMeta(key, targetLang);
    const fallbackText = (opts && opts.fallbackText) || meta.text;

    this.stop();
    const token = this._playToken;

    // Layer 1: Static pre-recorded MP3 clip
    try {
      await this._playUrl(meta.src, token);
      return true;
    } catch (e) {
      if (token !== this._playToken) return false;
      // If autoplay was blocked by browser policy, do not trigger noisy fallback retries
      if (e && (e.name === 'NotAllowedError' || e.message === 'aborted')) return false;
    }

    // Layer 2 & 3 fallback via speak() using manifest text if static file failed
    if (fallbackText && token === this._playToken) {
      try {
        await this.speak(fallbackText, targetLang, { skipStatic: true });
        return true;
      } catch (e) {}
    }
    return false;
  }

  async speak(text, lang = 'vi', opts = {}) {
    if (!this.isEnabled()) return;
    const cleanText = String(text || '').trim();
    if (!cleanText) return;

    const btn = (opts && opts.btn) || null;
    if (btn && this._activeBtn === btn && btn.classList.contains('is-speaking')) {
      this.stop();
      return;
    }

    this.stop();
    const token = this._playToken;
    const targetLang = lang === 'en' ? 'en' : 'vi';
    if (btn) this._setActiveBtn(btn);

    // Layer 1: Static pre-recorded audio
    if (opts && opts.staticPath && !opts.skipStatic) {
      const staticUrl = opts.staticPath.startsWith('/') || opts.staticPath.startsWith('assets/')
        ? opts.staticPath
        : `assets/audio/${opts.staticPath}`;
      try {
        await this._playUrl(staticUrl, token);
        if (token === this._playToken) this._clearActiveBtn();
        return;
      } catch (e) {
        if (token !== this._playToken) return;
        if (e && e.name === 'NotAllowedError') {
          this._clearActiveBtn();
          return;
        }
      }
    }

    // Layer 2: Backend /api/tts with RAM Blob URL cache + AbortController (skip on local static preview)
    const isLocalStatic = location.hostname === 'localhost' || location.hostname === '127.0.0.1';
    if (!isLocalStatic && navigator.onLine !== false && location.protocol !== 'file:') {
      const cacheKey = `${targetLang}:${cleanText}`;
      const cachedUrl = this._ramCache.get(cacheKey);
      if (cachedUrl) {
        try {
          await this._playUrl(cachedUrl, token);
          if (token === this._playToken) this._clearActiveBtn();
          return;
        } catch (e) {
          if (token !== this._playToken) return;
        }
      }

      try {
        this._abortCtrl = new AbortController();
        const url = `/api/tts?lang=${encodeURIComponent(targetLang)}&text=${encodeURIComponent(cleanText)}`;
        const res = await fetch(url, { signal: this._abortCtrl.signal });
        if (token !== this._playToken) return;

        const ctype = (res.headers.get('content-type') || '').toLowerCase();
        if (res.ok && ctype.includes('audio/')) {
          const blob = await res.blob();
          if (token !== this._playToken) return;
          const blobUrl = URL.createObjectURL(blob);
          if (this._ramCache.size >= this._maxCache) {
            const oldestKey = this._ramCache.keys().next().value;
            const oldestUrl = this._ramCache.get(oldestKey);
            this._ramCache.delete(oldestKey);
            try { URL.revokeObjectURL(oldestUrl); } catch (e) {}
          }
          this._ramCache.set(cacheKey, blobUrl);
          await this._playUrl(blobUrl, token);
          if (token === this._playToken) this._clearActiveBtn();
          return;
        }
      } catch (e) {
        if (e && e.name === 'AbortError') return;
        if (token !== this._playToken) return;
      } finally {
        this._abortCtrl = null;
      }
    }

    // Layer 3: Browser SpeechSynthesis fallback
    if (token === this._playToken) {
      this._speakFallback(cleanText, targetLang, token);
    }
  }
}

window.TakamyAudioManager = TakamyAudioManager;
window.takamyAudio = new TakamyAudioManager();
window.playVoiceClip = function(groupOrKey, opts = {}) {
  if (!window.takamyAudio || !window.takamyAudio.isEnabled()) return Promise.resolve(false);
  return window.takamyAudio.playClip(groupOrKey, window.currentLang || 'vi', opts);
};
