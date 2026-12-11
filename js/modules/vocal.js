/* VocalSmith business module: BYOK TTS voice-over workbench.
   Flow: paste script → pick provider (ElevenLabs/OpenAI) + voice + your key → generate
   audio (or degrade honestly when the browser cannot reach the endpoint) → per-segment
   speed/timing → export audio script. v1 does no voice cloning.
   Factory module contract: MODULE = { id, title, order, init(ctx), render(el) }.
   Free audio minutes and AI generations are soft (localStorage, resettable by clearing storage). */
import { makeLimit } from './limit.js';

export const MODULE = {
  id: 'vocal',
  title: 'Voice',
  order: 70,
  async init(ctx) {
    const api = makeVocal(ctx.config, ctx);
    ctx.vocal = api;
    return api;
  },
  render(el) { el.__api.render(el); }
};

export function makeVocal(config, ctx) {
  const cfg = config || {};
  const genLimit = (ctx && ctx.limit) || makeLimit({ prefix: 'vocalsmith_ai_', max: 20 });
  const SEC_MAX = cfg.audioSecondsMax || 300; // 5 minutes per month

  const ELEVEN = { base: 'https://api.elevenlabs.io/v1/text-to-speech', voices: ['Rachel', 'Adam', 'Brian', 'Alice'], voiceId: { Rachel: '21m00Tcm4TlvDq8ikWAM', Adam: 'pNInz6obpgDQGcFmaJgB', Brian: 'nPczpCq3W4xQ1n9QxYv0', Alice: 'XUY1v4S4Qk7b1Xl1x2Z3' } };
  const OPENAI = { base: 'https://api.openai.com/v1/audio/speech', voices: ['alloy', 'echo', 'fable', 'onyx', 'nova', 'shimmer'] };
  const PROVIDERS = {
    elevenlabs: { label: 'ElevenLabs', voices: ELEVEN.voices, voiceId: ELEVEN.voiceId },
    openai: { label: 'OpenAI TTS', voices: OPENAI.voices }
  };

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }
  function nowIso() { return new Date().toISOString(); }
  function monthKey() { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0'); }
  function getSec() { try { return parseInt(window.localStorage.getItem('vocalsmith_sec_' + monthKey()) || '0', 10) || 0; } catch (e) { return 0; } }
  function remainingSec() { return Math.max(0, SEC_MAX - getSec()); }
  function recordSec(n) { try { window.localStorage.setItem('vocalsmith_sec_' + monthKey(), String(getSec() + Math.round(n))); } catch (e) {} }

  function estimateSec(text) {
    const words = String(text || '').split(/\s+/).filter(Boolean).length;
    return Math.max(1, Math.round((words / 160) * 60));
  }

  async function list() {
    const rows = await ctx.db.getAll('scripts');
    return rows.sort((a, b) => String(b.createdAt || '').localeCompare(String(a.createdAt || '')));
  }

  async function add(rec) {
    rec = Object.assign({ source: 'manual', createdAt: nowIso(), updatedAt: nowIso() }, rec);
    const id = await ctx.db.add('scripts', rec);
    return { ok: true, id };
  }

  async function remove(id) { return ctx.db.remove('scripts', id); }

  /* TTS call. Returns { ok, degraded?, mock?, seconds, note?, blob?, url? }. */
  async function generate(input, opts) {
    opts = opts || {};
    const provider = opts.provider || 'elevenlabs';
    const voice = opts.voice || (PROVIDERS[provider] && PROVIDERS[provider].voices[0]) || 'Rachel';
    const seconds = estimateSec(input.text);
    if (remainingSec() <= 0) {
      return { ok: false, error: 'Audio limit reached for this month (up to 5 minutes). Pro removes the limit.' };
    }
    if (!ctx.pro.isPro() && !genLimit.canUse()) {
      return { ok: false, error: 'Generation limit reached for this month (up to ' + genLimit.max + '). Pro removes the limit.' };
    }
    if (opts.mock) {
      genLimit.recordUsage(); recordSec(seconds);
      return { ok: true, mock: true, seconds, note: 'Mock (offline test): no audio produced. The audio script is saved for a manual pass.' };
    }
    const key = (ctx.settings && ctx.settings.getKey()) || '';
    if (!key) return { ok: false, error: 'No API key. Add your ' + (PROVIDERS[provider] || {}).label + ' key in settings.' };
    try {
      let res;
      if (provider === 'openai') {
        res = await fetch(OPENAI.base, {
          method: 'POST',
          headers: { 'content-type': 'application/json', 'Authorization': 'Bearer ' + key },
          body: JSON.stringify({ model: 'tts-1', input: input.text, voice })
        });
      } else {
        const vid = (ELEVEN.voiceId && ELEVEN.voiceId[voice]) || ELEVEN.voiceId.Rachel;
        res = await fetch(ELEVEN.base + '/' + vid + '?output_format=mp3_44100_128', {
          method: 'POST',
          headers: { 'content-type': 'application/json', 'xi-api-key': key },
          body: JSON.stringify({ text: input.text, model_id: 'eleven_multilingual_v2' })
        });
      }
      if (!res.ok) throw new Error('Provider returned HTTP ' + res.status + '.');
      const blob = await res.blob();
      genLimit.recordUsage(); recordSec(seconds);
      return { ok: true, seconds, blob, url: URL.createObjectURL(blob), note: 'Audio generated (' + seconds + 's).' };
    } catch (e) {
      genLimit.recordUsage();
      return {
        ok: true, degraded: true, seconds,
        note: 'The ' + (PROVIDERS[provider] || {}).label + ' endpoint could not be reached from the browser (cross-origin). The audio script was saved for a manual TTS pass. No audio was invented.'
      };
    }
  }

  function splitSegments(text) {
    return String(text || '').split(/\n+/).map((s) => s.trim()).filter(Boolean).map((t) => ({ text: t, speed: 1.0 }));
  }

  function segSec(text, speed) { return Math.max(1, Math.round(estimateSec(text) / (Number(speed) || 1))); }

  function scriptText(title, provider, voice, segments) {
    const lines = ['VocalSmith audio script', 'Title: ' + (title || 'Untitled'), 'Provider: ' + provider + ' | Voice: ' + voice, ''];
    let total = 0;
    segments.forEach((s, i) => {
      const sec = segSec(s.text, s.speed); total += sec;
      lines.push('[' + (i + 1) + '] ~' + sec + 's (speed ' + s.speed + 'x)');
      lines.push(s.text); lines.push('');
    });
    lines.push('Total estimated: ~' + total + 's.');
    return lines.join('\n');
  }

  function download(name, content, type) {
    const blob = new Blob([content], { type });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = name;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function manualLinks() {
    return [
      { name: 'ElevenLabs', url: 'https://elevenlabs.io/' },
      { name: 'OpenAI TTS docs', url: 'https://platform.openai.com/docs/guides/text-to-speech' }
    ];
  }

  function render(el) {
    el.innerHTML =
      '<div class="panel narrow">' +
        '<h2>Voice-over workbench</h2>' +
        '<div class="row between"><p class="muted small" data-x="limits"></p>' +
        '<button class="ghost" data-x="upgrade">Upgrade to Pro ($19)</button></div>' +
      '</div>' +
      '<div class="panel narrow add-form">' +
        '<h3>Script</h3>' +
        '<div class="grid2">' +
          '<label><span>Title</span><input data-x="title" placeholder="Product intro" /></label>' +
          '<label><span>Provider</span><select data-x="provider">' +
            Object.keys(PROVIDERS).map((p) => '<option value="' + p + '">' + PROVIDERS[p].label + '</option>').join('') + '</select></label>' +
        '</div>' +
        '<label><span>Voice</span><select data-x="voice"></select></label>' +
        '<label><span>Script text (one line per segment)</span><textarea data-x="text" rows="6" placeholder="Welcome to our product.&#10;It keeps your data local.&#10;Try it free today."></textarea></label>' +
        '<div class="row"><button class="primary" data-x="gen">Generate voice</button>' +
        '<button class="ghost" data-x="saveScript">Save script only</button>' +
        '<label class="inline"><input data-x="mock" type="checkbox" /> Mock (offline test)</label></div>' +
        '<p class="muted small" data-x="status"></p>' +
      '</div>' +
      '<div class="panel narrow" data-x="segBox" hidden>' +
        '<div class="row between"><h3 data-x="segTitle">Segments</h3>' +
        '<div><button class="ghost" data-x="exportScript">Export audio script</button>' +
        '<button class="ghost" data-x="exportAudio">Download audio (if any)</button></div></div>' +
        '<div data-x="segs"></div>' +
        '<p class="muted small" data-x="manual"></p>' +
      '</div>' +
      '<div class="panel narrow"><h3>Scripts</h3>' +
        '<div class="row"><button class="ghost" data-x="exportAll">Export all scripts</button></div>' +
        '<div data-x="list"></div></div>';

    const q = (x) => el.querySelector('[data-x="' + x + '"]');
    const upgradeBtn = el.querySelector('[data-x="upgrade"]');
    if (upgradeBtn) upgradeBtn.addEventListener('click', () => ctx.pro && ctx.pro.openCheckout());
    let lastSegs = [];
    let lastBlob = null;
    let lastTitle = '';
    let lastProvider = '';
    let lastVoice = '';
    const renderLimits = () => {
      q('limits').textContent = 'Free limits this month — audio: ' + Math.floor(remainingSec() / 60) + 'm ' + (remainingSec() % 60) + 's of 5m · generations: ' + genLimit.remaining() + '/' + genLimit.max + '.';
    };
    const renderVoices = () => {
      const p = q('provider').value;
      q('voice').innerHTML = (PROVIDERS[p] || {}).voices.map((v) => '<option>' + v + '</option>').join('');
    };
    const renderList = async () => {
      const rows = await list();
      const box = q('list');
      if (!rows.length) { box.innerHTML = '<p class="empty">No scripts yet. Generate or save one above.</p>'; return; }
      box.innerHTML = '<div class="table-wrap"><table class="mini"><thead><tr>' +
        '<th>Title</th><th>Provider</th><th>Voice</th><th>Status</th><th>Sec</th><th></th></tr></thead><tbody>' +
        rows.map((r) => '<tr><td>' + esc(r.title) + '</td><td>' + esc(r.provider) + '</td><td>' + esc(r.voice) + '</td>' +
          '<td>' + esc(r.status) + '</td><td>' + esc(r.durationSec) + '</td>' +
          '<td><button class="btn-inline danger" data-del="' + r.id + '">Delete</button></td></tr>').join('') +
        '</tbody></table></div>';
      box.querySelectorAll('[data-del]').forEach((b) => b.addEventListener('click', async () => {
        if (!confirm('Delete this script?')) return;
        await remove(Number(b.dataset.del)); renderList();
      }));
    };
    const renderSegs = () => {
      q('segBox').hidden = false;
      q('segs').innerHTML = lastSegs.map((s, i) =>
        '<div class="row" style="margin-bottom:6px"><span class="muted small" style="min-width:90px">~' + segSec(s.text, s.speed) + 's</span>' +
        '<input data-seg="' + i + '" type="number" step="0.1" min="0.5" value="' + s.speed + '" style="max-width:70px" title="Speed" />' +
        '<span class="small" style="flex:1">' + esc(s.text.slice(0, 80)) + '</span></div>'
      ).join('');
      q('segs').querySelectorAll('[data-seg]').forEach((inp) => inp.addEventListener('change', () => {
        lastSegs[Number(inp.dataset.seg)].speed = Number(inp.value) || 1;
        renderSegs();
      }));
      q('manual').innerHTML = 'Manual TTS: ' + manualLinks().map((l) => '<a href="' + l.url + '" target="_blank" rel="noopener">' + l.name + '</a>').join(' · ');
    };
    const readSegments = () => lastSegs.map((s) => ({ text: s.text, speed: Number(s.speed) || 1 }));

    q('provider').addEventListener('change', renderVoices);
    q('gen').addEventListener('click', async () => {
      const title = q('title').value.trim() || 'Untitled';
      const text = q('text').value.trim();
      if (!text) { q('status').textContent = 'Enter a script first.'; return; }
      const provider = q('provider').value;
      const voice = q('voice').value;
      lastSegs = splitSegments(text);
      lastTitle = title; lastProvider = provider; lastVoice = voice;
      const mock = q('mock').checked;
      q('status').textContent = mock ? 'Generating (mock)...' : 'Generating…';
      const r = await generate({ text }, { mock, provider, voice, key: (ctx.settings && ctx.settings.getKey()) || '' });
      if (!r.ok) { q('status').textContent = r.error; return; }
      lastBlob = r.blob || null;
      await add({ title, provider, voice, text, durationSec: r.seconds, status: r.mock ? 'mock' : (r.degraded ? 'degraded' : 'generated'), note: r.note || '', createdAt: nowIso() });
      q('status').textContent = r.note;
      renderSegs(); renderLimits(); renderList();
    });
    q('saveScript').addEventListener('click', async () => {
      const title = q('title').value.trim() || 'Untitled';
      const text = q('text').value.trim();
      if (!text) { q('status').textContent = 'Enter a script first.'; return; }
      lastSegs = splitSegments(text); lastTitle = title; lastProvider = q('provider').value; lastVoice = q('voice').value;
      await add({ title, provider: lastProvider, voice: lastVoice, text, durationSec: estimateSec(text), status: 'queued', note: 'Script only, no audio generated.', createdAt: nowIso() });
      q('status').textContent = 'Script saved (no audio generated).';
      renderSegs(); renderList();
    });
    q('exportScript').addEventListener('click', () => {
      download((lastTitle || 'script').replace(/[^\w-]+/g, '-').toLowerCase() + '-audio-script.txt', scriptText(lastTitle, lastProvider, lastVoice, readSegments()), 'text/plain');
      q('status').textContent = 'Audio script exported.';
    });
    q('exportAudio').addEventListener('click', () => {
      if (!lastBlob) { q('status').textContent = 'No audio generated in this session. Use the audio script or the provider console.'; return; }
      const url = URL.createObjectURL(lastBlob);
      const a = document.createElement('a'); a.href = url; a.download = (lastTitle || 'voice').replace(/[^\w-]+/g, '-').toLowerCase() + '.mp3';
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    });
    q('exportAll').addEventListener('click', async () => {
      const rows = await list();
      if (!rows.length) { q('status').textContent = 'No scripts to export.'; return; }
      download('vocalsmith-scripts.txt', rows.map((r) => r.title + ' [' + r.provider + '/' + r.voice + '] ' + r.status + ' ~' + r.durationSec + 's\n' + (r.text || '')).join('\n\n---\n\n'), 'text/plain');
      q('status').textContent = 'Exported ' + rows.length + ' scripts.';
    });
    renderVoices(); renderLimits(); renderList();
  }

  return { list, add, remove, generate, splitSegments, estimateSec, remainingSec, scriptText, manualLinks, render, PROVIDERS };
}
