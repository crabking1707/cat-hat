// ===== SHARED GAME STATE, TIME / CALENDAR / SEASON & FIREBASE AUTH =====
const v = $('v'), tr = $('tr'), au = new Audio();
const RATE = 1;

let gt = 0, state = 'menu', busy = false, lastScene, lastSong, curDay, lastC = -1;
let rec = null, visiting = null, money = 0, health = 100, hunger = 100;
let cH = 100, cF = 100, cJ = 100, inv = {}, st = {}, gender = '';
let vm = 1, vs = 1, from = 'menu', am = 'login', acc = 0, lt = performance.now();
let introNext = false, resuming = false, lastSig = '';

window.ac = null;
window.gn = null;
window.vs = 1;

const clock = () => (360 + gt) % 1440;
const dayCount = () => Math.floor((360 + gt) / 1440);
const isDay = () => { const h = clock() / 60; return h >= 5 && h < 18; };
const p2 = n => String(n).padStart(2, '0');
const cl = v => Math.max(0, Math.min(100, v));
const rn = (a, b) => a + Math.random() * (b - a);
const ri = (a, b) => Math.floor(rn(a, b + 1));
const shuf = a => {
  a = [...a];
  for (let i = a.length - 1; i > 0; i--) {
    const j = ri(0, i);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};
const pick = (a, l) => { let k; do k = a[Math.random() * a.length | 0]; while (k === l && a.length > 1); return k; };
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

// Calendar & 4 Seasons (Real-life local date + in-game days passed 00:00)
const WD = ['Chủ nhật', 'Thứ hai', 'Thứ ba', 'Thứ tư', 'Thứ năm', 'Thứ sáu', 'Thứ bảy'];
const WD_SHORT = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];
const SEAS = { spring: 'Mùa xuân', summer: 'Mùa hè', autumn: 'Mùa thu', winter: 'Mùa đông' };
const SEAS_ICON = { spring: '🌸', summer: '☀️', autumn: '🍁', winter: '❄️' };
const gdate = (dc = dayCount()) => {
  const now = new Date();
  return new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate() + Math.floor(dc)));
};
const gdateKey = (dc = dayCount()) => {
  const d = gdate(dc);
  return `${d.getUTCFullYear()}-${d.getUTCMonth() + 1}-${d.getUTCDate()}`;
};
function season(dc = dayCount()) {
  const m = gdate(dc).getUTCMonth();
  return m >= 2 && m <= 4 ? 'spring' : m >= 5 && m <= 7 ? 'summer' : m >= 8 && m <= 10 ? 'autumn' : 'winter';
}
const calLine = (dc = dayCount()) => {
  const d = gdate(dc), s = season(dc);
  return `${WD[d.getUTCDay()]} ${d.getUTCDate()}/${d.getUTCMonth() + 1} · ${SEAS_ICON[s]} ${SEAS[s]}`;
};
const isSun = (dc = dayCount()) => gdate(dc).getUTCDay() === 0;

function mxH() { return 100 + ((st && st.bH) || 0); }
function mxF() { return 100 + ((st && st.bF) || 0); }
function clH(val) { return Math.max(0, Math.min(mxH(), val)); }
function clF(val) { return Math.max(0, Math.min(mxF(), val)); }

const MAXM = 17070, MAXA = 999999999;
const ADM = 'baohieudeptrai.2009@gmail.com';
function isAdmin() {
  const u = fa.currentUser;
  return !!(u && u.email && u.email.toLowerCase() === ADM);
}
function capM() {
  money = Math.max(0, Math.floor(+money) || 0);
  const m = isAdmin() ? MAXA : MAXM;
  if (money > m) { money = m; toast('Tiền tối đa là ' + m); }
}

const toast = m => {
  const e = $('toast');
  if (!e) return;
  e.textContent = m;
  e.hidden = false;
  clearTimeout(toast.t);
  toast.t = setTimeout(() => e.hidden = true, 2200);
};
// Touch scroll fallback for iOS Safari inside container-query elements
function fixScroll(el) {
  if (!el || el._fx) return;
  el._fx = 1;
  let y0 = 0, s0 = 0, man = false, checked = false;
  el.addEventListener('touchstart', e => {
    if (e.touches.length !== 1) return;
    y0 = e.touches[0].clientY;
    s0 = el.scrollTop;
    man = false;
    checked = false;
  }, { passive: true });
  el.addEventListener('touchmove', e => {
    if (e.touches.length !== 1) return;
    const d = y0 - e.touches[0].clientY;
    if (Math.abs(d) < 6) return;
    if (man) { el.scrollTop = s0 + d; return; }
    if (!checked) {
      checked = true;
      const maxS = el.scrollHeight - el.clientHeight;
      const canDir = maxS > 1 && ((d > 0 && s0 < maxS - 1) || (d < 0 && s0 > 1));
      if (canDir) {
        requestAnimationFrame(() => {
          if (Math.abs(el.scrollTop - s0) < 1) {
            man = true;
            el.scrollTop = s0 + d;
          }
        });
      }
    }
  }, { passive: true });
}

// Audio / Video Setup
const DAY = ['sang1', 'sang2', 'sang3'], NIGHT = ['toi1', 'toi2', 'toi3'], G = ['mus_g1', 'mus_g2', 'mus_g3'];
const play = el => { const p = el.play(); if (p) p.catch(() => {}); };
function show(k, l = true) { v.loop = l; v.src = vid(k); play(v); }
function song(k, loop) {
  au.src = mus(k);
  au.loop = loop;
  const p = au.play();
  if (p) p.then(() => $('hint').hidden = true).catch(() => { $('hint').hidden = state !== 'menu'; });
}
const inG = () => ['game', 'day', 'work', 'cat', 'shp'].includes(state) || (['set', 'cre'].includes(state) && from === 'game');
const hideAll = () => ['menu', 'game', 'day', 'set', 'cre', 'cat', 'shp', 'bag', 'slp', 'wlk', 'hg', 'evp'].forEach(i => $(i).hidden = true);

function cover(swap) {
  if (busy) return;
  busy = true;
  tr.currentTime = 0;
  tr.style.opacity = 1;
  play(tr);
  setTimeout(swap, 1700);
  const end = () => { tr.style.opacity = 0; busy = false; };
  tr.onended = end;
  setTimeout(() => busy && end(), 3200);
}

au.onended = () => { if (inG()) { lastSong = pick(G, lastSong); song(lastSong, false); } };

try {
  window.ac = new (window.AudioContext || window.webkitAudioContext)();
  window.gn = window.ac.createGain();
  window.ac.createMediaElementSource(au).connect(window.gn).connect(window.ac.destination);
} catch (e) { window.ac = window.gn = null; }

try { const o = JSON.parse(localStorage.getItem('cathat_vol')); if (o) { vm = o.m; vs = o.s; } } catch (e) {}
window.vs = vs;

function applyVol() {
  window.vs = vs;
  const x = vm * vs;
  window.gn ? (window.gn.gain.value = x) : (au.volume = x);
  $('vM').textContent = +vm.toFixed(2);
  $('vS').textContent = +vs.toFixed(2);
  $('rM').style.setProperty('--p', vm * 100 + '%');
  $('rS').style.setProperty('--p', vs * 100 + '%');
  try { localStorage.setItem('cathat_vol', JSON.stringify({ m: vm, s: vs })); } catch (e) {}
}

const resumeAudio = () => {
  if (window.ac && window.ac.state !== 'running') window.ac.resume().catch(() => {});
  if (au.paused && !au.ended && au.src) {
    const p = au.play();
    if (p) p.then(() => $('hint').hidden = true).catch(() => {});
  }
};
['click', 'touchend', 'pointerup', 'keydown'].forEach(e => addEventListener(e, resumeAudio, true));

// Firebase Initialization & Save
firebase.initializeApp({
  apiKey: 'AIzaSyBOmKG1tMYbi7WhAvHyrryO9H9c40uupUk',
  authDomain: 'crabking.firebaseapp.com',
  projectId: 'crabking',
  storageBucket: 'crabking.firebasestorage.app',
  messagingSenderId: '1074175246953',
  appId: '1:1074175246953:web:e82fa822b2143acb7698f8'
});
const fa = firebase.auth(), fs = firebase.firestore();
const PL = u => fs.doc('cathat_players/' + u);
const TS = () => firebase.firestore.FieldValue.serverTimestamp();

const ERR = {
  'auth/invalid-credential': 'Sai gmail hoặc mật khẩu',
  'auth/wrong-password': 'Sai gmail hoặc mật khẩu',
  'auth/user-not-found': 'Sai gmail hoặc mật khẩu',
  'auth/email-already-in-use': 'Gmail này đã có tài khoản, hãy đăng nhập',
  'auth/weak-password': 'Mật khẩu cần từ 6 ký tự',
  'auth/network-request-failed': 'Lỗi mạng, thử lại nhé',
  'auth/operation-not-allowed': 'Chưa bật Email/Password trong Firebase',
  'auth/too-many-requests': 'Thử quá nhiều lần, đợi ít phút nhé',
  'permission-denied': 'Chưa cập nhật rules Firestore cho Cat Hat',
  'auth/unauthorized-domain': 'Tên miền này chưa thêm vào Authorized domains'
};
const fe = e => ERR[e.code] || ('Lỗi: ' + (e.code || e.message));

async function save() {
  const u = fa.currentUser;
  if (!rec || !u) return;
  capM();
  rec.gt = Math.round(gt * 100) / 100;
  rec.money = money;
  rec.health = health;
  rec.hunger = hunger;
  rec.cH = cH;
  rec.cF = cF;
  rec.cJ = cJ;
  rec.inv = inv;
  rec.st = st;
  const sig = JSON.stringify([rec.gt, money, health, hunger, cH, cF, cJ, rec.cat, inv, { ...st, acc: 0 }]);
  if (sig === lastSig) return;
  lastSig = sig;
  try {
    await PL(u.uid).update({ gt: rec.gt, money, health, hunger, cat: rec.cat || '', cH, cF, cJ, inv, st });
    if (typeof pubSync === 'function') pubSync();
  } catch (e) {
    lastSig = '';
    console.warn(e);
  }
}

const authReady = new Promise(ok => { const un = fa.onAuthStateChanged(() => { un(); ok(); }); });
