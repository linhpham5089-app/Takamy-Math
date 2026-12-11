const crypto = require('crypto');

const VOICES = {
  vi: { lang: 'vi-VN', name: 'vi-VN-HoaiMyNeural' },
  en: { lang: 'en-US', name: 'en-US-AnaNeural' }
};

function escapeXml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function buildMathSSML(rawText, lang = 'vi') {
  const isEn = lang === 'en';
  const voiceCfg = isEn ? VOICES.en : VOICES.vi;
  let text = String(rawText || '').trim().slice(0, 500);

  if (isEn) {
    text = text
      .replace(/\b1\/2\b/g, ' one half ')
      .replace(/\b1\/4\b/g, ' one quarter ')
      .replace(/\b3\/4\b/g, ' three quarters ')
      .replace(/(\d+)\s*[×x]\s*(\d+)/gi, '$1 times $2')
      .replace(/×/g, ' times ')
      .replace(/(\d+)\s*[÷/]\s*(\d+)/g, '$1 divided by $2')
      .replace(/÷/g, ' divided by ')
      .replace(/\+/g, ' plus ')
      .replace(/[−-]/g, ' minus ')
      .replace(/=/g, ' equals ')
      .replace(/\?/g, ' question mark ')
      .replace(/cm²/g, ' square centimeters ')
      .replace(/m²/g, ' square meters ')
      .replace(/km\/h/gi, ' kilometers per hour ');
  } else {
    text = text
      .replace(/\b1\/2\b/g, ' một phần hai ')
      .replace(/\b1\/4\b/g, ' một phần tư ')
      .replace(/\b3\/4\b/g, ' ba phần tư ')
      .replace(/(\d+)\s*[×x]\s*(\d+)/gi, '$1 nhân $2')
      .replace(/×/g, ' nhân ')
      .replace(/(\d+)\s*[÷/]\s*(\d+)/g, '$1 chia $2')
      .replace(/÷/g, ' chia ')
      .replace(/\+/g, ' cộng ')
      .replace(/[−-]/g, ' trừ ')
      .replace(/=/g, ' bằng ')
      .replace(/\?/g, ' dấu hỏi chấm ')
      .replace(/cm²/g, ' xăng ti mét vuông ')
      .replace(/m²/g, ' mét vuông ')
      .replace(/km\/h/gi, ' ki lô mét trên giờ ');
  }

  // Escape XML before inserting <break> tags between sequence items
  const parts = text.split(/\s*(?:→|,)\s*/).filter(Boolean).map(escapeXml);
  const body = parts.join(' <break time="220ms"/> ');

  return `<speak version="1.0" xmlns="http://www.w3.org/2001/10/synthesis" xml:lang="${voiceCfg.lang}">` +
    `<voice name="${voiceCfg.name}">` +
    `<prosody rate="-8%">${body}</prosody>` +
    `</voice></speak>`;
}

module.exports = async function handler(req, res) {
  if (req.method !== 'GET' && req.method !== 'POST') {
    res.setHeader('Allow', 'GET, POST');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const key = process.env.AZURE_SPEECH_KEY;
  const region = process.env.AZURE_SPEECH_REGION;
  if (!key || !region) {
    return res.status(503).json({ error: 'Azure Speech environment variables not configured' });
  }

  const params = req.method === 'GET' ? (req.query || {}) : (req.body || {});
  const text = String(params.text || '').trim();
  const lang = params.lang === 'en' ? 'en' : 'vi';

  if (!text) {
    return res.status(400).json({ error: 'Missing text parameter' });
  }

  const ssml = buildMathSSML(text, lang);
  const etag = `"${crypto.createHash('sha256').update(`${lang}:${ssml}`).digest('hex')}"`;

  res.setHeader('ETag', etag);
  res.setHeader('Cache-Control', 'public, max-age=86400, s-maxage=604800, stale-while-revalidate=86400');

  if (req.headers['if-none-match'] === etag) {
    return res.status(304).end();
  }

  try {
    const endpoint = `https://${region}.tts.speech.microsoft.com/cognitiveservices/v1`;
    const azureRes = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Ocp-Apim-Subscription-Key': key,
        'Content-Type': 'application/ssml+xml',
        'X-Microsoft-OutputFormat': 'audio-24khz-48kbitrate-mono-mp3',
        'User-Agent': 'tykamy-math-tts'
      },
      body: ssml
    });

    if (!azureRes.ok) {
      return res.status(502).json({ error: `Azure Speech error: ${azureRes.status}` });
    }

    const arrayBuf = await azureRes.arrayBuffer();
    const audioBuf = Buffer.from(arrayBuf);
    res.setHeader('Content-Type', 'audio/mpeg');
    res.setHeader('Content-Length', String(audioBuf.length));
    return res.status(200).send(audioBuf);
  } catch (err) {
    return res.status(502).json({ error: 'TTS upstream request failed' });
  }
};

module.exports.buildMathSSML = buildMathSSML;
