// ===== HOME SCREEN, AUTH FLOW, JOBS, CAT CARE, SLEEP, INTRO & ENDINGS =====
function toMain() {
  curDay = isDay();
  lastScene = pick(curDay ? DAY : NIGHT, lastScene);
  show(lastScene);
  placeCat(lastScene);
  lastSong = pick(G, lastSong);
  song(lastSong, false);
}

const openSet = f => cover(() => {
  from = f; state = 'set'; hideAll(); $('set').hidden = false;
});
function toMenu() {
  save(); state = 'menu'; hideAll(); $('menu').hidden = false;
  show('menu'); song('mus_menu', true);
}

const goMain = () => {
  state = 'game';
  $('game').classList.remove('lock');
  $('day').hidden = true;
  $('game').hidden = false;
  toMain();
};

// Calendar (Real-life date + in-game days played)
const CAL_X = [21.3, 31.3, 41, 50.3, 60, 69.2, 78.9];
const CAL_Y = [45.9, 52.7, 59.6, 66.4, 73.3, 80.1];
function renderDay() {
  const c = lastC = dayCount(), t = gdate(c);
  const y = t.getUTCFullYear(), m = t.getUTCMonth(), d = t.getUTCDate();
  const f = new Date(Date.UTC(y, m, 1)).getUTCDay(), n = new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
  $('cnt').textContent = c;
  $('mon').textContent = `${d}/${m + 1} · Tháng ${m + 1}`;
  const yrEl = $('calYr');
  if (yrEl) {
    yrEl.hidden = y === 2026;
    yrEl.textContent = y;
  }
  const wl = st.wl || [], hasStr = wl.some(x => typeof x === 'string');
  let h = '';
  for (let i = 1; i <= n; i++) {
    const k = f + i - 1, col = k % 7;
    const walked = wl.includes(`${y}-${m + 1}-${i}`) || (!hasStr && wl.includes(c - (d - i)));
    h += `<i class="${i === d ? 'now ' : ''}${col % 6 ? '' : 'we '}${walked ? 'wk' : ''}" style="left:${CAL_X[col]}%;top:${CAL_Y[k / 7 | 0]}%">${i}</i>`;
  }
  $('grid').innerHTML = h;
}

// HUD & Jobs
const JOBS = [
  { h: 3, m: 85, f: 15, v: 'lam1', s: 'car' },
  { h: 5, m: 120, f: 25, v: 'lam2', s: 'bar' },
  { h: 4, m: 150, f: 45, v: 'lam3', s: 'sun' }
];

function wLock() {
  const L = !(inv && inv.leash > 0);
  $('walkImg').classList.toggle('lk', L);
  $('walkLock').hidden = !L;
}

function renderHud() {
  const rawGt = visiting ? (visiting.p.gt || 0) : gt;
  const m = Math.floor((360 + rawGt) % 1440);
  const dc = Math.floor((360 + rawGt) / 1440);
  const gd = gdate(dc);
  $('clk').textContent = p2(m / 60 | 0) + ':' + p2(m % 60);
  const hd = $('hDate');
  if (hd) {
    hd.textContent = `${SEAS_ICON[season(dc)]} ${WD_SHORT[gd.getUTCDay()]} · ${gd.getUTCDate()}/${gd.getUTCMonth() + 1}`;
    hd.title = `${calLine(dc)} (Đã chơi ${dc} ngày)`;
  }
  $('hT').textContent = health + '/' + mxH();
  $('fT').textContent = hunger + '/' + mxF();
  $('hC').style.width = Math.max(0, 100 - 100 * health / mxH()) + '%';
  $('fC').style.width = Math.max(0, 100 - 100 * hunger / mxF()) + '%';
  $('mT').textContent = 'MONEY: ' + money;
  wLock();
  if (typeof evBadge === 'function') evBadge();
}

const CB = { sang1: [3, 51, 10, 17], sang2: [44, 70, 11, 16], sang3: [63, 41, 11, 16], toi1: [45, 82, 11, 16], toi2: [28, 51, 10, 16], toi3: [1, 70, 12, 18] };
function placeCat(k) {
  const b = CB[k], s = $('catHit').style;
  s.left = b[0] + '%'; s.top = b[1] + '%'; s.width = b[2] + '%'; s.height = b[3] + '%';
}

function advance(h, sl) {
  for (let i = 0; i < h; i++) {
    if (sl) {
      hunger = Math.min(mxF(), hunger + 12);
      health = Math.min(mxH(), health + 6);
      cH = Math.min(100, cH + 3);
    }
    if (hunger === 0) health = Math.max(0, health - 1);
    cF = Math.max(0, cF - 2);
    if (cF === 0) cH = Math.max(0, cH - 4);
    cJ = Math.max(0, cJ - (cF === 0 ? 2 : cF < 40 ? 1 : 0));
    gt += 60;
  }
}

let sfxS = null;
function stopSfx() {
  if (!sfxS) return;
  const s = sfxS; sfxS = null;
  clearInterval(s.t);
  if (window.ac) s.g.gain.setTargetAtTime(0, window.ac.currentTime, .25);
  setTimeout(() => s.n.forEach(x => { try { x.stop ? x.stop() : x.disconnect(); } catch (e) {} }), 1500);
  applyVol();
}
function startSfx(k) {
  stopSfx();
  const ac = window.ac;
  if (!ac) return;
  const g = ac.createGain(), n = [];
  g.gain.value = 0; g.connect(ac.destination);
  g.gain.setTargetAtTime(.3 * vs, ac.currentTime, .6);
  const nz = br => {
    const b = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate), d = b.getChannelData(0);
    let l = 0;
    for (let i = 0; i < d.length; i++) { const w = Math.random() * 2 - 1; l = br ? l * .98 + w * .1 : w; d[i] = br ? l * 3 : l; }
    const s = ac.createBufferSource(); s.buffer = b; s.loop = true; s.start(); n.push(s); return s;
  };
  const fl = (src, ty, f, q, gv) => {
    const b = ac.createBiquadFilter(); b.type = ty; b.frequency.value = f; b.Q.value = q;
    const y = ac.createGain(); y.gain.value = gv; src.connect(b); b.connect(y); y.connect(g); n.push(b, y); return y;
  };
  const lf = (f, a, t) => { const o = ac.createOscillator(), y = ac.createGain(); o.frequency.value = f; y.gain.value = a; o.connect(y); y.connect(t); o.start(); n.push(o, y); };
  const beep = (f, d, vv) => {
    const o = ac.createOscillator(), y = ac.createGain(), T = ac.currentTime;
    o.frequency.value = f; o.connect(y); y.connect(g);
    y.gain.setValueAtTime(vv, T); y.gain.exponentialRampToValueAtTime(.001, T + d);
    o.start(); o.stop(T + d);
  };
  let t = null;
  if (k === 'car') {
    const y = fl(nz(1), 'lowpass', 650, .7, .8); lf(.22, .35, y.gain);
    t = setInterval(() => { if (Math.random() < .5) { beep(430, .35, .05); setTimeout(() => beep(520, .3, .04), 90); } }, 1600);
  } else if (k === 'bar') {
    const y = fl(nz(0), 'bandpass', 1000, .9, .5); lf(4.7, .22, y.gain); lf(2.1, .15, y.gain);
    fl(nz(0), 'bandpass', 2300, 2, .12);
    t = setInterval(() => { if (Math.random() < .6) beep(2400 + Math.random() * 900, .18, .05); }, 700);
  } else {
    for (const f of [4300, 3800]) {
      const o = ac.createOscillator(), y = ac.createGain();
      o.frequency.value = f; y.gain.value = .05; o.connect(y); y.connect(g); o.start(); n.push(o, y);
      lf(31 + f % 7, .045, y.gain); lf(.35, .03, y.gain);
    }
    fl(nz(0), 'highpass', 2500, .7, .02);
  }
  sfxS = { g, n, t };
  if (window.gn) window.gn.gain.value = vm * vs * .35;
}

function doJob(j) {
  $('wk').hidden = true;
  cover(() => {
    state = 'work'; $('game').classList.add('lock');
    const mul = typeof evWorkMul === 'function' ? evWorkMul() : 1;
    money += Math.round(j.m * mul);
    st.wd = dayCount();
    capM();
    hunger -= j.f;
    if (hunger < 0) { health = Math.max(0, health + hunger); hunger = 0; }
    advance(j.h);
    renderHud(); save();
    v.onended = () => { if (state === 'work') { stopSfx(); cover(goMain); } };
    show(j.v, false); startSfx(j.s);
  });
}

// Cat panel & Visiting Feed
const pets = () => st.petDay === dayCount() ? st.pets || 0 : 0;
function openPanel(s) {
  cover(() => {
    state = s; hideAll();
    $(s === 'cat' ? 'cat' : 'shp').hidden = false;
    if (s === 'cat') renderCat();
    else { renderShop(); song('mus_shop', true); }
  });
}
function closePanel() {
  cover(() => {
    const sh = state === 'shp';
    hideAll(); state = 'game'; $('game').hidden = false;
    if (sh) { lastSong = pick(G, lastSong); song(lastSong, false); }
    renderHud();
  });
}

function renderCat() {
  cOv();
  const vv = visiting, p = vv ? vv.p : null;
  const H = vv ? (p.cH ?? 100) : cH, F = vv ? (p.cF ?? 100) : cF, J = vv ? (p.cJ ?? 100) : cJ;
  $('cHt').textContent = H + '/100'; $('cFt').textContent = F + '/100'; $('cJt').textContent = J + '/100';
  $('cHc').style.width = (100 - H) + '%'; $('cFc').style.width = (100 - F) + '%'; $('cJc').style.width = (100 - J) + '%';
  $('cName').textContent = vv ? (p.cat || 'Mèo') : ((rec && rec.cat) || 'Mèo');
  $('cUse').hidden = !!vv;
  if (vv) {
    const l = ((st.lf || {})[vv.u] || 0) + 288e5 - Date.now();
    $('cPet').textContent = l > 0 ? 'Cho ăn (sau ' + Math.ceil(l / 36e5) + ' giờ)' : 'Cho ăn (+10 độ no)';
    $('cPet').disabled = l > 0;
  } else {
    const l = 3 - pets();
    $('cPet').textContent = l > 0 ? `Vuốt ve (${l}/3)` : 'Hết lượt hôm nay';
    $('cPet').disabled = l <= 0;
  }
}

// Auth Forms
const M_AUTH = {
  login: ['Đăng nhập', 'Đăng nhập', 'iE iP'],
  reg: ['Tạo tài khoản mới', 'Đăng ký', 'iN iE iP'],
  forgot: ['Quên mật khẩu', 'Gửi email đặt lại', 'iE']
};
function mode(m, msg) {
  am = m;
  for (const i of ['iN', 'iE', 'iP', 'iK']) $(i).hidden = !M_AUTH[m][2].includes(i);
  $('iE').placeholder = m === 'login' ? 'Gmail hoặc tên của bạn' : 'Gmail';
  $('aT').textContent = M_AUTH[m][0]; $('aB').textContent = M_AUTH[m][1];
  $('aE').textContent = msg || ''; $('aI').textContent = '';
  $('gd').hidden = m !== 'reg';
  document.querySelectorAll('#gd button').forEach(x => x.classList.toggle('on', x.dataset.g === gender));
  $('lk1').hidden = $('lk2').hidden = m !== 'login';
  $('lk3').hidden = m === 'login';
  $('iP').autocomplete = m === 'reg' ? 'new-password' : 'current-password';
}
function form(id) {
  $('pop').hidden = false;
  $('fAuth').hidden = id !== 'a';
  $('fName').hidden = id !== 'n';
  $('fProf').hidden = id !== 'p';
}
function enter() {
  $('pop').hidden = true;
  cover(() => { hideAll(); introNext ? startIntro() : goMain(); });
}

async function resumeLogin(u) {
  try {
    const s = await PL(u.uid).get();
    if (s.exists) rec = s.data();
    else {
      rec = { name: u.displayName || (u.email || '').split('@')[0], gender: '', email: (u.email || '').toLowerCase(), cat: '', gt: 0, money: 0, health: 100, hunger: 100 };
      await PL(u.uid).set({ ...rec, createdAt: TS() });
    }
    try {
      const mp = JSON.parse(localStorage.getItem('cathat_names') || '{}');
      mp[(rec.name || '').toLowerCase()] = rec.email || (u.email || '').toLowerCase();
      localStorage.setItem('cathat_names', JSON.stringify(mp));
    } catch (x) {}
    gt = rec.gt || 0; money = rec.money || 0; health = rec.health ?? 100; hunger = rec.hunger ?? 100;
    cH = rec.cH ?? 100; cF = rec.cF ?? 100; cJ = rec.cJ ?? 100;
    inv = rec.inv || {}; st = rec.st || {}; acc = st.acc || 0; lastSig = '';
    renderHud();
    if (typeof social === 'function') social(u);
    if (!['Nam', 'Nữ'].includes(rec.gender)) {
      $('pN').value = rec.name || ''; pgn = ''; $('pE').textContent = '';
      document.querySelectorAll('#pG button').forEach(x => x.classList.remove('on'));
      form('p');
    } else rec.cat ? enter() : form('n');
  } catch (x) {
    mode('login', fe(x)); form('a');
  }
}

// Intro Cutscene
let IS = null;
const IMG_INTRO = { Nam: { m: 'mo1', mc: 'mo3', c: 'mo2' }, 'Nữ': { m: 'm11', mc: 'm12', c: 'm13' } };
const IL = [
  ['n', 'KNOCK KNOCK KNOCK', 0], ['m', 'Ai vậy? Tôi ra liền!', 0], ['n', 'Khi mở cửa ra, một viên cảnh sát bước vào.', 0],
  ['c', 'Chào công dân.', 1], ['m', 'Chào cảnh sát.', 1],
  ['c', 'Theo bộ luật nghị định 36.67 mới ban hành về việc quyền bắt buộc của công dân,', 1],
  ['c', 'mỗi nhà đều phải có ít nhất 1 chú mèo.', 1],
  ['c', 'Xét theo dữ liệu, chúng tôi thấy nhà bạn chưa có chú mèo nào được đăng ký chính thức.', 1],
  ['c', 'Vì vậy theo luật, bạn sẽ phải nhận nuôi 1 chú mèo bắt buộc.', 1],
  ['m', 'Ồ, tôi quá bận rộn mà quên xem tin tức.', 1],
  ['m', 'Vậy chú mèo mà cảnh sát đây định cho tôi là gì vậy?', 1],
  ['c', 'Đây là chú mèo mướp, nó tên là {n} và nó sẽ là người bạn cộng sự mới của bạn.', 1],
  ['m', 'Ôi trời, thật là một chú mèo dễ thương!', 1],
  ['m', 'Cảm ơn vị cảnh sát đây đã đến tận nơi.', 1],
  ['c', 'Không sao, vì đây là nghĩa vụ của tôi.', 1],
  ['c', 'Nếu không còn việc gì nữa thì tôi xin phép không làm phiền vị công dân đây nữa.', 1],
  ['m', 'À vâng, một lần nữa cảm ơn cảnh sát, chúc cảnh sát một ngày tốt lành.', 1],
  ['n', 'Vị cảnh sát đã đi sau khi hoàn thành nhiệm vụ.', 0],
  ['m', 'Chào em, {n}. Nơi này sẽ là nhà mới của em.', 0],
  ['m', 'Hãy cùng sống chung thật hòa thuận nhé.', 0]
];
function iShow() {
  const s = IL[IS.i]; if (!s) return iEnd();
  const g = IMG_INTRO[rec && rec.gender] || IMG_INTRO.Nam;
  const k = s[0] === 'n' ? 'mo' : s[0] === 'c' ? g.c : s[2] ? g.mc : g.m;
  $('iImg').src = ui(k);
  IS.t = s[1].replace(/\{n\}/g, (rec && rec.cat) || 'mèo');
  IS.k = 0; $('iT').textContent = '';
  $('iT').style.color = { n: '#ffdc9a', m: '#fff', c: '#a9d6ff' }[s[0]];
  $('iNext').hidden = true;
  clearInterval(IS.h);
  IS.h = setInterval(() => {
    IS.k++; $('iT').textContent = IS.t.slice(0, IS.k);
    if (IS.k >= IS.t.length) { clearInterval(IS.h); $('iNext').hidden = false; }
  }, 28);
}
function startIntro() { introNext = false; state = 'intro'; v.pause(); IS = { i: 0, k: 0, t: '', h: 0 }; $('intro').hidden = false; iShow(); }
function iEnd() { clearInterval(IS.h); IS = null; cover(() => { $('intro').hidden = true; goMain(); }); }

// Endings
let ending = false, EC = null;
const EW = {
  1: [{ a: 0, b: 2.68, t0: .05, t1: 1.8, c: 70.8, L: ['độ no của “{n}” về 0'] }],
  2: [{ a: 2.45, b: 5.45, t0: 2.5, t1: 5.1, c: 75.5, L: ['nếu bạn không quan tâm đến', 'bản thân mình thì sao lo được cho', '“{n}”'] }],
  3: [{ a: 0, b: 2.85, t0: 0, t1: 1.8, c: 75.8, L: ['Độ vui vẻ của “{n}” về 0'] }]
};
function eTick() {
  if (!ending) return;
  const t = $('ev').currentTime, w = EC.w.find(x => t >= x.a && t < x.b), p = $('eT');
  if (!w) p.hidden = true;
  else {
    const L = w.L.map(s => s.replace('{n}', EC.n)), all = L.join('\n');
    const k = Math.round(all.length * Math.min(1, Math.max(0, (t - w.t0) / (w.t1 - w.t0))));
    const tx = all.slice(0, k).split('\n'), cr = k > 0 && k < all.length ? tx.length - 1 : -1, h = L.length * 8.8 + 3;
    p.style.top = (w.c - h / 2) + '%'; p.style.height = h + '%';
    p.innerHTML = L.map((_, i) => `<div>${i < tx.length ? esc((i === cr ? '>' : '') + tx[i] + (i === cr ? '<' : '')) : '&nbsp;'}</div>`).join('');
    p.hidden = false;
  }
  requestAnimationFrame(eTick);
}
function endGame(n) {
  ending = true; state = 'end'; EC = { n: (rec && rec.cat) || 'mèo', w: EW[n] };
  ['bag', 'slp', 'fr', 'wk', 'pop', 'adm', 'day', 'cat', 'shp', 'set', 'cre', 'hg', 'evp', 'wlk'].forEach(i => $(i).hidden = true);
  try { if (typeof fClose === 'function') fClose(); } catch (e) {}
  stopSfx(); v.pause(); au.pause();
  const ev = $('ev'); ev.muted = false; ev.volume = Math.min(1, vm * vs); ev.src = vid('end' + n);
  $('end').hidden = false; ev.onended = finishEnd; ev.onerror = finishEnd;
  const p = ev.play(); if (p) p.catch(() => { ev.muted = true; const q = ev.play(); if (q) q.catch(finishEnd); });
  EC.g = setTimeout(finishEnd, 25000); requestAnimationFrame(eTick);
}
async function finishEnd() {
  if (!ending) return;
  ending = false; clearTimeout(EC.g);
  const ev = $('ev'); ev.onended = ev.onerror = null; ev.pause();
  $('end').hidden = true; $('eT').hidden = true;
  if (isAdmin()) { health = hunger = cH = cF = cJ = 50; }
  else { gt = 0; money = 0; health = hunger = cH = cF = cJ = 100; inv = {}; st = { fd: st.fd || {}, lf: st.lf || {} }; acc = 0; rec.cat = ''; $('iC').value = ''; }
  lastSig = ''; try { await save(); } catch (e) {} toMenu();
}
function chkEnd() {
  if (ending || !rec || visiting || !['game', 'day', 'cat', 'shp'].includes(state)) return;
  const n = cF <= 0 ? 1 : health <= 0 ? 2 : cJ <= 0 ? 3 : 0;
  if (n) endGame(n);
}

// Cat emotion bubbles
const BB = { no: ['bbB', 'b_no'], vui: ['bbA', 'b_vui'], doi: ['bbA', 'b_doi'] };
const BP = { bbA: [30.89, 44.87, 8.59], bbB: [30.89, 23.41, 8.59] };
let bubT = 0;
function bubble() {
  const vv = visiting, p = vv ? vv.p : null, F = vv ? (p.cF ?? 100) : cF, J = vv ? (p.cJ ?? 100) : cJ, L = [];
  if (F < 40) L.push('doi'); else if (J > 70) L.push('vui');
  if (F > 70) L.push('no');
  L.forEach(k => {
    const [i, a] = BB[k], e = $(i);
    e.src = ui(a);
    e.style.cssText = `left:${BP[i][0]}%;top:${BP[i][1]}%;width:${BP[i][2]}%;height:auto`;
    e.hidden = false; clearTimeout(e.t); e.t = setTimeout(() => e.hidden = true, 3000);
  });
}

// Sleep UI
let slN = 0, pgn = '';
function slr() {
  $('sNum').textContent = slN;
  $('sInfo').textContent = slN ? 'Hồi ' + Math.min(mxF(), slN * 12) + ' độ no · +' + Math.max(0, Math.min(mxH() - health, slN * 6)) + ' sức khoẻ' : 'Chọn số tiếng ngủ';
  $('sGo').disabled = !slN;
}

// Bind Home UI Events
function initHome() {
  document.querySelectorAll('.pnl').forEach(fixScroll);
  $('rM').value = vm; $('rS').value = vs; applyVol();
  $('rM').oninput = e => { vm = +e.target.value; applyVol(); };
  $('rS').oninput = e => { vs = +e.target.value; applyVol(); };

  $('mset').onclick = () => openSet('menu');
  $('gear').onclick = () => openSet('game');
  $('sOut').onclick = () => cover(() => {
    hideAll();
    if (from === 'game') { state = 'game'; $('game').hidden = false; }
    else { state = 'menu'; $('menu').hidden = false; }
  });
  $('sCre').onclick = () => { state = 'cre'; $('set').hidden = true; $('cre').hidden = false; $('cAdm').hidden = !isAdmin(); };
  $('cBack').onclick = () => { state = 'set'; $('cre').hidden = true; $('set').hidden = false; };
  $('cOut').onclick = () => cover(toMenu);

  $('pop').onclick = e => { if (e.target.id === 'pop') $('pop').hidden = true; };
  $('lk1').onclick = () => mode('reg');
  $('lk2').onclick = () => mode('forgot');
  $('lk3').onclick = () => mode('login');
  $('start').onclick = async () => {
    if (busy || resuming) return;
    await authReady;
    const u = fa.currentUser;
    if (u) { resuming = true; await resumeLogin(u); resuming = false; return; }
    $('iP').value = ''; mode('login'); form('a');
  };

  $('fAuth').onsubmit = async e => {
    e.preventDefault();
    let em = $('iE').value.trim().toLowerCase();
    const pw = $('iP').value, nm = $('iN').value.trim(), E = m => { $('aE').textContent = m; };
    E(''); $('aI').textContent = '';
    if (am === 'login' && !em.includes('@')) {
      const mp = JSON.parse(localStorage.getItem('cathat_names') || '{}');
      em = mp[em] || '';
      if (!em) return E('Máy này chưa biết tên đó, hãy nhập gmail một lần nhé');
    }
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em)) return E('Gmail chưa đúng');
    try {
      if (am === 'forgot') {
        await fa.sendPasswordResetEmail(em);
        $('aI').textContent = 'Nếu Gmail đã đăng ký, bạn sẽ nhận email đặt lại mật khẩu trong ít phút (xem cả mục Spam).';
        return;
      }
      if (pw.length < 6) return E('Mật khẩu cần từ 6 ký tự');
      let u;
      if (am === 'reg') {
        if (!nm) return E('Hãy nhập tên');
        if (!gender) return E('Hãy chọn giới tính');
        u = (await fa.createUserWithEmailAndPassword(em, pw)).user;
        await u.updateProfile({ displayName: nm });
        rec = { name: nm, gender, email: em, cat: '', gt: 0, money: 0, health: 100, hunger: 100 };
        await PL(u.uid).set({ ...rec, createdAt: TS() });
      } else {
        u = (await fa.signInWithEmailAndPassword(em, pw)).user;
        const s = await PL(u.uid).get();
        if (s.exists) rec = s.data();
        else {
          rec = { name: u.displayName || em.split('@')[0], gender: '', email: em, cat: '', gt: 0, money: 0, health: 100, hunger: 100 };
          await PL(u.uid).set({ ...rec, createdAt: TS() });
        }
      }
      try {
        const mp = JSON.parse(localStorage.getItem('cathat_names') || '{}');
        mp[(rec.name || '').toLowerCase()] = em;
        localStorage.setItem('cathat_names', JSON.stringify(mp));
      } catch (x) {}
      gt = rec.gt || 0; money = rec.money || 0; health = rec.health ?? 100; hunger = rec.hunger ?? 100;
      cH = rec.cH ?? 100; cF = rec.cF ?? 100; cJ = rec.cJ ?? 100;
      inv = rec.inv || {}; st = rec.st || {}; acc = st.acc || 0;
      renderHud();
      if (typeof social === 'function') social(u);
      if (!['Nam', 'Nữ'].includes(rec.gender)) {
        $('pN').value = rec.name || ''; pgn = ''; $('pE').textContent = '';
        document.querySelectorAll('#pG button').forEach(x => x.classList.remove('on'));
        form('p');
      } else rec.cat ? enter() : form('n');
    } catch (x) { E(fe(x)); }
  };

  $('fName').onsubmit = async e => {
    e.preventDefault();
    const n = $('iC').value.trim();
    if (!n) { $('cE').textContent = 'Hãy đặt tên cho mèo'; return; }
    rec.cat = n; await save(); introNext = true; enter();
  };

  document.querySelectorAll('#pG button').forEach(b => b.onclick = () => {
    pgn = b.dataset.g;
    document.querySelectorAll('#pG button').forEach(x => x.classList.toggle('on', x === b));
  });
  $('fProf').onsubmit = async e => {
    e.preventDefault();
    const n = $('pN').value.trim(), E = m => { $('pE').textContent = m; };
    if (!n) return E('Hãy nhập tên');
    if (!pgn) return E('Hãy chọn giới tính');
    try {
      await PL(fa.currentUser.uid).update({ name: n, gender: pgn });
      rec.name = n; rec.gender = pgn;
      try {
        const mp = JSON.parse(localStorage.getItem('cathat_names') || '{}');
        mp[n.toLowerCase()] = rec.email || fa.currentUser.email;
        localStorage.setItem('cathat_names', JSON.stringify(mp));
      } catch (x) {}
      try { await fa.currentUser.updateProfile({ displayName: n }); } catch (x) {}
      if (typeof pubSync === 'function') pubSync();
      rec.cat ? enter() : form('n');
    } catch (x) { E(fe(x)); }
  };

  document.querySelectorAll('#gd button').forEach(b => b.onclick = () => {
    gender = b.dataset.g;
    document.querySelectorAll('#gd button').forEach(x => x.classList.toggle('on', x === b));
  });

  $('cal').onclick = () => cover(() => { state = 'day'; $('game').hidden = true; $('day').hidden = false; v.pause(); renderDay(); });
  if ($('hDate')) $('hDate').onclick = () => $('cal').click();
  $('exit').onclick = () => cover(goMain);

  $('work').onclick = () => { $('wk').hidden = false; };
  $('wk').onclick = e => { if (e.target.id === 'wk') $('wk').hidden = true; };
  document.querySelectorAll('.job').forEach(b => b.onclick = () => doJob(JOBS[b.dataset.j]));

  $('catHit').onclick = () => openPanel('cat');
  $('shop').onclick = () => openPanel('shp');
  $('cX').onclick = closePanel;
  $('sX').onclick = closePanel;

  $('cPet').onclick = () => {
    if (visiting && typeof feedFriendCat === 'function') return feedFriendCat();
    const n = pets(); if (n >= 3) return;
    st.petDay = dayCount(); st.pets = n + 1;
    cJ = cl(cJ + 1); renderCat(); save(); toast('+1 niềm vui ♥');
  };

  // Home shop events
  $('sTabs').onclick = e => { const b = e.target.closest('.tb'); if (b) { tab = b.dataset.k; pg = 0; sel = null; qty = 1; renderShop(); } };
  $('sGrid').onclick = e => { const b = e.target.closest('.card'); if (b) { sel = ITEMS.find(i => i.id === b.dataset.i); qty = 1; renderShop(); } };
  $('qm').onclick = () => { qty = Math.max(1, qty - 1); renderShop(); };
  $('qp').onclick = () => { qty = Math.min(99, qty + 1); renderShop(); };
  $('sPrev').onclick = () => { pg = Math.max(0, pg - 1); sel = null; renderShop(); };
  $('sNext').onclick = () => { pg++; sel = null; renderShop(); };
  $('sBuy').onclick = () => {
    const s = sel, c = price(s) * qty;
    if (!s || money < c || (s.one && inv[s.id])) return;
    money -= c; inv[s.id] = (inv[s.id] || 0) + qty;
    if (s.id === 'brush') st.brush = 10;
    if (s.id === 'dumb') st.dbl = 3;
    renderHud(); renderShop(); save(); sfx('sx_coin');
    toast(s.id === 'leash' ? 'Đã mua Dây xích mèo! Nút Đi dạo đã mở khoá' : 'Đã mua ' + qty + ' × ' + s.n);
  };

  // Bag events
  $('bTabs').onclick = e => { const b = e.target.closest('.bt'); if (b) { btab = b.dataset.k; bpg = 0; bsel = null; renderBag(); } };
  $('bGrid').onclick = e => { const b = e.target.closest('.bc'); if (b) { bsel = ITEMS.find(i => i.id === b.dataset.i); bq = 1; renderBag(); } };
  $('bPop').onclick = e => {
    const d = e.target.id;
    if (d === 'bpx') { bsel = null; renderBag(); }
    else if (d === 'bqm') { bq = Math.max(1, bq - 1); renderBag(); }
    else if (d === 'bqp') { bq = Math.min(inv[bsel.id], bq + 1); renderBag(); }
    else if (d === 'bUse') useItem();
  };
  $('bPrev').onclick = () => { bpg = Math.max(0, bpg - 1); bsel = null; renderBag(); };
  $('bNext').onclick = () => { bpg++; bsel = null; renderBag(); };
  $('bX').onclick = closeBag;
  $('bag').onclick = e => { if (e.target.id === 'bag') closeBag(); };
  $('bagBtn').onclick = () => openBag('self');
  $('cUse').onclick = () => openBag('cat');

  // Sleep events
  $('sleep').onclick = () => { slN = 0; $('slp').hidden = false; slr(); };
  $('sMin').onclick = () => { slN = Math.max(0, slN - 1); slr(); };
  $('sPlus').onclick = () => { slN = Math.min(12, slN + 1); slr(); };
  $('sNo').onclick = () => { $('slp').hidden = true; };
  $('sGo').onclick = () => {
    if (!slN) return;
    const h = slN; $('slp').hidden = true;
    cover(() => {
      advance(h, true); renderHud(); save();
      if (isDay() !== curDay) toMain();
      toast('Ngủ ' + h + ' tiếng: hồi ' + Math.min(mxF(), h * 12) + ' độ no và ' + (h * 6) + ' sức khoẻ');
    });
  };

  $('intro').onclick = () => {
    if (!IS) return;
    if (IS.k < IS.t.length) { clearInterval(IS.h); IS.k = IS.t.length; $('iT').textContent = IS.t; $('iNext').hidden = false; }
    else { IS.i++; iShow(); }
  };

  // Timers
  setInterval(() => { if (state !== 'menu') save(); }, 15000);
  document.addEventListener('visibilitychange', () => { if (document.hidden && state !== 'menu') save(); });

  setInterval(() => {
    const n = performance.now(), dt = Math.min((n - lt) / 1000, 5);
    lt = n;
    if (!rec || state === 'menu') return;
    acc += dt;
    if (acc >= 600) {
      const k = Math.floor(acc / 600);
      acc -= k * 600;
      hunger = Math.max(0, hunger - k);
      cF = Math.max(0, cF - k);
      renderHud();
      if (state === 'cat') renderCat();
      if (!$('bag').hidden) renderBag();
    }
    st.acc = Math.floor(acc);
  }, 1000);

  setInterval(chkEnd, 400);
  setInterval(() => {
    if (state !== 'cat' || $('cat').hidden) {
      bubT = 0; ['bbA', 'bbB'].forEach(i => $(i).hidden = true);
      return;
    }
    if (++bubT >= 60) { bubT = 0; bubble(); }
  }, 1000);

  tr.src = vid('trans');
  renderHud();
}
