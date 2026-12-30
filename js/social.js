// ===== FRIENDS, CHAT, HOUSE VISITING & ADMIN PANEL =====
let myAv = '', AVC = {}, me = null, FR = { fr: [], rq: [], out: [], ch: [] }, PR = {}, unsubs = [];
let fTab = 'list', fCur = null, fBack = 'list', fQ = '', ALL = null, ftk = 0, vUnsub = null, chatUn = null;
let rcd = null, tm0 = null, myThumb = '', chatLim = 60, idW = 5, CHD = [], RCID = null, lpD = false;

const pid = (a, b) => a < b ? a + '_' + b : b + '_' + a;
const DEF = 'data:image/svg+xml,' + encodeURIComponent("<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 10 10'><rect width='10' height='10' fill='#efe6cf'/><circle cx='5' cy='3.7' r='1.9' fill='#fff' stroke='#c9b88e' stroke-width='.2'/><path d='M1.6 10a3.4 3.4 0 016.8 0z' fill='#fff' stroke='#c9b88e' stroke-width='.2'/></svg>");
const dayAt = g => { const h = ((360 + g) % 1440) / 60; return h >= 5 && h < 18; };
const tmf = t => { const d = t && t.toDate ? t.toDate() : null; return d ? p2(d.getHours()) + ':' + p2(d.getMinutes()) : ''; };
const fmtId = n => n == null ? '—' : String(n).padStart(Math.max(5, idW), '0');

const rd = f => new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = no; r.readAsDataURL(f); });
async function shrink(f, max, q) {
  const u = await rd(f), im = await new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = u; });
  const k = Math.min(1, max / Math.max(im.width, im.height)), c = document.createElement('canvas');
  c.width = Math.max(1, Math.round(im.width * k)); c.height = Math.max(1, Math.round(im.height * k));
  const x = c.getContext('2d'); x.fillStyle = '#efe6cf'; x.fillRect(0, 0, c.width, c.height); x.drawImage(im, 0, 0, c.width, c.height);
  return c.toDataURL('image/jpeg', q);
}

async function getP(u, force) {
  if (!force && PR[u] && Date.now() - PR[u].t < 60000) return PR[u].d;
  try { const s = await fs.doc('cathat_profiles/' + u).get(), d = s.exists ? s.data() : null; PR[u] = { d, t: Date.now() }; return d; }
  catch (e) { return null; }
}

async function pubSync() {
  if (!me || !rec) return;
  try {
    await fs.doc('cathat_profiles/' + me).set({
      name: rec.name || '', gender: rec.gender || '', cat: rec.cat || '',
      days: dayCount(), gt: Math.round(gt * 100) / 100, cH, cF, cJ, eq: (st && st.eq) || '', at: TS()
    }, { merge: true });
  } catch (e) { console.warn(e); }
}

async function ensureId() {
  const pr = fs.doc('cathat_profiles/' + me), c = fs.doc('cathat_meta/counter');
  try {
    await fs.runTransaction(async tx => {
      const ps = await tx.get(pr); if (ps.exists && ps.data().num) return;
      const cs = await tx.get(c), n = (cs.exists ? cs.data().n : 0) + 1;
      tx.set(c, { n }); tx.set(pr, { num: n }, { merge: true });
    });
    PR = {};
  } catch (e) { console.warn(e); }
  try { const s = await fs.doc('cathat_meta/counter').get(); if (s.exists) idW = String(s.data().n).length; } catch (e) {}
}

const hAv = () => { const e = $('hAv'), s = myAv || myThumb; e.hidden = !s; if (s) e.src = s; };
const mkThumb = d => new Promise(ok => {
  const i = new Image();
  i.onload = () => {
    const k = Math.min(1, 64 / Math.max(i.width, i.height)), c = document.createElement('canvas');
    c.width = Math.max(1, Math.round(i.width * k)); c.height = Math.max(1, Math.round(i.height * k));
    const x = c.getContext('2d'); x.fillStyle = '#efe6cf'; x.fillRect(0, 0, c.width, c.height); x.drawImage(i, 0, 0, c.width, c.height);
    ok(c.toDataURL('image/jpeg', .7));
  };
  i.onerror = () => ok('');
  i.src = d;
});

async function getAv(u, force) {
  if (!force && AVC[u]) return AVC[u];
  try { const s = await fs.doc('cathat_avatars/' + u).get(); if (s.exists) return AVC[u] = s.data().data; } catch (e) {}
  return null;
}
async function upAv() {
  const L = [...document.querySelectorAll('#fBody img.p[data-g]')].slice(0, 12);
  for (const e of L) { const d = await getAv(e.dataset.g); if (d && e.isConnected) e.src = d; }
}

async function social(u) {
  me = u.uid; unsubs.forEach(f => f()); unsubs = [];
  const C = c => fs.collection(c), er = e => console.warn(e);
  unsubs.push(C('cathat_pairs').where('members', 'array-contains', me).onSnapshot(s => { FR.fr = s.docs.map(d => d.data().members.find(m => m !== me)); fRender(); }, er));
  unsubs.push(C('cathat_reqs').where('to', '==', me).onSnapshot(s => { FR.rq = s.docs.map(d => d.data()); $('fTabs').children[2].classList.toggle('dot', !!FR.rq.length); fRender(); }, er));
  unsubs.push(C('cathat_reqs').where('from', '==', me).onSnapshot(s => { FR.out = s.docs.map(d => d.data().to); fRender(); }, er));
  unsubs.push(C('cathat_chats').where('members', 'array-contains', me).onSnapshot(s => { FR.ch = s.docs.map(d => ({ id: d.id, ...d.data() })); fRender(); }, er));
  unsubs.push(C('cathat_feeds').where('to', '==', me).onSnapshot(s => {
    let n = 0;
    s.docs.forEach(d => {
      const x = d.data(), t = x.ts && x.ts.toMillis();
      st.fd = st.fd || {};
      if (t && t > (st.fd[x.from] || 0)) { st.fd[x.from] = t; cF = cl(cF + 10); n++; }
    });
    if (n) { toast('Có bạn cho mèo ăn! +' + 10 * n + ' độ no'); renderHud(); save(); }
  }, er));
  unsubs.push(fs.doc('cathat_gifts/' + me).onSnapshot(s => { if (s.exists) claimGift(); }, er));
  const p = await getP(me, 1); myThumb = p && p.thumb || '';
  {
    const d = await getAv(me, 1);
    if (d) {
      myAv = d; const gif = /^data:image\/gif/.test(d);
      if (!p || p.hasAv !== (gif ? 'gif' : true)) {
        const th = await mkThumb(d);
        if (th) { myThumb = th; fs.doc('cathat_profiles/' + me).set({ thumb: th, hasAv: gif ? 'gif' : true }, { merge: true }).catch(() => {}); PR = {}; }
      }
    }
  }
  hAv(); pubSync().then(ensureId);
}

const av = (p, u) => `<div class="av"><img class="p"${u && p && p.hasAv ? ` data-g="${u}"` : ''} src="${p && p.thumb ? p.thumb : DEF}" alt=""><i class="f"></i></div>`;
const row = (u, p, b) => {
  const dc = p && p.days != null ? p.days : 0, gd = gdate(dc);
  return `<div class="row"><div class="avw" data-a="view" data-u="${u}">${av(p, u)}</div><div class="rn" data-a="view" data-u="${u}"><b>${esc(p && p.name || 'Người chơi')}</b><small>Ngày ${gd.getUTCDate()}/${gd.getUTCMonth() + 1} · Đã chơi ${dc} ngày</small></div>${b}</div>`;
};
const prof = (p, self, acts) => {
  const dc = p && p.days != null ? p.days : 0, gd = gdate(dc);
  return `<div class="pf"><div class="pa"><div class="av big"><img class="p" src="${p && p.thumb ? p.thumb : DEF}" alt=""><i class="f"></i></div>${self ? '<button class="lk2" data-a="chav">thay đổi avata</button>' : ''}<div class="uid">id:${fmtId(p && p.num)}</div>${acts || ''}</div><div class="pi"><p><b>Tên:</b> ${esc(p && p.name)}</p><p id="gnp"><b>Giới tính:</b> ${esc(p && p.gender || '—')}${self && isAdmin() ? ' <button class="lk2" data-a="egen">thay đổi</button>' : ''}</p><p><b>Tên mèo:</b> ${esc(p && p.cat || '—')}</p><p><b>Ngày trong game:</b> ${gd.getUTCDate()}/${gd.getUTCMonth() + 1}/${gd.getUTCFullYear()} (Đã chơi ${dc} ngày)</p><p><b>Mô tả:</b> ${self ? '<button class="lk2" data-a="edesc">thay đổi</button>' : ''}</p><div class="desc" id="dsc">${esc(p && p.desc || 'Chưa có mô tả')}</div></div></div>`;
};

const bub = m => {
  const ok = re => typeof m.data === 'string' && re.test(m.data);
  let c;
  if (m.kind === 'text') c = esc(m.text);
  else if (m.kind === 'img' || m.kind === 'gif') c = ok(/^data:image\/(png|jpeg|gif|webp);base64,/) ? `<img src="${m.data}" alt="">` : '[ảnh lỗi]';
  else if (m.kind === 'voice') c = ok(/^data:audio\//) ? `<audio controls src="${m.data}"></audio>` : '[ghi âm lỗi]';
  else c = ok(/^data:(?!text\/html|image\/svg)[\w\/+.;=-]+base64,/) ? `<a href="${m.data}" download="${esc(m.name)}">📎 ${esc(m.name)} (${Math.ceil((m.size || 0) / 1024)} KB)</a>` : '[tệp lỗi]';
  return `<div class="m${m.from === me ? ' me' : ''}"${m.from === me && m.id ? ` data-id="${m.id}"` : ''}>${c}</div>`;
};

function fixScroll(el) {
  if (!el || el._fx) return;
  el._fx = 1; let y0 = 0, s0 = 0, man = false;
  el.addEventListener('touchstart', e => { y0 = e.touches[0].clientY; s0 = el.scrollTop; man = false; }, { passive: true });
  el.addEventListener('touchmove', e => {
    const d = y0 - e.touches[0].clientY; if (Math.abs(d) < 8) return;
    if (man) { el.scrollTop = s0 + d; return; }
    requestAnimationFrame(() => { if (el.scrollTop === s0 && el.scrollHeight > el.clientHeight) man = true; });
  }, { passive: true });
}

function chatSub(more) {
  chatUn && chatUn(); let first = true;
  chatUn = fs.collection('cathat_chats/' + pid(me, fCur.u) + '/msgs').orderBy('ts').limitToLast(chatLim).onSnapshot(s => {
    const M = $('msgs'); if (!M) return;
    CHD = s.docs.map(d => ({ id: d.id, ...d.data() }));
    const h = M.scrollHeight, sc = M.scrollTop, nb = h - sc - M.clientHeight < 80;
    M.innerHTML = (s.docs.length >= chatLim ? '<button class="lk2" data-a="older">Xem tin cũ hơn</button>' : '') + s.docs.map(d => bub({ ...d.data(), id: d.id })).join('');
    if (first && !more) M.scrollTop = M.scrollHeight;
    else if (first && more) M.scrollTop = M.scrollHeight - h + sc;
    else if (nb) M.scrollTop = M.scrollHeight;
    else M.scrollTop = sc;
    first = false;
  }, e => console.warn(e));
}

async function fSearch() {
  if (!ALL) {
    try { const s = await fs.collection('cathat_profiles').orderBy('name').limit(200).get(); ALL = s.docs.map(d => ({ u: d.id, ...d.data() })); }
    catch (e) { ALL = []; }
  }
  if (fTab !== 'search' || !$('qList')) return;
  const q = fQ.trim().toLowerCase(), L = ALL.filter(p => p.u !== me && (!q || (p.name || '').toLowerCase().includes(q)));
  $('qList').innerHTML = L.map(p => row(p.u, p, FR.fr.includes(p.u) ? '<small class="tag">Bạn bè</small>' : FR.out.includes(p.u) ? '<small class="tag">Đã gửi</small>' : `<button class="ib add" data-a="add" data-u="${p.u}" aria-label="Kết bạn">+</button>`)).join('') || '<p class="emp">Không tìm thấy ai</p>';
  upAv();
}

async function fRender(force) {
  const fw = $('fr'); if (fw.hidden) return;
  if (fTab === 'chat' && !force) return;
  if (fTab !== 'chat' && chatUn) { chatUn(); chatUn = null; }
  const k = ++ftk, t = fTab, B = $('fBody'); B.classList.toggle('chat', t === 'chat');
  document.querySelectorAll('.ft').forEach(b => b.classList.toggle('on', b.dataset.t === t || (t === 'view' && b.dataset.t === fBack)));
  $('fTitle').textContent = { list: 'Bạn bè', search: 'Tìm kiếm', req: 'Lời mời kết bạn', me: 'Hồ sơ của bạn', mail: 'Tin nhắn', chat: (fCur && fCur.name) || 'Trò chuyện', view: 'Hồ sơ', conf: 'Xoá bạn' }[t] || '';
  if (t === 'list') {
    const ps = await Promise.all(FR.fr.map(u => getP(u))); if (k !== ftk) return;
    B.innerHTML = FR.fr.map((u, i) => row(u, ps[i], `<button class="ib mail" data-a="chat" data-u="${u}" aria-label="Nhắn tin"></button><button class="ib del" data-a="conf" data-u="${u}" aria-label="Xoá bạn"></button>`)).join('') || '<p class="emp">Chưa có bạn nào. Vào tab 🔍 để tìm người chơi nhé!</p>';
    upAv();
  } else if (t === 'search') {
    B.innerHTML = `<div class="sbox"><input id="qIn" placeholder="Nhập tên người chơi..." maxlength="30" value="${esc(fQ)}"></div><div id="qList"></div>`;
    ALL = null; fSearch(k);
  } else if (t === 'req') {
    const ps = await Promise.all(FR.rq.map(r => getP(r.from))); if (k !== ftk) return;
    B.innerHTML = FR.rq.map((r, i) => row(r.from, ps[i] || { name: r.fromName }, `<button class="ib ok" data-a="acc" data-u="${r.from}" aria-label="Đồng ý">✓</button><button class="ib no" data-a="rej" data-u="${r.from}" aria-label="Xoá lời mời"></button>`)).join('') || '<p class="emp">Không có lời mời nào</p>';
    upAv();
  } else if (t === 'me' || t === 'view') {
    const u = t === 'me' ? me : fCur.u, p = await getP(u, 1); if (k !== ftk) return;
    const isF = FR.fr.includes(u), sent = FR.out.includes(u), inc = FR.rq.some(r => r.from === u);
    const vb = (isAdmin() && !isF && u !== me) ? '<div class="acts"><button class="pb" data-a="visit">Thăm nhà</button></div>' : '';
    const acts2 = u === me ? '' : isF ? `<div class="acts"><button class="pb" data-a="visit">Thăm nhà</button><button class="pb alt" data-a="chat" data-u="${u}">Nhắn tin</button></div>` : inc ? '<p class="tag">Người này đã gửi lời mời cho bạn (xem tab lời mời)</p>' : sent ? '<p class="tag">Đã gửi lời mời kết bạn</p>' : '<div class="acts"><button class="pb" data-a="add">Kết bạn</button></div>';
    B.innerHTML = (t === 'view' ? '<button class="pb bk" data-a="back">← Quay lại</button>' : '') + prof(p, u === me, vb + acts2);
    fs.doc('cathat_avatars/' + u).get().then(s => { const i = document.querySelector('#fBody .av.big .p'); if (s.exists && i && k === ftk) i.src = s.data().data; }).catch(() => {});
  } else if (t === 'conf') {
    const p = await getP(fCur.u); if (k !== ftk) return;
    B.innerHTML = `<div class="cf"><p>Bạn có chấp nhận xoá <b>${esc(p && p.name || '')}</b>?</p><button class="pb" data-a="yes">Chấp nhận</button><button class="pb alt" data-a="no">Thôi</button></div>`;
  } else if (t === 'mail') {
    const L = [...FR.ch].sort((a, b) => ((b.lastTs && b.lastTs.toMillis && b.lastTs.toMillis()) || 0) - ((a.lastTs && a.lastTs.toMillis && a.lastTs.toMillis()) || 0));
    const us = L.map(c => c.members.find(m => m !== me)), ps = await Promise.all(us.map(u => getP(u))); if (k !== ftk) return;
    B.innerHTML = L.map((c, i) => `<div class="row" data-a="chat" data-u="${us[i]}">${av(ps[i], us[i])}<div class="rn"><b>${esc(ps[i] && ps[i].name || '')}</b><small>${c.lastFrom === me ? 'Bạn: ' : ''}${esc(c.last || '')}</small></div><small>${tmf(c.lastTs)}</small></div>`).join('') || '<p class="emp">Chưa có tin nhắn nào</p>';
    upAv();
  } else if (t === 'chat') {
    B.innerHTML = '<div class="msgs" id="msgs"></div><div class="cbar"><button class="cb2" data-a="file" aria-label="Gửi file">+</button><button class="cb2" data-a="img" aria-label="Gửi ảnh">🖼</button><button class="cb2" id="mic" data-a="mic" aria-label="Ghi âm">🎤</button><input id="cIn" placeholder="Aa" maxlength="1000"><button class="cb2" data-a="send" aria-label="Gửi">➤</button></div>';
    chatLim = 60; chatSub(false); fixScroll($('msgs'));
  }
}

const fOpen = () => { $('fr').hidden = false; fTab = 'list'; fRender(1); };
const fClose = () => { $('fr').hidden = true; $('rcl').hidden = true; if (chatUn) { chatUn(); chatUn = null; } };
const nav = (t, c) => { if (!['view', 'chat', 'conf'].includes(fTab)) fBack = fTab; fCur = c; fTab = t; fRender(1); };

async function sendT() { const vv = $('cIn').value.trim(); if (!vv) return; $('cIn').value = ''; send('text', { text: vv }); }
async function send(kind, o) {
  const u = fCur.u, pv = { text: o.text, img: '[Ảnh]', gif: '[GIF]', voice: '[Ghi âm]', file: '[Tệp] ' + (o.name || '') }[kind] || '';
  try {
    const b = fs.batch(), cr = fs.doc('cathat_chats/' + pid(me, u));
    b.set(cr, { members: [me, u].sort(), last: pv.slice(0, 80), lastTs: TS(), lastFrom: me }, { merge: true });
    b.set(cr.collection('msgs').doc(), { from: me, kind, ts: TS(), ...o });
    await b.commit();
  } catch (e) { console.warn(e); toast('Không gửi được (quá lớn hoặc không còn là bạn)'); }
}

async function mic() {
  if (rcd) { rcd.stop(); return; }
  try {
    const s = await navigator.mediaDevices.getUserMedia({ audio: true }), ch = [], r = new MediaRecorder(s, { audioBitsPerSecond: 24000 });
    rcd = r; r.ondataavailable = e => ch.push(e.data);
    r.onstop = async () => {
      s.getTracks().forEach(t => t.stop()); clearTimeout(tm0); rcd = null;
      const m = $('mic'); m && m.classList.remove('rec');
      const bl = new Blob(ch, { type: r.mimeType || 'audio/mp4' });
      if (bl.size > 600000) return toast('Ghi âm quá dài');
      send('voice', { data: await rd(bl) });
    };
    r.start(); $('mic').classList.add('rec'); tm0 = setTimeout(() => rcd && rcd.stop(), 30000);
  } catch (e) { toast('Không mở được micro'); }
}

async function visit(u) {
  const p = await getP(u, 1); if (!p) return toast('Không vào được nhà bạn');
  fClose();
  cover(() => {
    visiting = { u, p: { ...p } };
    hideAll(); state = 'game'; $('game').hidden = false; $('game').classList.add('visit');
    $('vBan').textContent = 'Nhà của ' + (p.name || 'bạn');
    const sc = pick(dayAt(p.gt || 0) ? DAY : NIGHT, lastScene);
    lastScene = sc; show(sc); placeCat(sc); renderHud();
    vUnsub && vUnsub();
    vUnsub = fs.doc('cathat_profiles/' + u).onSnapshot(s => {
      if (visiting && s.exists) { visiting.p = s.data(); renderHud(); if (state === 'cat') renderCat(); }
    });
  });
}

async function feedFriendCat() {
  const vv = visiting;
  if (!vv || Date.now() - ((st.lf || {})[vv.u] || 0) < 288e5) return;
  try {
    await fs.doc('cathat_feeds/' + vv.u + '_' + me).set({ from: me, to: vv.u, ts: TS() });
    st.lf = st.lf || {}; st.lf[vv.u] = Date.now();
    vv.p.cF = Math.min(100, (vv.p.cF ?? 100) + 10);
    renderCat(); save(); toast('Đã cho mèo ' + (vv.p.cat || '') + ' ăn: +10 độ no');
  } catch (e) { toast('Chưa cho ăn được (cần đủ 8 tiếng và là bạn bè)'); }
}

async function logout() {
  await save();
  try { await fa.signOut(); } catch (e) {}
  unsubs.forEach(f => f()); unsubs = [];
  if (chatUn) { chatUn(); chatUn = null; }
  vUnsub && vUnsub(); vUnsub = null; fClose();
  me = null; rec = null; visiting = null; myThumb = ''; myAv = ''; AVC = {}; PR = {}; lastSig = '';
  gt = 0; money = 0; health = 100; hunger = 100; cH = 100; cF = 100; cJ = 100; inv = {}; st = {}; acc = 0;
  $('hAv').hidden = true; $('game').classList.remove('visit'); renderHud(); toMenu();
}

const pvw = m => ({ text: m.text || '', img: '[Ảnh]', gif: '[GIF]', voice: '[Ghi âm]', file: '[Tệp] ' + (m.name || '') }[m.kind] || '');
async function recall(id) {
  if (!fCur) return;
  const cr = fs.doc('cathat_chats/' + pid(me, fCur.u)), i = CHD.findIndex(d => d.id === id);
  try {
    const b = fs.batch(); b.delete(cr.collection('msgs').doc(id));
    if (i >= 0 && i === CHD.length - 1) {
      const q = CHD[i - 1];
      b.update(cr, q ? { last: pvw(q).slice(0, 80), lastTs: q.ts || TS(), lastFrom: q.from } : { last: '', lastFrom: me });
    }
    await b.commit(); toast('Đã thu hồi tin nhắn');
  } catch (e) { console.warn(e); toast('Không thu hồi được'); }
}

// Admin Panel
let admOn = false, admT = 0, admName = '', claiming = false;
try { admOn = localStorage.getItem('cathat_adm') === '1'; } catch (e) {}

async function findAcc(q) {
  q = q.trim().toLowerCase();
  const s = await fs.collection('cathat_profiles').orderBy('name').limit(500).get();
  let hit = null;
  s.docs.forEach(d => {
    const p = d.data();
    if (!hit && ((p.name || '').toLowerCase() === q || (/^\d+$/.test(q) && p.num === +q))) hit = { u: d.id, name: p.name };
  });
  return hit;
}

async function claimGift() {
  if (claiming || !me || !rec) return;
  claiming = true;
  try {
    let a = 0;
    await fs.runTransaction(async tx => {
      a = 0;
      const g = fs.doc('cathat_gifts/' + me), s = await tx.get(g);
      if (!s.exists) return;
      a = s.data().amount;
      const pl = PL(me), p = await tx.get(pl);
      tx.update(pl, { money: Math.min(isAdmin() ? MAXA : MAXM, ((p.data() || {}).money || 0) + a) });
      tx.delete(g);
    });
    if (a) { money += a; capM(); renderHud(); lastSig = ''; save(); toast('Bạn đã được admin tặng: ' + a); }
  } catch (e) { console.warn(e); }
  claiming = false;
}

function initSocial() {
  fixScroll($('fBody'));
  $('avatar').onclick = fOpen;
  $('fX').onclick = fClose;
  $('fr').onclick = e => { if (e.target.id === 'fr') fClose(); };
  $('fM').onclick = () => { fTab = 'mail'; fRender(1); };
  $('fTabs').onclick = e => { const b = e.target.closest('.ft'); if (b) { fTab = b.dataset.t; fRender(1); } };
  $('fBody').addEventListener('input', e => { if (e.target.id === 'qIn') { fQ = e.target.value; fSearch(); } });
  $('fBody').addEventListener('keydown', e => { if (e.target.id === 'cIn' && e.key === 'Enter') { e.preventDefault(); sendT(); } });

  $('chIn').onchange = async e => {
    const f = e.target.files[0]; e.target.value = ''; if (!f || !fCur) return;
    try {
      if (f.type === 'image/gif') { if (f.size > 600000) return toast('GIF quá lớn (tối đa 600 KB)'); send('gif', { data: await rd(f) }); }
      else send('img', { data: await shrink(f, 900, .7) });
    } catch (x) { toast('Không gửi được ảnh'); }
  };
  $('flIn').onchange = async e => {
    const f = e.target.files[0]; e.target.value = ''; if (!f || !fCur) return;
    if (f.size > 600000) return toast('File quá lớn (tối đa 600 KB)');
    send('file', { data: await rd(f), name: f.name.slice(0, 100), size: f.size });
  };
  $('avIn').onchange = async e => {
    const f = e.target.files[0]; e.target.value = ''; if (!f) return;
    try {
      const gif = f.type === 'image/gif';
      if (gif && f.size > 250000) return toast('GIF quá lớn (tối đa 250 KB)');
      const full = gif ? await rd(f) : await shrink(f, 320, .8), th = await shrink(f, 64, .7);
      await fs.doc('cathat_avatars/' + me).set({ data: full, type: gif ? 'gif' : 'img' });
      await fs.doc('cathat_profiles/' + me).set({ thumb: th, hasAv: gif ? 'gif' : true }, { merge: true });
      myThumb = th; myAv = full; AVC[me] = full; PR = {}; hAv(); toast('Đã đổi avatar'); fRender(1);
    } catch (x) { toast('Không đổi được avatar'); }
  };

  $('fBody').onclick = async e => {
    const b = e.target.closest('[data-a]'); if (!b) return;
    const a = b.dataset.a, u = b.dataset.u;
    if (a === 'view') nav('view', { u });
    else if (a === 'chat') { const p = await getP(u); nav('chat', { u, name: p && p.name || '' }); }
    else if (a === 'conf') nav('conf', { u });
    else if (a === 'yes') { try { await fs.doc('cathat_pairs/' + pid(me, fCur.u)).delete(); } catch (x) { toast('Không xoá được'); } fTab = 'list'; fRender(1); }
    else if (a === 'no') { fTab = 'list'; fRender(1); }
    else if (a === 'add') { const t = u || fCur.u; try { await fs.doc('cathat_reqs/' + me + '_' + t).set({ from: me, to: t, fromName: rec.name || '', ts: TS() }); toast('Đã gửi lời mời kết bạn'); } catch (x) { toast('Không gửi được lời mời'); } }
    else if (a === 'acc') { try { const w = fs.batch(); w.set(fs.doc('cathat_pairs/' + pid(me, u)), { members: [me, u].sort(), ts: TS() }); w.delete(fs.doc('cathat_reqs/' + u + '_' + me)); await w.commit(); toast('Đã kết bạn!'); } catch (x) { toast('Không chấp nhận được'); } }
    else if (a === 'rej') { try { await fs.doc('cathat_reqs/' + u + '_' + me).delete(); } catch (x) {} }
    else if (a === 'visit') visit(fCur.u);
    else if (a === 'back') { fTab = fBack || 'list'; fRender(1); }
    else if (a === 'chav') $('avIn').click();
    else if (a === 'edesc') { const p = await getP(me); $('dsc').outerHTML = '<textarea id="dIn" maxlength="300">' + esc(p && p.desc || '') + '</textarea><div class="acts"><button class="pb" data-a="sdesc">Lưu</button></div>'; }
    else if (a === 'sdesc') { try { await fs.doc('cathat_profiles/' + me).set({ desc: $('dIn').value.trim().slice(0, 300) }, { merge: true }); PR = {}; toast('Đã lưu mô tả'); } catch (x) { toast('Không lưu được'); } fRender(1); }
    else if (a === 'egen') { if (!isAdmin()) return; $('gnp').innerHTML = '<b>Giới tính:</b> <button class="lk2" data-a="sgen" data-g="Nam">Nam</button> · <button class="lk2" data-a="sgen" data-g="Nữ">Nữ</button>'; }
    else if (a === 'sgen') {
      if (!isAdmin()) return; const g = b.dataset.g; if (g !== 'Nam' && g !== 'Nữ') return;
      try { await PL(me).update({ gender: g }); await fs.doc('cathat_profiles/' + me).set({ gender: g }, { merge: true }); rec.gender = g; PR = {}; toast('Đã đổi giới tính: ' + g); }
      catch (x) { toast('Không đổi được giới tính'); }
      fRender(1);
    } else if (a === 'older') { chatLim += 60; chatSub(true); }
    else if (a === 'file') $('flIn').click();
    else if (a === 'img') $('chIn').click();
    else if (a === 'mic') mic();
    else if (a === 'send') sendT();
  };

  $('back').onclick = () => cover(() => { vUnsub && vUnsub(); vUnsub = null; visiting = null; $('game').classList.remove('visit'); goMain(); });
  $('sLog').onclick = () => cover(logout);

  // Recall long press
  const B = $('fBody'); let t = null, x0 = 0, y0 = 0; const clr = () => { clearTimeout(t); t = null; };
  B.addEventListener('pointerdown', e => { const m = e.target.closest('.m.me[data-id]'); if (!m || fTab !== 'chat') return; x0 = e.clientX; y0 = e.clientY; clr(); t = setTimeout(() => { t = null; lpD = true; RCID = m.dataset.id; $('rcl').hidden = false; }, 550); });
  B.addEventListener('pointermove', e => { if (t && Math.hypot(e.clientX - x0, e.clientY - y0) > 10) clr(); });
  ['pointerup', 'pointercancel', 'pointerleave'].forEach(n => B.addEventListener(n, clr));
  B.addEventListener('pointerup', () => setTimeout(() => { lpD = false; }, 350));
  B.addEventListener('click', e => { if (lpD) { lpD = false; e.preventDefault(); e.stopPropagation(); } }, true);
  B.addEventListener('contextmenu', e => { if (e.target.closest('.m.me')) e.preventDefault(); });
  $('rcY').onclick = () => { $('rcl').hidden = true; if (RCID) recall(RCID); RCID = null; };
  $('rcN').onclick = () => { $('rcl').hidden = true; RCID = null; };

  // Admin draggable button & controls
  try { const p = JSON.parse(localStorage.getItem('cathat_admpos') || 'null'); if (p) { $('admBtn').style.left = p[0] + '%'; $('admBtn').style.top = p[1] + '%'; } } catch (e) {}
  setInterval(() => { const sh = isAdmin() && admOn && state === 'game'; $('admBtn').hidden = !sh; if (!sh) $('adm').hidden = true; }, 400);
  {
    const b = $('admBtn'), sg = $('stage'); let d = null;
    b.addEventListener('pointerdown', e => { d = { x: e.clientX, y: e.clientY, l: b.offsetLeft, t: b.offsetTop, m: false }; try { b.setPointerCapture(e.pointerId); } catch (x) {} });
    b.addEventListener('pointermove', e => {
      if (!d) return; const dx = e.clientX - d.x, dy = e.clientY - d.y;
      if (!d.m && Math.hypot(dx, dy) > 6) d.m = true;
      if (d.m) { const W = sg.clientWidth, H = sg.clientHeight; b.style.left = Math.max(0, Math.min(W - b.offsetWidth, d.l + dx)) / W * 100 + '%'; b.style.top = Math.max(0, Math.min(H - b.offsetHeight, d.t + dy)) / H * 100 + '%'; }
    });
    b.addEventListener('pointerup', () => {
      if (!d) return;
      if (d.m) { try { localStorage.setItem('cathat_admpos', JSON.stringify([parseFloat(b.style.left), parseFloat(b.style.top)])); } catch (e) {} }
      else $('adm').hidden = !$('adm').hidden;
      d = null;
    });
    b.addEventListener('pointercancel', () => { d = null; });
  }
  const admR = () => { $('aNum').textContent = admT; };
  $('aMin').onclick = () => { admT = Math.max(-999, admT - 1); admR(); };
  $('aPlus').onclick = () => { admT = Math.min(999, admT + 1); admR(); };
  $('aNameB').onclick = () => { const vv = prompt('Nhập tên tài khoản trong server (hoặc id):', admName); if (vv !== null) { admName = vv.trim(); $('aNameT').textContent = admName || 'tên tk:'; } };
  $('aSave').onclick = () => { if (!isAdmin()) return; introNext = true; $('adm').hidden = true; cover(toMenu); };
  $('aApply').onclick = async () => {
    if (!isAdmin()) return;
    const mon = Math.min(MAXA, parseInt($('aMon').value.replace(/\D/g, '')) || 0);
    const amt = Math.min(1e9, parseInt($('aAmt').value.replace(/\D/g, '')) || 0), out = [];
    if (admT) { gt = Math.max(0, gt + admT * 60); out.push('thời gian ' + (admT > 0 ? '+' : '') + admT + ' giờ'); admT = 0; admR(); if (isDay() !== curDay) toMain(); }
    if (mon > 0) { money += mon; capM(); out.push('+' + mon + ' tiền'); $('aMon').value = ''; }
    if (admName && amt > 0) {
      try {
        const a = await findAcc(admName);
        if (!a) out.push('không tìm thấy "' + admName + '"');
        else if (a.u === me) { money += amt; capM(); out.push('+' + amt + ' tiền cho bạn'); }
        else { await fs.runTransaction(async tx => { const g = fs.doc('cathat_gifts/' + a.u), s = await tx.get(g); tx.set(g, { amount: Math.min(1e9, (s.exists ? s.data().amount : 0) + amt), ts: TS() }); }); out.push('đã tặng ' + a.name + ' ' + amt); }
        $('aAmt').value = '';
      } catch (e) { console.warn(e); out.push('tặng thất bại (kiểm tra rules)'); }
    }
    renderHud(); lastSig = ''; save(); toast(out.length ? out.join(' · ') : 'Chưa có lệnh nào');
  };
  $('cAdm').onclick = () => {
    if (!isAdmin()) return;
    admOn = !admOn; try { localStorage.setItem('cathat_adm', admOn ? '1' : '0'); } catch (e) {}
    toast(admOn ? 'Đã bật nút admin ở màn hình chính' : 'Đã tắt nút admin');
    if (admOn && from === 'game') cover(() => { hideAll(); state = 'game'; $('game').hidden = false; });
  };
}
