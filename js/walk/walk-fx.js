// ===== 4-SEASON WEATHER, PARTICLES & 24-HOUR DAY/NIGHT LIGHTING ENGINE =====
const WEA = {
  clear:  { n: 'Trời quang đãng', em: '🌤️', j: 2, t: 'Trời trong lành, mèo tung tăng thích thú: +2 vui' },
  petals: { n: 'Gió hoa xuân',    em: '🌸', j: 3, t: 'Cánh hoa anh đào bay lất phất, mèo mê mẩn đuổi theo: +3 vui' },
  sun:    { n: 'Nắng hè rực rỡ',  em: '☀️', f: 3, j: -2, t: 'Nắng gắt mùa hạ! Mèo hơi khát nước: −3 no, −2 vui' },
  rain:   { n: 'Mưa rào',         em: '🌧️', j: -3, h: -2, t: 'Mưa rơi lất phất, mèo ướt lông: −3 vui, −2 sức khoẻ' },
  wind:   { n: 'Gió thu lá bay',  em: '🍁', f: 1, j: 2, t: 'Lá vàng xoay theo gió thu, mèo vồ lá vui vẻ: +2 vui, −1 no' },
  snow:   { n: 'Tuyết đông rơi',  em: '❄️', h: -3, j: 2, t: 'Tuyết phủ trắng xoá! Mèo hơi lạnh nhưng thích ngắm tuyết: −3 sức khoẻ, +2 vui' }
};

function pickWea() {
  const s = season(), r = Math.random();
  if (s === 'spring') return r < .42 ? 'petals' : r < .70 ? 'rain' : 'clear';
  if (s === 'summer') return r < .45 ? 'sun' : r < .72 ? 'rain' : 'clear';
  if (s === 'autumn') return r < .48 ? 'wind' : r < .72 ? 'rain' : 'clear';
  return r < .55 ? 'snow' : 'clear';
}

function applyWea(first) {
  if (!window.WK) return;
  const w = WEA[WK.wea] || WEA.clear;
  const eq = st.eq || '';
  const warmGear = eq.includes('s') || eq.includes('c') || WK.vaccine;
  const rainGear = eq.includes('y') || eq.includes('c') || WK.vaccine;
  const sunGear  = eq.includes('w') || WK.vaccine;

  let msg = w.t;
  if (w.k === undefined) {
    if (WK.wea === 'sun') {
      if (sunGear) {
        cJ = cl(cJ + 2);
        msg = 'Nắng hè rực rỡ! Mũ cói che mát giúp mèo +2 vui!';
      } else {
        cF = Math.max(1, cF - 3);
        cJ = Math.max(1, cl(cJ - 2));
      }
    } else if (WK.wea === 'rain') {
      if (rainGear) {
        const bonus = eq.includes('y') ? 2 : 0;
        if (bonus) cJ = cl(cJ + bonus);
        msg = eq.includes('y') ? 'Trời mưa nhưng mèo diện Áo mưa vàng cực thích: +2 vui!' : 'Trời mưa (đã có trang phục/tiêm phòng che chắn cho mèo!)';
      } else {
        cJ = Math.max(1, cl(cJ - 3));
        const b4 = cH; cH = Math.max(1, cl(cH - 2));
        if (b4 > cH) setTimeout(() => WK && flt('−' + (b4 - cH) + ' ♥', WK.cat.x, WK.cat.y - 5, 'dmg'), 700);
      }
    } else if (WK.wea === 'snow') {
      cJ = cl(cJ + 2);
      if (warmGear) {
        msg = eq.includes('s') ? 'Tuyết rơi! Khăn choàng len đỏ giữ mèo ấm áp: +2 vui!' : 'Tuyết rơi! Mèo được giữ ấm hoàn toàn: +2 vui!';
      } else {
        const b4 = cH; cH = Math.max(1, cl(cH - 3));
        if (b4 > cH) setTimeout(() => WK && flt('−' + (b4 - cH) + ' ♥', WK.cat.x, WK.cat.y - 5, 'dmg'), 700);
      }
    } else {
      if (w.f) cF = Math.max(1, cF - w.f);
      if (w.j) cJ = Math.max(1, cl(cJ + w.j));
    }
  }
  WK.pt = [];
  WK.pw = '';
  renderHud();
  if (!first) save();
  toast(msg);
}

// Smooth 24-hour color grading & emissive lights
function updateWalkLighting() {
  if (!window.WK) return;
  if (WK.interior) {
    $('wlTint').style.background = 'rgba(255, 244, 224, 0.04)';
    $('wlMapLights').style.opacity = 0;
    return;
  }
  const m = clock();
  const h = m / 60; // 0..24
  const wea = WK.wea;
  let tint = 'transparent';
  let lightOp = 0;

  if (h < 5 || h >= 20) {
    // Deep night
    const op = wea === 'rain' ? 0.52 : wea === 'snow' ? 0.36 : 0.44;
    tint = `rgba(12, 20, 52, ${op})`;
    lightOp = 0.96;
  } else if (h >= 5 && h < 6.8) {
    // Dawn transition (05:00 -> 06:48)
    const k = (h - 5) / 1.8;
    tint = `rgba(${Math.round(30 + 210 * k)}, ${Math.round(35 + 125 * k)}, ${Math.round(80 + 50 * k)}, ${(0.34 * (1 - k) + 0.10).toFixed(2)})`;
    lightOp = Math.max(0, 0.85 * (1 - k));
  } else if (h >= 16.5 && h < 18.5) {
    // Golden sunset (16:30 -> 18:30)
    const k = Math.sin(((h - 16.5) / 2.0) * Math.PI);
    tint = `rgba(255, 136, 56, ${(0.16 * k + 0.05).toFixed(2)})`;
    lightOp = Math.max(0, (h - 17.0) / 1.5 * 0.65);
  } else if (h >= 18.5 && h < 20) {
    // Dusk twilight (18:30 -> 20:00)
    const k = (h - 18.5) / 1.5;
    tint = `rgba(${Math.round(90 - 78 * k)}, ${Math.round(48 - 28 * k)}, ${Math.round(88 - 36 * k)}, ${(0.22 + 0.22 * k).toFixed(2)})`;
    lightOp = 0.65 + 0.31 * k;
  } else {
    // Daytime
    if (wea === 'rain') { tint = 'rgba(34, 48, 72, 0.18)'; lightOp = 0.22; }
    else if (wea === 'sun') { tint = 'rgba(255, 200, 92, 0.09)'; lightOp = 0; }
    else if (wea === 'snow') { tint = 'rgba(210, 232, 255, 0.10)'; lightOp = 0.18; }
  }

  $('wlTint').style.background = tint;
  $('wlMapLights').style.opacity = lightOp.toFixed(2);
}

// High-FPS Seasonal & Weather Canvas Particle Renderer (640x360)
function renderWalkFx(dt) {
  const c = $('wlFx');
  if (!c || !window.WK) return;
  const g = c.getContext('2d');
  const W = 640, H = 360;
  g.clearRect(0, 0, W, H);
  const w = WK;

  // Inside store interiors: subtle warm dust motes only
  if (w.interior) {
    g.fillStyle = 'rgba(255, 238, 185, 0.35)';
    for (let i = 0; i < 12; i++) {
      const x = (i * 59 + Math.sin(w.t * 0.6 + i) * 24 + W) % W;
      const y = (i * 31 + w.t * 6) % H;
      g.beginPath(); g.arc(x, y, 1.3, 0, Math.PI * 2); g.fill();
    }
    return;
  }

  const s = season();
  const wea = w.wea;
  const h = clock() / 60;
  const night = h < 5.5 || h >= 18.8;

  // Ambient seasonal background particles + active weather particles
  const modeKey = `${s}_${wea}_${w.area}`;
  if (w.pw !== modeKey) {
    w.pw = modeKey;
    w.pt = [];
    w.ripples = [];
    let count = 0;
    if (wea === 'rain') count = 135;
    else if (wea === 'snow') count = 110;
    else if (wea === 'petals' || s === 'spring') count = wea === 'petals' ? 52 : 24;
    else if (wea === 'wind' || s === 'autumn') count = wea === 'wind' ? 44 : 20;
    else if (s === 'winter') count = 32;

    for (let i = 0; i < count; i++) {
      w.pt.push({
        x: rn(0, W),
        y: rn(0, H),
        z: rn(0.55, 1.35),
        ph: rn(0, Math.PI * 2),
        rot: rn(0, Math.PI * 2),
        c: ri(0, 3)
      });
    }
  }

  // Summer daytime sunbeams
  if (!night && (wea === 'sun' || (s === 'summer' && wea === 'clear'))) {
    const grad = g.createLinearGradient(0, 0, W * 0.55, H * 0.75);
    grad.addColorStop(0, 'rgba(255, 236, 165, 0.16)');
    grad.addColorStop(1, 'rgba(255, 236, 165, 0)');
    g.fillStyle = grad;
    g.beginPath();
    g.moveTo(0, 0); g.lineTo(W * 0.42, 0); g.lineTo(W * 0.78, H); g.lineTo(W * 0.15, H);
    g.closePath();
    g.fill();
  }

  // Update & Draw main particles
  for (const p of w.pt) {
    if (wea === 'rain') {
      p.y += 390 * p.z * dt;
      p.x -= 78 * p.z * dt;
      if (p.y > H) {
        if (w.ripples.length < 28 && Math.random() < 0.35) {
          w.ripples.push({ x: p.x, y: rn(60, H - 10), r: 1, a: 0.7 });
        }
        p.y = -10;
        p.x = rn(0, W + 90);
      }
      g.strokeStyle = `rgba(195, 224, 255, ${(0.35 * p.z).toFixed(2)})`;
      g.lineWidth = p.z > 1 ? 1.4 : 1;
      g.beginPath();
      g.moveTo(p.x, p.y);
      g.lineTo(p.x - 3.5 * p.z, p.y + 11 * p.z);
      g.stroke();
    } else if (wea === 'snow' || s === 'winter') {
      const spd = wea === 'snow' ? 46 : 24;
      p.y += spd * p.z * dt;
      p.x += Math.sin(w.t * 1.4 + p.ph) * 22 * p.z * dt + (wea === 'snow' ? 12 * dt : 0);
      if (p.y > H + 4) { p.y = -4; p.x = rn(0, W); }
      if (p.x > W + 4) p.x = -4;
      g.fillStyle = `rgba(255, 255, 255, ${(0.55 + 0.3 * p.z).toFixed(2)})`;
      g.beginPath();
      g.arc(p.x, p.y, 1.3 * p.z, 0, Math.PI * 2);
      g.fill();
    } else if (wea === 'petals' || s === 'spring') {
      p.y += 28 * p.z * dt;
      p.x += (26 + Math.sin(w.t * 1.8 + p.ph) * 18) * p.z * dt;
      p.rot += 2.6 * dt;
      if (p.y > H + 6 || p.x > W + 8) {
        p.x = Math.random() < 0.5 ? rn(-10, W * 0.7) : -6;
        p.y = p.x < 0 ? rn(0, H * 0.8) : -6;
      }
      g.save();
      g.translate(p.x, p.y);
      g.rotate(p.rot);
      g.fillStyle = p.c % 2 === 0 ? 'rgba(255, 182, 206, 0.88)' : 'rgba(255, 214, 228, 0.85)';
      g.beginPath();
      g.ellipse(0, 0, 3.2 * p.z, 1.7 * p.z * Math.abs(Math.cos(w.t * 2 + p.ph) * 0.7 + 0.3), 0, 0, Math.PI * 2);
      g.fill();
      g.restore();
    } else if (wea === 'wind' || s === 'autumn') {
      const vx = wea === 'wind' ? 125 : 45;
      p.x += vx * p.z * dt;
      p.y += (32 + Math.sin(w.t * 3.5 + p.ph) * 26) * p.z * dt;
      p.rot += 3.8 * dt;
      if (p.x > W + 10 || p.y > H + 10) {
        p.x = -8;
        p.y = rn(-20, H * 0.85);
      }
      const cols = ['#e27826', '#c84b20', '#efb83c', '#d45e2a'];
      g.save();
      g.translate(p.x, p.y);
      g.rotate(p.rot);
      g.fillStyle = cols[p.c];
      g.beginPath();
      g.ellipse(0, 0, 3.6 * p.z, 2.0 * p.z, 0, 0, Math.PI * 2);
      g.fill();
      g.restore();
    }
  }

  // Rain ground splash ripples
  if (wea === 'rain' && w.ripples) {
    for (let i = w.ripples.length - 1; i >= 0; i--) {
      const rp = w.ripples[i];
      rp.r += 16 * dt;
      rp.a -= 1.4 * dt;
      if (rp.a <= 0) { w.ripples.splice(i, 1); continue; }
      g.strokeStyle = `rgba(205, 232, 255, ${rp.a.toFixed(2)})`;
      g.lineWidth = 1;
      g.beginPath();
      g.ellipse(rp.x, rp.y, rp.r * 1.8, rp.r * 0.75, 0, 0, Math.PI * 2);
      g.stroke();
    }
  }

  // Nighttime Fireflies (park, flowers, rice, forest, lantern, starhill)
  if (night && wea !== 'rain' && wea !== 'snow') {
    for (let i = 0; i < 16; i++) {
      const x = (i * 43 + Math.sin(w.t * 0.8 + i * 1.7) * 26 + W) % W;
      const y = 70 + ((i * 37) % (H - 110)) + Math.cos(w.t * 1.1 + i * 2.1) * 16;
      const pulse = 0.45 + 0.55 * Math.sin(w.t * 2.8 + i * 1.3);
      if (pulse > 0.25) {
        g.fillStyle = `rgba(255, 244, 138, ${(pulse * 0.82).toFixed(2)})`;
        g.beginPath();
        g.arc(x, y, 1.9, 0, Math.PI * 2);
        g.fill();
      }
    }
  }

  // Spring/Summer daytime butterflies in flowers, park, rice
  if (!night && wea !== 'rain' && wea !== 'snow' && ['flowers', 'park', 'rice'].includes(w.area)) {
    for (let i = 0; i < 6; i++) {
      const x = (i * 113 + w.t * 18 + Math.sin(w.t * 2.2 + i) * 24) % W;
      const y = 90 + ((i * 47) % 210) + Math.sin(w.t * 3.1 + i * 2) * 14;
      const wing = Math.abs(Math.sin(w.t * 15 + i)) * 3.5 + 0.8;
      g.fillStyle = i % 2 ? '#ff94c8' : '#ffe268';
      g.fillRect(x - wing, y - 1.5, wing, 3);
      g.fillRect(x + 0.8, y - 1.5, wing, 3);
    }
  }

  // Hot spring steam mist on Starhill!
  if (w.area === 'starhill') {
    for (let i = 0; i < 10; i++) {
      const age = (w.t * 0.45 + i * 0.1) % 1;
      const sx = W * 0.26 + ((i * 19) % 75) + Math.sin(w.t + i) * 8;
      const sy = H * 0.62 - age * 46;
      const alpha = Math.sin(age * Math.PI) * (s === 'winter' ? 0.34 : 0.20);
      g.fillStyle = `rgba(240, 250, 255, ${alpha.toFixed(2)})`;
      g.beginPath();
      g.arc(sx, sy, 8 + age * 14, 0, Math.PI * 2);
      g.fill();
    }
  }
}
