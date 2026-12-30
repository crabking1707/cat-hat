// ===== 16 UNIQUE INTERACTIVE NPC MINI-GAMES, STRAY CAT TRUST & MYSTERIOUS MERCHANT =====

function finishMiniGame(npcEntity, win, summaryHtml, bonusCoins = 0, joyGain = 0, rewardItem = null) {
  if (!window.WK) return;
  clearMgTimers();
  let earned = 0;
  if (bonusCoins > 0) earned = walkGainMoney(bonusCoins);
  if (joyGain > 0) cJ = cl(cJ + joyGain);
  if (rewardItem) inv[rewardItem] = (inv[rewardItem] || 0) + 1;
  if (win) {
    st.mgW = (st.mgW || 0) + 1;
    sfx('sx_good', 0.85);
  } else {
    sfx('sx_bad', 0.55);
  }
  renderHud();
  save();
  const rewardBits = [];
  if (earned > 0) rewardBits.push(`+${earned}$`);
  if (joyGain > 0) rewardBits.push(`${esc(wnm())} +${joyGain} vui`);
  if (rewardItem) rewardBits.push(`+1 ${esc(itn(rewardItem))}`);
  npcMenu(npcEntity, `${summaryHtml}${rewardBits.length ? ' — Phần thưởng: ' + rewardBits.join(', ') : ''}`);
}

function launchNpcMiniGame(key, npcEntity) {
  const fn = MG_REGISTRY[key];
  if (fn) fn(npcEntity);
}

const MG_REGISTRY = {
  // 1. Họa sĩ Rêu — Pha Màu Vẽ Mèo (Color Palette Memory Match)
  palette(e) {
    const COLORS = [
      { id: 'amber', n: 'Vàng nắng', hex: '#f4b942' },
      { id: 'rose',  n: 'Hồng phấn', hex: '#f27999' },
      { id: 'sky',   n: 'Xanh trời', hex: '#5ab4e6' },
      { id: 'leaf',  n: 'Xanh lá',   hex: '#68b85d' },
      { id: 'plum',  n: 'Tím mộng',  hex: '#9d74d6' },
      { id: 'clay',  n: 'Nâu mướp',  hex: '#a8754d' }
    ];
    const target = shuf(COLORS).slice(0, 4);
    let phase = 'watch', picked = [], watchLeft = 2.8, ended = false;

    panel(`<div class="pnl wlp"><h2>🎨 Pha Màu Vẽ ${esc(wnm())}</h2>
      <p id="mgPalSub">Quan sát thứ tự 4 mảng màu Họa sĩ Rêu đang phác thảo!</p>
      <div class="wl-mg-grid" style="grid-template-columns:repeat(4,auto)">
        ${[0, 1, 2, 3].map(i => `<div class="wl-mg-cell" id="mgPalSlot${i}" style="font-size:1.4cqw;color:#fff;text-shadow:0 .1cqw #000"></div>`).join('')}
      </div>
      <p id="mgPalWait" style="color:#a8431f;font-weight:700">Hãy ghi nhớ 4 sắc màu bức tranh mèo cưng (<span id="mgPalSec">2.8</span>s)...</p>
      <div class="row2" id="mgPalBtns" hidden>
        ${COLORS.map(c => `<button class="pb" data-a="pick" data-c="${c.id}" style="background:${c.hex};text-shadow:0 .15cqw #000">${c.n}</button>`).join('')}
      </div>
      <div class="row2"><button class="pb alt" data-a="quit">Thôi</button></div></div>`, {
      quit: () => { ended = true; npcMenu(e, 'Khi nào có hứng vẽ lại ghé chỗ tôi nhé!'); },
      pick: d => {
        if (ended || phase !== 'pick') return;
        const col = COLORS.find(x => x.id === d.c);
        if (!col) return;
        picked.push(col);
        sfxNote(360 + picked.length * 70);
        syncSlots();
        if (picked.length >= 4) {
          ended = true;
          const ok = picked.filter((x, i) => x.id === target[i].id).length;
          const win = ok >= 3;
          mgTimeout(() => finishMiniGame(e, win, `Bạn pha đúng ${ok}/4 tông màu bức tranh!`, ok * 6 + (ok === 4 ? 10 : 0), ok * 3), 240);
        }
      }
    });

    const syncSlots = () => {
      const sub = $('mgPalSub');
      if (sub) sub.textContent = phase === 'watch'
        ? 'Quan sát thứ tự 4 mảng màu Họa sĩ Rêu đang phác thảo!'
        : `Chọn đúng màu thứ ${Math.min(4, picked.length + 1)}/4 cho bức tranh:`;
      for (let i = 0; i < 4; i++) {
        const el = $('mgPalSlot' + i);
        if (!el) continue;
        const c = phase === 'watch' ? target[i] : picked[i];
        el.style.background = c ? c.hex : '#efe6cf';
        el.style.color = c ? '#fff' : '#7a5c3c';
        el.textContent = c ? c.n : '?';
      }
    };
    syncSlots();

    const iv = mgInterval(() => {
      if (ended || !WK || !WK.modal) { clearInterval(iv); return; }
      watchLeft = Math.max(0, watchLeft - 0.1);
      const secEl = $('mgPalSec');
      if (secEl) secEl.textContent = watchLeft.toFixed(1);
      if (watchLeft <= 0) {
        clearInterval(iv);
        phase = 'pick';
        const wEl = $('mgPalWait'), bEl = $('mgPalBtns');
        if (wEl) wEl.hidden = true;
        if (bEl) bEl.hidden = false;
        syncSlots();
      }
    }, 100);
  },

  // 2. Bác Tư nông dân — Gặt Lúa Đuổi Chim Sẻ (3x3 Harvest Rush)
  harvest(e) {
    let score = 0, timeLeft = 13, cells = Array(9).fill(''), ended = false;
    const spawn = () => {
      cells = cells.map(() => {
        const r = Math.random();
        return r < 0.36 ? '🌾' : r < 0.52 ? '🐦' : r < 0.66 ? '🌱' : '';
      });
      if (!cells.includes('🌾') && !cells.includes('🐦')) cells[ri(0, 8)] = '🌾';
    };
    spawn();

    panel(`<div class="pnl wlp"><h2>🌾 Gặt Lúa Đuổi Chim Sẻ</h2>
      <p>Bấm gặt <b>🌾 Lúa chín (+2)</b> & xua <b>🐦 Chim sẻ (+1)</b> · Tránh cắt nhầm <b>🌱 Lúa non (−2)</b>!</p>
      <p><b>Điểm mùa gặt: <span id="mgHarScore">0</span></b> · Thời gian: <b id="mgHarTime">13s</b></p>
      <div class="wl-mg-grid" style="grid-template-columns:repeat(3,auto)">
        ${[0, 1, 2, 3, 4, 5, 6, 7, 8].map(i => `<button class="wl-mg-cell" id="mgHarCell${i}" data-a="tap" data-i="${i}"></button>`).join('')}
      </div>
      <div class="row2"><button class="pb alt" data-a="quit">Thôi</button></div></div>`, {
      quit: () => { ended = true; npcMenu(e, 'Khi nào rảnh tay lại ra đồng phụ bác gặt lúa nhé!'); },
      tap: d => {
        if (ended) return;
        const idx = +d.i, v = cells[idx];
        if (!v) return;
        if (v === '🌾') { score += 2; sfxNote(580); }
        else if (v === '🐦') { score += 1; sfxNote(720); }
        else if (v === '🌱') { score = Math.max(0, score - 2); sfx('sx_bad', 0.4); }
        cells[idx] = '';
        if (!cells.includes('🌾') && !cells.includes('🐦')) spawn();
        syncBoard();
      }
    });

    const syncBoard = () => {
      const sc = $('mgHarScore'), tm = $('mgHarTime');
      if (sc) sc.textContent = score;
      if (tm) tm.textContent = timeLeft + 's';
      for (let i = 0; i < 9; i++) {
        const btn = $('mgHarCell' + i);
        if (!btn) continue;
        const v = cells[i];
        btn.textContent = v;
        btn.style.background = v === '🌾' ? '#fff4c8' : v === '🐦' ? '#ffeef2' : v === '🌱' ? '#ebf7e6' : '#fff8e6';
      }
    };
    syncBoard();

    mgInterval(() => {
      if (ended || !WK || !WK.modal || !$('mgHarTime')) return;
      timeLeft--;
      if (timeLeft <= 0) {
        ended = true;
        const win = score >= 10;
        const autBonus = season() === 'autumn' ? 8 : 0;
        finishMiniGame(e, win, `Thu hoạch được ${score} điểm mùa vụ!`, Math.min(36, score * 2 + autBonus), win ? 6 : 2, score >= 14 ? 'ricecake' : (win ? 'rice' : null));
      } else {
        if (timeLeft % 2 === 0 || (!cells.includes('🌾') && !cells.includes('🐦'))) spawn();
        syncBoard();
      }
    }, 1000);
  },

  // 3. Bà Lan bán hoa — Kết Vòng Hoa Theo Mẫu (Simon Memory Garland)
  garland(e) {
    const FL = [
      { e: '🌸', f: 392 }, { e: '🌻', f: 440 }, { e: '🌹', f: 494 }, { e: '🌷', f: 523 }, { e: '🪻', f: 587 }
    ];
    let seq = [ri(0, 4), ri(0, 4), ri(0, 4)], step = 0, round = 1, showing = true, lit = -1, ended = false, seqIv = 0;

    panel(`<div class="pnl wlp"><h2>💐 Kết Vòng Hoa Mùa ${SEAS[season()]}</h2>
      <p id="mgGarSub">Vòng 1/3 · Nhìn Bà Lan chọn hoa mẫu...</p>
      <div class="wl-mg-grid" style="grid-template-columns:repeat(5,auto)">
        ${FL.map((f, idx) => `<button class="wl-mg-cell" id="mgGarBtn${idx}" data-a="fl" data-i="${idx}" disabled>${f.e}</button>`).join('')}
      </div>
      <div class="row2"><button class="pb alt" data-a="quit">Thôi</button></div></div>`, {
      quit: () => { ended = true; npcMenu(e, 'Khi nào muốn kết vòng hoa lại ghé hàng bà nhé.'); },
      fl: d => {
        if (ended || showing) return;
        const idx = +d.i;
        sfxNote(FL[idx].f);
        lit = idx; syncUI();
        mgTimeout(() => { if (!ended && !showing && lit === idx) { lit = -1; syncUI(); } }, 170);

        if (idx !== seq[step]) {
          ended = true;
          return mgTimeout(() => finishMiniGame(e, round > 1, `Kết nhầm cánh hoa ở vòng ${round} rồi!`, (round - 1) * 9, (round - 1) * 4), 220);
        }
        step++;
        if (step >= seq.length) {
          if (round >= 3) {
            ended = true;
            return mgTimeout(() => finishMiniGame(e, true, 'Vòng hoa 5 cánh thơm ngát hoàn hảo!', 26, 12, 'herbal'), 260);
          }
          round++;
          showing = true;
          seq.push(ri(0, 4));
          syncUI();
          mgTimeout(playSeq, 520);
        } else {
          syncUI();
        }
      }
    });

    const syncUI = () => {
      const sub = $('mgGarSub');
      if (sub) {
        sub.textContent = `Vòng ${round}/3 · ` + (showing
          ? 'Nhìn Bà Lan chọn hoa mẫu...'
          : `Đến lượt bạn kết bông thứ ${step + 1}/${seq.length}!`);
      }
      for (let i = 0; i < 5; i++) {
        const b = $('mgGarBtn' + i);
        if (!b) continue;
        b.classList.toggle('lit', lit === i);
        b.disabled = showing || ended;
      }
    };

    const playSeq = () => {
      if (ended || !WK || !WK.modal) return;
      if (seqIv) clearInterval(seqIv);
      showing = true; step = 0; lit = -1; syncUI();
      let i = 0;
      seqIv = mgInterval(() => {
        if (ended || !WK || !WK.modal || !$('mgGarSub')) { clearInterval(seqIv); return; }
        if (i < seq.length) {
          const curIdx = seq[i];
          lit = curIdx;
          sfxNote(FL[curIdx].f);
          syncUI();
          mgTimeout(() => {
            if (!ended && showing && lit === curIdx) { lit = -1; syncUI(); }
          }, 340);
          i++;
        } else {
          clearInterval(seqIv);
          seqIv = 0;
          showing = false; lit = -1; syncUI();
        }
      }, 600);
    };
    playSeq();
  },

  // 4. Chú Kem — Hứng Kem Xếp Tháp (2D Canvas Cone Catcher)
  icecream(e) {
    let ended = false;
    panel(`<div class="pnl wlp"><h2>🍦 Xếp Tháp Kem Ốc Quế</h2>
      <p>Di chuyển chuột / ngón tay (hoặc ← →) hứng đủ <b>6 viên kem ngọt</b>, tránh viên đá lạnh 🧊!</p>
      <div class="wl-mg-stage"><canvas class="wl-mg-canvas" id="mgCv" width="520" height="240"></canvas></div>
      <div class="row2"><button class="pb alt" data-a="quit">Dừng</button></div></div>`, {
      quit: () => { ended = true; npcMenu(e, 'Cảm ơn cháu đã phụ xe kem nhé!'); }
    });
    const cv = $('mgCv'), g = cv.getContext('2d');
    let cx = 260, stack = [], drops = [], spT = 0.15, misses = 0, timeLeft = 24, last = performance.now();
    const COLORS = ['#ff85a2', '#fff3c4', '#9c623e', '#98e698'];
    const move = clientX => {
      const r = cv.getBoundingClientRect();
      if (r.width > 0) cx = Math.max(40, Math.min(480, ((clientX - r.left) / r.width) * 520));
    };
    cv.addEventListener('pointermove', ev => move(ev.clientX));
    cv.addEventListener('pointerdown', ev => move(ev.clientX));

    const tick = ts => {
      if (ended || !WK || !$('mgCv')) return;
      const dt = Math.min(0.05, (ts - last) / 1000); last = ts;
      timeLeft -= dt;
      if (timeLeft <= 0) {
        ended = true;
        const win = stack.length >= 4;
        return finishMiniGame(e, win, `Hết giờ! Bạn xếp được tháp kem ${stack.length} tầng!`, stack.length * 4, win ? 6 : 2, stack.length >= 6 ? 'icecream' : null);
      }
      if (WK.keys.l) cx = Math.max(40, cx - 340 * dt);
      if (WK.keys.r) cx = Math.min(480, cx + 340 * dt);
      spT -= dt;
      if (spT <= 0) {
        spT = 0.52;
        const ice = Math.random() < 0.25;
        drops.push({ x: rn(45, 475), y: -16, vy: rn(130, 180), ice, col: COLORS[ri(0, 3)] });
      }
      g.fillStyle = '#fdf4dc'; g.fillRect(0, 0, 520, 240);
      for (let i = 0; i < 13; i++) {
        g.fillStyle = i % 2 ? '#e85a4f' : '#fff';
        g.fillRect(i * 40, 0, 40, 18);
      }
      const topY = Math.max(46, 205 - stack.length * 18);
      for (let i = drops.length - 1; i >= 0; i--) {
        const p = drops[i];
        p.y += p.vy * dt;
        if (Math.abs(p.x - cx) < 30 && Math.abs(p.y - topY) < 21) {
          drops.splice(i, 1);
          if (p.ice) {
            misses++;
            if (stack.length > 0) stack.pop();
            sfx('sx_bad', 0.5);
            if (misses >= 3) {
              ended = true;
              return finishMiniGame(e, stack.length >= 3, `Tháp kem bị lạnh đổ ở tầng ${stack.length}!`, stack.length * 4, 3);
            }
          } else {
            stack.push(p.col);
            sfxNote(440 + stack.length * 55);
            if (stack.length >= 6) {
              ended = true;
              return finishMiniGame(e, true, 'Tháp kem 6 tầng khổng lồ tuyệt đẹp!', 24, 8, 'icecream');
            }
          }
          continue;
        }
        if (p.y > 250) { drops.splice(i, 1); continue; }
        if (p.ice) {
          g.fillStyle = '#9fe3ff'; g.strokeStyle = '#3886ad'; g.lineWidth = 2;
          g.fillRect(p.x - 11, p.y - 11, 22, 22); g.strokeRect(p.x - 11, p.y - 11, 22, 22);
        } else {
          g.fillStyle = p.col; g.beginPath(); g.arc(p.x, p.y, 14, 0, Math.PI * 2); g.fill();
          g.strokeStyle = '#4a2c14'; g.lineWidth = 2; g.stroke();
        }
      }
      g.fillStyle = '#d99b52';
      g.beginPath(); g.moveTo(cx - 18, 206); g.lineTo(cx + 18, 206); g.lineTo(cx, 238); g.closePath(); g.fill();
      g.strokeStyle = '#6e4524'; g.stroke();
      stack.forEach((col, idx) => {
        const sy = 198 - idx * 18;
        g.fillStyle = col; g.beginPath(); g.arc(cx, sy, 15, 0, Math.PI * 2); g.fill();
        g.strokeStyle = '#4a2c14'; g.stroke();
      });
      g.fillStyle = '#4a2c14'; g.font = 'bold 15px sans-serif';
      g.fillText(`Tầng kem: ${stack.length}/6 · Lỗi đá lạnh: ${misses}/3`, 16, 38);
      g.fillText(`⏱ ${Math.ceil(timeLeft)}s`, 445, 38);
      WK.r2 = requestAnimationFrame(tick);
    };
    WK.r2 = requestAnimationFrame(tick);
  },

  // 5. Bé Na — Sút Bóng Vào Khung Thành (2D Canvas Penalty Shootout)
  soccer(e) {
    let shots = 0, goals = 0, aimX = 260, aimDir = 1, keeperX = 260, kDir = 1, ball = null, ended = false, last = performance.now();
    const doKick = () => {
      if (ended || ball || shots >= 5) return;
      shots++;
      ball = { x: 260, y: 205, tx: aimX, ty: 54, t: 0 };
      sfxNote(300);
    };
    panel(`<div class="pnl wlp"><h2>⚽ Sút Bóng Cùng Bé Na</h2>
      <p>Canh đường ngắm vàng vào góc trống khung thành rồi bấm <b>SÚT BÓNG!</b> (5 lượt)</p>
      <div class="wl-mg-stage"><canvas class="wl-mg-canvas" id="mgCv" width="520" height="230"></canvas></div>
      <div class="row2"><button class="pb" data-a="kick">⚽ SÚT BÓNG!</button><button class="pb alt" data-a="quit">Thôi</button></div></div>`, {
      quit: () => { ended = true; npcMenu(e, 'Lần sau lại đá bóng với em nha!'); },
      kick: doKick
    });
    const cv = $('mgCv'), g = cv.getContext('2d');
    cv.addEventListener('pointerdown', doKick);
    mgListen(window, 'keydown', ev => { if (ev.key === ' ' && !ev.repeat) { ev.preventDefault(); doKick(); } });

    const tick = ts => {
      if (ended || !WK || !$('mgCv')) return;
      const dt = Math.min(0.05, (ts - last) / 1000); last = ts;
      aimX += aimDir * 285 * dt;
      if (aimX > 395) { aimX = 395; aimDir = -1; } else if (aimX < 125) { aimX = 125; aimDir = 1; }
      keeperX += kDir * (145 + goals * 24) * dt;
      if (keeperX > 375) { keeperX = 375; kDir = -1; } else if (keeperX < 145) { keeperX = 145; kDir = 1; }

      g.fillStyle = '#5da84e'; g.fillRect(0, 0, 520, 230);
      g.strokeStyle = '#fff'; g.lineWidth = 4;
      g.strokeRect(110, 24, 300, 58);
      g.strokeStyle = 'rgba(255,255,255,0.4)'; g.lineWidth = 2;
      g.strokeRect(85, 24, 350, 125);

      g.fillStyle = '#ffcf3a'; g.beginPath(); g.arc(keeperX, 64, 18, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#e03a2f'; g.fillRect(keeperX - 16, 44, 32, 10);
      g.fillStyle = '#2b1f17'; g.font = 'bold 12px sans-serif'; g.fillText('NA', keeperX - 9, 69);

      if (!ball) {
        g.strokeStyle = '#ffe27a'; g.lineWidth = 3; g.setLineDash([6, 5]);
        g.beginPath(); g.moveTo(260, 202); g.lineTo(aimX, 56); g.stroke(); g.setLineDash([]);
        g.fillStyle = '#fff'; g.beginPath(); g.arc(260, 202, 12, 0, Math.PI * 2); g.fill();
      } else {
        ball.t = Math.min(1, ball.t + dt * 2.8);
        const bx = ball.x + (ball.tx - ball.x) * ball.t;
        const by = ball.y + (ball.ty - ball.y) * ball.t;
        g.fillStyle = '#fff'; g.beginPath(); g.arc(bx, by, 12 - ball.t * 2, 0, Math.PI * 2); g.fill();
        if (ball.t >= 1) {
          const saved = Math.abs(ball.tx - keeperX) < 32;
          if (!saved) { goals++; sfx('sx_good', 0.65); } else sfx('sx_bad', 0.5);
          ball = null;
          if (shots >= 5) {
            ended = true;
            return finishMiniGame(e, goals >= 3, `Bạn sút vào ${goals}/5 quả!`, goals * 6, Math.min(10, goals * 2));
          }
        }
      }
      g.fillStyle = '#fff'; g.font = 'bold 15px sans-serif';
      g.fillText(`Bàn thắng: ${goals} · Lượt sút: ${shots}/5`, 14, 218);
      WK.r2 = requestAnimationFrame(tick);
    };
    WK.r2 = requestAnimationFrame(tick);
  },

  // 6. Chú Bảy Câu cá — Câu Cá Giữ Thanh Phao (Stardew-style Fishing Bar)
  fishing(e) {
    let barY = 120, barV = 0, fishY = 120, fishTarget = 85, fishT = 0, prog = 38, timeLeft = 24, holding = false, ended = false, last = performance.now();
    panel(`<div class="pnl wlp"><h2>🎣 Câu Cá Biển Cầu Tàu</h2>
      <p><b>Nhấn giữ nút KÉO CẦN</b> (hoặc giữ chuột/chạm màn hình/Space) để thanh xanh ôm sát chú cá tới 100%!</p>
      <div class="wl-mg-stage" id="mgFishZone"><canvas class="wl-mg-canvas" id="mgCv" width="520" height="230"></canvas></div>
      <div class="row2"><button class="pb" id="mgHoldBtn">🎣 GIỮ ĐỂ KÉO CẦN</button><button class="pb alt" data-a="quit">Thu cần</button></div></div>`, {
      quit: () => { ended = true; npcMenu(e, 'Câu cá cần kiên nhẫn, lúc nào rảnh lại ra cầu tàu nhé!'); }
    });
    const cv = $('mgCv'), g = cv.getContext('2d'), hb = $('mgHoldBtn'), fz = $('mgFishZone');
    const down = ev => { holding = true; ev.preventDefault(); };
    const up = () => { holding = false; };
    [hb, fz].forEach(el => el.addEventListener('pointerdown', down));
    mgListen(window, 'pointerup', up);
    mgListen(window, 'pointercancel', up);
    mgListen(window, 'blur', up);

    const awardCatch = fullWin => {
      ended = true;
      if (fullWin) {
        const rarePearl = Math.random() < 0.28;
        if (rarePearl) inv.pearl = (inv.pearl || 0) + 1;
        inv.fish = (inv.fish || 0) + 2;
        return finishMiniGame(e, true, rarePearl ? 'Tuyệt đỉnh! Kéo được 2 Cá tươi VÀ 1 Ngọc trai ánh trăng lấp lánh!' : 'Kéo được 2 con Cá biển tươi rói!', 14, 7);
      }
      inv.fish = (inv.fish || 0) + 1;
      return finishMiniGame(e, true, 'Hết giờ kéo cần! Vớt kịp 1 con Cá biển tươi!', 8, 4);
    };

    const tick = ts => {
      if (ended || !WK || !$('mgCv')) return;
      const dt = Math.min(0.05, (ts - last) / 1000); last = ts;
      timeLeft -= dt;
      const isHold = holding || WK.keys.act || WK.keys.u;
      barV += (isHold ? -480 : 420) * dt;
      barV *= 0.90;
      barY = Math.max(34, Math.min(196, barY + barV * dt));
      if (barY === 34 || barY === 196) barV = 0;

      fishT -= dt;
      if (fishT <= 0) { fishT = rn(0.55, 1.35); fishTarget = rn(34, 196); }
      fishY += (fishTarget - fishY) * Math.min(1, dt * 3.2);

      const inside = Math.abs(fishY - barY) < 36;
      prog = Math.max(0, Math.min(100, prog + (inside ? 31 : -16) * dt));

      if (prog >= 100) return awardCatch(true);
      if (prog <= 0) {
        ended = true;
        return finishMiniGame(e, false, 'Cá vùng mạnh tuột mất khỏi lưỡi câu rồi...', 0, 1);
      }
      if (timeLeft <= 0) {
        if (prog >= 60) return awardCatch(false);
        ended = true;
        return finishMiniGame(e, false, 'Hết giờ giằng co, chú cá lặn sâu xuống biển mất rồi!', 0, 2);
      }

      g.fillStyle = '#1b4965'; g.fillRect(0, 0, 520, 230);
      g.fillStyle = '#0d2b3e'; g.fillRect(210, 14, 56, 202);
      g.fillStyle = inside ? '#6ee787' : '#a8d5ba';
      g.fillRect(214, barY - 32, 48, 64);
      g.fillStyle = '#ffb703';
      g.beginPath(); g.ellipse(238, fishY, 15, 9, 0, 0, Math.PI * 2); g.fill();
      g.beginPath(); g.moveTo(223, fishY); g.lineTo(214, fishY - 7); g.lineTo(214, fishY + 7); g.closePath(); g.fill();

      g.fillStyle = '#111'; g.fillRect(284, 14, 22, 202);
      const ph = (prog / 100) * 198;
      g.fillStyle = prog > 66 ? '#52b788' : prog > 33 ? '#ffd166' : '#ef476f';
      g.fillRect(286, 214 - ph, 18, ph);

      g.fillStyle = '#fff'; g.font = 'bold 15px sans-serif';
      g.fillText(`Độ kéo cá: ${Math.round(prog)}%`, 325, 108);
      g.fillStyle = '#bee9e8'; g.fillText(`⏱ Thời gian: ${Math.ceil(timeLeft)}s`, 325, 134);
      WK.r2 = requestAnimationFrame(tick);
    };
    WK.r2 = requestAnimationFrame(tick);
  },

  // 7. Cô Thảo Hái Nấm — Hái Nấm Lành Né Nấm Độc
  mushroom(e) {
    let pts = 0, sec = 13, grid = Array(9).fill(''), ended = false;
    const roll = () => {
      grid = grid.map(() => {
        const r = Math.random();
        return r < 0.36 ? '🍄' : r < 0.52 ? '🍎' : r < 0.72 ? '☠️' : '';
      });
      if (!grid.includes('🍄') && !grid.includes('🍎')) grid[ri(0, 8)] = '🍄';
    };
    roll();

    panel(`<div class="pnl wlp"><h2>🍄 Phân Loại Nấm Rừng Thông</h2>
      <p>Hái nhanh <b>🍄 Nấm lành (+2)</b> & <b>🍎 Táo rừng (+2)</b> · Tuyệt đối né <b>☠️ Nấm độc (−4)</b>!</p>
      <p>Giỏ thu hoạch: <b id="mgMushPts">0 điểm</b> · Thời gian: <b id="mgMushSec">13s</b></p>
      <div class="wl-mg-grid" style="grid-template-columns:repeat(3,auto)">
        ${[0, 1, 2, 3, 4, 5, 6, 7, 8].map(i => `<button class="wl-mg-cell" id="mgMushCell${i}" data-a="m" data-i="${i}"></button>`).join('')}
      </div>
      <div class="row2"><button class="pb alt" data-a="quit">Thôi</button></div></div>`, {
      quit: () => { ended = true; npcMenu(e, 'Nấm rừng sau mưa mọc nhiều lắm, rảnh lại ghé hái phụ chị nhé!'); },
      m: d => {
        if (ended) return;
        const i = +d.i, v = grid[i];
        if (!v) return;
        if (v === '☠️') { pts = Math.max(0, pts - 4); sfx('sx_bad', 0.6); }
        else { pts += 2; sfxNote(640); }
        grid[i] = '';
        if (!grid.includes('🍄') && !grid.includes('🍎')) roll();
        syncGrid();
      }
    });

    const syncGrid = () => {
      const pEl = $('mgMushPts'), sEl = $('mgMushSec');
      if (pEl) pEl.textContent = `${pts} điểm`;
      if (sEl) sEl.textContent = `${sec}s`;
      for (let i = 0; i < 9; i++) {
        const b = $('mgMushCell' + i);
        if (!b) continue;
        const v = grid[i];
        b.textContent = v;
        b.style.background = v === '☠️' ? '#f6e4f8' : v ? '#eef8e4' : '#fff8e6';
      }
    };
    syncGrid();

    mgInterval(() => {
      if (ended || !WK || !WK.modal || !$('mgMushSec')) return;
      sec--;
      if (sec <= 0) {
        ended = true;
        const win = pts >= 12;
        finishMiniGame(e, win, `Hái được ${pts} điểm nấm & thảo quả rừng!`, Math.min(32, pts * 2), win ? 6 : 2, pts >= 14 ? 'mushroomsoup' : (win ? 'apple' : null));
      } else {
        roll();
        syncGrid();
      }
    }, 1000);
  },

  // 8. Anh Khoa Điền Kinh — Chạy Đua Nước Rút
  sprint(e) {
    let you = 0, rival = 0, lastSide = '', timeLeft = 10.0, ended = false;

    const doStep = side => {
      if (ended) return;
      const gain = side !== lastSide ? 5.2 : 1.6;
      lastSide = side;
      you = Math.min(100, you + gain);
      sfxStep('road');
      syncSprint();
      if (you >= 100) {
        ended = true;
        WK.staminaBuff = true;
        finishMiniGame(e, true, 'Về đích đầu tiên! Thể lực dẻo dai (giảm tiêu hao độ no khi chuyển khu vực)!', 24, 8, 'energy');
      }
    };

    panel(`<div class="pnl wlp"><h2>👟 Chạy Đua Nước Rút Quanh Hồ</h2>
      <p>Bấm <b>luân phiên Chân Trái ↔ Chân Phải</b> (hoặc phím <b>← / →</b>) thật nhanh! Còn <b id="mgSprSec">10.0s</b></p>
      <div class="lst" style="margin:.6cqw 0">
        <div class="meter"><i id="mgSprYouBar" style="width:0%;background:#4ea8de;transition:width .08s linear"></i><span id="mgSprYouTxt">Bạn & ${esc(wnm())}: 0%</span></div>
        <div class="meter"><i id="mgSprRivBar" style="width:0%;background:#f08a3a;transition:width .1s linear"></i><span id="mgSprRivTxt">Anh Khoa: 0%</span></div>
      </div>
      <div class="row2">
        <button class="pb" id="mgSprBtnL" data-a="step" data-s="L" style="min-width:16cqw;background:#3d8252">👟 Chân Trái</button>
        <button class="pb" id="mgSprBtnR" data-a="step" data-s="R" style="min-width:16cqw;background:#3d8252">👟 Chân Phải</button>
      </div>
      <div class="row2"><button class="pb alt" data-a="quit">Thôi</button></div></div>`, {
      quit: () => { ended = true; npcMenu(e, 'Khởi động kỹ rồi lúc nào chạy đua tiếp với anh nhé!'); },
      step: d => doStep(d.s)
    });

    mgListen(window, 'keydown', ev => {
      if (ev.repeat || ended) return;
      if (ev.key === 'ArrowLeft' || ev.key === 'a' || ev.key === 'A') doStep('L');
      else if (ev.key === 'ArrowRight' || ev.key === 'd' || ev.key === 'D') doStep('R');
    });

    const syncSprint = () => {
      const sEl = $('mgSprSec'), yb = $('mgSprYouBar'), yt = $('mgSprYouTxt'), rb = $('mgSprRivBar'), rt = $('mgSprRivTxt');
      const bL = $('mgSprBtnL'), bR = $('mgSprBtnR');
      if (sEl) sEl.textContent = timeLeft.toFixed(1) + 's';
      if (yb) yb.style.width = Math.min(100, you) + '%';
      if (yt) yt.textContent = `Bạn & ${wnm()}: ${Math.round(you)}%`;
      if (rb) rb.style.width = Math.min(100, rival) + '%';
      if (rt) rt.textContent = `Anh Khoa: ${Math.round(rival)}%`;
      if (bL) bL.style.background = lastSide === 'L' ? '#7a7a6a' : '#3d8252';
      if (bR) bR.style.background = lastSide === 'R' ? '#7a7a6a' : '#3d8252';
    };

    mgInterval(() => {
      if (ended || !WK || !WK.modal || !$('mgSprSec')) return;
      timeLeft = Math.max(0, timeLeft - 0.1);
      rival = Math.min(100, rival + 0.88);
      syncSprint();
      if (rival >= 100 || timeLeft <= 0) {
        ended = true;
        const win = you >= rival;
        if (win) WK.staminaBuff = true;
        finishMiniGame(e, win, win ? 'Bạn bứt tốc chiến thắng sát nút!' : 'Anh Khoa về đích trước một chút rồi!', win ? 22 : 8, 5);
      }
    }, 100);
  },

  // 9. Nhạc công Phong — Đàn Guitar Đường Phố 4 Dây
  guitar(e) {
    const FREQS = [261.6, 329.6, 392.0, 523.3];
    const COLS = ['#ff7b7b', '#ffd166', '#6ee7b7', '#7cc6fe'];
    let notes = [], spawned = 0, total = 14, hits = 0, doneNotes = 0, spT = 0.25, flashLane = [-1, 0], ended = false, last = performance.now();

    const pluck = lane => {
      if (ended || lane < 0 || lane > 3) return;
      flashLane = [lane, 0.16];
      let best = null, bd = 999;
      for (const n of notes) {
        if (!n.hit && n.lane === lane) {
          const dist = Math.abs(n.y - 182);
          if (dist < bd) { bd = dist; best = n; }
        }
      }
      if (best && bd < 36) {
        best.hit = true;
        hits++;
        sfxNote(FREQS[lane]);
      } else {
        synthTone('sawtooth', 130, 0.07, 0.05);
      }
    };

    panel(`<div class="pnl wlp"><h2>🎸 Giai Điệu Guitar Đường Phố</h2>
      <p>Bấm 4 nút dây đàn (phím <b>1–4</b> hoặc chạm cột dây) khi nốt tròn chạm vạch vàng!</p>
      <div class="wl-mg-stage"><canvas class="wl-mg-canvas" id="mgCv" width="520" height="220"></canvas></div>
      <div class="row2">
        ${[0, 1, 2, 3].map(i => `<button class="pb" data-a="str" data-l="${i}" style="background:${COLS[i]};color:#241810;min-width:9.5cqw">♪ Dây ${i + 1}</button>`).join('')}
        <button class="pb alt" data-a="quit">Thôi</button>
      </div></div>`, {
      quit: () => { ended = true; npcMenu(e, 'Khi nào muốn hòa tấu bản nhạc mới cứ ghé lại nhé!'); },
      str: d => pluck(+d.l)
    });

    const cv = $('mgCv'), g = cv.getContext('2d');
    cv.addEventListener('pointerdown', ev => {
      const r = cv.getBoundingClientRect();
      if (!r.width) return;
      const x = ((ev.clientX - r.left) / r.width) * 520;
      const lane = Math.min(3, Math.max(0, Math.floor((x - 100) / 80)));
      pluck(lane);
    });
    mgListen(window, 'keydown', ev => {
      if (ev.repeat || ended) return;
      const idx = '1234'.indexOf(ev.key);
      if (idx >= 0) pluck(idx);
    });

    const tick = ts => {
      if (ended || !WK || !$('mgCv')) return;
      const dt = Math.min(0.05, (ts - last) / 1000); last = ts;
      spT -= dt;
      if (spT <= 0 && spawned < total) {
        spT = 0.56;
        spawned++;
        notes.push({ lane: ri(0, 3), y: -12, hit: false });
      }
      if (flashLane[1] > 0) flashLane[1] = Math.max(0, flashLane[1] - dt);

      g.fillStyle = '#1f1928'; g.fillRect(0, 0, 520, 220);
      g.strokeStyle = '#ffd84a'; g.lineWidth = 4;
      g.beginPath(); g.moveTo(95, 182); g.lineTo(425, 182); g.stroke();
      for (let i = 0; i < 4; i++) {
        const lx = 140 + i * 80;
        const active = flashLane[0] === i && flashLane[1] > 0;
        g.strokeStyle = active ? COLS[i] : 'rgba(255,235,200,0.35)';
        g.lineWidth = active ? 5 : 2;
        g.beginPath(); g.moveTo(lx, 0); g.lineTo(lx, 220); g.stroke();
        if (active) {
          g.fillStyle = COLS[i];
          g.beginPath(); g.arc(lx, 182, 18, 0, Math.PI * 2); g.fill();
        }
      }
      for (let i = notes.length - 1; i >= 0; i--) {
        const n = notes[i];
        n.y += 165 * dt;
        if (n.hit || n.y > 228) {
          notes.splice(i, 1);
          doneNotes++;
          continue;
        }
        const lx = 140 + n.lane * 80;
        g.fillStyle = COLS[n.lane];
        g.beginPath(); g.arc(lx, n.y, 15, 0, Math.PI * 2); g.fill();
        g.strokeStyle = '#fff'; g.lineWidth = 2; g.stroke();
      }
      g.fillStyle = '#ffe9b0'; g.font = 'bold 15px sans-serif';
      g.fillText(`Hợp âm trúng: ${hits}/${total} · Nhịp: ${doneNotes}/${total}`, 14, 26);

      if (spawned >= total && notes.length === 0) {
        ended = true;
        return finishMiniGame(e, hits >= 9, `Bản nhạc kết thúc vang dội (${hits}/${total} nốt chuẩn)!`, hits * 2 + 6, Math.min(12, Math.round(hits * 0.9)));
      }
      WK.r2 = requestAnimationFrame(tick);
    };
    WK.r2 = requestAnimationFrame(tick);
  },

  // 10. Thợ ảnh Minh Anh — Bắt Khoảnh Khắc Mèo Cưng
  photo(e) {
    let snaps = 0, score = 0, catX = 260, catY = 115, vx = 185, vy = 135, flash = 0, ended = false, last = performance.now();
    const catImg = new Image(); catImg.src = spr('cat_player');

    const doSnap = () => {
      if (ended || snaps >= 3) return;
      snaps++; flash = 1;
      const dist = Math.hypot(catX - 260, catY - 112);
      const pts = dist < 40 ? 10 : dist < 78 ? 6 : 2;
      score += pts;
      pts >= 6 ? sfx('sx_good', 0.6) : sfx('sx_coin', 0.5);
      if (snaps >= 3) {
        ended = true;
        const sb = $('mgSnapBtn');
        if (sb) sb.disabled = true;
        mgTimeout(() => finishMiniGame(e, score >= 18, `Bộ 3 tấm ảnh đạt ${score}/30 điểm nghệ thuật!`, score, Math.round(score / 3)), 380);
      }
    };

    panel(`<div class="pnl wlp"><h2>📸 Chụp Khoảnh Khắc ${esc(wnm())}</h2>
      <p>Canh lúc bé mèo chạy đúng vào <b>khung ngắm vàng ở giữa</b> để bấm <b>📸 CHỤP ẢNH</b> (3 tấm)!</p>
      <div class="wl-mg-stage"><canvas class="wl-mg-canvas" id="mgCv" width="520" height="225"></canvas></div>
      <div class="row2"><button class="pb" id="mgSnapBtn" data-a="snap">📸 CHỤP ẢNH!</button><button class="pb alt" data-a="quit">Thôi</button></div></div>`, {
      quit: () => { ended = true; npcMenu(e, 'Khi nào muốn chụp bộ ảnh mới cứ gọi mình nhé!'); },
      snap: doSnap
    });
    const cv = $('mgCv'), g = cv.getContext('2d');
    cv.addEventListener('pointerdown', doSnap);
    mgListen(window, 'keydown', ev => { if (ev.key === ' ' && !ev.repeat) { ev.preventDefault(); doSnap(); } });

    const tick = ts => {
      if (!WK || !$('mgCv')) return;
      const dt = Math.min(0.05, (ts - last) / 1000); last = ts;
      if (!ended) {
        catX += vx * dt; catY += vy * dt;
        if (catX < 70 || catX > 450) { catX = Math.max(70, Math.min(450, catX)); vx = -vx * rn(0.94, 1.06); }
        if (catY < 50 || catY > 180) { catY = Math.max(50, Math.min(180, catY)); vy = -vy * rn(0.94, 1.06); }
      }
      flash = Math.max(0, flash - dt * 3.5);

      g.fillStyle = '#9fd87e'; g.fillRect(0, 0, 520, 225);
      for (let i = 0; i < 18; i++) {
        g.fillStyle = i % 2 ? '#ff9ebc' : '#fff275';
        g.beginPath(); g.arc((i * 73) % 500 + 10, (i * 41) % 200 + 12, 5, 0, Math.PI * 2); g.fill();
      }
      if (catImg.complete && catImg.naturalWidth) {
        const fi = Math.floor(ts / 130) % 4;
        g.drawImage(catImg, fi * 92, 0, 92, 78, catX - 42, catY - 36, 84, 72);
      } else {
        g.fillStyle = '#a8896c'; g.beginPath(); g.arc(catX, catY, 22, 0, Math.PI * 2); g.fill();
      }
      g.strokeStyle = '#ffe27a'; g.lineWidth = 3;
      g.strokeRect(205, 62, 110, 100);
      g.beginPath(); g.arc(260, 112, 14, 0, Math.PI * 2); g.stroke();
      g.fillStyle = '#1b1424'; g.font = 'bold 15px sans-serif';
      g.fillText(`Tấm ảnh: ${snaps}/3 · Điểm ảnh: ${score}/30`, 14, 24);
      if (flash > 0) { g.fillStyle = `rgba(255,255,255,${flash.toFixed(2)})`; g.fillRect(0, 0, 520, 225); }
      WK.r2 = requestAnimationFrame(tick);
    };
    WK.r2 = requestAnimationFrame(tick);
  },

  // 11. Kiểm lâm Sơn — Soi Ống Nhòm Tìm Thú Rừng (Thưởng Còi xua chó dữ!)
  ranger(e) {
    const zones = shuf([
      [85, 225, 52, 105],
      [295, 435, 52, 105],
      [85, 225, 128, 185],
      [295, 435, 128, 185]
    ]);
    const emojis = ['🐿️', '🦉', '🦌', '🐦'];
    const critters = zones.map((z, i) => ({ x: rn(z[0], z[1]), y: rn(z[2], z[3]), em: emojis[i], found: false }));
    let bx = 260, by = 115, sec = 15, ended = false, last = performance.now();

    panel(`<div class="pnl wlp"><h2>🔭 Soi Ống Nhòm Kiểm Đếm Thú Rừng</h2>
      <p>Kéo / chạm ống nhòm soi khắp tán rừng để tìm đủ <b>4 bạn thú rừng</b> trong <b id="rgSec">15</b>s!</p>
      <div class="wl-mg-stage"><canvas class="wl-mg-canvas" id="mgCv" width="520" height="225"></canvas></div>
      <div class="row2"><button class="pb alt" data-a="quit">Thôi</button></div></div>`, {
      quit: () => { ended = true; npcMenu(e, 'Rừng rộng lắm, khi nào rảnh lại đi tuần cùng bác nhé.'); }
    });
    const cv = $('mgCv'), g = cv.getContext('2d');

    const checkSpot = () => {
      if (ended) return;
      for (const c of critters) {
        if (!c.found && Math.hypot(c.x - bx, c.y - by) < 42) {
          c.found = true;
          sfxNote(660);
          if (critters.every(x => x.found)) {
            ended = true;
            return mgTimeout(() => finishMiniGame(e, true, 'Đã tìm thấy cả 4 loài thú rừng! Bác Sơn tặng bạn Còi xua chó dữ!', 22, 6, 'whistle'), 260);
          }
        }
      }
    };

    const mv = ev => {
      if (ended) return;
      const r = cv.getBoundingClientRect();
      if (!r.width || !r.height) return;
      bx = Math.max(30, Math.min(490, ((ev.clientX - r.left) / r.width) * 520));
      by = Math.max(25, Math.min(200, ((ev.clientY - r.top) / r.height) * 225));
      checkSpot();
    };
    cv.addEventListener('pointermove', mv);
    cv.addEventListener('pointerdown', mv);

    mgInterval(() => {
      if (ended || !WK || !$('mgCv')) return;
      sec--;
      if ($('rgSec')) $('rgSec').textContent = sec;
      if (sec <= 0) {
        ended = true;
        const f = critters.filter(x => x.found).length;
        finishMiniGame(e, f >= 3, `Tìm được ${f}/4 loài thú trong rừng thông.`, f * 5, 4, f >= 4 ? 'whistle' : null);
      }
    }, 1000);

    const tick = ts => {
      if (ended || !WK || !$('mgCv')) return;
      const dt = Math.min(0.05, (ts - last) / 1000); last = ts;
      if (WK.keys.l || WK.keys.r || WK.keys.u || WK.keys.d) {
        bx = Math.max(30, Math.min(490, bx + (WK.keys.r - WK.keys.l) * 260 * dt));
        by = Math.max(25, Math.min(200, by + (WK.keys.d - WK.keys.u) * 220 * dt));
        checkSpot();
      }
      g.fillStyle = '#0e1f16'; g.fillRect(0, 0, 520, 225);
      g.save();
      g.beginPath();
      g.arc(bx - 34, by, 54, 0, Math.PI * 2);
      g.arc(bx + 34, by, 54, 0, Math.PI * 2);
      g.clip();
      g.fillStyle = '#2d6a4f'; g.fillRect(0, 0, 520, 225);
      for (let i = 0; i < 22; i++) {
        g.fillStyle = '#1b4332';
        g.beginPath(); g.moveTo((i * 49) % 520, 30 + (i * 37) % 160);
        g.lineTo((i * 49) % 520 - 20, 75 + (i * 37) % 160);
        g.lineTo((i * 49) % 520 + 20, 75 + (i * 37) % 160); g.fill();
      }
      g.font = '26px sans-serif';
      for (const c of critters) {
        g.fillText(c.em, c.x - 13, c.y + 10);
        if (c.found) {
          g.strokeStyle = '#ffd166'; g.lineWidth = 3;
          g.beginPath(); g.arc(c.x, c.y, 20, 0, Math.PI * 2); g.stroke();
        }
      }
      g.restore();
      g.strokeStyle = '#95d5b2'; g.lineWidth = 2.5;
      g.beginPath(); g.arc(bx - 34, by, 54, 0, Math.PI * 2); g.stroke();
      g.beginPath(); g.arc(bx + 34, by, 54, 0, Math.PI * 2); g.stroke();
      g.fillStyle = '#d8f3dc'; g.font = 'bold 14px sans-serif';
      g.fillText(`Đã soi thấy: ${critters.filter(x => x.found).length}/4 · ⏱ ${sec}s`, 14, 22);
      WK.r2 = requestAnimationFrame(tick);
    };
    WK.r2 = requestAnimationFrame(tick);
  },

  // 12. Đầu bếp Hải — Canh Lửa Nướng Mực Biển (4-Skewer Grill Flip)
  grill(e) {
    const sk = [
      { heat: 6,  rate: rn(17, 23), done: false, ok: false },
      { heat: 14, rate: rn(19, 25), done: false, ok: false },
      { heat: 0,  rate: rn(15, 21), done: false, ok: false },
      { heat: 20, rate: rn(21, 27), done: false, ok: false }
    ];
    let timeLeft = 9.0, ended = false;

    const finishGrill = () => {
      if (ended) return;
      ended = true;
      for (const s of sk) {
        if (!s.done) { s.done = true; s.ok = s.heat >= 62 && s.heat <= 88; }
      }
      const good = sk.filter(s => s.ok).length;
      finishMiniGame(e, good >= 3, `Nướng chín vàng thơm phức ${good}/4 xiên mực!`, good * 6, good * 2, good >= 3 ? 'grilledsquid' : null);
    };

    panel(`<div class="pnl wlp"><h2>🔥 Bếp Than Nướng Mực Biển</h2>
      <p>Bấm <b>GẮP RA!</b> ngay khi thanh nhiệt vào <b>vùng VÀNG THƠM (62%–88%)</b>! Bếp tắt sau <b id="mgGrSec">9.0s</b></p>
      <div class="lst">
        ${sk.map((s, i) => `<div class="it"><span style="font-size:2cqw">🦑</span>
          <div class="it-info"><b id="mgGrTxt${i}">Xiên mực #${i + 1} — 🦑 Đang nướng...</b>
            <div class="meter"><i id="mgGrBar${i}" style="width:${s.heat}%;background:#f2b5a8;transition:width .09s linear"></i><span id="mgGrPct${i}">${Math.round(s.heat)}%</span></div>
          </div>
          <button class="pb" id="mgGrBtn${i}" data-a="pick" data-i="${i}">Gắp ra!</button></div>`).join('')}
      </div>
      <div class="row2"><button class="pb alt" data-a="quit">Thôi</button></div></div>`, {
      quit: () => { ended = true; npcMenu(e, 'Khi nào đói bụng lại ghé bếp than bãi biển của anh nhé!'); },
      pick: d => {
        if (ended) return;
        const s = sk[+d.i];
        if (!s || s.done) return;
        s.done = true;
        s.ok = s.heat >= 62 && s.heat <= 88;
        s.ok ? sfx('sx_good', 0.6) : sfx('sx_bad', 0.5);
        syncSkewers();
        if (sk.every(x => x.done)) mgTimeout(finishGrill, 220);
      }
    });

    const syncSkewers = () => {
      const secEl = $('mgGrSec');
      if (secEl) secEl.textContent = timeLeft.toFixed(1) + 's';
      sk.forEach((s, i) => {
        const stTxt = s.done
          ? (s.ok ? '✅ Chín vàng hoàn hảo!' : (s.heat > 88 ? '❌ Quá lửa cháy khét!' : '❌ Mực còn sống'))
          : (s.heat > 88 ? '⚠️ SẮP KHÉT!!' : s.heat >= 62 ? '🔥 CHÍN VÀNG! GẮP NGAY!' : '🦑 Đang nướng...');
        const col = s.done
          ? (s.ok ? '#52b788' : '#6c584c')
          : (s.heat > 88 ? '#3b241e' : s.heat >= 62 ? '#f4a226' : '#f2b5a8');
        const tEl = $('mgGrTxt' + i), bEl = $('mgGrBar' + i), pEl = $('mgGrPct' + i), btn = $('mgGrBtn' + i);
        if (tEl) tEl.textContent = `Xiên mực #${i + 1} — ${stTxt}`;
        if (bEl) { bEl.style.width = Math.min(100, s.heat) + '%'; bEl.style.background = col; }
        if (pEl) pEl.textContent = Math.round(s.heat) + '%';
        if (btn) btn.disabled = s.done;
      });
    };
    syncSkewers();

    mgInterval(() => {
      if (ended || !WK || !WK.modal || !$('mgGrSec')) return;
      timeLeft = Math.max(0, timeLeft - 0.1);
      for (const s of sk) {
        if (!s.done) {
          s.heat = Math.min(100, s.heat + s.rate * 0.1);
          if (s.heat >= 100) { s.done = true; s.ok = false; sfx('sx_bad', 0.45); }
        }
      }
      syncSkewers();
      if (sk.every(x => x.done) || timeLeft <= 0) finishGrill();
    }, 100);
  },

  // 13. Cô Gác Đèn Hải Yến — Tín Hiệu Đèn Hải Đăng (Morse Beam)
  lighthouse(e) {
    const code = Array.from({ length: 4 }, () => Math.random() < 0.5 ? 'S' : 'L');
    let input = [], ended = false;
    const fmt = arr => arr.map(x => x === 'S' ? '• (Ngắn)' : '━━ (Dài)').join('  ');

    panel(`<div class="pnl wlp"><h2>🚨 Tín Hiệu Đèn Hải Đăng</h2>
      <p>Tàu ngoài khơi vừa báo nhịp đèn:<br><b style="font-size:2.1cqw;color:#a8431f">${fmt(code)}</b></p>
      <div style="display:flex;align-items:center;justify-content:center;gap:1cqw;margin:.3cqw 0">
        <span id="mgLhLamp" style="display:inline-block;width:2.4cqw;height:2.4cqw;border-radius:50%;background:#3d352e;border:.22cqw solid #8a643b;transition:background .1s,box-shadow .1s"></span>
        <p style="margin:0">Đã phát đáp lại (<span id="mgLhCnt">0</span>/4): <b id="mgLhIn">—</b></p>
      </div>
      <div class="row2">
        <button class="pb" data-a="sig" data-v="S">💡 Chớp Ngắn (•)</button>
        <button class="pb" data-a="sig" data-v="L" style="background:#3b729c">🔦 Chớp Dài (━━)</button>
        <button class="pb alt" data-a="quit">Thôi</button>
      </div></div>`, {
      quit: () => { ended = true; npcMenu(e, 'Ngọn hải đăng vẫn luôn canh giữ biển đêm!'); },
      sig: d => {
        if (ended || input.length >= 4) return;
        input.push(d.v);
        synthTone('sine', 680, d.v === 'S' ? 0.11 : 0.28, 0.16);
        const lamp = $('mgLhLamp'), cEl = $('mgLhCnt'), iEl = $('mgLhIn');
        if (cEl) cEl.textContent = input.length;
        if (iEl) iEl.textContent = fmt(input);
        if (lamp) {
          lamp.style.background = '#ffe66d';
          lamp.style.boxShadow = '0 0 1.4cqw #ffd166';
          mgTimeout(() => {
            if (lamp) { lamp.style.background = '#3d352e'; lamp.style.boxShadow = 'none'; }
          }, d.v === 'S' ? 140 : 310);
        }
        if (input.length >= 4) {
          ended = true;
          const ok = input.every((v, i) => v === code[i]);
          const pearl = ok && Math.random() < 0.35 ? 'pearl' : null;
          mgTimeout(() => finishMiniGame(e, ok, ok ? 'Tín hiệu chuẩn xác 100%! Tàu cá cập bến an toàn!' : 'Tín hiệu hơi lệch nhịp mất rồi!', ok ? 26 : 6, ok ? 8 : 2, pearl), 280);
        }
      }
    });
  },

  // 14. Nghệ nhân Đèn Lồng Ánh — Thắp Sáng Dàn Đèn Cổ (5-Lantern Lights Puzzle)
  lanterns(e) {
    let L = [true, true, true, true, true], moves = 0, hintIdx = -1, ended = false;
    const toggleArr = (arr, idx) => {
      [idx - 1, idx, idx + 1].forEach(k => { if (k >= 0 && k < 5) arr[k] = !arr[k]; });
    };
    shuf([0, 1, 2, 3, 4]).slice(0, 3).forEach(i => toggleArr(L, i));
    if (L.every(Boolean)) toggleArr(L, 2);

    const findHint = () => {
      let bestMask = 0, bestBits = 9;
      for (let mask = 1; mask < 32; mask++) {
        const tmp = L.slice();
        let bits = 0;
        for (let b = 0; b < 5; b++) {
          if (mask & (1 << b)) { bits++; toggleArr(tmp, b); }
        }
        if (tmp.every(Boolean) && bits < bestBits) { bestBits = bits; bestMask = mask; }
      }
      for (let b = 0; b < 5; b++) if (bestMask & (1 << b)) return b;
      return 2;
    };

    panel(`<div class="pnl wlp"><h2>🏮 Thắp Sáng Dàn Đèn Hoa Đăng</h2>
      <p>Chạm vào một chiếc đèn sẽ bật/tắt nó cùng 2 đèn sát cạnh. Hãy làm <b>cả 5 đèn cùng sáng rực</b>!</p>
      <div class="wl-mg-grid" style="grid-template-columns:repeat(5,auto)">
        ${[0, 1, 2, 3, 4].map(i => `<button class="wl-mg-cell" id="mgLan${i}" data-a="tg" data-i="${i}"></button>`).join('')}
      </div>
      <p>Số lượt chạm: <b id="mgLanMoves">0</b></p>
      <div class="row2">
        <button class="pb" data-a="hint" style="background:#5a7d9a">💡 Gợi ý</button>
        <button class="pb alt" data-a="quit">Thôi</button>
      </div></div>`, {
      quit: () => { ended = true; npcMenu(e, 'Phố đèn lồng lúc nào cũng đón chờ bạn quay lại thử tài!'); },
      hint: () => {
        if (ended) return;
        hintIdx = findHint();
        sfxNote(540);
        syncLanterns();
      },
      tg: d => {
        if (ended) return;
        moves++;
        hintIdx = -1;
        const idx = +d.i;
        toggleArr(L, idx);
        sfxNote(480 + idx * 45);
        syncLanterns();
        if (L.every(Boolean)) {
          ended = true;
          mgTimeout(() => finishMiniGame(e, true, `Cả 5 chiếc đèn hoa đăng bừng sáng lung linh sau ${moves} lượt!`, Math.max(16, 30 - moves * 2), 10, moves <= 6 ? 'starlantern' : null), 260);
        }
      }
    });

    const syncLanterns = () => {
      const mEl = $('mgLanMoves');
      if (mEl) mEl.textContent = moves;
      for (let i = 0; i < 5; i++) {
        const b = $('mgLan' + i);
        if (!b) continue;
        const on = L[i];
        b.classList.toggle('lit', on);
        b.classList.toggle('hint-ring', hintIdx === i);
        b.style.background = on ? '#ffe074' : '#322938';
        b.style.color = on ? '#b33c18' : '#777';
        b.textContent = on ? '🏮' : '🌑';
      }
    };
    syncLanterns();
  },

  // 15. Chiêm tinh gia Sao Khuê — Nối Chòm Sao Tiểu Miêu (Star Constellation Connect)
  stars(e) {
    const pts = [
      { x: 145, y: 78,  n: 1 },
      { x: 195, y: 110, n: 2 },
      { x: 235, y: 72,  n: 3 },
      { x: 260, y: 152, n: 4 },
      { x: 355, y: 156, n: 5 },
      { x: 405, y: 74,  n: 6 }
    ];
    let cur = 0, ended = false;

    panel(`<div class="pnl wlp"><h2>✨ Nối Chòm Sao Tiểu Miêu</h2>
      <p>Chạm lần lượt các ngôi sao theo thứ tự <b>1 → 2 → 3 → 4 → 5 → 6</b> để vẽ chòm sao Mèo Nhỏ trên bầu trời đêm!</p>
      <div class="wl-mg-stage"><canvas class="wl-mg-canvas" id="mgCv" width="520" height="225"></canvas></div>
      <div class="row2"><button class="pb alt" data-a="quit">Thôi</button></div></div>`, {
      quit: () => { ended = true; npcMenu(e, 'Những vì sao vẫn luôn lấp lánh trên đỉnh Đồi Sao!'); }
    });
    const cv = $('mgCv'), g = cv.getContext('2d');

    const tick = ts => {
      if (!WK || !$('mgCv')) return;
      g.fillStyle = '#0d132a'; g.fillRect(0, 0, 520, 225);
      for (let i = 0; i < 40; i++) {
        g.fillStyle = 'rgba(255,255,255,0.45)';
        g.fillRect((i * 89) % 510 + 5, (i * 53) % 215 + 5, 2, 2);
      }
      g.strokeStyle = '#ffd86b'; g.lineWidth = 3;
      if (cur > 1) {
        g.beginPath();
        g.moveTo(pts[0].x, pts[0].y);
        for (let i = 1; i < cur; i++) g.lineTo(pts[i].x, pts[i].y);
        g.stroke();
      }
      const pulse = 16 + Math.sin(ts / 160) * 3.5;
      pts.forEach((p, idx) => {
        const done = idx < cur;
        if (idx === cur && !ended) {
          g.strokeStyle = 'rgba(123,241,168,0.65)'; g.lineWidth = 2.5;
          g.beginPath(); g.arc(p.x, p.y, pulse, 0, Math.PI * 2); g.stroke();
        }
        g.fillStyle = done ? '#ffe066' : idx === cur ? '#7bf1a8' : '#b8c7ff';
        g.beginPath(); g.arc(p.x, p.y, done ? 14 : 12, 0, Math.PI * 2); g.fill();
        g.fillStyle = '#0d132a'; g.font = 'bold 13px sans-serif';
        g.fillText(String(p.n), p.x - 4, p.y + 5);
      });
      if (!ended) WK.r2 = requestAnimationFrame(tick);
    };
    WK.r2 = requestAnimationFrame(tick);

    cv.addEventListener('pointerdown', ev => {
      if (ended) return;
      const r = cv.getBoundingClientRect();
      if (!r.width || !r.height) return;
      const x = ((ev.clientX - r.left) / r.width) * 520;
      const y = ((ev.clientY - r.top) / r.height) * 225;
      const tgt = pts[cur];
      if (tgt && Math.hypot(x - tgt.x, y - tgt.y) < 38) {
        cur++;
        sfxNote(440 + cur * 65);
        if (cur >= pts.length) {
          ended = true;
          tick(performance.now());
          mgTimeout(() => finishMiniGame(e, true, 'Chòm Sao Tiểu Miêu tỏa sáng rực rỡ trên bầu trời Đồi Sao!', 25, 11), 380);
        }
      } else {
        synthTone('sine', 190, 0.1, 0.08);
      }
    });
  }
};

// ===== STRAY CAT 3-WAY INTERACTION SYSTEM =====
const STRAY_MOOD = {
  shy:     ['rụt rè nép mình bên vệ đường', 'Meo... (đừng bước mạnh quá nhé...)'],
  hungry:  ['bụng kêu ọc ọc, mắt nhìn túi đồ của bạn', 'Meo~ (có miếng cá nào thơm thế...)'],
  playful: ['vẫy đuôi tròn xoe mắt háo hức', 'Meo! Meo! (chơi vồ lá với tớ đi!)']
};

function strayOpen(e) {
  if (e.trust == null) {
    const haloBonus = (st.eq || '').includes('h') ? 15 : 0;
    e.trust = (cJ > 70 ? 18 : cJ < 30 ? 4 : 10) + haloBonus;
    e.acts = 0;
  }
  sfx('sx_meow');
  strayMenu(e, STRAY_MOOD[e.mood][1]);
}

function strayMenu(e, msg) {
  const col = ['cam mướp', 'đen tuyền', 'trắng tuyết'][e.ki];
  const left = 4 - e.acts;
  panel(`<div class="pnl wlp"><h2>🐾 Mèo hoang màu ${col}</h2>
    <div class="head">
      <div style="width:7cqw;height:6cqw;background:url('${spr('strays')}') 0 ${-e.ki * 6}cqw / 28cqw 18cqw no-repeat;flex:none"></div>
      <div class="say"><p><i>Chú mèo ${STRAY_MOOD[e.mood][0]}.</i></p><p>${msg}</p></div>
    </div>
    <div class="meter"><i style="width:${e.trust}%;background:#f08a4b"></i><span>Độ tin tưởng ${e.trust}/100 (cần 60 để kết bạn)</span></div>
    <p>Còn <b>${left}</b> lượt tương tác</p>
    <div class="row2">
      <button class="pb" data-a="talk"${left ? '' : ' disabled'}>💬 Trò chuyện</button>
      <button class="pb" data-a="play"${left ? '' : ' disabled'}>🪶 Vẩy cỏ đuôi chồn</button>
      <button class="pb" data-a="feed"${left ? '' : ' disabled'}>🐟 Đút đồ ăn mèo</button>
      <button class="pb alt" data-a="leave">Rời đi</button>
    </div></div>`, {
    talk: () => strayTalk(e),
    play: () => strayPlay(e),
    feed: () => strayFeed(e),
    leave: () => strayEnd(e)
  });
}

function strayTalk(e) {
  const opts = shuf([
    ['Ngồi thụp xuống, chìa tay thật khẽ và nói nhỏ nhẹ', 'shy'],
    ['Mở túi hỏi khẽ: "Em đói bụng lắm phải không?"', 'hungry'],
    ['Lắc nhẹ chiếc lá khô huýt sáo rủ mèo vồ chơi', 'playful']
  ]);
  panel(`<div class="pnl wlp"><h2>💬 Trò chuyện với mèo hoang</h2>
    <p>Quan sát biểu cảm của nó: <i>"${STRAY_MOOD[e.mood][0]}"</i>. Bạn sẽ làm gì?</p>
    <div class="lst">${opts.map(o => `<button class="pb" data-a="r" data-t="${o[1]}">${o[0]}</button>`).join('')}</div>
    <div class="row2"><button class="pb alt" data-a="back">← Quay lại</button></div></div>`, {
    back: () => strayMenu(e, STRAY_MOOD[e.mood][1]),
    r: d => {
      e.acts++;
      let g, t;
      if (d.t === e.mood) { g = 28; t = 'Nó gừ gừ dụi đầu vào lòng bàn tay bạn! (+28 tin tưởng)'; sfx('sx_good', 0.7); }
      else if (e.mood === 'shy' && d.t === 'playful') { g = -8; t = 'Nó giật mình lùi lại một bước... (−8 tin tưởng)'; sfx('sx_bad', 0.6); }
      else { g = 8; t = 'Nó nghiêng đầu lắng nghe bạn. (+8 tin tưởng)'; }
      e.trust = cl(e.trust + g);
      e.acts >= 4 ? strayEnd(e, t) : strayMenu(e, t);
    }
  });
}

function strayPlay(e) {
  let round = 1, pos = 0, dir = 1, sp = 74, z0 = rn(22, 58), zw = 26, hits = 0, lock = false, t0 = performance.now();

  const doHit = () => {
    if (lock) return;
    const ok = pos >= z0 && pos <= z0 + zw;
    if (ok) { hits++; sfx('sx_good', 0.6); } else sfx('sx_bad', 0.5);
    if (round >= 4) {
      lock = true;
      cancelAnimationFrame(WK.r2);
      e.acts++;
      const gain = hits * 10 + (e.mood === 'playful' ? 8 : 0);
      e.trust = cl(e.trust + gain);
      const msg = `Chơi trúng ${hits}/4 nhịp! (+${gain} tin tưởng)`;
      mgTimeout(() => e.acts >= 4 ? strayEnd(e, msg) : strayMenu(e, msg), 300);
      return;
    }
    round++; sp += 14; z0 = rn(16, 62);
    const zEl = $('mgStZone'), rEl = $('mgStRound'), mEl = $('mgStMsg');
    if (zEl) zEl.style.left = z0 + '%';
    if (rEl) rEl.textContent = `Nhịp ${round}/4`;
    if (mEl) mEl.textContent = ok ? 'Mèo vồ trúng rồi!' : 'Hơi nhanh tay quá...';
  };

  panel(`<div class="pnl wlp"><h2>🪶 Vẩy Cỏ Đuôi Chồn Cùng Mèo Hoang</h2>
    <p>Bấm <b>LẮC NHẸ!</b> khi vạch trắng lọt vào vùng xanh-vàng! <b id="mgStMsg"></b></p>
    <div class="wlTrack"><div class="wlZone" id="mgStZone" style="left:${z0}%;width:${zw}%"><i></i></div><div class="wlMk" id="wlMk" style="left:0%"></div></div>
    <p id="mgStRound">Nhịp 1/4</p>
    <div class="row2">
      <button class="pb" data-a="hit">🪶 LẮC NHẸ!</button>
      <button class="pb alt" data-a="back">Quay lại</button>
    </div></div>`, {
    hit: doHit,
    back: () => { lock = true; strayMenu(e, STRAY_MOOD[e.mood][1]); }
  });

  mgListen(window, 'keydown', ev => { if (ev.key === ' ' && !ev.repeat) { ev.preventDefault(); doHit(); } });

  const tick = ts => {
    if (lock || !WK || !$('wlMk')) return;
    const dt = Math.min(0.05, (ts - t0) / 1000); t0 = ts;
    pos += dir * sp * dt;
    if (pos >= 100) { pos = 100; dir = -1; } else if (pos <= 0) { pos = 0; dir = 1; }
    $('wlMk').style.left = pos + '%';
    WK.r2 = requestAnimationFrame(tick);
  };
  WK.r2 = requestAnimationFrame(tick);
}

function strayFeed(e) {
  const id = ['catgel', 'prem', 'tuna', 'food', 'catmilk', 'treat', 'fish'].find(k => inv[k] > 0);
  if (!id) return toast('Trong túi bạn chưa có đồ ăn nào cho mèo!');
  inv[id]--;
  e.acts++;
  const g = e.mood === 'hungry' ? 42 : 26;
  e.trust = cl(e.trust + g);
  sfx('sx_good', 0.7);
  const t = `Chú mèo ăn ngon lành ${itn(id)}! (+${g} tin tưởng)`;
  save();
  e.acts >= 4 ? strayEnd(e, t) : strayMenu(e, t);
}

function strayEnd(e, msg) {
  e.done = true;
  let t;
  if (e.trust >= 60) {
    WK.stat.friend++;
    st.sc = (st.sc || 0) + 1;
    cJ = cl(cJ + 9);
    sfx('sx_good');
    if (Math.random() < 0.55) {
      const c = walkGainMoney(ri(14, 34));
      t = `Mèo hoang đã kết bạn! Nó tha tới tặng bạn đồng xu may mắn +${c}$ và chơi đùa giúp ${esc(wnm())} +9 vui!`;
    } else {
      const gift = ['fish', 'tuna', 'treat'][ri(0, 2)];
      inv[gift] = (inv[gift] || 0) + 1;
      t = `Mèo hoang đã kết bạn! Nó tặng bạn 1 ${itn(gift)} và giúp ${esc(wnm())} +9 vui!`;
    }
  } else if (e.trust >= 30) {
    cJ = cl(cJ + 4);
    t = `Chú mèo hoang vẫy đuôi chào thân thiện trước khi chạy đi. ${esc(wnm())} +4 vui.`;
  } else {
    t = 'Chú mèo hoang vẫn còn chút dè chừng rồi nhảy phóc qua bụi cây.';
  }
  renderHud(); save();
  panel(`<div class="pnl wlp"><h2>🐾 Tạm biệt mèo hoang</h2><p>${msg ? msg + '<br>' : ''}${t}</p><div class="row2"><button class="pb" data-a="ok">Đi tiếp</button></div></div>`, {
    ok: () => { unpanel(); e.fadeOut = 1; }
  });
}

// ===== MYSTERIOUS MERCHANT (RARE SHOP, HIGH-PRICE PEARL BUYER & 3-CUP SHUFFLE MINI-GAME) =====
const MERCH_POOL = ['fish', 'prem', 'tuna', 'herbal', 'medkit', 'whistle', 'bento', 'mystery', 'catsyrup', 'ricecake'];
const mpr = id => id === 'mystery' ? 32 : Math.max(5, Math.round(((ITEMS.find(i => i.id === id) || { p: 20 }).p) * 0.88));

function merchOpen(e) {
  sfx('sx_ding', 0.8);
  if (!e.offers) e.offers = ['mystery', ...shuf(MERCH_POOL.filter(x => x !== 'mystery')).slice(0, 3)];
  merchMenu(e, e.met ? 'Hehe... lại muốn thử vận may hay mua món hời nào đây?' : 'Ánh đèn lồng của ta chỉ soi cho người có duyên... và chú mèo cưng của ngươi!');
  e.met = 1;
}

function merchShell(e, body, btns, handlers) {
  panel(`<div class="pnl wlp m">
    <div class="head"><img class="npc-port" src="${spr('npc_merchant')}" alt=""><div class="say"><span class="npc-role" style="color:#d6a4ff">Thương nhân Bí ẩn · Hàng Hiếm & Trò Chơi Cổ</span><p id="wlSay"></p></div></div>
    ${body || ''}
    <div class="row2">${btns}</div></div>`, handlers);
}

function typeSay(text) {
  const s = $('wlSay'); if (!s || !WK) return;
  s.textContent = ''; let i = 0;
  clearInterval(WK.ty);
  WK.ty = setInterval(() => {
    const el = $('wlSay');
    if (!WK || !el) { if (WK) clearInterval(WK.ty); return; }
    i += 2; el.textContent = text.slice(0, i);
    if (i >= text.length) clearInterval(WK.ty);
  }, 20);
}

function merchMenu(e, line) {
  merchShell(e, '', `
    <button class="pb" data-a="shop">🏮 Mua hàng hiếm</button>
    <button class="pb" data-a="sell">💰 Bán đồ & Ngọc trai</button>
    <button class="pb" data-a="cups">🎲 Tráo cốc bí ẩn</button>
    <button class="pb" data-a="ora">🔮 Bói thời tiết</button>
    <button class="pb alt" data-a="bye">Tạm biệt</button>`, {
    shop: () => merchShop(e),
    sell: () => merchSell(e),
    cups: () => merchCups(e),
    ora: () => {
      if (!e.ora) {
        e.ora = 1;
        WK.fore = pickWea();
        const c = walkGainMoney(ri(6, 14));
        merchMenu(e, `Quả cầu khói báo rằng khu vực kế tiếp sẽ có "${WEA[WK.fore].n}"... Cầm lấy ${c}$ lộc đi đường này.`);
      } else {
        merchMenu(e, WK.fore ? `Ta đã bói rồi: khu kế tiếp sẽ có "${WEA[WK.fore].n}" đấy.` : 'Gió bốn mùa xoay vần, nhớ sắm áo mưa và khăn len ở Cửa hàng quần áo Thành phố nhé.');
      }
    },
    bye: () => unpanel()
  });
  typeSay(line);
}

function merchShop(e) {
  const rows = e.offers.map(id => {
    const img = id === 'mystery' ? ic('i_starlantern') : ic((ITEMS.find(x => x.id === id) || { img: 'i_prem' }).img);
    const desc = id === 'mystery' ? 'Mở ra tiền vàng (15–80$), đặc sản hiếm hoặc niềm vui lớn!' : (ITEMS.find(x => x.id === id) || {}).tag || '';
    const p = mpr(id);
    return `<div class="it"><img src="${img}" alt=""><div class="it-info"><b>${esc(itn(id))}</b><small>${esc(desc)}</small></div>
      <button class="pb" data-a="buy" data-i="${id}"${money < p ? ' disabled' : ''}>${p}$</button></div>`;
  }).join('');
  merchShell(e, `<div class="wl-shop-grid">${rows}</div><p>Tiền hiện có: <b>${money}$</b> (Giá ưu đãi chợ ngầm!)</p>`,
    `<button class="pb alt" data-a="back">← Quay lại</button>`, {
    back: () => merchMenu(e, 'Còn muốn xem món gì nữa không?'),
    buy: d => {
      const id = d.i, p = mpr(id);
      if (money < p) return;
      money -= p; WK.stat.trades++;
      let msg = `Đã trao tay 1 ${itn(id)}... giữ kỹ nhé.`;
      if (id === 'mystery') {
        const r = Math.random();
        if (r < 0.45) { const c = ri(15, 80); money += c; capM(); msg = `Hộp quà bật mở: bên trong lấp lánh ${c}$!`; }
        else if (r < 0.82) { const k = ['grilledsquid', 'mushroomsoup', 'catsyrup', 'whistle', 'bento', 'starlantern'][ri(0, 5)]; inv[k] = (inv[k] || 0) + 1; msg = `Trong hộp có món hiếm: +1 ${itn(k)}!`; }
        else { cJ = cl(cJ + 12); msg = `Tiếng chuông cổ ngân vang làm ${wnm()} thích mê: +12 vui!`; }
      } else {
        inv[id] = (inv[id] || 0) + 1;
      }
      capM(); renderHud(); save(); sfx('sx_coin');
      merchShop(e); typeSay(msg);
    }
  });
  typeSay('Hàng hiếm giá hời hơn ngoài phố đây...');
}

function merchSell(e) {
  const sellable = i => (inv[i.id] || 0) > 0 && !i.one && !i.eqk && i.id !== 'yarn' && !(EF[i.id] && EF[i.id].dur);
  const sellPrice = i => i.id === 'pearl' ? 85 : Math.max(2, Math.floor(i.p * 0.55));
  const L = ITEMS.filter(sellable);
  const rows = L.map(i => `<div class="it"><img src="${ic(i.img)}" alt=""><div class="it-info"><b>${esc(i.n)} x${inv[i.id]}</b><small>${i.id === 'pearl' ? '✨ Thu mua giá đặc biệt!' : 'Thu mua đồ dư'}</small></div>
    <button class="pb" data-a="s" data-i="${i.id}">+${sellPrice(i)}$</button></div>`).join('');
  merchShell(e, rows ? `<div class="wl-shop-grid">${rows}</div>` : '<p>Túi của ngươi chưa có món nào ta thu mua được.</p>',
    `<button class="pb alt" data-a="back">← Quay lại</button>`, {
    back: () => merchMenu(e, 'Khi nào câu được Ngọc trai ánh trăng nhớ mang tới cho ta!'),
    s: d => {
      const it = ITEMS.find(x => x.id === d.i);
      if (!it || !(inv[it.id] > 0)) return;
      inv[it.id]--;
      money += sellPrice(it); capM(); WK.stat.trades++;
      renderHud(); save(); sfx('sx_coin');
      merchSell(e);
      typeSay(it.id === 'pearl' ? 'Ồ!! Ngọc trai ánh trăng thật tuyệt mỹ! Cầm lấy 85$!' : 'Giao dịch sòng phẳng!');
    }
  });
  typeSay('Ngươi có Ngọc trai biển hay đặc sản dư thừa cứ bán cho ta...');
}

// 16. Thương nhân bí ẩn — Tráo Cốc Bí Ẩn (3-Cup Shuffle)
function merchCups(e) {
  if (e.cupPlayed) return merchMenu(e, 'Mỗi lần gặp ta chỉ mở sòng tráo cốc một ván thôi, hẹn khu vực khác nhé!');
  if (money < 10) return merchMenu(e, 'Cần ít nhất 10$ đặt cược mới mở cốc bí ẩn được nhé.');
  let coinCup = ri(0, 2), phase = 'ready', betPlaced = false, swapPair = [];

  const initMsg = 'Đặt 10$: đoán trúng chiếc cốc giấu đồng xu vàng sau 6 lượt tráo sẽ nhận thưởng 28$!';
  merchShell(e, `<p id="mgCupMsg">${initMsg}</p>
    <div class="wl-mg-grid" style="grid-template-columns:repeat(3,auto)">
      ${[0, 1, 2].map(i => `<button class="wl-mg-cell" id="mgCup${i}" data-a="pick" data-i="${i}" style="background:#3a2846;border-color:#b388eb;color:#ffe27a" disabled>🏺</button>`).join('')}
    </div>`,
    `<button class="pb" id="mgCupStart" data-a="start">🎲 Đặt 10$ & Bắt đầu tráo</button><button class="pb alt" id="mgCupBack" data-a="back">Quay lại</button>`, {
    back: () => {
      if (betPlaced && phase !== 'done') {
        money += 10; capM(); renderHud();
      }
      merchMenu(e, 'Hehe... đôi mắt của ngươi cũng tinh tường đấy.');
    },
    start: () => {
      if (phase !== 'ready' || money < 10) return;
      money -= 10; betPlaced = true; renderHud(); wHud();
      const sb = $('mgCupStart');
      if (sb) sb.hidden = true;
      phase = 'peek';
      syncCups('Nhìn kỹ đồng xu vàng ở chiếc cốc này nhé...', false);
      mgTimeout(() => {
        if (!WK || !WK.modal || phase !== 'peek') return;
        phase = 'shuf';
        let swaps = 0;
        const iv = mgInterval(() => {
          if (!WK || !WK.modal || phase !== 'shuf') { clearInterval(iv); return; }
          swaps++;
          const a = ri(0, 2), b = (a + ri(1, 2)) % 3;
          if (coinCup === a) coinCup = b; else if (coinCup === b) coinCup = a;
          swapPair = [a, b];
          sfxNote(320 + swaps * 35);
          syncCups(`Đang tráo nhanh lần ${swaps}/6... (Cốc #${a + 1} ↔ Cốc #${b + 1})`, false);
          if (swaps >= 6) {
            clearInterval(iv);
            mgTimeout(() => {
              if (!WK || !WK.modal || phase !== 'shuf') return;
              swapPair = [];
              phase = 'guess';
              syncCups('Xong rồi! Đồng xu vàng đang nằm dưới chiếc cốc nào?', false);
            }, 260);
          }
        }, 360);
      }, 1050);
    },
    pick: d => {
      if (phase !== 'guess') return;
      e.cupPlayed = 1; phase = 'done'; swapPair = [];
      const win = +d.i === coinCup;
      if (win) {
        const prize = walkGainMoney(28);
        cJ = cl(cJ + 5);
        sfx('sx_good', 0.8);
        renderHud(); wHud(); save();
        syncCups(`Chính xác! Ngươi thắng ${prize}$ và ${wnm()} +5 vui!`, true);
      } else {
        sfx('sx_bad', 0.55); save();
        syncCups(`Trượt rồi... đồng xu nằm ở cốc số ${coinCup + 1} cơ!`, true);
      }
    }
  });

  const syncCups = (msg, reveal) => {
    const mEl = $('mgCupMsg');
    if (mEl) mEl.textContent = msg;
    for (let i = 0; i < 3; i++) {
      const b = $('mgCup' + i);
      if (!b) continue;
      b.disabled = phase !== 'guess';
      b.classList.toggle('lit', swapPair.includes(i));
      b.textContent = reveal ? (i === coinCup ? '🪙' : '💨') : (phase === 'peek' && i === coinCup ? '🪙' : '🏺');
    }
    typeSay(msg);
  };
  typeSay(initMsg);
}
