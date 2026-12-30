// ===== ASSET RESOLVER, PRELOADER & WEBAUDIO SFX ENGINE =====
const $ = id => document.getElementById(id);

const vid = k => `assets/video/${k}.mp4`;
const mus = k => `assets/audio/${k === 'mus_shop' ? 'mus_menu' : k}.m4a`;
const ic  = k => `assets/items/${k}.webp?v=8`;
const ui  = k => `assets/ui/${k}.webp`;
const spr = k => `assets/walk/sprites/${k}.webp`;
const mapUrl = (area, season) => `assets/walk/maps/${area}_${season}.webp`;
const mapLightUrl = area => `assets/walk/maps/${area}_lights.webp`;
const interiorUrl = storeId => `assets/walk/interiors/${storeId}.webp`;

// Image preloader cache (prevents flicker during map / season / interior transitions)
const IMG_CACHE = new Map();
function preloadImg(src) {
  if (!src) return Promise.resolve(null);
  if (IMG_CACHE.has(src)) return IMG_CACHE.get(src);
  const p = new Promise(resolve => {
    const im = new Image();
    im.decoding = 'async';
    im.onload = () => resolve(im);
    im.onerror = () => resolve(null);
    im.src = src;
  });
  IMG_CACHE.set(src, p);
  return p;
}

// WebAudio decoded SFX cache
const SB = {};
async function loadSfxBuffer(k) {
  if (!window.ac) return null;
  if (SB[k]) return SB[k];
  SB[k] = fetch(`assets/audio/${k}.m4a`)
    .then(r => r.arrayBuffer())
    .then(buf => window.ac.decodeAudioData(buf))
    .catch(() => null);
  return SB[k];
}

function sfx(k, vol = 1, rate = 1) {
  if (!window.ac || window.vs <= 0) return;
  try {
    if (window.ac.state === 'suspended') window.ac.resume().catch(() => {});
    loadSfxBuffer(k).then(b => {
      if (!b) return;
      const s = window.ac.createBufferSource();
      const g = window.ac.createGain();
      g.gain.value = Math.min(1.5, window.vs * vol);
      s.playbackRate.value = rate;
      s.buffer = b;
      s.connect(g);
      g.connect(window.ac.destination);
      s.start();
    });
  } catch (e) {}
}

// Crisp procedural WebAudio micro-SFX for footsteps, UI pops, doors, mini-games
function synthTone(type, freq, dur = 0.12, vol = 0.12, freqEnd = null) {
  if (!window.ac || window.vs <= 0) return;
  try {
    if (window.ac.state === 'suspended') window.ac.resume().catch(() => {});
    const t = window.ac.currentTime;
    const o = window.ac.createOscillator();
    const g = window.ac.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, t);
    if (freqEnd) o.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), t + dur);
    g.gain.setValueAtTime(vol * window.vs, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(g);
    g.connect(window.ac.destination);
    o.start(t);
    o.stop(t + dur);
  } catch (e) {}
}

function sfxStep(surface = 'road') {
  const base = surface === 'snow' ? 680 : surface === 'grass' ? 320 : surface === 'wood' ? 210 : 260;
  synthTone('triangle', base + Math.random() * 60, 0.045, 0.035, base * 0.65);
}

function sfxDoor() {
  synthTone('sine', 520, 0.09, 0.12, 660);
  setTimeout(() => synthTone('sine', 780, 0.14, 0.11, 880), 80);
}

function sfxNote(freq) {
  synthTone('triangle', freq, 0.22, 0.16, freq * 0.99);
}
