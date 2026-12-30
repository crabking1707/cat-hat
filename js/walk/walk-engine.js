// ===== 2.5D ISOMETRIC OPEN-WORLD WALK ENGINE =====
window.WK = null;

const wnm = () => (rec && rec.cat) || 'Mèo';
const WJ = { on: false, pid: null, x: 0, y: 0 };
const WKEYS = { l: 0, r: 0, u: 0, d: 0, shift: 0, act: 0 };

function clearMgTimers() {
  if (!WK) return;
  if (WK.r2) { cancelAnimationFrame(WK.r2); WK.r2 = 0; }
  if (WK.ty) { clearInterval(WK.ty); clearTimeout(WK.ty); WK.ty = 0; }
  if (WK.mgIv && WK.mgIv.length) {
    for (const id of WK.mgIv) clearInterval(id);
    WK.mgIv.length = 0;
  }
  if (WK.mgTo && WK.mgTo.length) {
    for (const id of WK.mgTo) clearTimeout(id);
    WK.mgTo.length = 0;
  }
  if (WK.mgClean && WK.mgClean.length) {
    for (const fn of WK.mgClean) { try { fn(); } catch (x) {} }
    WK.mgClean.length = 0;
  }
}

function mgInterval(fn, ms) {
  const id = setInterval(fn, ms);
  if (WK) {
    if (!WK.mgIv) WK.mgIv = [];
    WK.mgIv.push(id);
  }
  return id;
}

function mgTimeout(fn, ms) {
  const id = setTimeout(fn, ms);
  if (WK) {
    if (!WK.mgTo) WK.mgTo = [];
    WK.mgTo.push(id);
  }
  return id;
}

function mgListen(target, evName, fn, opts) {
  target.addEventListener(evName, fn, opts);
  if (WK) {
    if (!WK.mgClean) WK.mgClean = [];
    WK.mgClean.push(() => target.removeEventListener(evName, fn, opts));
  }
}

function panel(html, handlers) {
  const p = $('wlPanel');
  clearMgTimers();
  p.innerHTML = html;
  p.hidden = false;
  if (WK) {
    WK.modal = true;
    WK.h = handlers || {};
    WK.vx = 0; WK.vy = 0;
  }
}

function unpanel() {
  const p = $('wlPanel');
  clearMgTimers();
  p.hidden = true;
  p.innerHTML = '';
  if (WK) {
    WK.modal = false;
    WK.h = {};
  }
}

function tip(t, ms = 3200) {
  const e = $('wlTip');
  if (!e) return;
  e.textContent = t;
  e.hidden = false;
  clearTimeout(tip.t);
  tip.t = setTimeout(() => e.hidden = true, ms);
}

function titleBanner(a, b) {
  const e = $('wlTitle');
  if (!e) return;
  e.innerHTML = a + (b ? `<small>${b}</small>` : '');
  e.classList.add('on');
  clearTimeout(titleBanner.t);
  titleBanner.t = setTimeout(() => e.classList.remove('on'), 2400);
}

function flt(text, wx, wy, cls = '') {
  if (!WK) return;
  const d = document.createElement('div');
  d.className = 'wlfl' + (cls ? ' ' + cls : '');
  d.textContent = text;
  d.style.left = wx + '%';
  d.style.top = (wy * 0.5625) + 'cqw';
  $('wlEnt').appendChild(d);
  setTimeout(() => d.remove(), 1150);
}

function openWalk() {
  if (visiting || busy) return;
  if (!(inv.leash > 0)) return toast('Cần mua "Dây xích mèo" ở Shop để mở khoá Đi dạo!');
  if (state !== 'game' && state !== 'cat') return;
  cover(() => {
    closeBag();
    hideAll();
    state = 'walk';
    $('wlk').hidden = false;
    $('wlPanel').hidden = true;
    setupWalk();
    wPre();
  });
}

function setupWalk() {
  document.body.classList.add('in-walk');
  const g = rec && rec.gender === 'Nữ' ? 'f' : 'm';
  WK = {
    pre: true,
    t: 0,
    last: performance.now(),
    g,
    keys: WKEYS,
    // Always start in Thành phố ('city')!
    area: 'city',
    interior: null, // 'clinic' | 'clothes' | 'mart' | null
    px: WORLD_AREAS.city.defaultSpawn[0],
    py: WORLD_AREAS.city.defaultSpawn[1],
    vx: 0,
    vy: 0,
    face: 1,
    mv: false,
    sprint: false,
    animT: 0,
    animF: 0,
    stepT: 0,
    breathT: 1.5,
    tapTarget: null,
    navPath: null,
    trail: [],
    zoom: 1.34, // 1.34x close exploration view or 1.0x full panorama!
    camX: 0,
    camY: 0,
    cat: {
      x: WORLD_AREAS.city.defaultSpawn[0] - 4.5,
      y: WORLD_AREAS.city.defaultSpawn[1] + 1.5,
      dir: 1,
      mv: false,
      idleT: 0,
      happyT: 0,
      f: 0,
      ft: 0
    },
    ents: [],
    spotsUsed: {},
    visited: { city: true },
    mapsCount: 0,
    wea: 'clear',
    fore: null,
    vaccine: false,
    staminaBuff: false,
    dog: null,
    dogPlan: false,
    dogT: 0,
    modal: false,
    r2: 0,
    ty: 0,
    mgIv: [],
    mgTo: [],
    mgClean: [],
    end: false,
    exiting: false,
    hudT: 0,
    lightT: 0,
    pt: [],
    ripples: [],
    pw: '',
    day: isDay(),
    s0: { hunger, cF, cJ, health, cH, money },
    stat: { coins: 0, friend: 0, npc: 0, trades: 0, bites: 0, spots: 0 }
  };

  buildPlayerDom();
  loadArea('city', WORLD_AREAS.city.defaultSpawn, true);
  cancelAnimationFrame(WK.raf);
  WK.raf = requestAnimationFrame(wLoop);
  song(WK.day ? 'mus_w1' : 'mus_w2', true);
  ['sx_coin', 'sx_meow', 'sx_ding', 'sx_bark', 'sx_good', 'sx_bad', 'sx_bite'].forEach(loadSfxBuffer);
}

function buildPlayerDom() {
  const ent = $('wlEnt');
  ent.innerHTML = '';
  // Shadows
  WK.shP = document.createElement('div');
  WK.shP.className = 'wlsh';
  WK.shP.style.width = '4.4cqw';
  ent.appendChild(WK.shP);

  WK.shC = document.createElement('div');
  WK.shC.className = 'wlsh';
  WK.shC.style.width = '3.8cqw';
  ent.appendChild(WK.shC);

  // Player sprite (6 frames: 104x168 each -> displayed at 4.9cqw x 7.9cqw)
  WK.pl = document.createElement('div');
  WK.pl.className = 'wl-spr';
  WK.pl.style.width = '4.9cqw';
  WK.pl.style.height = '7.9cqw';
  WK.pl.style.backgroundImage = `url('${spr(WK.g === 'f' ? 'player_f' : 'player_m')}')`;
  WK.pl.style.backgroundSize = `${4.9 * 6}cqw 7.9cqw`;
  ent.appendChild(WK.pl);

  // Cat sprite (8 frames: 92x78 each -> displayed at 4.3cqw x 3.65cqw)
  WK.ct = document.createElement('div');
  WK.ct.className = 'wl-spr';
  WK.ct.style.width = '4.3cqw';
  WK.ct.style.height = '3.65cqw';
  WK.ct.style.backgroundImage = `url('${spr('cat_player')}')`;
  WK.ct.style.backgroundSize = `${4.3 * 8}cqw 3.65cqw`;
  ent.appendChild(WK.ct);

  refreshWalkCatOutfit();
}

function refreshWalkCatOutfit() {
  if (!WK || !WK.ct) return;
  WK.ct.innerHTML = '';
  const eq = st.eq || '';
  if (eq.includes('h')) {
    const h = document.createElement('div');
    h.className = 'wl-cat-acc wl-cat-halo';
    WK.ct.appendChild(h);
  } else if (eq.includes('w')) {
    const w = document.createElement('div');
    w.className = 'wl-cat-acc wl-cat-hat';
    w.textContent = '👒';
    WK.ct.appendChild(w);
  }
  if (eq.includes('p') || eq.includes('r') || eq.includes('b')) {
    const c = document.createElement('div');
    c.className = 'wl-cat-acc wl-cat-collar';
    c.style.background = eq.includes('p') ? '#ff6fa5' : eq.includes('r') ? '#e03a2f' : '#3a86e0';
    c.style.border = '.1cqw solid #ffd84a';
    WK.ct.appendChild(c);
  }
}

const wBar = (l, vv, m, col) => `<div class="lst"><div class="meter"><i style="width:${Math.min(100, 100 * vv / m)}%;background:${col}"></i><span>${l} ${Math.round(vv)}/${m}</span></div></div>`;

function wPre() {
  WK.preSig = hunger + '_' + cF + '_' + (st.eq || '');
  const c = wCnt(), ok = hunger >= 10 && cF >= 10 && c < 3, s = season();
  const why = c >= 3 ? 'Hôm nay đã đi dạo đủ 3 chuyến, bé mèo cần nghỉ ngơi.'
    : hunger < 10 ? 'Bạn đang đói (dưới 10 độ no), hãy ăn lót dạ trước nhé!'
    : cF < 10 ? `${esc(wnm())} đang đói (dưới 10 độ no), hãy cho mèo ăn trước nhé!` : '';
  const eq = st.eq || '';
  const gearNotes = [];
  if (eq.includes('s')) gearNotes.push('🧣 Khăn len (Chống lạnh)');
  if (eq.includes('y')) gearNotes.push('🧥 Áo mưa (Chống mưa)');
  if (eq.includes('w')) gearNotes.push('👒 Mũ cói (Chống nắng)');
  if (eq.includes('p')) gearNotes.push('🎀 Nơ hồng (+15% thưởng)');
  if (eq.includes('c')) gearNotes.push('🦇 Áo choàng (Giữ ấm)');
  if (eq.includes('h')) gearNotes.push('😇 Vòng thiên thần (+Thiện cảm)');

  panel(`<div class="pnl wlp">
    <h2>🐾 Đi dạo Thế giới mở cùng ${esc(wnm())}</h2>
    <p>${calLine()} · Đã chơi: <b>${dayCount()} ngày</b>${isSun() ? ' · 🎪 Chủ nhật giảm giá đồ ăn & dễ gặp Thương nhân!' : ''}</p>
    <div class="row2" style="flex-wrap:nowrap">
      <div style="flex:1">${wBar('Bạn: no', hunger, mxF(), '#5fb04a')}</div>
      <div style="flex:1">${wBar(esc(wnm()) + ': no', cF, 100, '#f0a23a')}</div>
      <div style="flex:1">${wBar('Vui vẻ', cJ, 100, '#ee4b64')}</div>
    </div>
    <p style="font-size:max(12px,1.55cqw);text-align:left;background:#f4ead0;padding:.8cqw 1.2cqw;border-radius:.8cqw;border:.2cqw solid #cdb78a">
      • <b>Khởi hành tại Thành phố:</b> ghé <b>🏥 Phòng khám</b>, <b>👗 Cửa hàng quần áo</b> và <b>🛒 Siêu thị mini</b> khi đứng trước cửa.<br>
      • <b>8 Khu vực nối liền nhau:</b> kéo Joystick 360° / phím <b>WASD · Mũi tên</b> / chạm đường đi. Qua khu vực mới tốn <b>−6 độ no</b>.<br>
      • <b>Gặp gỡ & Tương tác:</b> 15+ NPC có mini-game & quà riêng, cư dân dạo phố, mèo hoang, điểm tương tác bản đồ & cẩn thận chó dữ!<br>
      • Trang bị mèo: <b>${gearNotes.length ? gearNotes.join(' · ') : 'Chưa mặc phụ kiện (có thể ghé Cửa hàng quần áo)'}</b> · Lượt hôm nay: <b>${Math.max(0, 3 - c)}/3</b>
    </p>
    ${why ? `<p class="err">${why}</p>` : ''}
    <div class="row2">
      <button class="pb" data-a="go"${ok ? '' : ' disabled'}>🏙️ Xuất phát tại Thành phố</button>
      <button class="pb alt" data-a="b1">🍎 Bạn ăn</button>
      <button class="pb alt" data-a="b2">🐟 Cho mèo ăn</button>
      <button class="pb alt" data-a="no">Thôi</button>
    </div></div>`, {
    go: startWalk,
    b1: () => openBag('self'),
    b2: () => openBag('cat'),
    no: () => {
      cancelAnimationFrame(WK.raf);
      document.body.classList.remove('in-walk');
      cover(() => { unpanel(); WK = null; $('wlk').hidden = true; goMain(); });
    }
  });
}

function startWalk() {
  const d = dayCount(), dk = gdateKey(d);
  st.wkN = (st.wkD === d ? st.wkN || 0 : 0) + 1;
  st.wkD = d;
  st.wT = (st.wT || 0) + 1;
  st.wl = st.wl || [];
  if (!st.wl.includes(dk)) st.wl.push(dk);
  if (st.wl.length > 90) st.wl = st.wl.slice(-90);
  WK.s0 = { hunger, cF, cJ, health, cH, money };
  unpanel();
  WK.pre = false;
  applyWea(true);
  evWalkBonus();
  save();
  titleBanner('🏙️ Thành phố', `${SEAS_ICON[season()]} ${SEAS[season()]} · ${WEA[WK.wea].n}`);
  tip('Kéo joystick 360° hoặc WASD để đi · Đứng trước cửa 3 tòa nhà để Đi vào!', 5500);
}

// Clear current world entities & rebuild for outdoor area or building interior
function clearAreaEntities() {
  if (!WK) return;
  for (const e of WK.ents) {
    e.el && e.el.remove();
    e.sh && e.sh.remove();
  }
  WK.ents = [];
  $('wlDecor').innerHTML = '';
  WK.dog = null;
  WK.dogPlan = false;
  $('wlWarn').hidden = true;
  $('wlVig').classList.remove('on');
}

function loadArea(areaId, spawnPt, first = false) {
  clearAreaEntities();
  WK.interior = null;
  WK.area = areaId;
  WK.visited[areaId] = true;
  WK.tapTarget = null;
  const A = WORLD_AREAS[areaId];
  const s = season();

  $('wlMapBase').style.backgroundImage = `url('${mapUrl(areaId, s)}')`;
  $('wlMapLights').style.backgroundImage = `url('${mapLightUrl(areaId)}')`;

  // Preload adjacent maps in background for 0ms transitions!
  A.exits.forEach(ex => preloadImg(mapUrl(ex.to, s)));
  if (areaId === 'city') ['clinic', 'clothes', 'mart'].forEach(k => preloadImg(interiorUrl(k)));

  const [spx, spy] = nearestWalkablePoint(areaId, spawnPt[0], spawnPt[1], 12);
  WK.px = spx;
  WK.py = spy;
  const [cx0, cy0] = nearestWalkablePoint(areaId, WK.px - 3.2, WK.py + 1.0, 8);
  WK.cat.x = cx0;
  WK.cat.y = cy0;
  WK.trail = [[spx, spy], [cx0, cy0]];
  WK.navPath = null;
  snapCamera();

  WK.wea = first ? 'clear' : (WK.fore || pickWea());
  if (first && s === 'winter') WK.wea = Math.random() < 0.45 ? 'snow' : 'clear';
  if (first && s === 'spring') WK.wea = Math.random() < 0.5 ? 'petals' : 'clear';
  WK.fore = null;

  const decor = $('wlDecor');

  // 1. Render Building Door Mats (in Thành phố)
  for (const sid of (A.stores || [])) {
    const stObj = CITY_STORES[sid];
    const mat = document.createElement('div');
    mat.className = 'wl-door-mat';
    mat.style.left = stObj.doorX + '%';
    mat.style.top = stObj.doorY + '%';
    mat.innerHTML = `<span class="wl-door-tag">${stObj.icon} ${esc(stObj.short)}</span>`;
    decor.appendChild(mat);
    WK.ents.push({ t: 'door', storeId: sid, x: stObj.doorX, y: stObj.doorY, matEl: mat, label: `${stObj.icon} Đi vào ${stObj.short}` });
  }

  // 2. Render Connected Area Exits
  for (const ex of A.exits) {
    const node = document.createElement('div');
    node.className = 'wl-exit-node';
    node.style.left = ex.x + '%';
    node.style.top = ex.y + '%';
    node.innerHTML = `<div class="wl-exit-sign">${ex.label} →</div><div class="wl-exit-ring"></div>`;
    node.onclick = ev => {
      ev.stopPropagation();
      if (!WK || WK.modal || WK.pre) return;
      startSmartTapWalk(ex.x, ex.y, null);
    };
    decor.appendChild(node);
    WK.ents.push({ t: 'exit', ex, x: ex.x, y: ex.y, nodeEl: node });
  }

  // 3. Render Interactive Map Hotspots
  for (const sp of (A.hotspots || [])) {
    const ring = document.createElement('div');
    ring.className = 'wl-spot-ring';
    ring.style.left = sp.x + '%';
    ring.style.top = sp.y + '%';
    decor.appendChild(ring);
    WK.ents.push({ t: 'spot', sp, x: sp.x, y: sp.y, ringEl: ring });
  }

  // 4. Spawn Functional NPCs
  const night = !isDay();
  for (const fn of (A.funcNpcs || [])) {
    if (fn.id === 'merchant') {
      const chance = (areaId === 'lantern' ? 0.9 : 0.45) + (night ? 0.35 : 0) + (isSun() ? 0.25 : 0);
      if (Math.random() > chance) continue;
      spawnMerchant(fn.x, fn.y);
    } else {
      spawnFuncNpc(fn.id, fn.x, fn.y);
    }
  }
  // Extra chance for Mysterious Merchant in random areas on Sundays or night
  if (!WK.ents.some(x => x.t === 'merch') && areaId !== 'city' && Math.random() < (isSun() ? 0.35 : night ? 0.28 : 0.14)) {
    const sp = A.straySpots && A.straySpots[0] ? A.straySpots[0] : [50, 55];
    spawnMerchant(sp[0] + 4, sp[1]);
  }

  // 5. Spawn Stationary Scenic NPCs (fixed charming dialogues)
  for (const sc of (A.scenicNpcs || [])) {
    spawnScenicNpc(sc);
  }

  // 6. Spawn Walking Pedestrians (5-frame animated townsfolk!)
  for (const pr of (A.pedRoutes || [])) {
    spawnPedestrian(pr);
  }

  // 7. Spawn Stray Cats (1-2 per map!)
  const strayPts = shuf(A.straySpots || []);
  const strayCount = strayPts.length ? (Math.random() < 0.65 ? Math.min(2, strayPts.length) : 1) : 0;
  for (let i = 0; i < strayCount; i++) {
    spawnStrayCat(strayPts[i][0], strayPts[i][1]);
  }

  // 8. Spawn Ambient Wildlife Critters (ducks, seagulls)
  for (const cr of (A.critters || [])) {
    spawnCritter(cr);
  }

  // 9. Fierce Dog Plan (never immediately at spawn; warning & whistle counterplay!)
  if (!first && Math.random() < (A.dogChance || 0.15)) {
    WK.dogPlan = true;
    WK.dogT = rn(5.5, 10.5);
  }

  updateWalkLighting();
  wHud(1);
  if (!first) {
    applyWea(false);
    titleBanner(`${A.icon} ${A.name}`, `${A.sub} · ${WEA[WK.wea].n}`);
    evWalkBonus();
  }
}

// Enter one of the 3 specialized buildings in Thành phố!
function enterCityStore(storeId) {
  if (!WK || WK.exiting) return;
  const S = CITY_STORES[storeId];
  if (!S) return;
  WK.exiting = true;
  sfxDoor();
  $('wlFade').style.opacity = 1;
  setTimeout(() => {
    if (!WK) return;
    clearAreaEntities();
    WK.interior = storeId;
    WK.tapTarget = null;
    $('wlMapBase').style.backgroundImage = `url('${interiorUrl(storeId)}')`;
    $('wlMapLights').style.opacity = 0;

    WK.px = S.interiorSpawn[0];
    WK.py = S.interiorSpawn[1];
    const [icx, icy] = nearestWalkablePoint('int_' + storeId, WK.px - 3.0, WK.py + 0.8, 8);
    WK.cat.x = icx;
    WK.cat.y = icy;
    WK.trail = [[WK.px, WK.py], [icx, icy]];
    WK.navPath = null;
    snapCamera();

    const decor = $('wlDecor');
    // Exit doormat at bottom center
    const mat = document.createElement('div');
    mat.className = 'wl-door-mat';
    mat.style.left = S.interiorExit[0] + '%';
    mat.style.top = S.interiorExit[1] + '%';
    mat.innerHTML = `<span class="wl-door-tag">🚪 Lối ra Thành phố</span>`;
    decor.appendChild(mat);
    WK.ents.push({ t: 'store_exit', storeId, x: S.interiorExit[0], y: S.interiorExit[1], matEl: mat });

    // Shopkeeper behind counter
    spawnStoreKeeper(S);

    // Interior interactive props
    for (const sp of S.spots) {
      const ring = document.createElement('div');
      ring.className = 'wl-spot-ring';
      ring.style.left = sp.x + '%';
      ring.style.top = sp.y + '%';
      decor.appendChild(ring);
      WK.ents.push({ t: 'interior_spot', sp, storeId, x: sp.x, y: sp.y, ringEl: ring });
    }

    // Scenic shopper inside store
    for (const sc of S.scenic) spawnScenicNpc(sc);

    updateWalkLighting();
    wHud(1);
    $('wlFade').style.opacity = 0;
    WK.exiting = false;
    titleBanner(`${S.icon} ${S.name}`, 'Tiến lại quầy để mua sắm vật phẩm chuyên biệt!');
  }, 340);
}

function exitCityStore() {
  if (!WK || !WK.interior || WK.exiting) return;
  const S = CITY_STORES[WK.interior];
  WK.exiting = true;
  sfxDoor();
  $('wlFade').style.opacity = 1;
  setTimeout(() => {
    if (!WK) return;
    const savedWea = WK.wea;
    WK.fore = savedWea;
    loadArea('city', S.exitSpawn, true);
    WK.wea = savedWea;
    updateWalkLighting();
    wHud(1);
    $('wlFade').style.opacity = 0;
    WK.exiting = false;
    tip('Đã trở ra đường phố Thành phố');
  }, 340);
}

// ===== ENTITY SPAWNERS =====
function mkShadow(wCqw = 4.2) {
  const s = document.createElement('div');
  s.className = 'wlsh';
  s.style.width = wCqw + 'cqw';
  $('wlEnt').appendChild(s);
  return s;
}

function spawnFuncNpc(id, x, y) {
  const d = FUNC_NPCS[id];
  if (!d) return;
  const el = document.createElement('div');
  el.className = 'wl-spr wl-npc-hit';
  el.style.width = '5.8cqw';
  el.style.height = '7.8cqw';
  el.style.backgroundImage = `url('${spr(d.spr)}')`;
  el.style.backgroundSize = 'contain';
  el.style.backgroundPosition = 'center bottom';
  el.innerHTML = `<div class="wl-badge"><i>${d.badge}</i>${esc(d.name)}</div>`;
  const ent = { t: 'npc', id, data: d, x, y, el, sh: mkShadow(4.5), bobPh: rn(0, 6.28) };
  el.onclick = ev => { ev.stopPropagation(); onEntityTap(ent); };
  $('wlEnt').appendChild(el);
  WK.ents.push(ent);
}

function spawnStoreKeeper(S) {
  const el = document.createElement('div');
  el.className = 'wl-spr wl-npc-hit';
  el.style.width = '6.2cqw';
  el.style.height = '8.2cqw';
  el.style.backgroundImage = `url('${spr('npc_' + S.keeperId)}')`;
  el.style.backgroundSize = 'contain';
  el.style.backgroundPosition = 'center bottom';
  el.innerHTML = `<div class="wl-badge"><i>${S.icon}</i>${esc(S.keeperName)}</div>`;
  const ent = { t: 'keeper', storeId: S.id, S, x: S.counterPos[0], y: S.counterPos[1], el, sh: mkShadow(4.6), bobPh: 0 };
  el.onclick = ev => { ev.stopPropagation(); openStoreCatalog(S.id); };
  $('wlEnt').appendChild(el);
  WK.ents.push(ent);
}

function spawnMerchant(x, y) {
  const el = document.createElement('div');
  el.className = 'wl-spr wl-npc-hit';
  el.style.width = '6.4cqw';
  el.style.height = '8.6cqw';
  el.style.backgroundImage = `url('${spr('npc_merchant')}')`;
  el.style.backgroundSize = 'contain';
  el.style.backgroundPosition = 'center bottom';
  el.innerHTML = `<div class="wl-badge" style="border-color:#d6a4ff"><i>🔮</i>Thương nhân bí ẩn</div>`;
  const ent = { t: 'merch', x, y, el, sh: mkShadow(5.0), bobPh: rn(0, 6.28) };
  el.onclick = ev => { ev.stopPropagation(); onEntityTap(ent); };
  $('wlEnt').appendChild(el);
  WK.ents.push(ent);
}

function spawnScenicNpc(sc) {
  const el = document.createElement('div');
  el.className = 'wl-spr wl-npc-hit';
  el.style.width = '5.2cqw';
  el.style.height = '7.4cqw';
  el.style.backgroundImage = `url('${spr(sc.spr)}')`;
  el.style.backgroundSize = 'contain';
  el.style.backgroundPosition = 'center bottom';
  el.innerHTML = `<div class="wl-badge scenic">💭 ${esc(sc.name)}</div>`;
  const ent = { t: 'scenic', name: sc.name, lines: sc.lines, lineIdx: 0, x: sc.x, y: sc.y, el, sh: mkShadow(4.1), sayT: 0, autoCool: rn(3, 9), bobPh: rn(0, 6.28) };
  el.onclick = ev => { ev.stopPropagation(); popScenicBubble(ent, true); };
  $('wlEnt').appendChild(el);
  WK.ents.push(ent);
}

function spawnPedestrian(pr) {
  const p0 = pr.pts[0];
  const el = document.createElement('div');
  el.className = 'wl-spr wl-npc-hit';
  el.style.width = '4.7cqw';
  el.style.height = '7.6cqw';
  el.style.backgroundImage = `url('${spr(pr.spr)}')`;
  el.style.backgroundSize = `${4.7 * 6}cqw 7.6cqw`;
  el.innerHTML = `<div class="wl-badge scenic">${esc(pr.name)}</div>`;
  const ent = {
    t: 'ped', name: pr.name, lines: pr.lines, lineIdx: 0,
    pts: pr.pts, wp: 1, sp: pr.sp || 5,
    x: p0[0], y: p0[1], dir: 1, f: 1, ft: 0, pauseT: 0,
    el, sh: mkShadow(4.0), sayT: 0, autoCool: rn(4, 11)
  };
  el.onclick = ev => { ev.stopPropagation(); popScenicBubble(ent, true); ent.pauseT = 2.6; };
  $('wlEnt').appendChild(el);
  WK.ents.push(ent);
}

function spawnStrayCat(x, y) {
  const ki = ri(0, 2);
  const el = document.createElement('div');
  el.className = 'wl-spr wl-npc-hit';
  el.style.width = '3.9cqw';
  el.style.height = '3.35cqw';
  el.style.backgroundImage = `url('${spr('strays')}')`;
  el.style.backgroundSize = `${3.9 * 4}cqw ${3.35 * 3}cqw`;
  el.innerHTML = `<div class="wl-badge"><i>🐾</i>Mèo hoang</div>`;
  const ent = {
    t: 'stray', ki, mood: ['shy', 'hungry', 'playful'][ri(0, 2)],
    x, y, ox: x, oy: y, tx: x, ty: y, waitT: rn(1, 3),
    dir: 1, f: 0, ft: 0, el, sh: mkShadow(3.3)
  };
  el.onclick = ev => { ev.stopPropagation(); onEntityTap(ent); };
  $('wlEnt').appendChild(el);
  WK.ents.push(ent);
}

function spawnCritter(cr) {
  const el = document.createElement('div');
  el.className = 'wl-spr';
  el.style.width = '2.5cqw';
  el.style.height = '2.1cqw';
  el.style.backgroundImage = `url('${spr(cr.spr)}')`;
  el.style.backgroundSize = '5.0cqw 2.1cqw';
  const ent = { t: 'critter', x: cr.x0, y: cr.y0, x0: cr.x0, y0: cr.y0, x1: cr.x1, y1: cr.y1, to1: true, sp: cr.sp, dir: 1, el };
  $('wlEnt').appendChild(el);
  WK.ents.push(ent);
}

function popScenicBubble(e, manual = false) {
  if (!e || !e.el || !e.lines || !e.lines.length) return;
  const old = e.el.querySelector('.wl-speech');
  if (old) old.remove();
  const txt = e.lines[e.lineIdx % e.lines.length];
  e.lineIdx++;
  const b = document.createElement('div');
  b.className = 'wl-speech';
  b.textContent = txt;
  e.el.appendChild(b);
  e.sayT = 3.8;
  e.autoCool = 10;
  if (manual) synthTone('sine', 540, 0.06, 0.06, 620);
}

function onEntityTap(ent) {
  if (!WK || WK.modal || WK.pre) return;
  const d = Math.hypot(ent.x - WK.px, ent.y - WK.py);
  const reach = ent.t === 'keeper' ? 12.5 : 10.5;
  if (d <= reach) {
    triggerInteraction(ent);
  } else {
    startSmartTapWalk(ent.x, ent.y, ent);
  }
}

function startSmartTapWalk(tx, ty, ent = null) {
  if (!WK) return;
  const key = maskKey(WK.interior || WK.area, !!WK.interior);
  const pts = findWalkPath(key, WK.px, WK.py, tx, ty);
  if (pts.length > 0) {
    WK.navPath = { pts, idx: 0, ent };
    WK.tapTarget = null;
  } else {
    const [nx, ny] = nearestWalkablePoint(key, tx, ty, 14);
    WK.navPath = { pts: [[nx, ny]], idx: 0, ent };
    WK.tapTarget = null;
  }
}

// ===== 3 SPECIALIZED CITY STORE CATALOGS & SERVICES =====
let storeFilter = 'all';
function openStoreCatalog(storeId, customMsg = null) {
  const S = CITY_STORES[storeId];
  if (!S) return;
  sfx('sx_ding', 0.55);
  const allStoreItems = ITEMS.filter(i => i.shops && i.shops.includes(storeId));
  let filtered = allStoreItems;
  if (storeId === 'mart' && storeFilter !== 'all') {
    if (storeFilter === 'hfood') filtered = allStoreItems.filter(i => i.t.includes('food') && !i.t.includes('cat'));
    else if (storeFilter === 'cfood') filtered = allStoreItems.filter(i => i.t.includes('food') && i.t.includes('cat'));
    else if (storeFilter === 'util') filtered = allStoreItems.filter(i => !i.t.includes('food'));
  }

  const filterBar = storeId === 'mart' ? `<div class="row2">
    ${[['all', '🛒 Tất cả'], ['hfood', '🍱 Đồ ăn người'], ['cfood', '🐟 Đồ ăn mèo'], ['util', '⚽ Đồ chơi & Tiện ích']].map(([k, l]) =>
      `<button class="pb ${storeFilter === k ? '' : 'alt'}" data-a="flt" data-f="${k}" style="font-size:1.4cqw;padding:.38cqw 1cqw">${l}</button>`
    ).join('')}</div>` : '';

  let serviceBar = '';
  if (storeId === 'clinic') {
    serviceBar = `<div class="row2">
      <button class="pb" data-a="heal_now" style="background:#2e8b57" ${money < 18 ? 'disabled' : ''}>🩺 Khám & Hồi phục ngay (+35♥ bạn & mèo · 18$)</button>
      <button class="pb" data-a="vaccine" style="background:#3b729c" ${WK.vaccine || money < 15 ? 'disabled' : ''}>${WK.vaccine ? '✅ Đã tiêm đề kháng thời tiết' : '💉 Tiêm đề kháng lạnh/mưa (15$)'}</button>
    </div>`;
  } else if (storeId === 'mart') {
    serviceBar = `<div class="row2">
      <button class="pb" data-a="combo" style="background:#d97a2b" ${money < 25 ? 'disabled' : ''}>🍱 Mua Combo Đi Dạo Tiết Kiệm (Cơm nắm + Sữa + Pate cá ngừ · 25$)</button>
    </div>`;
  }

  const rows = filtered.map(i => {
    const p = price(i);
    const own = i.one && (inv[i.id] > 0);
    const wearing = i.eqk && eqOn(i);
    let btnHtml;
    if (own && i.eqk) {
      btnHtml = `<button class="pb" data-a="wear" data-i="${i.id}" style="background:${wearing ? '#7a7a6a' : '#c95f86'}">${wearing ? 'Tháo ra' : 'Mặc ngay'}</button>`;
    } else if (own) {
      btnHtml = `<button class="pb" disabled>Đã có</button>`;
    } else {
      btnHtml = `<button class="pb" data-a="buy" data-i="${i.id}"${money < p ? ' disabled' : ''}>Mua ${p}$</button>`;
    }
    return `<div class="it">
      <img src="${ic(i.img)}" alt="">
      <div class="it-info">
        <b>${esc(i.n)}${(inv[i.id] > 0 && !i.one) ? ` (có ${inv[i.id]})` : ''}</b>
        <small>${esc(i.e.slice(0, 2).join(' · '))}</small>
      </div>
      ${btnHtml}
    </div>`;
  }).join('');

  const msg = customMsg || S.greet[ri(0, S.greet.length - 1)];
  panel(`<div class="pnl wlp ${S.themeCls}">
    <div class="head">
      <img class="npc-port" src="${spr('npc_' + S.keeperId)}" alt="">
      <div class="say"><span class="npc-role">${S.icon} ${esc(S.name)} — ${esc(S.keeperName)}</span><p>${esc(msg)}</p></div>
    </div>
    ${serviceBar}
    ${filterBar}
    <div class="wl-shop-grid">${rows}</div>
    <div class="row2" style="justify-content:space-between;align-items:center">
      <span>💰 Tiền hiện có: <b>${money}$</b>${isSun() && storeId === 'mart' ? ' · <i>Chủ nhật giảm 10% đồ ăn!</i>' : ''}</span>
      <div class="row2">
        <button class="pb alt" data-a="close">Tiếp tục dạo quanh tiệm</button>
        <button class="pb" data-a="exit_st" style="background:#5c3d24">🚪 Ra ngoài phố</button>
      </div>
    </div>
  </div>`, {
    close: unpanel,
    exit_st: () => { unpanel(); exitCityStore(); },
    flt: d => { storeFilter = d.f; openStoreCatalog(storeId); },
    buy: d => {
      const it = ITEMS.find(x => x.id === d.i);
      if (!it) return;
      const p = price(it);
      if (money < p || (it.one && inv[it.id])) return;
      money -= p;
      inv[it.id] = (inv[it.id] || 0) + 1;
      if (it.id === 'brush') st.brush = 10;
      if (it.id === 'dumb') st.dbl = 3;
      if (it.eqk) { toggleEq(it.eqk); refreshWalkCatOutfit(); }
      WK.stat.trades++;
      renderHud(); wHud(1); save(); sfx('sx_coin');
      openStoreCatalog(storeId, it.eqk ? `Đã mua và mặc ngay ${it.n} cho ${wnm()}! Trông hợp cực kỳ!` : `Cảm ơn bạn đã mua 1 ${it.n}!`);
    },
    wear: d => {
      const it = ITEMS.find(x => x.id === d.i);
      if (!it || !it.eqk) return;
      toggleEq(it.eqk);
      refreshWalkCatOutfit();
      cOv(); save(); sfx('sx_good', 0.5);
      openStoreCatalog(storeId, eqOn(it) ? `${wnm()} vừa diện ${it.n} lên trông xinh quá!` : `Đã cất ${it.n} vào túi.`);
    },
    heal_now: () => {
      if (money < 18) return;
      money -= 18;
      health = clH(health + 35);
      cH = cl(cH + 35);
      cJ = cl(cJ + 4);
      WK.stat.trades++;
      renderHud(); wHud(1); save(); sfx('sx_good', 0.8);
      openStoreCatalog('clinic', `Bác sĩ Minh đã băng bó & bồi bổ: Bạn và ${wnm()} cùng hồi +35 sức khoẻ!`);
    },
    vaccine: () => {
      if (WK.vaccine || money < 15) return;
      money -= 15;
      WK.vaccine = true;
      cJ = cl(cJ + 3);
      WK.stat.trades++;
      renderHud(); wHud(1); save(); sfx('sx_good', 0.8);
      openStoreCatalog('clinic', `Đã tiêm mũi tăng đề kháng! Suốt chuyến đi dạo này ${wnm()} miễn nhiễm lạnh, mưa và nắng gắt!`);
    },
    combo: () => {
      if (money < 25) return;
      money -= 25;
      inv.rice = (inv.rice || 0) + 1;
      inv.milk = (inv.milk || 0) + 1;
      inv.tuna = (inv.tuna || 0) + 1;
      WK.stat.trades++;
      renderHud(); wHud(1); save(); sfx('sx_coin');
      openStoreCatalog('mart', 'Đã gói gọn Combo Đi Dạo (+1 Cơm nắm, +1 Hộp sữa tươi, +1 Pate cá ngừ) vào túi bạn!');
    }
  });
}

// ===== FUNCTIONAL NPC DIALOGUE MENU =====
function npcOpen(e) {
  sfx('sx_ding', 0.55);
  WK.stat.npc++;
  npcMenu(e, e.data.greet(season()));
}

function npcMenu(e, text) {
  const d = e.data;
  const btns = [];
  const H = { bye: unpanel };

  if (d.mgKey) {
    btns.push(`<button class="pb" data-a="mg">${d.mgLabel}</button>`);
    H.mg = () => launchNpcMiniGame(d.mgKey, e);
  }
  if (d.shopIds) {
    btns.push(`<button class="pb" data-a="nshop">🛍️ Mua hàng</button>`);
    H.nshop = () => openNpcQuickShop(e, d.shopIds);
  }
  if (d.giftFn) {
    btns.push(`<button class="pb" data-a="gift">${d.giftLabel}</button>`);
    H.gift = () => npcMenu(e, d.giftFn(e));
  }
  if (d.forecast) {
    btns.push(`<button class="pb" data-a="fore">🌤️ Hỏi dự báo thời tiết</button>`);
    H.fore = () => {
      if (!WK.fore) WK.fore = pickWea();
      npcMenu(e, `Nhìn mây và chiều gió thì khu vực tiếp theo bạn ghé sẽ có "${WEA[WK.fore].n}" đấy!`);
    };
  }
  btns.push(`<button class="pb alt" data-a="talk">💬 Trò chuyện</button>`);
  H.talk = () => npcMenu(e, d.talk[ri(0, d.talk.length - 1)]);
  btns.push(`<button class="pb alt" data-a="bye">Tạm biệt</button>`);

  panel(`<div class="pnl wlp">
    <div class="head">
      <img class="npc-port" src="${spr(d.spr)}" alt="">
      <div class="say"><span class="npc-role">${d.badge} ${esc(d.name)} — ${esc(d.role)}</span><p id="wlSay"></p></div>
    </div>
    <div class="row2">${btns.join('')}</div>
  </div>`, H);
  typeSay(text);
}

function openNpcQuickShop(e, ids) {
  const d = e.data;
  const rows = ids.map(id => {
    const it = ITEMS.find(x => x.id === id);
    const p = price(it);
    return `<div class="it"><img src="${ic(it.img)}" alt=""><div class="it-info"><b>${esc(it.n)}</b><small>${esc(it.e.join(' · '))}</small></div>
      <button class="pb" data-a="buy" data-i="${id}"${money < p ? ' disabled' : ''}>${p}$</button></div>`;
  }).join('');
  panel(`<div class="pnl wlp"><h2>${d.badge} Quầy của ${esc(d.name)}</h2>
    <div class="wl-shop-grid">${rows}</div>
    <p>Tiền của bạn: <b>${money}$</b></p>
    <div class="row2"><button class="pb alt" data-a="back">← Quay lại</button></div></div>`, {
    back: () => npcMenu(e, 'Cần thêm món gì cứ bảo nhé!'),
    buy: x => {
      const it = ITEMS.find(y => y.id === x.i);
      const p = price(it);
      if (!it || money < p) return;
      money -= p; inv[it.id] = (inv[it.id] || 0) + 1;
      WK.stat.trades++; renderHud(); wHud(1); save(); sfx('sx_coin');
      openNpcQuickShop(e, ids);
    }
  });
}

// ===== INTERACTIVE MAP HOTSPOTS & INTERIOR PROPS =====
function useMapHotspot(spotEnt) {
  const sp = spotEnt.sp;
  const key = sp.id;
  if (sp.kind === 'bus') return openBusFastTravel();

  if (WK.spotsUsed[key]) {
    return toast('Bạn và ' + wnm() + ' đã trải nghiệm điểm này trong chuyến đi rồi!');
  }
  WK.spotsUsed[key] = true;
  WK.stat.spots++;
  WK.cat.happyT = 3.2;

  switch (sp.kind) {
    case 'fountain': {
      if (money >= 2) {
        money -= 2;
        cJ = cl(cJ + 6);
        const lucky = Math.random() < 0.35;
        if (lucky) { const c = walkGainMoney(10); toast(`⛲ Đồng xu ước nguyện linh ứng! Nhặt được +${c}$ và ${wnm()} +6 vui!`); }
        else { sfx('sx_good', 0.65); toast(`⛲ Đã thả 2$ ước nguyện tại Đài phun nước! ${wnm()} thích thú ngắm tia nước: +6 vui!`); }
      } else {
        cJ = cl(cJ + 3); sfx('sx_good', 0.5);
        toast(`⛲ ${wnm()} nghịch tia nước mát bên đài phun: +3 vui!`);
      }
      break;
    }
    case 'bench': {
      health = clH(health + 6);
      cH = cl(cH + 4);
      cJ = cl(cJ + 4);
      sfx('sx_good', 0.6);
      flt('+6 ♥', WK.px, WK.py - 6, 'heal');
      toast(`🪑 Ngồi nghỉ chân hóng gió: Bạn +6 sức khoẻ, ${wnm()} nằm trên đùi +4♥ +4 vui!`);
      break;
    }
    case 'pond': {
      cJ = cl(cJ + 5);
      sfx('sx_meow', 0.7);
      flt('+5 vui', WK.cat.x, WK.cat.y - 4);
      toast(`🦆 ${wnm()} chăm chú ngắm đàn vịt và bầy cá bơi lội dưới mặt nước: +5 vui!`);
      break;
    }
    case 'swing': {
      cJ = cl(cJ + 6);
      sfx('sx_good', 0.6);
      toast(`🎠 Đung đưa trên xích đu công viên cùng ${wnm()}: +6 vui!`);
      break;
    }
    case 'windmill': {
      cJ = cl(cJ + 5);
      const c = walkGainMoney(ri(5, 11));
      toast(`🌾 Gió quay cánh quạt cối xay rì rào! Nhặt được ${c}$ rơi bên bậc đá, ${wnm()} +5 vui!`);
      break;
    }
    case 'greenhouse': {
      inv.herbal = (inv.herbal || 0) + 1;
      sfx('sx_good', 0.7);
      toast('🪴 Phụ ông làm vườn tưới luống cây nhà kính: Nhận +1 Trà thảo mộc thơm dịu!');
      break;
    }
    case 'haystack': {
      cJ = cl(cJ + 7);
      const c = walkGainMoney(ri(4, 10));
      sfx('sx_meow', 0.8);
      toast(`🌾 ${wnm()} nhảy phóc lên đống rơm vàng vồ châu chấu cực vui (+7 vui) và bới thấy +${c}$!`);
      break;
    }
    case 'campfire': {
      const winBonus = season() === 'winter' ? 8 : 0;
      health = clH(health + 12 + winBonus);
      cH = cl(cH + 10 + winBonus);
      cJ = cl(cJ + 5);
      sfx('sx_good', 0.75);
      flt(`+${12 + winBonus} ♥`, WK.px, WK.py - 6, 'heal');
      toast(`🔥 Sưởi ấm bên bếp lửa trại rừng thông: Hồi +${12 + winBonus} sức khoẻ và ${wnm()} +5 vui!`);
      break;
    }
    case 'stream': {
      hunger = clF(hunger + 4);
      cF = cl(cF + 4);
      cJ = cl(cJ + 4);
      sfx('sx_good', 0.65);
      toast(`💧 Nước suối đầu nguồn mát lành giúp giải khát: +4 độ no cho bạn & ${wnm()}, +4 vui!`);
      break;
    }
    case 'shells': {
      if (Math.random() < 0.25) {
        inv.pearl = (inv.pearl || 0) + 1;
        sfx('sx_good', 0.9);
        toast('🐚 Tuyệt vời!! Bạn nhặt được 1 viên Ngọc trai ánh trăng quý hiếm trên bãi cát!');
      } else {
        const c = walkGainMoney(ri(8, 18));
        cJ = cl(cJ + 4);
        toast(`🐚 Nhặt vỏ sò lấp lánh trên bãi biển đổi quà lưu niệm: +${c}$ và ${wnm()} +4 vui!`);
      }
      break;
    }
    case 'lantern_canal': {
      cJ = cl(cJ + 8);
      sfx('sx_good', 0.75);
      toast(`🏮 Thả chiếc đèn hoa đăng trôi lững lờ dưới chân cầu gỗ: ${wnm()} mắt sáng long lanh +8 vui!`);
      break;
    }
    case 'tea': {
      health = clH(health + 10);
      hunger = clF(hunger + 5);
      cJ = cl(cJ + 4);
      sfx('sx_good', 0.65);
      toast('🍵 Thưởng chén trà nóng tại Thủy Đình: +10 sức khoẻ, +5 độ no!');
      break;
    }
    case 'onsen': {
      const bonus = season() === 'winter' ? 10 : 0;
      health = clH(health + 18 + bonus);
      cH = cl(cH + 14 + bonus);
      cJ = cl(cJ + 9);
      sfx('sx_good', 0.85);
      flt(`+${18 + bonus} ♥`, WK.px, WK.py - 6, 'heal');
      toast(`♨️ Thư giãn bên hồ suối khoáng nóng: Bạn +${18 + bonus}♥, ${wnm()} +${14 + bonus}♥ và +9 vui!`);
      break;
    }
    case 'telescope': {
      if (!WK.fore) WK.fore = pickWea();
      cJ = cl(cJ + 5);
      sfx('sx_ding', 0.6);
      toast(`🔭 Ngắm qua kính thiên văn đồng: Khu tiếp theo sẽ có "${WEA[WK.fore].n}" · ${wnm()} +5 vui!`);
      break;
    }
  }
  renderHud(); wHud(1); save();
}

function useInteriorSpot(spotEnt) {
  const act = spotEnt.sp.act;
  WK.cat.happyT = 2.6;
  if (act === 'exam_cat') {
    if (!WK.spotsUsed.exam_cat) { WK.spotsUsed.exam_cat = 1; cJ = cl(cJ + 3); }
    toast(`⚖️ Cân thử ${wnm()}: Sức khoẻ ${cH}/100 · Độ no ${cF}/100 · Thể trạng rất đáng yêu!`);
  } else if (act === 'herb_smell') {
    toast('🌿 Mùi cam thảo, bạc hà và nhân sâm toả ra dễ chịu khắp phòng khám.');
  } else if (act === 'look_fashion') {
    if (!WK.spotsUsed.look_fashion) { WK.spotsUsed.look_fashion = 1; cJ = cl(cJ + 3); }
    toast(`🎀 ${wnm()} ngắm nghía dàn ma-nơ-canh thời trang mùa ${SEAS[season()]} thích thú!`);
  } else if (act === 'look_mirror') {
    const eq = st.eq || '';
    toast(eq ? `🪞 Soi gương: ${wnm()} tạo dáng cực sành điệu trong bộ phụ kiện mới!` : `🪞 Soi gương: ${wnm()} nghiêng đầu tự ngắm bộ lông mướp mượt mà!`);
  } else if (act === 'look_freezer') {
    toast('🍦 Tủ kem đầy ắp kem ốc quế dâu, vani và bánh ngọt mát lạnh!');
  } else if (act === 'look_pet_shelf') {
    if (!WK.spotsUsed.look_pet) { WK.spotsUsed.look_pet = 1; cJ = cl(cJ + 2); sfx('sx_meow', 0.6); }
    toast(`🐾 ${wnm()} hít hà kệ pate cá ngừ và khều nhẹ quả bóng len!`);
  }
  renderHud(); wHud(1);
}

// Bus Stop Fast Travel from Thành phố
function openBusFastTravel() {
  const list = Object.values(WORLD_AREAS).filter(a => a.id !== WK.area);
  panel(`<div class="pnl wlp">
    <h2>🚌 Trạm Xe Buýt Tốc Hành Thành Phố</h2>
    <p>Vé xe buýt: <b>5$</b> · Đưa bạn và ${esc(wnm())} tới thẳng bất kỳ khu vực nào mà chỉ tốn <b>−3 độ no</b>!</p>
    <div class="wl-shop-grid">
      ${list.map(a => `<div class="it"><span style="font-size:2.3cqw">${a.icon}</span>
        <div class="it-info"><b>${esc(a.name)}</b><small>${esc(a.sub)}</small></div>
        <button class="pb" data-a="go" data-to="${a.id}"${money < 5 ? ' disabled' : ''}>Đi 5$</button></div>`).join('')}
    </div>
    <div class="row2"><button class="pb alt" data-a="no">Đóng</button></div></div>`, {
    no: unpanel,
    go: d => {
      if (money < 5) return;
      money -= 5;
      unpanel();
      travelToArea(d.to, WORLD_AREAS[d.to].defaultSpawn, 3);
    }
  });
}

// Visual Connected World Map Modal ('🗺️ Bản đồ')
function openWorldMapModal() {
  if (!WK || WK.pre || WK.end) return;
  const curId = WK.area;
  const curArea = WORLD_AREAS[curId];
  const adjSet = new Set(curArea.exits.map(x => x.to));

  // Build SVG connecting edges between WORLD_AREAS
  const drawn = new Set();
  let linesSvg = '';
  for (const a of Object.values(WORLD_AREAS)) {
    for (const ex of a.exits) {
      const b = WORLD_AREAS[ex.to];
      if (!b) continue;
      const pair = a.id < b.id ? `${a.id}_${b.id}` : `${b.id}_${a.id}`;
      if (drawn.has(pair)) continue;
      drawn.add(pair);
      const activeEdge = a.id === curId || b.id === curId;
      linesSvg += `<line x1="${a.mapPos[0]}%" y1="${a.mapPos[1]}%" x2="${b.mapPos[0]}%" y2="${b.mapPos[1]}%" stroke="${activeEdge ? '#2b6cb0' : '#8a6d46'}" stroke-width="${activeEdge ? '3.5' : '2.2'}" stroke-dasharray="${activeEdge ? '' : '5,4'}"/>`;
    }
  }

  const nodesHtml = Object.values(WORLD_AREAS).map(a => {
    const isCur = a.id === curId;
    const isAdj = adjSet.has(a.id);
    const sub = a.id === 'city' ? '🏥 Phòng khám · 👗 Áo quần · 🛒 Siêu thị'
      : isCur ? (WK.interior ? `Đang ở ${CITY_STORES[WK.interior].short}` : '📍 Bạn đang ở đây')
      : isAdj ? 'Lối đi nối trực tiếp' : (WK.visited[a.id] ? 'Đã ghé thăm' : 'Chưa đặt chân');
    return `<button class="wl-mnode${isCur ? ' cur' : isAdj ? ' adj' : ''}" data-a="pick" data-id="${a.id}" style="left:${a.mapPos[0]}%;top:${a.mapPos[1]}%">
      ${a.icon} ${esc(a.name)}<small>${sub}</small>
    </button>`;
  }).join('');

  panel(`<div class="pnl wlp">
    <h2>🗺️ Bản Đồ Các Khu Vực Kết Nối (${SEAS_ICON[season()]} ${SEAS[season()]})</h2>
    <p>Bấm vào khu vực <b>viền xanh nối liền</b> để di chuyển ngay sang khu vực đó (−${WK.staminaBuff ? 4 : 6} độ no)!</p>
    <div class="wl-map-board">
      <svg class="wl-map-svg">${linesSvg}</svg>
      ${nodesHtml}
    </div>
    <div class="row2"><button class="pb alt" data-a="close">Đóng bản đồ</button></div>
  </div>`, {
    close: unpanel,
    pick: d => {
      const targetId = d.id;
      if (targetId === curId) return unpanel();
      if (WK.interior) return toast('Hãy bước ra cửa tòa nhà trước khi chuyển khu vực nhé!');
      const ex = curArea.exits.find(x => x.to === targetId);
      if (ex) {
        unpanel();
        travelToArea(ex.to, ex.spawnAtDest);
      } else {
        toast('Khu vực này cần đi qua khu trung gian (hoặc đi Trạm xe buýt ở Thành phố)!');
      }
    }
  });
}

// ===== AREA TRANSITION & FIERCE DOG COUNTERPLAY =====
function travelToArea(destId, destSpawn, customCost = null) {
  if (!WK || WK.exiting) return;
  const dest = WORLD_AREAS[destId];
  if (!dest) return;
  WK.exiting = true;
  const escapedDog = WK.dog && WK.dog.st === 'chase';
  $('wlFade').style.opacity = 1;

  setTimeout(() => {
    if (!WK) return;
    const cost = customCost != null ? customCost : (WK.staminaBuff ? 4 : 6);
    hunger = Math.max(0, hunger - cost);
    cF = Math.max(0, cF - cost);
    gt += 30;
    WK.mapsCount++;
    renderHud();
    save();

    if (hunger < 10 || cF < 10) {
      WK.exiting = false;
      return finishWalk('force');
    }
    const d = isDay();
    if (d !== WK.day) { WK.day = d; song(d ? 'mus_w1' : 'mus_w2', true); }

    loadArea(destId, destSpawn || dest.defaultSpawn, false);
    $('wlFade').style.opacity = 0;
    WK.exiting = false;
    if (escapedDog) toast('Đã cắt đuôi chó dữ an toàn!');
    sfx('sx_good', 0.55);
  }, 360);
}

function useDogWhistle() {
  if (!WK || !WK.dog || WK.dog.st !== 'chase' || !(inv.whistle > 0)) return;
  inv.whistle--;
  WK.dog.st = 'flee';
  $('wlWarn').hidden = true;
  $('wlVig').classList.remove('on');
  synthTone('sine', 1650, 0.25, 0.22, 2100);
  toast('📯 Tiếng còi kiểm lâm vang lên! Chó dữ hoảng sợ cụp đuôi bỏ chạy!');
  wHud(1);
  save();
}

function dogStep(dt) {
  if (WK.interior) return;
  const d = WK.dog;
  if (!d) {
    if (WK.dogPlan) {
      WK.dogT -= dt;
      if (WK.dogT <= 0) {
        WK.dogPlan = false;
        // Spawn dog at farthest exit from player
        const exits = WORLD_AREAS[WK.area].exits;
        let best = exits[0], bd = 0;
        for (const ex of exits) {
          const dist = Math.hypot(ex.x - WK.px, ex.y - WK.py);
          if (dist > bd) { bd = dist; best = ex; }
        }
        const el = document.createElement('div');
        el.className = 'wl-spr';
        el.style.width = '4.8cqw';
        el.style.height = '3.35cqw';
        el.style.backgroundImage = `url('${spr('dog')}')`;
        el.style.backgroundSize = `${4.8 * 4}cqw 3.35cqw`;
        el.innerHTML = `<div class="wl-badge" style="background:#b3261e;border-color:#ffb4a8">⚠️ Chó dữ!</div>`;
        $('wlEnt').appendChild(el);
        WK.dog = { t: 'dog', x: best.x, y: best.y, sp: 13.5, st: 'chase', dir: 1, f: 0, ft: 0, el, sh: mkShadow(4.2) };
        WK.ents.push(WK.dog);
        $('wlWarn').hidden = false;
        $('wlWarn').textContent = inv.whistle > 0
          ? '⚠️ Chó dữ đang đuổi! Chạy sang khu khác hoặc bấm nút Còi xua chó!'
          : '⚠️ Chó dữ đang đuổi! Giữ nút ⚡ Chạy hoặc sang khu vực khác!';
        sfx('sx_bark');
        wHud(1);
      }
    }
    return;
  }

    if (d.st === 'chase') {
    d.sp = Math.min(18.0, d.sp + 0.55 * dt);
    // Recompute A* pursuit waypoint every 0.35s so dog follows bridges & dirt roads instead of running on rivers/paddies!
    d.repathT = (d.repathT || 0) - dt;
    if (d.repathT <= 0 || !d.path || !d.path.length) {
      d.repathT = 0.35;
      d.path = findWalkPath(WK.area, d.x, d.y, WK.px, WK.py);
      d.pIdx = 0;
    }
    const wp = (d.path && d.path[d.pIdx]) ? d.path[d.pIdx] : [WK.px, WK.py];
    const wdx = wp[0] - d.x, wdy = wp[1] - d.y, wdist = Math.hypot(wdx, wdy) || 1;
    if (wdist < 1.8 && d.path && d.pIdx < d.path.length - 1) d.pIdx++;
    d.dir = wdx >= 0 ? 1 : -1;
    const [dnx, dny] = moveWithSlide(WK.area, false, d.x, d.y, (wdx / wdist) * d.sp * dt, (wdy / wdist) * d.sp * 0.82 * dt);
    d.x = dnx; d.y = dny;
    const distToPlayer = Math.hypot(WK.px - d.x, WK.py - d.y);
    $('wlVig').classList.toggle('on', distToPlayer < 18);
    if (distToPlayer < 4.2) dogBite();
  } else {
    d.x -= d.dir * 26 * dt;
    if (d.x < -8 || d.x > 108) {
      d.el.remove(); d.sh && d.sh.remove();
      WK.ents = WK.ents.filter(x => x !== d);
      WK.dog = null;
      $('wlVig').classList.remove('on');
      wHud(1);
    }
  }
}

function dogBite() {
  const d = WK.dog;
  if (!d) return;
  d.st = 'flee';
  $('wlWarn').hidden = true;
  $('wlVig').classList.remove('on');
  sfx('sx_bite');
  health = Math.max(1, health - 10);
  cH = Math.max(1, cH - 10);
  WK.stat.bites++;
  renderHud(); wHud(1); save();
  flt('−10 ♥', WK.px, WK.py - 6, 'dmg');
  flt('−10 ♥', WK.cat.x, WK.cat.y - 4, 'dmg');
  $('wlk').classList.add('shk');
  setTimeout(() => $('wlk').classList.remove('shk'), 520);
  toast(`💥 Chó dữ cắn! −10 sức khoẻ cho bạn & ${wnm()} (Ghé Phòng khám Thành phố để hồi phục nhé!)`);
}

function finishWalk(why) {
  if (!WK) return;
  WK.end = true;
  WK.modal = true;
  $('wlFade').style.opacity = 0;
  const s = WK.s0, diff = (a, b) => (b - a >= 0 ? '+' : '') + (b - a);
  const reason = why === 'force'
    ? 'Độ no đã xuống dưới 10 — hai bạn cần quay về nhà ăn uống và nghỉ ngơi!'
    : 'Chuyến đi dạo khép lại thật bình yên và trọn vẹn.';
  const visitedCount = Object.keys(WK.visited).length;
  save();
  panel(`<div class="pnl wlp">
    <h2>🏠 Tổng Kết Chuyến Đi Dạo</h2>
    <p>${reason}</p>
    <p>Số khu vực đã khám phá: <b>${visitedCount}/8</b> · Lượt chuyển vùng: <b>${WK.mapsCount}</b></p>
    <p style="background:#f4ead0;padding:.8cqw 1.2cqw;border-radius:.8cqw;border:.2cqw solid #cdb78a">
      <b>Bạn:</b> Độ no ${diff(s.hunger, hunger)} · Sức khoẻ ${diff(s.health, health)}<br>
      <b>${esc(wnm())}:</b> Độ no ${diff(s.cF, cF)} · Vui vẻ ${diff(s.cJ, cJ)} · Sức khoẻ ${diff(s.cH, cH)}<br>
      <b>Thu chi & Thưởng:</b> ${diff(s.money, money)}$
    </p>
    <p>Mèo hoang kết bạn: <b>${WK.stat.friend}</b> · Gặp NPC: <b>${WK.stat.npc}</b> · Giao dịch: <b>${WK.stat.trades}</b> · Tương tác cảnh vật: <b>${WK.stat.spots}</b></p>
    <div class="row2"><button class="pb" data-a="ok">🏠 Về tới nhà</button></div>
  </div>`, {
    ok: () => {
      WK.h = {};
      document.body.classList.remove('in-walk');
      cover(() => {
        cancelAnimationFrame(WK.raf);
        unpanel();
        $('wlk').hidden = true;
        WK = null;
        goMain();
        renderHud();
      });
    }
  });
}

// ===== MAIN 60FPS PHYSICS, ANIMATION & CAMERA LOOP =====
function wLoop(ts) {
  if (!WK) return;
  WK.raf = requestAnimationFrame(wLoop);
  const dt = Math.min(0.05, (ts - WK.last) / 1000);
  WK.last = ts;
  WK.t += dt;

  if (!WK.pre && !WK.modal && !WK.end && !WK.exiting && $('bag').hidden) {
    wStep(dt);
  }
  if (WK.pre && WK.preSig !== (hunger + '_' + cF + '_' + (st.eq || '')) && $('bag').hidden && !$('wlPanel').hidden) {
    wPre();
  }
  wDraw(dt);
}

function wStep(dt) {
  const w = WK;
  // Combine 360° analog joystick + WASD/Arrow keys + A* smart tap-to-walk path!
  let ix = WJ.x, iy = WJ.y;
  const kx = WKEYS.r - WKEYS.l, ky = WKEYS.d - WKEYS.u;
  if (kx || ky) {
    const kl = Math.hypot(kx, ky) || 1;
    ix = kx / kl; iy = ky / kl;
    w.tapTarget = null;
    w.navPath = null;
    if (!WJ.on) $('wlKnob').style.transform = `translate3d(${(ix * 3.6).toFixed(2)}cqw, ${(iy * 3.6).toFixed(2)}cqw, 0)`;
  } else if (!WJ.on && !ix && !iy) {
    $('wlKnob').style.transform = 'translate3d(0,0,0)';
    if (w.navPath && w.navPath.pts.length > 0) {
      const ent = w.navPath.ent;
      if (ent && Math.hypot(ent.x - w.px, ent.y - w.py) <= (ent.t === 'keeper' ? 11.5 : 8.0)) {
        w.navPath = null;
        triggerInteraction(ent);
      } else {
        const tgt = w.navPath.pts[w.navPath.idx];
        const dx = tgt[0] - w.px, dy = tgt[1] - w.py;
        const dist = Math.hypot(dx, dy);
        if (dist < 1.5) {
          w.navPath.idx++;
          if (w.navPath.idx >= w.navPath.pts.length) {
            w.navPath = null;
            if (ent && Math.hypot(ent.x - w.px, ent.y - w.py) <= 12.5) triggerInteraction(ent);
          }
        } else {
          ix = dx / dist;
          iy = (dy / dist) / 0.82; // compensate foreshortening so A* angle tracks true map vector!
          const m = Math.hypot(ix, iy) || 1;
          ix /= m; iy /= m;
        }
      }
    }
  } else if (WJ.on) {
    w.tapTarget = null;
    w.navPath = null;
  }

  const sprinting = w.sprint || WKEYS.shift;
  const lowEnergy = Math.min(hunger / mxF(), cF / 100) < 0.28;
  const maxSpd = (w.interior ? 19 : 22) * (sprinting ? 1.38 : 1.0) * (lowEnergy ? 0.85 : 1.0);

  // Smooth inertia velocity interpolation
  const tvx = ix * maxSpd;
  const tvy = iy * maxSpd * 0.82;
  const smooth = (Math.hypot(ix, iy) > 0.04 ? 14 : 18) * dt;
  w.vx += (tvx - w.vx) * Math.min(1, smooth);
  w.vy += (tvy - w.vy) * Math.min(1, smooth);

  const curSpd = Math.hypot(w.vx, w.vy);
  w.mv = curSpd > 0.8;
  if (Math.abs(w.vx) > 0.5) w.face = w.vx > 0 ? 1 : -1;

  if (w.mv) {
    const prevX = w.px, prevY = w.py;
    const [cx, cy] = moveWithSlide(w.interior || w.area, !!w.interior, w.px, w.py, w.vx * dt, w.vy * dt);
    w.px = cx;
    w.py = cy;
    // Record walkable breadcrumb trail for the follower cat so the cat stays on bridges, stairs & dikes!
    if (!w.trail.length || Math.hypot(cx - w.trail[0][0], cy - w.trail[0][1]) > 1.2) {
      w.trail.unshift([cx, cy]);
      if (w.trail.length > 10) w.trail.pop();
    }
    const movedDist = Math.hypot(cx - prevX, cy - prevY);
    if (movedDist < 0.02 && w.navPath) {
      // Advance waypoint if hugging corner
      w.navPath.idx++;
      if (w.navPath.idx >= w.navPath.pts.length) w.navPath = null;
    }

    w.animT += dt * (7.2 + curSpd * 0.28);
    w.animF = 1 + (Math.floor(w.animT) % 5);

    w.stepT -= dt * (sprinting ? 1.35 : 1);
    if (w.stepT <= 0) {
      w.stepT = 0.24;
      spawnFootstepParticle(w.px - w.face * 1.0, w.py + 0.3);
      if (Math.random() < 0.45) {
        const surf = w.interior ? 'wood' : (w.wea === 'snow' || season() === 'winter' ? 'snow' : WORLD_AREAS[w.area].surface);
        sfxStep(surf);
      }
    }
  } else {
    w.animF = 0;
  }

  // Winter cold breath mist puff
  if (!w.interior && (season() === 'winter' || w.wea === 'snow')) {
    w.breathT -= dt;
    if (w.breathT <= 0) {
      w.breathT = rn(2.1, 3.0);
      spawnBreathMist(w.px + w.face * 0.9, w.py - 5.6);
    }
  }

  // Cat AI following player's walkable breadcrumb trail & A* recovery around L-bend stairs/bridges!
  const mKey = maskKey(w.interior || w.area, !!w.interior);
  let targetCatX = w.px - w.face * 3.2, targetCatY = w.py + 0.7;
  if (w.trail && w.trail.length >= 2) {
    // Pick the breadcrumb ~3.4% behind player along the actual walked path
    const idx = Math.min(w.trail.length - 1, 2);
    targetCatX = w.trail[idx][0];
    targetCatY = w.trail[idx][1];
  } else {
    [targetCatX, targetCatY] = nearestWalkablePoint(mKey, targetCatX, targetCatY, 8);
  }
  const distToPlayer = Math.hypot(w.px - w.cat.x, w.py - w.cat.y);
  let stepTargetX = targetCatX, stepTargetY = targetCatY;
  // If cat got separated around an L-bend staircase or bridge (>6.5%), follow A* path right up the stairs!
  if (distToPlayer > 6.5) {
    w.cat.repathT = (w.cat.repathT || 0) - dt;
    if (w.cat.repathT <= 0 || !w.cat.cPath || !w.cat.cPath.length) {
      w.cat.repathT = 0.28;
      w.cat.cPath = findWalkPath(mKey, w.cat.x, w.cat.y, targetCatX, targetCatY);
      w.cat.cpIdx = 0;
    }
    if (w.cat.cPath && w.cat.cPath[w.cat.cpIdx]) {
      stepTargetX = w.cat.cPath[w.cat.cpIdx][0];
      stepTargetY = w.cat.cPath[w.cat.cpIdx][1];
      if (Math.hypot(stepTargetX - w.cat.x, stepTargetY - w.cat.y) < 1.4 && w.cat.cpIdx < w.cat.cPath.length - 1) {
        w.cat.cpIdx++;
        stepTargetX = w.cat.cPath[w.cat.cpIdx][0];
        stepTargetY = w.cat.cPath[w.cat.cpIdx][1];
      }
    }
  } else {
    w.cat.cPath = null;
  }
  const cdx = stepTargetX - w.cat.x, cdy = stepTargetY - w.cat.y;
  const cDist = Math.hypot(cdx, cdy);
  if (cDist > 0.4) {
    const catSpd = distToPlayer > 8 ? 26 : 19;
    const step = Math.min(cDist, catSpd * dt);
    const [ncx, ncy] = moveWithSlide(w.interior || w.area, !!w.interior, w.cat.x, w.cat.y, (cdx / cDist) * step, (cdy / cDist) * step);
    w.cat.x = ncx;
    w.cat.y = ncy;
  }
  w.cat.mv = cDist > 0.85;
  if (Math.abs(cdx) > 0.45) w.cat.dir = cdx > 0 ? 1 : -1;
  w.cat.idleT = w.cat.mv ? 0 : w.cat.idleT + dt;
  if (w.cat.happyT > 0) w.cat.happyT = Math.max(0, w.cat.happyT - dt);
  w.cat.ft += dt * (sprinting ? 1.3 : 1);
  if (w.cat.ft > 0.105) {
    w.cat.ft = 0;
    w.cat.f = (w.cat.f + 1) % 4;
  }

  // Update Pedestrians, Stray Cats, Critters & Scenic auto-bubbles
  for (const e of w.ents) {
    if (e.t === 'ped') {
      if (e.pauseT > 0) {
        e.pauseT -= dt;
        e.f = 0;
      } else {
        const tgt = e.pts[e.wp];
        const dx = tgt[0] - e.x, dy = tgt[1] - e.y;
        const dist = Math.hypot(dx, dy);
        if (dist < 1.2) {
          e.wp = (e.wp + 1) % e.pts.length;
          if (Math.random() < 0.25) e.pauseT = rn(1.0, 2.2);
        } else {
          e.dir = dx >= 0 ? 1 : -1;
          e.x += (dx / dist) * e.sp * dt;
          e.y += (dy / dist) * e.sp * 0.82 * dt;
          e.ft += dt * 8.5;
          e.f = 1 + (Math.floor(e.ft) % 5);
        }
      }
    } else if (e.t === 'stray' && !e.done) {
      const dx = e.tx - e.x, dy = e.ty - e.y, dist = Math.hypot(dx, dy);
      if (dist < 0.6) {
        e.mv = false; e.f = 0;
        e.waitT -= dt;
        if (e.waitT <= 0) {
          e.waitT = rn(2.2, 4.8);
          // Pick a walkable wander point near e.ox, e.oy so stray cats NEVER walk into rivers or rice paddies!
          for (let tries = 0; tries < 8; tries++) {
            const cx = e.ox + rn(-4.0, 4.0), cy = e.oy + rn(-2.6, 2.6);
            if (isWalkable(w.interior || w.area, !!w.interior, cx, cy)) {
              e.tx = cx; e.ty = cy; break;
            }
          }
        }
      } else {
        e.mv = true;
        e.dir = dx >= 0 ? 1 : -1;
        const [snx, sny] = moveWithSlide(w.interior || w.area, !!w.interior, e.x, e.y, (dx / dist) * 3.4 * dt, (dy / dist) * 2.7 * dt);
        if (Math.hypot(snx - e.x, sny - e.y) < 0.01) { e.tx = e.x; e.ty = e.y; }
        else { e.x = snx; e.y = sny; }
        e.ft += dt * 7.5;
        e.f = Math.floor(e.ft) % 4;
      }
    } else if (e.t === 'critter') {
      const tx = e.to1 ? e.x1 : e.x0, ty = e.to1 ? e.y1 : e.y0;
      const dx = tx - e.x, dy = ty - e.y, dist = Math.hypot(dx, dy);
      if (dist < 0.5) e.to1 = !e.to1;
      else {
        e.dir = dx >= 0 ? 1 : -1;
        e.x += (dx / dist) * e.sp * dt;
        e.y += (dy / dist) * e.sp * dt;
      }
    }

    // Scenic & Pedestrian ambient speech bubbles when player walks nearby!
    if (e.t === 'scenic' || e.t === 'ped') {
      if (e.sayT > 0) {
        e.sayT -= dt;
        if (e.sayT <= 0 && e.el) {
          const b = e.el.querySelector('.wl-speech');
          if (b) b.remove();
        }
      }
      e.autoCool -= dt;
      if (e.autoCool <= 0 && Math.hypot(e.x - w.px, e.y - w.py) < 12.5) {
        popScenicBubble(e, false);
      }
    }
  }

  dogStep(dt);

  // Detect nearest interactive target (Doors, Store Exit, Shopkeeper, Func NPCs, Strays, Hotspots, Exits)
  let near = null, bestD = 8.2;
  const chased = w.dog && w.dog.st === 'chase';

  for (const e of w.ents) {
    const d = Math.hypot(e.x - w.px, e.y - w.py);
    if (e.matEl) e.matEl.classList.toggle('near', d < 6.8);
    if (e.nodeEl) e.nodeEl.classList.toggle('near', d < 7.2);
    if (e.ringEl) e.ringEl.classList.toggle('near', d < 6.5 && !w.spotsUsed[e.sp.id]);

    // Auto-step onto exit portal if walking right onto its center (< 2.7)!
    if (e.t === 'exit' && d < 2.6) {
      travelToArea(e.ex.to, e.ex.spawnAtDest);
      return;
    }
    if (e.t === 'store_exit' && d < 2.8) {
      exitCityStore();
      return;
    }

    // Priority weighting so doors & functional NPCs win over exits/scenic
    if (chased && e.t !== 'exit' && e.t !== 'door') continue;
    if (e.t === 'stray' && e.done) continue;
    if (e.t === 'ped' || e.t === 'critter' || e.t === 'dog') continue;
    if (e.t === 'scenic') continue; // Scenic NPCs show world speech bubbles directly without stealing the main action button!

    const reach = e.t === 'keeper' ? 12.0 : e.t === 'door' ? 7.4 : e.t === 'npc' || e.t === 'merch' ? 8.5 : 7.2;
    if (d < reach && d < bestD) {
      bestD = d;
      near = e;
    }
  }

  w.near = near;
  updateActionButton(near);
}

function updateActionButton(n) {
  const a = $('wlAct');
  if (!n) {
    if (!a.hidden) { a.hidden = true; WK.actSig = ''; }
    return;
  }
  const cost = WK.staminaBuff ? 4 : 6;
  const sig = `${n.t}_${n.storeId || ''}_${n.id || ''}_${n.ex ? n.ex.to : ''}_${n.sp ? n.sp.id : ''}_${cost}`;
  if (WK.actSig === sig && !a.hidden) return;
  WK.actSig = sig;
  a.hidden = false;
  a.className = 'pb';
  if (n.t === 'door') {
    a.classList.add('door-act');
    a.innerHTML = `<span>${n.label}</span><small>Không tốn độ no</small>`;
  } else if (n.t === 'store_exit') {
    a.classList.add('door-act');
    a.innerHTML = `<span>🚪 Ra ngoài Thành phố</span>`;
  } else if (n.t === 'keeper') {
    a.classList.add('door-act');
    a.innerHTML = `<span>${n.S.icon} Mua sắm · ${esc(n.S.keeperName)}</span><small>${esc(n.S.short)}</small>`;
  } else if (n.t === 'exit') {
    a.classList.add('exit-act');
    a.innerHTML = `<span>Sang ${n.ex.label}</span><small>−${cost} độ no · +30 phút</small>`;
  } else if (n.t === 'npc') {
    a.innerHTML = `<span>${n.data.badge} ${esc(n.data.name)}</span><small>Trò chuyện & Mini-game</small>`;
  } else if (n.t === 'merch') {
    a.innerHTML = `<span>🔮 Thương nhân bí ẩn</span><small>Hàng hiếm & Tráo cốc</small>`;
  } else if (n.t === 'stray') {
    a.innerHTML = `<span>🐾 Làm quen mèo hoang</span><small>Kết bạn nhận quà</small>`;
  } else if (n.t === 'spot' || n.t === 'interior_spot') {
    a.innerHTML = `<span>${n.sp.label}</span><small>Tương tác bản đồ</small>`;
  }
}

function triggerInteraction(n) {
  if (!WK || !n || WK.modal) return;
  WJ.x = 0; WJ.y = 0; WK.tapTarget = null;
  if (n.t === 'door') enterCityStore(n.storeId);
  else if (n.t === 'store_exit') exitCityStore();
  else if (n.t === 'keeper') openStoreCatalog(n.storeId);
  else if (n.t === 'exit') travelToArea(n.ex.to, n.ex.spawnAtDest);
  else if (n.t === 'npc') npcOpen(n);
  else if (n.t === 'merch') merchOpen(n);
  else if (n.t === 'stray') strayOpen(n);
  else if (n.t === 'spot') useMapHotspot(n);
  else if (n.t === 'interior_spot') useInteriorSpot(n);
}

function spawnFootstepParticle(wx, wy) {
  const u = document.createElement('div');
  const cls = !WK.interior && (WK.wea === 'snow' || season() === 'winter') ? ' snow'
    : (!WK.interior && WK.wea === 'rain' ? ' rain' : '');
  u.className = 'wldu' + cls;
  u.style.left = wx + '%';
  u.style.top = (wy * 0.5625) + 'cqw';
  u.style.zIndex = Math.round(wy * 10) - 2;
  $('wlEnt').appendChild(u);
  setTimeout(() => u.remove(), cls === ' snow' ? 1400 : 520);
}

function spawnBreathMist(wx, wy) {
  const u = document.createElement('div');
  u.className = 'wldu snow';
  u.style.background = 'rgba(255,255,255,0.55)';
  u.style.left = wx + '%';
  u.style.top = (wy * 0.5625) + 'cqw';
  u.style.zIndex = 2100;
  $('wlEnt').appendChild(u);
  setTimeout(() => u.remove(), 950);
}

// Smooth GPU Camera Tracking
function snapCamera() {
  if (!WK) return;
  const z = WK.interior ? 1.12 : WK.zoom;
  const maxPanX = 100 * (z - 1);
  const maxPanY = 56.25 * (z - 1);
  WK.camX = Math.max(-maxPanX, Math.min(0, 50 - WK.px * z));
  WK.camY = Math.max(-maxPanY, Math.min(0, 28.125 - (WK.py * 0.5625) * z));
}

function wDraw(dt) {
  const w = WK;
  if (!w) return;

  // 1. Smoothly pan & scale #wlWorld
  const z = w.interior ? 1.14 : w.zoom;
  const maxPanX = 100 * (z - 1);
  const maxPanY = 56.25 * (z - 1);
  const targetCamX = Math.max(-maxPanX, Math.min(0, 50 - (w.px + w.face * 3.5) * z));
  const targetCamY = Math.max(-maxPanY, Math.min(0, 28.125 - (w.py * 0.5625) * z));
  w.camX += (targetCamX - w.camX) * Math.min(1, dt * 6.5);
  w.camY += (targetCamY - w.camY) * Math.min(1, dt * 6.5);
  $('wlWorld').style.transform = `translate3d(${w.camX.toFixed(3)}cqw, ${w.camY.toFixed(3)}cqw, 0) scale(${z})`;

  // 2. Render Player with Y-sorting, stride bob & idle breathing
  const pWy = w.py * 0.5625;
  const pBob = w.mv ? -Math.abs(Math.sin(w.animT * Math.PI)) * 0.24 : 0;
  const idleBreath = !w.mv ? 1 + Math.sin(w.t * 2.6) * 0.014 : 1;
  w.pl.style.backgroundPosition = `${-w.animF * 4.9}cqw 0cqw`;
  w.pl.style.left = (w.px - 2.45) + 'cqw';
  w.pl.style.top = (pWy - 7.75 + pBob) + 'cqw';
  w.pl.style.transform = `scaleX(${w.face < 0 && w.animF > 0 ? -1 : 1}) scaleY(${idleBreath.toFixed(3)})`;
  w.pl.style.zIndex = Math.round(w.py * 10);

  w.shP.style.left = w.px + 'cqw';
  w.shP.style.top = (pWy - 0.1) + 'cqw';
  w.shP.style.zIndex = Math.round(w.py * 10) - 1;

  // 3. Render Player's Cat (with real scarf / raincoat sprite frames!)
  const eq = st.eq || '';
  let catFrame;
  if (w.cat.happyT > 0 && !w.cat.mv) catFrame = 5; // Happy purring pose!
  else if (!w.cat.mv && w.cat.idleT > 1.1 && !eq.includes('s') && !eq.includes('y')) catFrame = 4; // Sitting idle!
  else if (eq.includes('s')) catFrame = 6; // Red winter scarf frame!
  else if (eq.includes('y')) catFrame = 7; // Yellow hooded raincoat frame!
  else catFrame = w.cat.mv ? w.cat.f : 0;

  const cWy = w.cat.y * 0.5625;
  const cBob = w.cat.mv ? -Math.abs(Math.sin(w.t * 14)) * 0.18 : 0;
  w.ct.style.backgroundPosition = `${-catFrame * 4.3}cqw 0cqw`;
  w.ct.style.left = (w.cat.x - 2.15) + 'cqw';
  w.ct.style.top = (cWy - 3.5 + cBob) + 'cqw';
  w.ct.style.transform = w.cat.dir < 0 ? 'scaleX(-1)' : '';
  w.ct.style.zIndex = Math.round(w.cat.y * 10);

  w.shC.style.left = w.cat.x + 'cqw';
  w.shC.style.top = (cWy - 0.08) + 'cqw';
  w.shC.style.zIndex = Math.round(w.cat.y * 10) - 1;

  // 4. Update 2D Catenary Sagging Leash SVG (viewBox 0 0 100 56.25)
  const hx = w.px - w.face * 0.85;
  const hy = pWy - 3.6 + pBob;
  const nx = w.cat.x + w.cat.dir * 0.75;
  const ny = cWy - 1.7 + cBob;
  const span = Math.hypot(hx - nx, hy - ny);
  const sag = Math.max(0.4, 2.3 - span * 0.22);
  const mx = (hx + nx) * 0.5, my = (hy + ny) * 0.5 + sag;
  const pathD = `M${hx.toFixed(2)} ${hy.toFixed(2)} Q${mx.toFixed(2)} ${my.toFixed(2)} ${nx.toFixed(2)} ${ny.toFixed(2)}`;
  $('wlLo').setAttribute('d', pathD);
  $('wlLp').setAttribute('d', pathD);

  // 5. Render All World Entities (NPCs, Pedestrians, Strays, Dog, Critters)
  for (const e of w.ents) {
    if (!e.el) continue;
    if (e.fadeOut) {
      e.op = (e.op == null ? 1 : e.op) - dt * 1.8;
      e.el.style.opacity = Math.max(0, e.op);
      if (e.op <= 0) { e.el.remove(); e.sh && e.sh.remove(); e.el = null; continue; }
    }
    const ey = e.y * 0.5625;
    const zIdx = Math.round(e.y * 10);
    if (e.sh) {
      e.sh.style.left = e.x + 'cqw';
      e.sh.style.top = (ey - 0.1) + 'cqw';
      e.sh.style.zIndex = zIdx - 1;
    }

    if (e.t === 'npc' || e.t === 'keeper' || e.t === 'merch' || e.t === 'scenic') {
      const wHalf = parseFloat(e.el.style.width) * 0.5;
      const hFull = parseFloat(e.el.style.height);
      const breath = 1 + Math.sin(w.t * 2.3 + (e.bobPh || 0)) * 0.013;
      e.el.style.left = (e.x - wHalf) + 'cqw';
      e.el.style.top = (ey - hFull + 0.15) + 'cqw';
      e.el.style.transform = `scaleY(${breath.toFixed(3)})`;
      e.el.style.zIndex = zIdx;
      e.el.classList.toggle('near-hl', w.near === e);
    } else if (e.t === 'ped') {
      const bob = e.f > 0 ? -Math.abs(Math.sin(e.ft * Math.PI)) * 0.18 : 0;
      const fl = e.dir < 0 && e.f > 0;
      e.el.style.backgroundPosition = `${-e.f * 4.7}cqw 0cqw`;
      e.el.style.left = (e.x - 2.35) + 'cqw';
      e.el.style.top = (ey - 7.45 + bob) + 'cqw';
      e.el.style.transform = fl ? 'scaleX(-1)' : '';
      e.el.classList.toggle('wl-flipped', fl);
      e.el.style.zIndex = zIdx;
    } else if (e.t === 'stray') {
      const bob = e.mv ? -Math.abs(Math.sin(w.t * 11)) * 0.14 : 0;
      const fl = e.dir < 0;
      e.el.style.backgroundPosition = `${-e.f * 3.9}cqw ${-e.ki * 3.35}cqw`;
      e.el.style.left = (e.x - 1.95) + 'cqw';
      e.el.style.top = (ey - 3.2 + bob) + 'cqw';
      e.el.style.transform = fl ? 'scaleX(-1)' : '';
      e.el.classList.toggle('wl-flipped', fl);
      e.el.style.zIndex = zIdx;
      e.el.classList.toggle('near-hl', w.near === e && !e.done);
    } else if (e.t === 'dog') {
      e.ft += dt * 13;
      const df = Math.floor(e.ft) % 4;
      const bob = -Math.abs(Math.sin(w.t * 14)) * 0.25;
      const fl = (e.st === 'flee' ? -e.dir : e.dir) < 0;
      e.el.style.backgroundPosition = `${-df * 4.8}cqw 0cqw`;
      e.el.style.left = (e.x - 2.4) + 'cqw';
      e.el.style.top = (ey - 3.2 + bob) + 'cqw';
      e.el.style.transform = fl ? 'scaleX(-1)' : '';
      e.el.classList.toggle('wl-flipped', fl);
      e.el.style.zIndex = zIdx;
    } else if (e.t === 'critter') {
      const cf = Math.floor(w.t * 3.2 + e.x0) % 2;
      e.el.style.backgroundPosition = `${-cf * 2.5}cqw 0cqw`;
      e.el.style.left = (e.x - 1.25) + 'cqw';
      e.el.style.top = (ey - 1.8) + 'cqw';
      e.el.style.transform = e.dir < 0 ? 'scaleX(-1)' : '';
      e.el.style.zIndex = zIdx;
    }
  }

  w.hudT -= dt;
  if (w.hudT <= 0) { w.hudT = 0.25; wHud(); }
  w.lightT -= dt;
  if (w.lightT <= 0) { w.lightT = 0.8; updateWalkLighting(); }
  renderWalkFx(dt);
}

function wHud() {
  if (!WK) return;
  const setBar = (b, t, vv, m, lo) => {
    $(b).style.width = Math.max(0, Math.min(100, 100 * vv / m)) + '%';
    $(t).textContent = Math.round(vv) + '/' + m;
    if (lo != null) $(b).classList.toggle('lo', lo);
  };
  setBar('wlBa', 'wlTa', hunger, mxF(), hunger < 10);
  setBar('wlBc', 'wlTc', cF, 100, cF < 10);
  setBar('wlBk', 'wlTk', health, mxH(), health <= mxH() * 0.2);
  setBar('wlBp', 'wlTp', cH, 100, cH <= 20);
  setBar('wlBh', 'wlTh', cJ, 100);
  $('wlNm').textContent = wnm();

  const we = WEA[WK.wea] || WEA.clear;
  $('wlWi').textContent = we.em;
  $('wlWt').textContent = we.n;

  const m = clock();
  $('wlCk').textContent = p2(Math.floor(m / 60) % 24) + ':' + p2(Math.floor(m % 60));
  $('wlDt').textContent = calLine();

  if (WK.interior) {
    const S = CITY_STORES[WK.interior];
    $('wlAreaBadge').textContent = `${S.icon} ${S.short}`;
  } else {
    const A = WORLD_AREAS[WK.area];
    $('wlAreaBadge').textContent = `${A.icon} ${A.name}`;
  }
  $('wlMoney').textContent = `💰 ${money}$`;

  const wBtn = $('wlWhistle');
  if (wBtn) {
    const hasW = (inv.whistle || 0) > 0;
    wBtn.hidden = !hasW;
    if (hasW) $('wlWhCnt').textContent = 'x' + inv.whistle;
  }
}

// ===== BIND WALK CONTROLS (SMOOTH 360° JOYSTICK, KEYBOARD, TAP-TO-WALK, BUTTONS) =====
function initWalk() {
  $('walk').onclick = openWalk;
  $('wlPanel').onclick = e => {
    if (!WK) return;
    const b = e.target.closest('[data-a]');
    if (b && !b.disabled && WK.h && WK.h[b.dataset.a]) WK.h[b.dataset.a](b.dataset);
  };

  $('wlAct').onclick = () => { if (WK && WK.near && !WK.modal) triggerInteraction(WK.near); };
  $('wlB1').onclick = () => { if (WK && !WK.pre) openBag('self'); };
  $('wlB2').onclick = () => { if (WK && !WK.pre) openBag('cat'); };
  $('wlWhistle').onclick = () => useDogWhistle();

  $('wlMapBtn').onclick = () => openWorldMapModal();
  $('wlZoomBtn').onclick = () => {
    if (!WK || WK.interior) return;
    WK.zoom = WK.zoom > 1.15 ? 1.0 : 1.34;
    $('wlZoomBtn').textContent = WK.zoom > 1.15 ? '🔍 Toàn cảnh' : '🔍 Cận cảnh';
  };

  $('wlHome').onclick = () => {
    if (!WK || WK.end || WK.pre || WK.exiting || WK.modal) return;
    panel(`<div class="pnl wlp"><h2>🏠 Kết thúc đi dạo & Về nhà?</h2>
      <p>Bạn và ${esc(wnm())} muốn quay về nhà nghỉ ngơi ngay bây giờ chứ?</p>
      <div class="row2"><button class="pb" data-a="y">🏠 Về nhà</button><button class="pb alt" data-a="n">Đi tiếp</button></div></div>`, {
      y: () => { unpanel(); finishWalk('home'); },
      n: unpanel
    });
  };

  // Sprint hold / toggle button
  const spBtn = $('wlSprint');
  spBtn.addEventListener('pointerdown', e => {
    e.preventDefault();
    if (!WK) return;
    WK.sprint = !WK.sprint;
    spBtn.classList.toggle('on', WK.sprint);
  });

  // Smooth 360° Analog Virtual Joystick
  const jZone = $('wlJoyZone'), joy = $('wlJoy'), knob = $('wlKnob');
  const updateJoy = e => {
    const r = joy.getBoundingClientRect();
    const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    const maxR = r.width * 0.44;
    let dx = (e.clientX - cx) / maxR;
    let dy = (e.clientY - cy) / maxR;
    const mag = Math.hypot(dx, dy);
    if (mag < 0.12) {
      WJ.x = 0; WJ.y = 0;
      knob.style.transform = 'translate3d(0,0,0)';
      return;
    }
    if (mag > 1) { dx /= mag; dy /= mag; }
    // Smooth curve response for fine low-speed walking and brisk full-tilt stride
    const curved = Math.min(1, (mag - 0.12) / 0.88);
    WJ.x = (dx / Math.max(mag, 1)) * (mag > 1 ? 1 : curved);
    WJ.y = (dy / Math.max(mag, 1)) * (mag > 1 ? 1 : curved);
    knob.style.transform = `translate3d(${(dx * 3.8).toFixed(2)}cqw, ${(dy * 3.8).toFixed(2)}cqw, 0)`;
  };

  jZone.addEventListener('pointerdown', e => {
    WJ.on = true;
    WJ.pid = e.pointerId;
    joy.classList.add('on');
    try { jZone.setPointerCapture(e.pointerId); } catch (x) {}
    updateJoy(e);
    e.preventDefault();
    e.stopPropagation();
  });
  jZone.addEventListener('pointermove', e => {
    if (WJ.on && e.pointerId === WJ.pid) updateJoy(e);
  });
  const resetJoy = e => {
    if (!WJ.on || (e && e.pointerId !== WJ.pid)) return;
    WJ.on = false; WJ.pid = null; WJ.x = 0; WJ.y = 0;
    joy.classList.remove('on');
    knob.style.transform = 'translate3d(0,0,0)';
  };
  ['pointerup', 'pointercancel'].forEach(evName => jZone.addEventListener(evName, resetJoy));

  // Smart A* Tap-to-walk on #wlWorld map floor (climbs stairs, crosses bridges, avoids rivers & paddies!)
  $('wlWorld').addEventListener('pointerdown', e => {
    if (!WK || WK.pre || WK.modal || WK.end || WK.exiting) return;
    if (e.target.closest('.wl-npc-hit,.wl-exit-node')) return;
    const r = $('wlWorld').getBoundingClientRect();
    const rawX = ((e.clientX - r.left) / r.width) * 100;
    const rawY = ((e.clientY - r.top) / r.height) * 100;
    const key = maskKey(WK.interior || WK.area, !!WK.interior);
    // Allow tapping directly on walkable path or within ~4% curb tolerance (snapping to nearest walkable tile, NOT into rivers/paddies!)
    const [wx, wy] = nearestWalkablePoint(key, rawX, rawY, 6);
    if (isMaskWalkable(key, wx, wy) && Math.hypot(wx - rawX, wy - rawY) <= 4.5) {
      startSmartTapWalk(wx, wy, null);
      const rp = document.createElement('div');
      rp.className = 'wl-tap-ring';
      rp.style.left = wx + '%';
      rp.style.top = wy + '%';
      $('wlDecor').appendChild(rp);
      setTimeout(() => rp.remove(), 560);
    }
  });

  // Full 8-direction WASD + Arrow keys + Shift Sprint + Space/E Interact + M Map
  addEventListener('keydown', e => {
    if (!WK || state !== 'walk') return;
    if (document.activeElement && ['INPUT', 'TEXTAREA'].includes(document.activeElement.tagName)) return;
    const k = e.key;
    if (k === 'ArrowLeft' || k === 'a' || k === 'A') WKEYS.l = 1;
    else if (k === 'ArrowRight' || k === 'd' || k === 'D') WKEYS.r = 1;
    else if (k === 'ArrowUp' || k === 'w' || k === 'W') WKEYS.u = 1;
    else if (k === 'ArrowDown' || k === 's' || k === 'S') WKEYS.d = 1;
    else if (k === 'Shift') { WKEYS.shift = 1; spBtn.classList.add('on'); }
    else if (k === ' ' || k === 'e' || k === 'E') {
      WKEYS.act = 1;
      if (!WK.modal && WK.near) triggerInteraction(WK.near);
    } else if ((k === 'm' || k === 'M') && !WK.modal && !WK.pre) {
      openWorldMapModal();
    }
  });
  addEventListener('keyup', e => {
    const k = e.key;
    if (k === 'ArrowLeft' || k === 'a' || k === 'A') WKEYS.l = 0;
    else if (k === 'ArrowRight' || k === 'd' || k === 'D') WKEYS.r = 0;
    else if (k === 'ArrowUp' || k === 'w' || k === 'W') WKEYS.u = 0;
    else if (k === 'ArrowDown' || k === 's' || k === 'S') WKEYS.d = 0;
    else if (k === 'Shift') { WKEYS.shift = 0; if (WK && !WK.sprint) spBtn.classList.remove('on'); }
    else if (k === ' ' || k === 'e' || k === 'E') WKEYS.act = 0;
  });
}
