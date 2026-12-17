// ============================================================
// audio.js – Hybrid 3-Layer TTS Controller (TakamyAudioManager)
// Layer 1: Static pre-recorded audio (/assets/audio/...)
// Layer 2: Vercel /api/tts (Azure Speech) + RAM Blob cache + AbortController
// Layer 3: Browser window.speechSynthesis offline/error fallback
// ============================================================

class TakamyAudioManager {
  constructor() {
    this._ramCache = new Map();
    this._maxCache = 80;
    this._audio = null;
    this._abortCtrl = null;
    this._playToken = 0;
    this._activeBtn = null;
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
    document.querySelectorAll('.speak-btn.is-speaking').forEach(b => {
      b.classList.remove('is-speaking');
      b.setAttribute('aria-pressed', 'false');
    });
  }

  stop() {
    this._playToken++;
    this._clearActiveBtn();
    if (this._abortCtrl) {
      try { this._abortCtrl.abort(); } catch (e) {}
      this._abortCtrl = null;
    }
    if (this._audio) {
      try {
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

  _playUrl(url, token) {
    return new Promise((resolve, reject) => {
      if (token !== this._playToken) return reject(new Error('aborted'));
      const audio = new Audio(url);
      this._audio = audio;
      audio.onended = () => {
        if (this._audio === audio) this._audio = null;
        resolve();
      };
      audio.onerror = () => {
        if (this._audio === audio) this._audio = null;
        reject(new Error('audio_error'));
      };
      const p = audio.play();
      if (p && typeof p.catch === 'function') {
        p.catch(err => {
          if (this._audio === audio) this._audio = null;
          reject(err);
        });
      }
    });
  }

  _speakFallback(text, lang, token) {
    const synth = window.speechSynthesis;
    if (!synth) {
      this._clearActiveBtn();
      return;
    }
    const prefix = lang === 'en' ? 'en' : 'vi';
    const voices = typeof synth.getVoices === 'function' ? synth.getVoices() : [];
    const voice = voices.find(v => v.lang && v.lang.toLowerCase().startsWith(prefix));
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
    synth.cancel();
    synth.speak(utter);
  }

  async speak(text, lang = 'vi', opts = {}) {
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
    if (opts && opts.staticPath) {
      const staticUrl = opts.staticPath.startsWith('/') ? opts.staticPath : `/assets/audio/${opts.staticPath}`;
      try {
        await this._playUrl(staticUrl, token);
        if (token === this._playToken) this._clearActiveBtn();
        return;
      } catch (e) {
        if (token !== this._playToken) return;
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
